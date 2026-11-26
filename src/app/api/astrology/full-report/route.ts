import { NextResponse } from 'next/server';
import {
  buildPremiumHoroscopeReport,
  CITY_CATALOG,
  type ProkeralaPayload,
} from '../../../../lib/vedic-astrology';
import {
  localizeHoroscopeReport,
  type ReportLanguage,
} from '../../../../lib/vedic-malayalam';

async function fetchProkeralaToken(clientId: string, clientSecret: string): Promise<string | null> {
  try {
    const tokenRes = await fetch('https://api.prokerala.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });
    if (!tokenRes.ok) return null;
    const tokenData = await tokenRes.json();
    return tokenData?.access_token || null;
  } catch {
    return null;
  }
}

async function fetchProkeralaEndpoint<T>(
  accessToken: string,
  endpoint: string,
  params: Record<string, string>
): Promise<T | null> {
  try {
    const url = new URL(`https://api.prokerala.com/v2/astrology/${endpoint}`);
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.append(k, v);
    }
    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T } & T;
    return (json?.data ?? json ?? null) as T | null;
  } catch {
    return null;
  }
}

function formatOffsetIso(date: string, time: string, offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${date}T${time}:00${sign}${hh}:${mm}`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const name = (searchParams.get('name') || '').trim();
    const gender = (searchParams.get('gender') || 'not specified').trim();
    const date = (searchParams.get('date') || '').trim();
    const time = (searchParams.get('time') || '').trim();
    const coordinates = (searchParams.get('coordinates') || '').trim();
    const placeParam = (searchParams.get('place') || '').trim();
    const ayanamsa = searchParams.get('ayanamsa') || '1';

    if (!name || !date || !time || !coordinates) {
      return NextResponse.json(
        {
          error:
            'Missing required birth details. Please provide name, date (YYYY-MM-DD), time (HH:mm), and coordinates (lat,lon).',
        },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}/.test(time)) {
      return NextResponse.json(
        { error: 'Invalid date or time format. Expected YYYY-MM-DD and HH:mm.' },
        { status: 400 }
      );
    }

    const [latNum, lonNum] = coordinates.split(',').map(Number);
    if (
      Number.isNaN(latNum) ||
      Number.isNaN(lonNum) ||
      latNum < -90 ||
      latNum > 90 ||
      lonNum < -180 ||
      lonNum > 180
    ) {
      return NextResponse.json(
        { error: 'Invalid coordinates. Expected latitude,longitude within valid geographic bounds.' },
        { status: 400 }
      );
    }

    const matchedCity =
      CITY_CATALOG.find((c) => c.coords === coordinates) ||
      CITY_CATALOG.find((c) => placeParam && c.name.toLowerCase().includes(placeParam.toLowerCase())) ||
      null;

    const place = placeParam || matchedCity?.name || `${latNum.toFixed(4)}, ${lonNum.toFixed(4)}`;
    const rawTzOffset = searchParams.get('tzOffset');
    const tzOffsetMinutes =
      rawTzOffset !== null && rawTzOffset !== '' && !Number.isNaN(Number(rawTzOffset))
        ? Number(rawTzOffset)
        : matchedCity?.tzOffsetMinutes ?? 330;
    const timezoneLabel =
      searchParams.get('timezone') || matchedCity?.timezoneLabel || 'IST (UTC +05:30)';

    const birthDatetimeIso = formatOffsetIso(date, time, tzOffsetMinutes);
    const now = new Date();
    const todayDateStr = now.toISOString().split('T')[0];
    const todayDatetimeIso = formatOffsetIso(todayDateStr, '06:00', tzOffsetMinutes);

    const apiPayload: ProkeralaPayload = {};
    const clientId = process.env.PROKERALA_CLIENT_ID;
    const clientSecret = process.env.PROKERALA_CLIENT_SECRET;

    if (clientId && clientSecret && !clientId.includes('your_client')) {
      const accessToken = await fetchProkeralaToken(clientId, clientSecret);
      if (accessToken) {
        const birthParams = { datetime: birthDatetimeIso, coordinates, ayanamsa };
        const todayParams = { datetime: todayDatetimeIso, coordinates, ayanamsa };

        const [
          birthDetails,
          kundli,
          kundliAdvanced,
          planetPosition,
          mangalDosha,
          kaalSarpDosha,
          birthPanchang,
          todayPanchang,
        ] = await Promise.all([
          fetchProkeralaEndpoint<ProkeralaPayload['birthDetails']>(accessToken, 'birth-details', birthParams),
          fetchProkeralaEndpoint<ProkeralaPayload['kundli']>(accessToken, 'kundli', birthParams),
          fetchProkeralaEndpoint<ProkeralaPayload['kundliAdvanced']>(accessToken, 'kundli/advanced', birthParams),
          fetchProkeralaEndpoint<ProkeralaPayload['planetPosition']>(accessToken, 'planet-position', birthParams),
          fetchProkeralaEndpoint<ProkeralaPayload['mangalDosha']>(accessToken, 'mangal-dosha', birthParams),
          fetchProkeralaEndpoint<ProkeralaPayload['kaalSarpDosha']>(accessToken, 'kaal-sarp-dosha', birthParams),
          fetchProkeralaEndpoint<ProkeralaPayload['birthPanchang']>(accessToken, 'panchang', birthParams),
          fetchProkeralaEndpoint<ProkeralaPayload['todayPanchang']>(accessToken, 'panchang', todayParams),
        ]);

        apiPayload.birthDetails = birthDetails;
        apiPayload.kundli = kundli;
        apiPayload.kundliAdvanced = kundliAdvanced;
        apiPayload.planetPosition = planetPosition;
        apiPayload.mangalDosha = mangalDosha;
        apiPayload.kaalSarpDosha = kaalSarpDosha;
        apiPayload.birthPanchang = birthPanchang;
        apiPayload.todayPanchang = todayPanchang;
      }
    }

    const rawLang = (searchParams.get('lang') || 'en').toLowerCase();
    const lang: ReportLanguage = rawLang === 'ml' ? 'ml' : 'en';

    const report = buildPremiumHoroscopeReport(
      {
        name,
        gender,
        date,
        time,
        place,
        coordinates,
        timezoneLabel,
        tzOffsetMinutes,
        generationDate: now.toISOString(),
      },
      apiPayload
    );

    const output = lang === 'ml' ? localizeHoroscopeReport(report, 'ml') : report;

    return NextResponse.json({ status: 'ok', language: lang, data: output });
  } catch (error: unknown) {
    console.error('Full Horoscope Report API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate horoscope report' },
      { status: 500 }
    );
  }
}

