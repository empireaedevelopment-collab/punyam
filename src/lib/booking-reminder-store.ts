import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export interface ScheduledBookingReminder {
  bookingId: string;
  bookingReference: string;
  userId?: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  astrologerName: string;
  bookingDate: string; // YYYY-MM-DD (IST)
  reminderDate: string; // YYYY-MM-DD (bookingDate - 1 day, IST)
  timeSlot: string;
  durationMinutes: number;
  amount: number;
  language: string;
  topic: string;
  paymentId?: string;
  createdAt: string; // ISO timestamp
  reminderSentAt?: string | null;
  status: 'scheduled' | 'sent' | 'cancelled';
  lastError?: string | null;
}

const REDIS_HASH_KEY = 'punyam:booking_reminders';
const LOCAL_STORE_PATH = path.join(process.cwd(), 'data', 'booking-reminders.json');

/**
 * Returns YYYY-MM-DD in Asia/Kolkata (IST), offset by `offsetDays` calendar days.
 */
export function getIstDateString(offsetDays = 0, now = new Date()): string {
  const istFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const baseIstDate = istFormatter.format(now); // YYYY-MM-DD
  if (offsetDays === 0) return baseIstDate;
  return shiftCalendarDate(baseIstDate, offsetDays);
}

/**
 * Shifts a YYYY-MM-DD calendar date by `deltaDays` cleanly using UTC noon arithmetic
 * (immune to DST or local server timezone shifts).
 */
export function shiftCalendarDate(dateStr: string, deltaDays: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayBeforeDate(bookingDate: string): string {
  return shiftCalendarDate(bookingDate, -1);
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) return null;
  return { url, token };
}

async function upstashCommand<T = unknown>(args: (string | number)[]): Promise<T> {
  const cfg = getUpstashConfig();
  if (!cfg) throw new Error('Upstash Redis is not configured');

  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    cache: 'no-store',
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Upstash Redis error (${res.status}): ${errText}`);
  }

  const json = (await res.json()) as { result: T; error?: string };
  if (json.error) {
    throw new Error(`Upstash Redis command failed: ${json.error}`);
  }
  return json.result;
}

async function readLocalReminders(): Promise<Record<string, ScheduledBookingReminder>> {
  try {
    const raw = await readFile(LOCAL_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, ScheduledBookingReminder>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

async function writeLocalReminders(store: Record<string, ScheduledBookingReminder>): Promise<void> {
  await mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  await writeFile(LOCAL_STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

export function getReminderStorageMode(): 'upstash-redis' | 'local-file' {
  return getUpstashConfig() ? 'upstash-redis' : 'local-file';
}

export async function saveScheduledReminder(
  reminder: ScheduledBookingReminder
): Promise<{ saved: boolean; storage: 'upstash-redis' | 'local-file'; error?: string }> {
  const storage = getReminderStorageMode();
  try {
    if (storage === 'upstash-redis') {
      await upstashCommand(['HSET', REDIS_HASH_KEY, reminder.bookingId, JSON.stringify(reminder)]);
      return { saved: true, storage };
    }

    const store = await readLocalReminders();
    store[reminder.bookingId] = reminder;
    await writeLocalReminders(store);
    return { saved: true, storage };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to save scheduled reminder';
    console.error('Failed to persist scheduled reminder:', message);
    return { saved: false, storage, error: message };
  }
}

export async function listScheduledReminders(): Promise<ScheduledBookingReminder[]> {
  const storage = getReminderStorageMode();
  try {
    if (storage === 'upstash-redis') {
      const rawMap = await upstashCommand<Record<string, string> | string[] | null>([
        'HGETALL',
        REDIS_HASH_KEY,
      ]);
      if (!rawMap) return [];

      const items: ScheduledBookingReminder[] = [];
      if (Array.isArray(rawMap)) {
        for (let i = 1; i < rawMap.length; i += 2) {
          try {
            items.push(JSON.parse(rawMap[i]) as ScheduledBookingReminder);
          } catch {
            // Skip malformed entry
          }
        }
      } else if (typeof rawMap === 'object') {
        for (const val of Object.values(rawMap)) {
          try {
            items.push(JSON.parse(val) as ScheduledBookingReminder);
          } catch {
            // Skip malformed entry
          }
        }
      }
      return items;
    }

    const store = await readLocalReminders();
    return Object.values(store);
  } catch (err) {
    console.error('Failed to read scheduled reminders:', err);
    return [];
  }
}

