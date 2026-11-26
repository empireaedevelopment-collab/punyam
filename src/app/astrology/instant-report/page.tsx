"use client";

import { useState } from 'react';
import {
  Sparkles,
  MapPin,
  Calendar,
  Clock,
  Loader2,
  ArrowRight,
  User,
  Mail,
  Phone,
  FileText,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import {
  CITY_CATALOG,
  type PremiumHoroscopeReport,
} from '../../../lib/vedic-astrology';
import type { ReportLanguage } from '../../../lib/vedic-malayalam';
import PremiumHoroscopeReportView from '../../../components/astrology/PremiumHoroscopeReport';
import styles from './instant.module.css';

interface RazorpayFailureResponse {
  error: { description: string };
}

interface RazorpayInstance {
  on: (event: string, handler: (response: RazorpayFailureResponse) => void) => void;
  open: () => void;
}

type WindowWithRazorpay = Window & {
  Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
};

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

const INCLUDED_CHAPTERS = [
  'Gold-themed Cover Page with Unique Report ID & Verification QR Code',
  'North & South Indian Interactive Birth Charts (Janma Kundli)',
  'Basic Horoscope Summary & 12-Point Detailed Cosmological Profile',
  'Complete 9-Graha Sidereal Planetary Positions Table',
  'All 12 Houses (Bhava) Analysis, Detected Yogas & Explained Doshas',
  'Career, Finance, Relationships, Family, Health & Education Overviews',
  'Vimshottari Mahadasha & Antardasha Timeline + Remaining Periods',
  'Current Planetary Transits, Favourable Elements & Report-Day Panchang',
];

export default function InstantReportPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: 'male',
    language: 'en' as ReportLanguage,
    date: '',
    time: '',
    city: CITY_CATALOG[0].coords,
    customPlace: '',
    customLat: '',
    customLon: '',
    customTzOffset: 330,
  });

  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<PremiumHoroscopeReport | null>(null);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isCustomCity = formData.city === 'custom';
  const selectedCity =
    CITY_CATALOG.find((c) => c.coords === formData.city) || CITY_CATALOG[0];

  const resolveLocation = () => {
    if (!isCustomCity) {
      return {
        place: selectedCity.name,
        coordinates: selectedCity.coords,
        timezoneLabel: selectedCity.timezoneLabel,
        tzOffsetMinutes: selectedCity.tzOffsetMinutes,
      };
    }
    const lat = Number(formData.customLat);
    const lon = Number(formData.customLon);
    if (
      !formData.customPlace.trim() ||
      formData.customLat.trim() === '' ||
      formData.customLon.trim() === '' ||
      Number.isNaN(lat) ||
      Number.isNaN(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return null;
    }
    const tzOption =
      TIMEZONE_OPTIONS.find((t) => t.offset === formData.customTzOffset) ||
      TIMEZONE_OPTIONS[0];
    return {
      place: formData.customPlace.trim(),
      coordinates: `${lat.toFixed(4)},${lon.toFixed(4)}`,
      timezoneLabel: tzOption.label,
      tzOffsetMinutes: tzOption.offset,
    };
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as WindowWithRazorpay).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const fetchFullReport = async () => {
    const loc = resolveLocation();
    if (!loc) {
      setError('Please enter a valid custom city name, latitude (-90 to 90), and longitude (-180 to 180).');
      setLoading(false);
      return;
    }

    try {
      const params = new URLSearchParams({
        name: formData.name.trim(),
        gender: formData.gender,
        date: formData.date,
        time: formData.time,
        coordinates: loc.coordinates,
        place: loc.place,
        timezone: loc.timezoneLabel,
        tzOffset: String(loc.tzOffsetMinutes),
      });

      const res = await fetch(`/api/astrology/full-report?${params.toString()}`);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || 'Failed to generate horoscope report');
      }

      setReport(json.data || json);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred while generating your report.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.date || !formData.time) {
      setError('Please enter your Full Name, Date of Birth, and Time of Birth.');
      return;
    }
    if (!resolveLocation()) {
      setError('Please enter a valid custom city name, latitude (-90 to 90), and longitude (-180 to 180).');
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms & Conditions to proceed.');
      return;
    }

    setLoading(true);
    setError(null);
    setPreviewNotice(null);

    const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const isRazorpayConfigured =
      Boolean(razorpayKey) && !razorpayKey!.includes('xxxx');

    if (!isRazorpayConfigured) {
      setPreviewNotice(
        'Local Mode: Razorpay payment keys are not configured in .env.local, so your personalized report has been generated directly from the birth details you entered.'
      );
      await fetchFullReport();
      return;
    }

    try {
      const amount = 299 * 1.18;
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, bookingId: `ASTRO_${Date.now()}` }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || 'Failed to create order');
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error('Failed to load Razorpay. Please check your connection.');
      }

      const options = {
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Punyam Astrology',
        description: 'Punyam Premium Vedic Horoscope Report',
        order_id: orderData.orderId,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: '#B5843C' },
        handler: async () => {
          await fetchFullReport();
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const RazorpayCtor = (window as WindowWithRazorpay).Razorpay;
      if (!RazorpayCtor) {
        throw new Error('Razorpay checkout failed to initialize.');
      }
      const rzp = new RazorpayCtor(options);
      rzp.on('payment.failed', (response: RazorpayFailureResponse) => {
        setError(`Payment failed: ${response.error.description}`);
        setLoading(false);
      });
      rzp.open();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to initiate payment.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="container section-padding">
      <div className={`text-center ${styles.heroSection}`} data-html2canvas-ignore="true">
        <div className={styles.subtitle}>
          <span className={styles.line}></span>
          <Sparkles size={16} />
          INSTANT ASTRO REPORT
          <span className={styles.line}></span>
        </div>
        <h1 className={styles.title}>Punyam Premium Vedic Horoscope</h1>
        <p className={styles.description}>
          Enter your exact birth details below to dynamically calculate your 10-chapter Janma Kundli,
          planetary positions, Vimshottari Dasha, Yogas, Dosha analysis, transits, and downloadable PDF report.
        </p>
      </div>

      {report && !loading ? (
        <div>
          {previewNotice && (
            <div
              data-html2canvas-ignore="true"
              style={{
                maxWidth: '1040px',
                margin: '0 auto 16px',
                padding: '12px 16px',
                borderRadius: '8px',
                backgroundColor: '#fdf8ec',
                border: '1px solid #e5d2a7',
                color: '#7c561d',
                fontSize: '13px',
              }}
            >
              {previewNotice}
            </div>
          )}
          <PremiumHoroscopeReportView
            report={report}
            initialLanguage={formData.language}
            showEditButton
            onEditDetails={() => {
              setReport(null);
              setPreviewNotice(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      ) : (
        <div className="grid-2">
          {/* Birth Details Form */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>
              <FileText className={styles.cardTitleIcon} size={26} /> Enter Birth Details
            </h2>
            <form onSubmit={handleGenerateReport}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Full Name</label>
                <div className={styles.inputWrapper}>
                  <User className={styles.inputIcon} size={20} />
                  <input
                    type="text"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={styles.input}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Email Address</label>
                  <div className={styles.inputWrapper}>
                    <Mail className={styles.inputIcon} size={20} />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={styles.input}
                      required
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Phone Number</label>
                  <div className={styles.inputWrapper}>
                    <Phone className={styles.inputIcon} size={20} />
                    <input
                      type="tel"
                      placeholder="+91 9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={styles.input}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Gender</label>
                <div className={styles.selectGroup}>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={formData.gender === 'male'}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    />
                    Male
                  </label>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={formData.gender === 'female'}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    />
                    Female
                  </label>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="gender"
                      value="other"
                      checked={formData.gender === 'other'}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    />
                    Other
                  </label>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Report Language / റിപ്പോർട്ട് ഭാഷ</label>
                <div className={styles.selectGroup}>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="language"
                      value="en"
                      checked={formData.language === 'en'}
                      onChange={() => setFormData({ ...formData, language: 'en' })}
                    />
                    English
                  </label>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="language"
                      value="ml"
                      checked={formData.language === 'ml'}
                      onChange={() => setFormData({ ...formData, language: 'ml' })}
                    />
                    മലയാളം (Malayalam)
                  </label>
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Date of Birth</label>
                  <div className={styles.inputWrapper}>
                    <Calendar className={styles.inputIcon} size={20} />
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className={styles.input}
                      required
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Time of Birth</label>
                  <div className={styles.inputWrapper}>
                    <Clock className={styles.inputIcon} size={20} />
                    <input
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className={styles.input}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Place of Birth</label>
                <div className={styles.inputWrapper}>
                  <MapPin className={styles.inputIcon} size={20} />
                  <select
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className={styles.input}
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

              {isCustomCity && (
                <div
                  style={{
                    backgroundColor: '#faf6f0',
                    border: '1px solid #e5dec9',
                    borderRadius: '8px',
                    padding: '14px',
                    marginBottom: '20px',
                  }}
                >
                  <div className={styles.formGroup} style={{ marginBottom: '12px' }}>
                    <label className={styles.label}>Custom City / Town Name</label>
                    <div className={styles.inputWrapper}>
                      <Globe className={styles.inputIcon} size={18} />
                      <input
                        type="text"
                        placeholder="e.g. Guruvayur, Kerala"
                        value={formData.customPlace}
                        onChange={(e) => setFormData({ ...formData, customPlace: e.target.value })}
                        className={styles.input}
                        required
                      />
                    </div>
                  </div>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup} style={{ marginBottom: '12px' }}>
                      <label className={styles.label}>Latitude</label>
                      <input
                        type="number"
                        step="0.0001"
                        placeholder="e.g. 10.5945"
                        value={formData.customLat}
                        onChange={(e) => setFormData({ ...formData, customLat: e.target.value })}
                        className={styles.input}
                        style={{ paddingLeft: '14px' }}
                        required
                      />
                    </div>
                    <div className={styles.formGroup} style={{ marginBottom: '12px' }}>
                      <label className={styles.label}>Longitude</label>
                      <input
                        type="number"
                        step="0.0001"
                        placeholder="e.g. 76.0365"
                        value={formData.customLon}
                        onChange={(e) => setFormData({ ...formData, customLon: e.target.value })}
                        className={styles.input}
                        style={{ paddingLeft: '14px' }}
                        required
                      />
                    </div>
                  </div>
                  <div className={styles.formGroup} style={{ marginBottom: 0 }}>
                    <label className={styles.label}>Time Zone</label>
                    <select
                      value={formData.customTzOffset}
                      onChange={(e) =>
                        setFormData({ ...formData, customTzOffset: Number(e.target.value) })
                      }
                      className={styles.input}
                      style={{ paddingLeft: '14px' }}
                    >
                      {TIMEZONE_OPTIONS.map((tz) => (
                        <option key={tz.label} value={tz.offset}>
                          {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div
                className={styles.formGroup}
                style={{
                  marginTop: '10px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  marginBottom: '20px',
                }}
              >
                <input
                  type="checkbox"
                  id="terms"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  style={{ marginTop: '4px', accentColor: 'var(--primary-color)' }}
                />
                <label htmlFor="terms" style={{ fontSize: '13px', color: '#666', cursor: 'pointer' }}>
                  I agree to the Terms &amp; Conditions and understand that this report is dynamically
                  generated from my birth details for traditional astrological guidance.
                </label>
              </div>

              {error && (
                <div className={styles.errorState} style={{ marginBottom: '16px', padding: '14px' }}>
                  <p style={{ fontWeight: 600, marginBottom: '4px' }}>Unable to Proceed</p>
                  <p style={{ fontSize: '13.5px' }}>{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`btn btn-primary ${styles.submitBtn}`}
                style={{ opacity: loading ? 0.7 : 1, width: '100%' }}
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className={styles.spin} /> Calculating Personalized Kundli...
                  </>
                ) : (
                  <>
                    Generate Personalized Report - ₹299 + GST <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Overview Card */}
          <div className={`${styles.card} ${styles.resultsArea}`}>
            {loading ? (
              <div className={styles.emptyState}>
                <Loader2
                  size={44}
                  className={`${styles.emptyIcon} ${styles.spin}`}
                  style={{ color: 'var(--primary-color)' }}
                />
                <h3 style={{ fontSize: '20px', color: '#2c241b', marginBottom: '8px' }}>
                  Calculating Your Janma Kundli...
                </h3>
                <p style={{ maxWidth: '340px', fontSize: '14px' }}>
                  Computing sidereal planetary longitudes, North &amp; South Indian charts,
                  Vimshottari Dasha, Yogas, Doshas, transits, and today&apos;s Panchang from your
                  exact birth details.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '18px',
                    paddingBottom: '14px',
                    borderBottom: '1px solid #e7decb',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo.png"
                    alt="Punyam"
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      border: '2px solid #c19b63',
                    }}
                  />
                  <div>
                    <div
                      style={{
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        letterSpacing: '1.6px',
                        color: '#9c6c26',
                        fontWeight: 700,
                      }}
                    >
                      10-Chapter Dynamic Gold Edition
                    </div>
                    <h3 style={{ fontSize: '20px', color: '#2c241b', margin: 0 }}>
                      Calculated Live From Your Birth Chart
                    </h3>
                  </div>
                </div>

                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: '0 0 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {INCLUDED_CHAPTERS.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        fontSize: '14px',
                        color: '#4a4238',
                        lineHeight: 1.5,
                      }}
                    >
                      <CheckCircle2
                        size={17}
                        style={{ color: '#b5843c', flexShrink: 0, marginTop: '2px' }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div
                  style={{
                    marginTop: 'auto',
                    backgroundColor: '#fffdf9',
                    border: '1px solid #e5d4b3',
                    borderRadius: '10px',
                    padding: '16px 18px',
                    fontSize: '13.5px',
                    color: '#5c5346',
                    lineHeight: 1.6,
                  }}
                >
                  <strong style={{ color: '#9c6c26', display: 'block', marginBottom: '4px' }}>
                    100% Dynamic Calculation
                  </strong>
                  Every chart placement, planetary degree, 12-house interpretation, Yoga, Dosha,
                  Vimshottari Dasha timeline, transit table, and PDF download is computed freshly
                  from the exact Name, Date, Time, and Birth Coordinates you enter on the left.
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
