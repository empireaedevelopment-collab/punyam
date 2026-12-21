'use client';

import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Globe,
  Languages,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { CITY_CATALOG } from '../../lib/vedic-astrology';
import type { ReportLanguage } from '../../lib/vedic-malayalam';
import styles from './InstantReportRedesign.module.css';

interface SubmittedDetails {
  name: string;
  email: string;
  phone: string;
  gender: 'male' | 'female' | 'other';
  language: ReportLanguage;
  date: string;
  time: string;
  place: string;
  coordinates: string;
  timezoneLabel: string;
}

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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function InstantReportForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: 'male' as 'male' | 'female' | 'other',
    language: 'en' as ReportLanguage,
    date: '',
    time: '',
    city: CITY_CATALOG[0].coords,
    customPlace: '',
    customLat: '',
    customLon: '',
    customTzOffset: 330,
  });

  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedDetails | null>(null);

  const isCustomCity = formData.city === 'custom';
  const selectedCity =
    CITY_CATALOG.find((c) => c.coords === formData.city) || CITY_CATALOG[0];

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();

    if (name.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (!formData.date) {
      setError('Please select your date of birth.');
      return;
    }
    if (!formData.time) {
      setError('Please enter your time of birth.');
      return;
    }

    let place = selectedCity.name;
    let coordinates = selectedCity.coords;
    let timezoneLabel = selectedCity.timezoneLabel;

    if (isCustomCity) {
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
        setError(
          'Please enter a valid birth location name, latitude (-90 to 90), and longitude (-180 to 180).'
        );
        return;
      }
      const tzOption =
        TIMEZONE_OPTIONS.find((t) => t.offset === formData.customTzOffset) ||
        TIMEZONE_OPTIONS[0];
      place = formData.customPlace.trim();
      coordinates = `${lat.toFixed(4)},${lon.toFixed(4)}`;
      timezoneLabel = tzOption.label;
    }

    setSubmitted({
      name,
      email,
      phone,
      gender: formData.gender,
      language: formData.language,
      date: formData.date,
      time: formData.time,
      place,
      coordinates,
      timezoneLabel,
    });
  };

  return (
    <div id="instant-report-form" className={styles.formShell}>
      {/* Left Guidance Panel */}
      <aside className={styles.formAside} aria-label="Form guidance">
        <div className={styles.asideEmblem} aria-hidden="true">
          <Compass size={24} strokeWidth={1.7} />
        </div>
        <h2 className={styles.asideTitle}>Your Birth Details</h2>
        <p className={styles.asideDesc}>
          Share your contact information, accurate birth details, and preferred language in one
          simple form.
        </p>

        <ul className={styles.asideList}>
          <li className={styles.asideItem}>
            <span className={styles.asideItemNum} aria-hidden="true">
              1
            </span>
            <div>
              <span className={styles.asideItemTitle}>Personal Information</span>
              <span className={styles.asideItemText}>
                Name, email, phone number, and gender.
              </span>
            </div>
          </li>
          <li className={styles.asideItem}>
            <span className={styles.asideItemNum} aria-hidden="true">
              2
            </span>
            <div>
              <span className={styles.asideItemTitle}>Date, Time &amp; Place</span>
              <span className={styles.asideItemText}>
                Choose a listed city or enter custom coordinates.
              </span>
            </div>
          </li>
          <li className={styles.asideItem}>
            <span className={styles.asideItemNum} aria-hidden="true">
              3
            </span>
            <div>
              <span className={styles.asideItemTitle}>Preferred Language</span>
              <span className={styles.asideItemText}>
                Select English or മലയാളം (Malayalam).
              </span>
            </div>
          </li>
        </ul>

        <div className={styles.asideNote}>
          <ShieldCheck size={17} className={styles.asideNoteIcon} aria-hidden="true" />
          <span>
            This form validates and displays your entered details cleanly without generating mock
            reports or taking payment.
          </span>
        </div>
      </aside>

      {/* Right Form Panel */}
      <div className={styles.formPanel}>
        <div className={styles.formPanelHeader}>
          <h3 className={styles.formPanelTitle}>
            {submitted ? 'Details Summary' : 'Enter Birth Details'}
          </h3>
          <p className={styles.formPanelSubtitle}>
            {submitted
              ? 'Review the information you submitted below.'
              : 'All fields marked with * are required.'}
          </p>
        </div>

        {submitted ? (
          <div>
            <div role="status" className={styles.successBox}>
              <CheckCircle2 size={20} aria-hidden="true" />
              <span>Your birth details have been captured.</span>
            </div>

            <dl className={styles.summaryGrid}>
              <div className={styles.summaryItem}>
                <dt>Full Name</dt>
                <dd>{submitted.name}</dd>
              </div>
              <div className={styles.summaryItem}>
                <dt>Email Address</dt>
                <dd>{submitted.email}</dd>
              </div>
              <div className={styles.summaryItem}>
                <dt>Phone Number</dt>
                <dd>{submitted.phone}</dd>
              </div>
              <div className={styles.summaryItem}>
                <dt>Gender</dt>
                <dd style={{ textTransform: 'capitalize' }}>{submitted.gender}</dd>
              </div>
              <div className={styles.summaryItem}>
                <dt>Date of Birth</dt>
                <dd>{submitted.date}</dd>
              </div>
              <div className={styles.summaryItem}>
                <dt>Time of Birth</dt>
                <dd>{submitted.time}</dd>
              </div>
              <div className={styles.summaryItem}>
                <dt>Place of Birth</dt>
                <dd>{submitted.place}</dd>
                <dd className={styles.summarySub}>{submitted.timezoneLabel}</dd>
              </div>
              <div className={styles.summaryItem}>
                <dt>Preferred Language</dt>
                <dd>{submitted.language === 'ml' ? 'മലയാളം (Malayalam)' : 'English'}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setSubmitted(null)}
              className={styles.editBtn}
            >
              Edit Birth Details
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            {/* 01 Personal Information */}
            <div className={styles.formSection}>
              <div className={styles.formSectionLabel}>01 · Personal Information</div>

              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="ir-name">
                  Full Name *
                </label>
                <div className={styles.inputWrap}>
                  <User className={styles.inputIcon} size={17} aria-hidden="true" />
                  <input
                    id="ir-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={styles.input}
                    required
                  />
                </div>
              </div>

              <div className={styles.fieldGrid2}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="ir-email">
                    Email Address *
                  </label>
                  <div className={styles.inputWrap}>
                    <Mail className={styles.inputIcon} size={17} aria-hidden="true" />
                    <input
                      id="ir-email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={styles.input}
                      required
                    />
                  </div>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="ir-phone">
                    Phone Number *
                  </label>
                  <div className={styles.inputWrap}>
                    <Phone className={styles.inputIcon} size={17} aria-hidden="true" />
                    <input
                      id="ir-phone"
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

              <div className={`${styles.fieldGroup} ${styles.fieldGroupLast}`}>
                <span className={styles.label}>Gender *</span>
                <div className={styles.choiceRow3}>
                  {(['male', 'female', 'other'] as const).map((option) => {
                    const active = formData.gender === option;
                    return (
                      <label
                        key={option}
                        className={`${styles.choiceOption} ${active ? styles.choiceOptionActive : ''}`}
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={option}
                          checked={active}
                          onChange={() => setFormData({ ...formData, gender: option })}
                          className={styles.hiddenRadio}
                        />
                        <span style={{ textTransform: 'capitalize' }}>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 02 Birth Information */}
            <div className={styles.formSection}>
              <div className={styles.formSectionLabel}>02 · Birth Information</div>

              <div className={styles.fieldGrid2}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="ir-dob">
                    Date of Birth *
                  </label>
                  <div className={styles.inputWrap}>
                    <Calendar className={styles.inputIcon} size={17} aria-hidden="true" />
                    <input
                      id="ir-dob"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className={styles.input}
                      required
                    />
                  </div>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="ir-time">
                    Time of Birth *
                  </label>
                  <div className={styles.inputWrap}>
                    <Clock className={styles.inputIcon} size={17} aria-hidden="true" />
                    <input
                      id="ir-time"
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className={styles.input}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className={`${styles.fieldGroup} ${styles.fieldGroupLast}`}>
                <label className={styles.label} htmlFor="ir-place">
                  Birth Location (Place of Birth) *
                </label>
                <div className={styles.inputWrap}>
                  <MapPin className={styles.inputIcon} size={17} aria-hidden="true" />
                  <select
                    id="ir-place"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className={styles.select}
                  >
                    {CITY_CATALOG.map((c) => (
                      <option key={c.name} value={c.coords}>
                        {c.name} ({c.timezoneLabel})
                      </option>
                    ))}
                    <option value="custom">Other / Custom Location</option>
                  </select>
                </div>

                {isCustomCity && (
                  <div className={styles.customLocBox}>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="ir-custom-place">
                        City / Town Name *
                      </label>
                      <div className={styles.inputWrap}>
                        <Globe className={styles.inputIcon} size={17} aria-hidden="true" />
                        <input
                          id="ir-custom-place"
                          type="text"
                          placeholder="e.g. Guruvayur, Kerala"
                          value={formData.customPlace}
                          onChange={(e) =>
                            setFormData({ ...formData, customPlace: e.target.value })
                          }
                          className={styles.input}
                          required
                        />
                      </div>
                    </div>

                    <div className={styles.fieldGrid2}>
                      <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="ir-custom-lat">
                          Latitude *
                        </label>
                        <input
                          id="ir-custom-lat"
                          type="number"
                          step="0.0001"
                          placeholder="10.5945"
                          value={formData.customLat}
                          onChange={(e) =>
                            setFormData({ ...formData, customLat: e.target.value })
                          }
                          className={`${styles.input} ${styles.inputPlain}`}
                          required
                        />
                      </div>

                      <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="ir-custom-lon">
                          Longitude *
                        </label>
                        <input
                          id="ir-custom-lon"
                          type="number"
                          step="0.0001"
                          placeholder="76.0365"
                          value={formData.customLon}
                          onChange={(e) =>
                            setFormData({ ...formData, customLon: e.target.value })
                          }
                          className={`${styles.input} ${styles.inputPlain}`}
                          required
                        />
                      </div>
                    </div>

                    <div className={`${styles.fieldGroup} ${styles.fieldGroupLast}`}>
                      <label className={styles.label} htmlFor="ir-custom-tz">
                        Time Zone
                      </label>
                      <select
                        id="ir-custom-tz"
                        value={formData.customTzOffset}
                        onChange={(e) =>
                          setFormData({ ...formData, customTzOffset: Number(e.target.value) })
                        }
                        className={`${styles.select} ${styles.inputPlain}`}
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
              </div>
            </div>

            {/* 03 Language */}
            <div className={styles.formSectionLast}>
              <div
                className={styles.formSectionLabel}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Languages size={14} aria-hidden="true" />
                <span>03 · Report Language / ഭാഷ</span>
              </div>

              <div className={styles.choiceRow2}>
                <label
                  className={`${styles.choiceOption} ${
                    formData.language === 'en' ? styles.choiceOptionActive : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="language"
                    value="en"
                    checked={formData.language === 'en'}
                    onChange={() => setFormData({ ...formData, language: 'en' })}
                    className={styles.hiddenRadio}
                  />
                  <span>English</span>
                </label>

                <label
                  className={`${styles.choiceOption} ${
                    formData.language === 'ml' ? styles.choiceOptionActive : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="language"
                    value="ml"
                    checked={formData.language === 'ml'}
                    onChange={() => setFormData({ ...formData, language: 'ml' })}
                    className={styles.hiddenRadio}
                  />
                  <span>മലയാളം (Malayalam)</span>
                </label>
              </div>
            </div>

            {error && (
              <div role="alert" className={styles.errorBanner}>
                {error}
              </div>
            )}

            <button type="submit" className={styles.submitBtn}>
              <span>Submit Birth Details</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
