import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export interface ScheduledBookingRecord {
  bookingId: string;
  bookingReference: string;
  userId?: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  astrologerName: string;
  bookingDate: string; // YYYY-MM-DD (Asia/Kolkata)
  reminderDate: string | null; // YYYY-MM-DD (bookingDate - 1 day in Asia/Kolkata), null if booking is for today/past
  timeSlot: string;
  durationMinutes: number;
  amount: number;
  language: string;
  topic: string;
  paymentId?: string;
  createdAt: string; // ISO timestamp

  // Confirmation idempotency tracking (prevents duplicate confirmations + supports partial retry)
  confirmationSentAt?: string | null;
  confirmationEmailSentAt?: string | null;
  confirmationWhatsAppSentAt?: string | null;

  // Day-before reminder tracking (prevents duplicate reminders + supports partial retry)
  reminderSentAt?: string | null;
  reminderEmailSentAt?: string | null;
  reminderWhatsAppSentAt?: string | null;

  status: 'scheduled' | 'sent' | 'not-applicable' | 'cancelled';
  lastError?: string | null;
}

const REDIS_HASH_KEY = 'punyam:booking_reminders';
const REDIS_LOCK_PREFIX = 'punyam:booking_lock:';

function getLocalStorePath(): string {
  const override = (process.env.BOOKING_REMINDERS_FILE || '').trim();
  if (override) return override;
  return path.join(process.cwd(), 'data', 'booking-reminders.json');
}

// In-process lock map for local/single-instance fallback when Upstash Redis is not configured
const localLocks = new Map<string, { token: string; expiresAt: number }>();

/**
 * Returns YYYY-MM-DD in Asia/Kolkata (IST), shifted by `offsetDays` calendar days.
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
 * Shifts a YYYY-MM-DD calendar date by `deltaDays` using UTC noon arithmetic
 * so month/year boundaries and leap years are exact and timezone-independent.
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

/**
 * Returns the exact calendar date one day before `bookingDate` (YYYY-MM-DD).
 * Example: "2026-12-04" -> "2026-12-03".
 */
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

async function readLocalRecords(): Promise<Record<string, ScheduledBookingRecord>> {
  try {
    const raw = await readFile(getLocalStorePath(), 'utf8');
    const parsed = JSON.parse(raw) as Record<string, ScheduledBookingRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

async function writeLocalRecords(store: Record<string, ScheduledBookingRecord>): Promise<void> {
  const storePath = getLocalStorePath();
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(store, null, 2), 'utf8');
}

export function getReminderStorageMode(): 'upstash-redis' | 'local-file' {
  return getUpstashConfig() ? 'upstash-redis' : 'local-file';
}

/**
 * Acquires an atomic lock per (scope, bookingId) to prevent duplicate sends during
 * concurrent API calls or overlapping cron retries.
 * Uses Redis `SET key token NX EX ttlSeconds` when Upstash Redis is configured.
 */
export async function acquireNotificationLock(
  scope: 'confirmation' | 'reminder',
  bookingId: string,
  ttlSeconds = 180
): Promise<{ acquired: boolean; token: string }> {
  const lockKey = `${REDIS_LOCK_PREFIX}${scope}:${bookingId}`;
  const token = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  if (getReminderStorageMode() === 'upstash-redis') {
    try {
      const result = await upstashCommand<string | null>([
        'SET',
        lockKey,
        token,
        'NX',
        'EX',
        ttlSeconds,
      ]);
      return { acquired: result === 'OK', token };
    } catch (err) {
      console.error(`Failed to acquire Redis lock (${lockKey}):`, err);
      // Fail closed on lock acquisition error? Only if Redis itself is down; fall back to local lock
    }
  }

  const now = Date.now();
  const existing = localLocks.get(lockKey);
  if (existing && existing.expiresAt > now) {
    return { acquired: false, token };
  }
  localLocks.set(lockKey, { token, expiresAt: now + ttlSeconds * 1000 });
  return { acquired: true, token };
}

export async function releaseNotificationLock(
  scope: 'confirmation' | 'reminder',
  bookingId: string,
  token: string
): Promise<void> {
  const lockKey = `${REDIS_LOCK_PREFIX}${scope}:${bookingId}`;

  if (getReminderStorageMode() === 'upstash-redis') {
    try {
      const current = await upstashCommand<string | null>(['GET', lockKey]);
      if (current === token) {
        await upstashCommand(['DEL', lockKey]);
      }
      return;
    } catch {
      // Lock will auto-expire via TTL
    }
  }

  const existing = localLocks.get(lockKey);
  if (existing && existing.token === token) {
    localLocks.delete(lockKey);
  }
}

export async function getScheduledBookingRecord(
  bookingId: string
): Promise<ScheduledBookingRecord | null> {
  const storage = getReminderStorageMode();
  try {
    if (storage === 'upstash-redis') {
      const raw = await upstashCommand<string | null>(['HGET', REDIS_HASH_KEY, bookingId]);
      if (!raw) return null;
      return JSON.parse(raw) as ScheduledBookingRecord;
    }

    const store = await readLocalRecords();
    return store[bookingId] ?? null;
  } catch (err) {
    console.error(`Failed to fetch booking record (${bookingId}):`, err);
    return null;
  }
}

export async function saveScheduledBookingRecord(
  record: ScheduledBookingRecord
): Promise<{ saved: boolean; storage: 'upstash-redis' | 'local-file'; error?: string }> {
  const storage = getReminderStorageMode();
  try {
    if (storage === 'upstash-redis') {
      await upstashCommand(['HSET', REDIS_HASH_KEY, record.bookingId, JSON.stringify(record)]);
      return { saved: true, storage };
    }

    const store = await readLocalRecords();
    store[record.bookingId] = record;
    await writeLocalRecords(store);
    return { saved: true, storage };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to save booking reminder record';
    console.error('Failed to persist booking record:', message);
    return { saved: false, storage, error: message };
  }
}

export async function listScheduledBookingRecords(): Promise<ScheduledBookingRecord[]> {
  const storage = getReminderStorageMode();
  try {
    if (storage === 'upstash-redis') {
      const rawMap = await upstashCommand<Record<string, string> | string[] | null>([
        'HGETALL',
        REDIS_HASH_KEY,
      ]);
      if (!rawMap) return [];

      const items: ScheduledBookingRecord[] = [];
      if (Array.isArray(rawMap)) {
        for (let i = 1; i < rawMap.length; i += 2) {
          try {
            items.push(JSON.parse(rawMap[i]) as ScheduledBookingRecord);
          } catch {
            // Skip malformed entry
          }
        }
      } else if (typeof rawMap === 'object') {
        for (const val of Object.values(rawMap)) {
          try {
            items.push(JSON.parse(val) as ScheduledBookingRecord);
          } catch {
            // Skip malformed entry
          }
        }
      }
      return items;
    }

    const store = await readLocalRecords();
    return Object.values(store);
  } catch (err) {
    console.error('Failed to read scheduled booking records:', err);
    return [];
  }
}
