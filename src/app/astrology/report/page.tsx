"use client";

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Globe,
  Loader2,
  MapPin,
  Sparkles,
  User,
  ArrowRight,
} from 'lucide-react';
import {
  CITY_CATALOG,
  type PremiumHoroscopeReport,
} from '../../../lib/vedic-astrology';
import type { ReportLanguage } from '../../../lib/vedic-malayalam';
import PremiumHoroscopeReportView from '../../../components/astrology/PremiumHoroscopeReport';

const TIMEZONE_OPTIONS = [
  { label: 'IST (UTC +05:30)', offset: 330 },
  { label: 'GST (UTC +04:00)', offset: 240 },
  { label: 'AST (UTC +03:00)', offset: 180 },
  { label: 'SGT (UTC +08:00)', offset: 480 },
  { label: 'AEST (UTC +10:00)', offset: 600 },
  { label: 'GMT / UTC (+00:00)', offset: 0 },
  { label: 'EST (UTC -05:00)', offset: -300 },
  { label: 'PST (UTC -08:00)', offset: -480 },
];

function HoroscopeReportContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const paramName = (searchParams.get('name') || '').trim();
  const paramDate = (searchParams.get('date') || '').trim();
  const paramTime = (searchParams.get('time') || '').trim();
  const paramGender = (searchParams.get('gender') || 'male').trim();
  const paramLang: ReportLanguage =
    (searchParams.get('lang') || '').toLowerCase() === 'ml' ? 'ml' : 'en';
  const paramCoords = (searchParams.get('coordinates') || '').trim();
  const paramPlace = (searchParams.get('place') || '').trim();
  const paramTzOffset = searchParams.get('tzOffset');
  const paramTimezone = searchParams.get('timezone') || '';

  const matchedUrlCity =
    CITY_CATALOG.find((c) => c.coords === paramCoords) ||
    CITY_CATALOG.find(
      (c) => paramPlace && c.name.toLowerCase().includes(paramPlace.toLowerCase())
    ) ||
    null;

  const [formState, setFormState] = useState({
    name: paramName,
    gender: paramGender,
    language: paramLang,
    date: paramDate,
    time: paramTime,
    cityCoords: matchedUrlCity
      ? matchedUrlCity.coords
      : paramCoords
      ? 'custom'
      : CITY_CATALOG[0].coords,
    customPlace: !matchedUrlCity ? paramPlace : '',
    customLat: !matchedUrlCity && paramCoords ? paramCoords.split(',')[0] || '' : '',
    customLon: !matchedUrlCity && paramCoords ? paramCoords.split(',')[1] || '' : '',
    customTzOffset:
      paramTzOffset !== null && !Number.isNaN(Number(paramTzOffset))
        ? Number(paramTzOffset)
        : 330,
  });

  const [report, setReport] = useState<PremiumHoroscopeReport | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasUrlBirthParams = Boolean(paramName && paramDate && paramTime);
  const loading = submitting || (hasUrlBirthParams && !report && !error);

  const fetchReportFromApi = useCallback(
    async (payload: {
      name: string;
      gender: string;
      date: string;
      time: string;
      coordinates: string;
      place: string;
      timezone: string;
      tzOffset: number;
    }) => {
      setSubmitting(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          name: payload.name,
          gender: payload.gender,
          date: payload.date,
          time: payload.time,
          coordinates: payload.coordinates,
          place: payload.place,
          timezone: payload.timezone,
          tzOffset: String(payload.tzOffset),
        });
        const res = await fetch(`/api/astrology/full-report?${params.toString()}`);
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Failed to generate horoscope report');
        }
        setReport(json.data || json);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Unable to generate report.');
        setReport(null);
      } finally {
        setSubmitting(false);
      }
    },
    []
  );

  // Automatically fetch only when real birth details are provided in URL params
  useEffect(() => {
    if (!hasUrlBirthParams) return;
    let cancelled = false;

    const city =
      CITY_CATALOG.find((c) => c.coords === paramCoords) ||
      CITY_CATALOG.find(
        (c) => paramPlace && c.name.toLowerCase().includes(paramPlace.toLowerCase())
      ) ||
      null;

    const coordinates = paramCoords || city?.coords || CITY_CATALOG[0].coords;
    const place = paramPlace || city?.name || CITY_CATALOG[0].name;
    const tzOffset =
      paramTzOffset !== null && !Number.isNaN(Number(paramTzOffset))
        ? Number(paramTzOffset)
        : city?.tzOffsetMinutes ?? 330;
    const timezone = paramTimezone || city?.timezoneLabel || 'IST (UTC +05:30)';

    const params = new URLSearchParams({
      name: paramName,
      gender: paramGender,
      date: paramDate,
      time: paramTime,
      coordinates,
      place,
      timezone,
      tzOffset: String(tzOffset),
    });

    fetch(`/api/astrology/full-report?${params.toString()}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Failed to generate horoscope report');
        }
        return json.data || json;
      })
      .then((data: PremiumHoroscopeReport) => {
        if (!cancelled) {
          setReport(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to generate report.');
          setReport(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    hasUrlBirthParams,
    paramName,
    paramDate,
    paramTime,
    paramGender,
    paramCoords,
    paramPlace,
    paramTzOffset,
    paramTimezone,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.date || !formState.time) {
      setError('Please enter Full Name, Date of Birth, and Time of Birth.');
      return;
    }

    let coordinates = formState.cityCoords;
    let place = '';
    let timezone = 'IST (UTC +05:30)';
    let tzOffset = 330;

    if (formState.cityCoords === 'custom') {
      const lat = Number(formState.customLat);
      const lon = Number(formState.customLon);
      if (
        !formState.customPlace.trim() ||
        formState.customLat.trim() === '' ||
        formState.customLon.trim() === '' ||
        Number.isNaN(lat) ||
        Number.isNaN(lon) ||
        lat < -90 ||
        lat > 90 ||
        lon < -180 ||
        lon > 180
      ) {
        setError('Please enter a valid city name, latitude (-90 to 90), and longitude (-180 to 180).');
        return;
      }
      coordinates = `${lat.toFixed(4)},${lon.toFixed(4)}`;
      place = formState.customPlace.trim();
      tzOffset = formState.customTzOffset;
      timezone =
        TIMEZONE_OPTIONS.find((t) => t.offset === tzOffset)?.label || 'IST (UTC +05:30)';
    } else {
      const city =
        CITY_CATALOG.find((c) => c.coords === formState.cityCoords) || CITY_CATALOG[0];
      coordinates = city.coords;
      place = city.name;
      timezone = city.timezoneLabel;
      tzOffset = city.tzOffsetMinutes;
    }

    const query = new URLSearchParams({
      name: formState.name.trim(),
      gender: formState.gender,
      lang: formState.language,
      date: formState.date,
      time: formState.time,
      coordinates,
      place,
      timezone,
      tzOffset: String(tzOffset),
    });

    router.replace(`/astrology/report?${query.toString()}`, { scroll: false });

    await fetchReportFromApi({
      name: formState.name.trim(),
      gender: formState.gender,
      date: formState.date,
      time: formState.time,
      coordinates,
      place,
      timezone,
      tzOffset,
    });
  };

  return (
    <div style={{ backgroundColor: '#f6f2ea', minHeight: '100vh', padding: '32px 16px 64px' }}>
      <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '20px',
          }}
          data-html2canvas-ignore="true"
        >
          <Link
            href="/astrology/instant-report"
            className="btn btn-outline"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '12.5px',
              padding: '9px 15px',
              backgroundColor: '#ffffff',
            }}
          >
            <ArrowLeft size={14} /> Back to Instant Report
          </Link>
        </div>

        {loading ? (
          <div
            key="report-loading"
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e5dec9',
              borderRadius: '14px',
              padding: '64px 24px',
              textAlign: 'center',
            }}
          >
            <Loader2
              size={40}
              style={{
                color: '#b5843c',
                margin: '0 auto 14px',
                animation: 'spin 1s linear infinite',
              }}
            />
            <h2 style={{ fontSize: '22px', marginBottom: '8px' }}>
              Generating Personalized Vedic Horoscope...
            </h2>
            <p style={{ color: '#6b5e4c', fontSize: '14px' }}>
              Computing birth chart, planetary positions, 12 houses, Yogas, Doshas, Vimshottari
              Dasha, transits, and Panchang from the provided details.
            </p>
          </div>
        ) : report ? (
          <PremiumHoroscopeReportView
            key={`report-view-${formState.language}`}
            report={report}
            initialLanguage={formState.language}
            showEditButton
            onEditDetails={() => {
              setReport(null);
              router.replace('/astrology/report', { scroll: false });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <div
            key="report-form"
            style={{
              maxWidth: '720px',
              margin: '0 auto',
              backgroundColor: '#ffffff',
              borderTop: '4px solid #b5843c',
              borderRight: '1px solid #e5dec9',
              borderBottom: '1px solid #e5dec9',
              borderLeft: '1px solid #e5dec9',
              borderRadius: '14px',
              padding: '32px',
              boxShadow: '0 8px 28px rgba(44, 36, 27, 0.06)',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: '26px' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '1.8px',
                  color: '#9c6c26',
                  marginBottom: '8px',
                }}
              >
                <Sparkles size={15} /> Dynamic Vedic Horoscope Generator
              </div>
              <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>
                Enter Birth Details to Generate Report
              </h1>
              <p style={{ fontSize: '14px', color: '#6b5e4c' }}>
                No static or hardcoded chart is shown. Enter exact birth details below to compute
                and download your personalized 10-chapter Punyam Vedic Horoscope Report.
              </p>
            </div>

            {error && (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  marginBottom: '18px',
                  fontSize: '13.5px',
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#5c5346', marginBottom: '6px' }}>
                  Full Name *
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User size={18} style={{ position: 'absolute', left: '13px', color: '#9c6c26' }} />
                  <input
                    type="text"
                    required
                    placeholder="Enter full name"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    style={{ width: '100%', padding: '12px 14px 12px 40px', borderRadius: '8px', border: '1px solid #d9cfb8', fontSize: '15px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#5c5346', marginBottom: '6px' }}>
                    Date of Birth *
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Calendar size={18} style={{ position: 'absolute', left: '13px', color: '#9c6c26' }} />
                    <input
                      type="date"
                      required
                      value={formState.date}
                      onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                      style={{ width: '100%', padding: '12px 14px 12px 40px', borderRadius: '8px', border: '1px solid #d9cfb8', fontSize: '15px' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#5c5346', marginBottom: '6px' }}>
                    Time of Birth *
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Clock size={18} style={{ position: 'absolute', left: '13px', color: '#9c6c26' }} />
                    <input
                      type="time"
                      required
                      value={formState.time}
                      onChange={(e) => setFormState({ ...formState, time: e.target.value })}
                      style={{ width: '100%', padding: '12px 14px 12px 40px', borderRadius: '8px', border: '1px solid #d9cfb8', fontSize: '15px' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#5c5346', marginBottom: '6px' }}>
                    Gender
                  </label>
                  <select
                    value={formState.gender}
                    onChange={(e) => setFormState({ ...formState, gender: e.target.value })}
                    style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #d9cfb8', fontSize: '15px', backgroundColor: '#fff' }}
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#5c5346', marginBottom: '6px' }}>
                    Report Language / ഭാഷ
                  </label>
                  <select
                    value={formState.language}
                    onChange={(e) =>
                      setFormState({ ...formState, language: e.target.value as ReportLanguage })
                    }
                    style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #d9cfb8', fontSize: '15px', backgroundColor: '#fff' }}
                  >
                    <option value="en">English</option>
                    <option value="ml">മലയാളം (Malayalam)</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#5c5346', marginBottom: '6px' }}>
                  Place of Birth *
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <MapPin size={18} style={{ position: 'absolute', left: '13px', color: '#9c6c26' }} />
                  <select
                    value={formState.cityCoords}
                    onChange={(e) => setFormState({ ...formState, cityCoords: e.target.value })}
                    style={{ width: '100%', padding: '12px 14px 12px 40px', borderRadius: '8px', border: '1px solid #d9cfb8', fontSize: '15px', backgroundColor: '#fff' }}
                  >
                    {CITY_CATALOG.map((c) => (
                      <option key={c.name} value={c.coords}>
                        {c.name} ({c.timezoneLabel})
                      </option>
                    ))}
                    <option value="custom">Other / Custom Location (Enter Coordinates)</option>
                  </select>
                </div>
              </div>

              {formState.cityCoords === 'custom' && (
                <div
                  style={{
                    backgroundColor: '#faf6f0',
                    border: '1px solid #e5dec9',
                    borderRadius: '8px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, textTransform: 'uppercase', color: '#5c5346', marginBottom: '5px' }}>
                      Custom Place Name *
                    </label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Globe size={16} style={{ position: 'absolute', left: '12px', color: '#9c6c26' }} />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Thrissur, Kerala"
                        value={formState.customPlace}
                        onChange={(e) => setFormState({ ...formState, customPlace: e.target.value })}
                        style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '6px', border: '1px solid #d9cfb8', fontSize: '14px' }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, textTransform: 'uppercase', color: '#5c5346', marginBottom: '5px' }}>
                        Latitude *
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        required
                        placeholder="10.5276"
                        value={formState.customLat}
                        onChange={(e) => setFormState({ ...formState, customLat: e.target.value })}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #d9cfb8', fontSize: '14px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, textTransform: 'uppercase', color: '#5c5346', marginBottom: '5px' }}>
                        Longitude *
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        required
                        placeholder="76.2144"
                        value={formState.customLon}
                        onChange={(e) => setFormState({ ...formState, customLon: e.target.value })}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #d9cfb8', fontSize: '14px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, textTransform: 'uppercase', color: '#5c5346', marginBottom: '5px' }}>
                        Time Zone
                      </label>
                      <select
                        value={formState.customTzOffset}
                        onChange={(e) =>
                          setFormState({ ...formState, customTzOffset: Number(e.target.value) })
                        }
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #d9cfb8', fontSize: '14px', backgroundColor: '#fff' }}
                      >
                        {TIMEZONE_OPTIONS.map((tz) => (
                          <option key={tz.label} value={tz.offset}>
                            {tz.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '15px',
                  fontSize: '14.5px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  marginTop: '6px',
                }}
              >
                Generate Horoscope Report <ArrowRight size={17} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HoroscopeReportPage() {
  return (
    <Suspense
      fallback={
        <div className="container section-padding text-center" style={{ color: '#8a785f' }}>
          Loading Horoscope Report Generator...
        </div>
      }
    >
      <HoroscopeReportContent />
    </Suspense>
  );
}
