"use client";

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  User,
  Compass,
  Star,
  ShieldAlert,
  Briefcase,
  Coins,
  Heart,
  Activity,
  BookOpen,
  Users,
  Clock,
  Sun,
  Calendar,
  Download,
  Printer,
  Share2,
  Edit3,
  Award,
  CheckCircle2,
  Info,
  Scale,
  ArrowRight,
  Loader2,
  Sunrise,
  Sunset,
  Languages,
} from 'lucide-react';
import type { PremiumHoroscopeReport } from '../../lib/vedic-astrology';
import {
  localizeHoroscopeReport,
  REPORT_UI_COPY,
  type ReportLanguage,
} from '../../lib/vedic-malayalam';
import { exportPremiumHoroscopePdf } from '../../lib/report-pdf-exporter';
import BirthChartSvg from './BirthChartSvg';
import QrCodeSvg from './QrCodeSvg';
import styles from './PremiumHoroscopeReport.module.css';

interface PremiumHoroscopeReportProps {
  report: PremiumHoroscopeReport;
  initialLanguage?: ReportLanguage;
  onEditDetails?: () => void;
  showEditButton?: boolean;
}

export default function PremiumHoroscopeReportView({
  report,
  initialLanguage = 'en',
  onEditDetails,
  showEditButton = false,
}: PremiumHoroscopeReportProps) {
  const [language, setLanguage] = useState<ReportLanguage>(initialLanguage);
  const [chartStyle, setChartStyle] = useState<'north' | 'south'>(
    initialLanguage === 'ml' ? 'south' : 'north'
  );
  const [activeChapter, setActiveChapter] = useState<string>('chapter-birth-chart');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const viewReport = useMemo(
    () => localizeHoroscopeReport(report, language),
    [report, language]
  );
  const copy = REPORT_UI_COPY[language];

  const handleLanguageSwitch = (nextLang: ReportLanguage) => {
    setLanguage(nextLang);
    if (nextLang === 'ml') {
      setChartStyle('south');
    }
  };

  const handleJump = (id: string) => {
    setActiveChapter(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      await exportPremiumHoroscopePdf(report, language);
    } catch (err) {
      console.error('Failed to generate PDF:', err);
      alert(
        language === 'ml'
          ? 'PDF തയ്യാറാക്കാൻ കഴിഞ്ഞില്ല. ദയവായി Print ബട്ടൺ ഉപയോഗിച്ച് Save as PDF തിരഞ്ഞെടുക്കുക.'
          : 'Unable to generate PDF in this browser. You can also click Print -> Save as PDF.'
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleShare = async () => {
    const shareText = `${copy.cover.title} (${viewReport.meta.reportId}) — ${viewReport.customer.name}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: copy.cover.title,
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // User cancelled share sheet
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${shareText} - ${window.location.href}`);
        alert(language === 'ml' ? 'റിപ്പോർട്ട് ലിങ്ക് കോപ്പി ചെയ്തു.' : 'Report link copied to clipboard.');
        return;
      } catch {
        // Fall through
      }
    }
    alert('Copy the page URL from your browser address bar to share this report.');
  };

  const getSeverityPillClass = (severity: 'clear' | 'mild' | 'present') => {
    if (severity === 'clear') return styles.pillGreen;
    if (severity === 'mild') return styles.pillAmber;
    return styles.pillRed;
  };

  const getTonePillClass = (tone: 'Supportive' | 'Balanced' | 'Mindful') => {
    if (tone === 'Supportive') return styles.pillGreen;
    if (tone === 'Mindful') return styles.pillAmber;
    return styles.pillGold;
  };

  const isPositiveDignity = (dignity: string) =>
    ['Exalted', 'Own Sign', 'ഉച്ചം', 'സ്വക്ഷേത്രം'].includes(dignity);

  const isNeutralDignity = (dignity: string) =>
    ['Active', 'Neutral', 'നേർഗതി', 'സമം'].includes(dignity);

  return (
    <div
      className={`${styles.wrapper} ${language === 'ml' ? styles.wrapperMalayalam : ''}`}
      lang={language}
    >
      {/* Interactive Top Toolbar (excluded from PDF) */}
      <div className={styles.actionBar} data-html2canvas-ignore="true">
        <div className={styles.actionGroup}>
          {showEditButton && onEditDetails && (
            <button type="button" onClick={onEditDetails} className={styles.actionBtnOutline}>
              <Edit3 size={15} /> {copy.actionBar.editDetails}
            </button>
          )}

          {/* Language Switcher: English | മലയാളം */}
          <div className={styles.chartToggle} role="group" aria-label="Report Language">
            <button
              type="button"
              onClick={() => handleLanguageSwitch('en')}
              className={`${styles.chartToggleBtn} ${language === 'en' ? styles.chartToggleBtnActive : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            >
              <Languages size={13} /> English
            </button>
            <button
              type="button"
              onClick={() => handleLanguageSwitch('ml')}
              className={`${styles.chartToggleBtn} ${language === 'ml' ? styles.chartToggleBtnActive : ''}`}
            >
              മലയാളം
            </button>
          </div>

          {/* Chart Style Switcher */}
          <div className={styles.chartToggle} role="group" aria-label="Birth Chart Style">
            <button
              type="button"
              onClick={() => setChartStyle('north')}
              className={`${styles.chartToggleBtn} ${chartStyle === 'north' ? styles.chartToggleBtnActive : ''}`}
            >
              {copy.actionBar.northChart}
            </button>
            <button
              type="button"
              onClick={() => setChartStyle('south')}
              className={`${styles.chartToggleBtn} ${chartStyle === 'south' ? styles.chartToggleBtnActive : ''}`}
            >
              {copy.actionBar.southChart}
            </button>
          </div>
        </div>

        <div className={styles.actionGroup}>
          <button type="button" onClick={handleShare} className={styles.actionBtnOutline}>
            <Share2 size={15} /> {copy.actionBar.share}
          </button>
          <button type="button" onClick={handlePrint} className={styles.actionBtnOutline}>
            <Printer size={15} /> {copy.actionBar.print}
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className={styles.actionBtnPrimary}
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 size={15} className={styles.spin} /> {copy.actionBar.preparingPdf}
              </>
            ) : (
              <>
                <Download size={15} /> {copy.actionBar.downloadPdf}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive 10-Chapter Quick Navigation Bar (excluded from PDF) */}
      <nav className={styles.chapterNav} aria-label="Horoscope Report Chapters" data-html2canvas-ignore="true">
        {copy.chapters.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => handleJump(ch.id)}
            className={`${styles.chapterPill} ${activeChapter === ch.id ? styles.chapterPillActive : ''}`}
          >
            <span className={styles.chapterPillNum}>{ch.num}.</span>
            <span>{ch.label}</span>
          </button>
        ))}
      </nav>

      {/* ====================================================================
          EXPORTABLE PREMIUM REPORT DOCUMENT
         ==================================================================== */}
      <article id="punyam-premium-report" className={styles.reportDocument}>
        {/* ==================== COVER PAGE ==================== */}
        <header className={styles.coverPage}>
          <div className={styles.coverFrameOuter}>
            <div className={styles.coverFrameInner}>
              {/* Top Header Bar: Logo Left + Brand Title + Report Stamp Right */}
              <div className={styles.coverHeaderBar}>
                <div className={styles.coverHeaderBrand}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo.png" alt="Punyam Logo" className={styles.coverHeaderLogo} />
                  <div className={styles.coverBrandText}>
                    <div className={styles.coverBrandEyebrow}>{copy.cover.eyebrow}</div>
                    <div className={styles.coverBrandTagline}>
                      {language === 'ml'
                        ? 'www.punyam.store • ആധികാരിക വേദ ജ്യോതിഷ പതിപ്പ്'
                        : 'www.punyam.store • Authentic Sidereal Jyotisha Edition'}
                    </div>
                  </div>
                </div>

                <div className={styles.coverHeaderStamp}>
                  <div className={styles.coverStampLabel}>{copy.cover.reportId}</div>
                  <div className={styles.coverStampValue}>{viewReport.meta.reportId}</div>
                  <div className={styles.coverStampDate}>{viewReport.meta.generatedDateFormatted}</div>
                </div>
              </div>

              <div className={styles.coverBody}>
                <div className={styles.coverOrnament}>
                  <span className={styles.coverOrnamentLine} />
                  <Sparkles size={16} color="#B5843C" />
                  <span className={styles.coverOrnamentLine} />
                </div>

                <h1 className={styles.coverTitle}>{copy.cover.title}</h1>
                <p className={styles.coverSubtitle}>{copy.cover.subtitle}</p>

                <div className={styles.coverPreparedBox}>
                  <div className={styles.coverPreparedTop}>
                    <div className={styles.coverPreparedLabel}>{copy.cover.preparedFor}</div>
                    <div className={styles.coverCustomerName}>
                      {(viewReport.customer.name || '').trim() ||
                        (language === 'ml' ? 'ജാതകൻ' : 'Valued Seeker')}
                    </div>
                  </div>
                  <div className={styles.coverBirthGrid}>
                    <div className={styles.coverBirthItem}>
                      <span className={styles.coverBirthItemLabel}>{copy.welcome.fields.dob}</span>
                      <span className={styles.coverBirthItemVal}>{viewReport.customer.dobFormatted}</span>
                    </div>
                    <div className={styles.coverBirthItem}>
                      <span className={styles.coverBirthItemLabel}>{copy.welcome.fields.tob}</span>
                      <span className={styles.coverBirthItemVal}>{viewReport.customer.tobFormatted}</span>
                    </div>
                    <div className={styles.coverBirthItem}>
                      <span className={styles.coverBirthItemLabel}>{copy.welcome.fields.place}</span>
                      <span className={styles.coverBirthItemVal}>{viewReport.customer.place}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.coverFooter}>
                <div className={styles.coverMetaGrid}>
                  <div>
                    <div className={styles.coverMetaLabel}>{copy.cover.generatedDate}</div>
                    <div className={styles.coverMetaValue}>{viewReport.meta.generatedDateFormatted}</div>
                  </div>
                  <div>
                    <div className={styles.coverMetaLabel}>{copy.cover.reportId}</div>
                    <div className={styles.coverMetaValue}>{viewReport.meta.reportId}</div>
                  </div>
                  <div>
                    <div className={styles.coverMetaLabel}>{copy.cover.ayanamsa}</div>
                    <div className={styles.coverMetaValue}>{viewReport.meta.ayanamsaName}</div>
                  </div>
                  <div>
                    <div className={styles.coverMetaLabel}>{copy.cover.engine}</div>
                    <div className={styles.coverMetaValue}>{viewReport.meta.dataSource}</div>
                  </div>
                </div>

                <div className={styles.coverQrBox}>
                  <QrCodeSvg value={viewReport.meta.verificationUrl} size={76} fgColor="#2C241B" bgColor="#FFFFFF" />
                  <div className={styles.coverQrText}>
                    <strong>{copy.cover.verifiedTitle}</strong>
                    {copy.cover.verifiedSub} {viewReport.meta.reportId}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ==================== WELCOME NOTE & CUSTOMER DETAILS ==================== */}
        <section className={`${styles.section} ${styles.pdfPageBreak}`}>
          <div className={`${styles.welcomeCard} ${styles.avoidBreak}`}>
            <h2 className={styles.welcomeTitle}>{copy.welcome.title}</h2>
            <p className={styles.bodyText}>{copy.welcome.paragraph(viewReport.customer.name)}</p>
            <div className={styles.welcomePoints}>
              {copy.welcome.points.map((pt, i) => (
                <div key={i} className={styles.welcomePoint}>
                  <CheckCircle2 size={15} className={styles.welcomeDot} />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>

          <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
            <User size={19} className={styles.subHeadingIcon} /> {copy.welcome.customerHeading}
          </h3>
          <div className={`${styles.grid4} ${styles.avoidBreak}`}>
            <div className={styles.infoCard}>
              <div className={styles.infoLabel}>{copy.welcome.fields.fullName}</div>
              <div className={styles.infoValue}>{viewReport.customer.name}</div>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoLabel}>{copy.welcome.fields.dob}</div>
              <div className={styles.infoValue}>{viewReport.customer.dobFormatted}</div>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoLabel}>{copy.welcome.fields.tob}</div>
              <div className={styles.infoValue}>{viewReport.customer.tobFormatted}</div>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoLabel}>{copy.welcome.fields.place}</div>
              <div className={styles.infoValue}>{viewReport.customer.place}</div>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoLabel}>{copy.welcome.fields.coords}</div>
              <div className={styles.infoValue}>{viewReport.customer.coordinatesDisplay}</div>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoLabel}>{copy.welcome.fields.timezone}</div>
              <div className={styles.infoValue}>{viewReport.customer.timezone}</div>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoLabel}>{copy.welcome.fields.gender}</div>
              <div className={styles.infoValue}>{viewReport.customer.gender}</div>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoLabel}>{copy.welcome.fields.genDate}</div>
              <div className={styles.infoValue}>{viewReport.customer.generationDateFormatted}</div>
            </div>
          </div>
        </section>

        {/* ==================== CHAPTER 1: YOUR BIRTH CHART ==================== */}
        <section id="chapter-birth-chart" className={styles.section}>
          <div className={styles.chapterHeader}>
            <div className={styles.chapterBadge}><Compass size={20} /></div>
            <div>
              <div className={styles.chapterEyebrow}>{copy.s1.eyebrow}</div>
              <h2 className={styles.chapterTitle}>{copy.s1.title}</h2>
            </div>
          </div>

          <div className={styles.avoidBreak}>
            <div className={styles.chartHeaderRow}>
              <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`} style={{ marginBottom: 0 }}>
                <Sparkles size={18} className={styles.subHeadingIcon} />
                {chartStyle === 'north' ? copy.s1.northTitle : copy.s1.southTitle}
              </h3>
              {!isGeneratingPdf && (
                <div className={styles.chartToggle} data-html2canvas-ignore="true">
                  <button
                    type="button"
                    onClick={() => setChartStyle('north')}
                    className={`${styles.chartToggleBtn} ${chartStyle === 'north' ? styles.chartToggleBtnActive : ''}`}
                  >
                    {copy.actionBar.northChart}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartStyle('south')}
                    className={`${styles.chartToggleBtn} ${chartStyle === 'south' ? styles.chartToggleBtnActive : ''}`}
                  >
                    {copy.actionBar.southChart}
                  </button>
                </div>
              )}
            </div>

            <div className={styles.chartShowcase}>
              <BirthChartSvg
                style={chartStyle}
                lang={language}
                ascendantSignIndex={viewReport.ascendant.signIndex}
                ascendantName={
                  language === 'ml'
                    ? viewReport.summary.ascendantVedic
                    : `${viewReport.summary.ascendantVedic} (${viewReport.summary.ascendant})`
                }
                moonSignName={
                  language === 'ml'
                    ? viewReport.summary.moonSignVedic
                    : `${viewReport.summary.moonSignVedic} (${viewReport.summary.moonSign})`
                }
                planets={viewReport.planets}
              />

              <div className={styles.chartInfoStack}>
                <div className={styles.infoCard}>
                  <div className={styles.infoLabel}>{copy.s1.lagnaLabel}</div>
                  <div className={styles.infoValue}>
                    {viewReport.summary.ascendantVedic} ({viewReport.summary.ascendant})
                  </div>
                  <div className={styles.infoSub}>
                    {copy.s1.lordPrefix}: {viewReport.summary.ascendantLord} &bull;{' '}
                    {viewReport.summary.ascendantDegree} &bull; {viewReport.ascendant.nakshatra} (
                    {copy.s1.summaryLabels.padaValue(viewReport.ascendant.pada)})
                  </div>
                </div>
                <div className={styles.infoCard}>
                  <div className={styles.infoLabel}>{copy.s1.moonLabel}</div>
                  <div className={styles.infoValue}>
                    {viewReport.summary.moonSignVedic} ({viewReport.summary.moonSign})
                  </div>
                  <div className={styles.infoSub}>
                    {copy.s1.lordPrefix}: {viewReport.summary.moonSignLord} &bull;{' '}
                    {copy.s1.birthStarPrefix}: {viewReport.summary.nakshatra} (
                    {copy.s1.summaryLabels.padaValue(viewReport.summary.nakshatraPada)})
                  </div>
                </div>
                <div className={styles.infoCard}>
                  <div className={styles.infoLabel}>{copy.s1.sunLabel}</div>
                  <div className={styles.infoValue}>
                    {viewReport.summary.sunSignVedic} ({viewReport.summary.sunSign})
                  </div>
                  <div className={styles.infoSub}>
                    {copy.s1.lordPrefix}: {viewReport.summary.sunSignLord} &bull;{' '}
                    {copy.s1.westernPrefix}: {viewReport.summary.westernZodiac}
                  </div>
                </div>
                <p className={styles.bodyText} style={{ fontSize: '13px', marginTop: '4px' }}>
                  {chartStyle === 'north' ? copy.s1.northExplain : copy.s1.southExplain}
                </p>
              </div>
            </div>
          </div>

          <div className={styles.avoidBreak}>
            <h3 className={styles.subHeading}>
              <Star size={18} className={styles.subHeadingIcon} /> {copy.s1.summaryHeading}
            </h3>
            <div className={styles.grid3}>
              <div className={styles.infoCard}>
                <div className={styles.infoLabel}>{copy.s1.summaryLabels.lagna}</div>
                <div className={styles.infoValue}>
                  {viewReport.summary.ascendantVedic} ({viewReport.summary.ascendant})
                </div>
                <div className={styles.infoSub}>
                  {copy.s1.lordPrefix}: {viewReport.summary.ascendantLord}
                </div>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.infoLabel}>{copy.s1.summaryLabels.moon}</div>
                <div className={styles.infoValue}>
                  {viewReport.summary.moonSignVedic} ({viewReport.summary.moonSign})
                </div>
                <div className={styles.infoSub}>
                  {copy.s1.lordPrefix}: {viewReport.summary.moonSignLord}
                </div>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.infoLabel}>{copy.s1.summaryLabels.sun}</div>
                <div className={styles.infoValue}>
                  {viewReport.summary.sunSignVedic} ({viewReport.summary.sunSign})
                </div>
                <div className={styles.infoSub}>
                  {copy.s1.westernPrefix}: {viewReport.summary.westernZodiac}
                </div>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.infoLabel}>{copy.s1.summaryLabels.nakshatra}</div>
                <div className={styles.infoValue}>{viewReport.summary.nakshatra}</div>
                <div className={styles.infoSub}>
                  {copy.s1.lordPrefix}: {viewReport.summary.nakshatraLord}
                </div>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.infoLabel}>{copy.s1.summaryLabels.pada}</div>
                <div className={styles.infoValue}>
                  {copy.s1.summaryLabels.padaValue(viewReport.summary.nakshatraPada)}
                </div>
                <div className={styles.infoSub}>
                  {copy.s1.summaryLabels.quarterValue(viewReport.summary.nakshatraPada)}
                </div>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.infoLabel}>{copy.s1.summaryLabels.tithi}</div>
                <div className={styles.infoValue}>{viewReport.summary.birthTithi}</div>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.infoLabel}>{copy.s1.summaryLabels.yoga}</div>
                <div className={styles.infoValue}>{viewReport.summary.birthYoga}</div>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.infoLabel}>{copy.s1.summaryLabels.karana}</div>
                <div className={styles.infoValue}>{viewReport.summary.birthKarana}</div>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.infoLabel}>{copy.s1.summaryLabels.weekday}</div>
                <div className={styles.infoValue}>{viewReport.summary.weekday}</div>
              </div>
            </div>
          </div>

          <div className={styles.avoidBreak}>
            <h3 className={styles.subHeading}>
              <Sparkles size={18} className={styles.subHeadingIcon} /> {copy.s1.cosmoHeading}
            </h3>
            <div className={styles.grid4}>
              {copy.s1.cosmoLabels.map(([label, key]) => (
                <div key={key} className={styles.infoCardWhite}>
                  <div className={styles.infoLabel}>{label}</div>
                  <div className={styles.infoValue} style={{ fontSize: '14.5px' }}>
                    {viewReport.cosmological[key]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== CHAPTER 2: PLANETARY POSITIONS ==================== */}
        <section id="chapter-planetary-positions" className={`${styles.section} ${styles.pdfPageBreak}`}>
          <div className={styles.chapterHeader}>
            <div className={styles.chapterBadge}><Star size={20} /></div>
            <div>
              <div className={styles.chapterEyebrow}>{copy.s2.eyebrow}</div>
              <h2 className={styles.chapterTitle}>{copy.s2.title}</h2>
            </div>
          </div>

          <p className={styles.bodyText} style={{ marginBottom: '18px' }}>
            {copy.s2.intro(viewReport.meta.ayanamsaName)}
          </p>

          <div className={`${styles.tableWrap} ${styles.avoidBreak}`}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {copy.s2.cols.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className={styles.tableRowActive}>
                  <td>
                    <strong>{copy.s2.ascendantLabel}</strong>{' '}
                    <span style={{ color: '#8a785f', fontSize: '12px' }}>({copy.s2.ascendantSub})</span>
                  </td>
                  <td>
                    {viewReport.ascendant.vedicSignName} ({viewReport.ascendant.signName})
                  </td>
                  <td>{copy.s2.houseFormat(1)}</td>
                  <td>{viewReport.ascendant.dms}</td>
                  <td>
                    {viewReport.ascendant.nakshatra} (P{viewReport.ascendant.pada})
                  </td>
                  <td>
                    <span className={`${styles.pill} ${styles.pillGold}`}>{copy.s2.risingPoint}</span>
                  </td>
                </tr>
                {viewReport.planets.map((p) => (
                  <tr key={p.name}>
                    <td>
                      <strong>{p.name}</strong>{' '}
                      <span style={{ color: '#8a785f', fontSize: '12px' }}>({p.sanskritName})</span>
                    </td>
                    <td>
                      {p.vedicSignName} ({p.signName})
                    </td>
                    <td>{copy.s2.houseFormat(p.house)}</td>
                    <td>{p.dms}</td>
                    <td>
                      {p.nakshatra} (P{p.pada})
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {!isNeutralDignity(p.dignity) && (
                          <span
                            className={`${styles.pill} ${
                              isPositiveDignity(p.dignity) ? styles.pillGreen : styles.pillAmber
                            }`}
                          >
                            {p.dignity}
                          </span>
                        )}
                        {p.isRetrograde ? (
                          <span className={`${styles.pill} ${styles.pillGold}`}>{copy.s2.retrograde}</span>
                        ) : (
                          isNeutralDignity(p.dignity) && (
                            <span className={`${styles.pill} ${styles.pillMuted}`}>{copy.s2.direct}</span>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ==================== CHAPTER 3: PERSONALITY & STRENGTHS ==================== */}
        <section id="chapter-personality-strengths" className={`${styles.section} ${styles.pdfPageBreak}`}>
          <div className={styles.chapterHeader}>
            <div className={styles.chapterBadge}><Award size={20} /></div>
            <div>
              <div className={styles.chapterEyebrow}>{copy.s3.eyebrow}</div>
              <h2 className={styles.chapterTitle}>{copy.s3.title}</h2>
            </div>
          </div>

          <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
            <Compass size={18} className={styles.subHeadingIcon} /> {copy.s3.housesHeading}
          </h3>
          <p className={styles.bodyText} style={{ marginBottom: '16px' }}>
            {copy.s3.housesIntro}
          </p>
          <div className={styles.grid2}>
            {viewReport.houses.map((house) => (
              <div key={house.houseNumber} className={`${styles.houseCard} ${styles.avoidBreak}`}>
                <div className={styles.houseTop}>
                  <span className={styles.houseNumBadge}>
                    {copy.s3.housePrefix} {house.houseNumber} &bull; {house.sanskritName}
                  </span>
                  {house.occupants.length > 0 && (
                    <span className={`${styles.pill} ${styles.pillGold}`}>
                      {house.occupants.join(', ')}
                    </span>
                  )}
                </div>
                <h4 className={styles.houseTitle}>{house.theme}</h4>
                <div className={styles.houseMeta}>
                  {copy.s3.signLabel}: <strong>{house.vedicSignName} ({house.signName})</strong> &bull;{' '}
                  {copy.s3.lordLabel}: <strong>{house.lord}</strong>
                </div>
                <p className={styles.houseDesc}>{house.summary}</p>
              </div>
            ))}
          </div>

          <h3 className={styles.subHeading}>
            <Sparkles size={18} className={styles.subHeadingIcon} /> {copy.s3.yogasHeading}
          </h3>
          <div className={styles.grid2}>
            {viewReport.yogas.map((yoga, idx) => (
              <div key={`${yoga.name}-${idx}`} className={`${styles.yogaCard} ${styles.avoidBreak}`}>
                <div className={styles.yogaHeader}>
                  <h4 className={styles.yogaName}>{yoga.name}</h4>
                  <span className={`${styles.pill} ${styles.pillGold}`}>{yoga.category}</span>
                </div>
                <div className={styles.yogaRule}>{yoga.formation}</div>
                <p className={styles.houseDesc}>{yoga.explanation}</p>
              </div>
            ))}
          </div>

          <h3 className={styles.subHeading}>
            <ShieldAlert size={18} className={styles.subHeadingIcon} /> {copy.s3.doshasHeading}
          </h3>
          <p className={styles.bodyText} style={{ marginBottom: '16px' }}>
            {copy.s3.doshasIntro}
          </p>
          <div className={styles.grid2}>
            {viewReport.doshas.map((dosha) => (
              <div key={dosha.name} className={`${styles.doshaCard} ${styles.avoidBreak}`}>
                <div className={styles.doshaHeader}>
                  <h4 className={styles.doshaTitle}>{dosha.name}</h4>
                  <span className={`${styles.pill} ${getSeverityPillClass(dosha.severity)}`}>
                    {dosha.status}
                  </span>
                </div>
                <div className={styles.doshaBlock} style={{ marginTop: 0 }}>
                  <span className={styles.doshaBlockLabel}>{copy.s3.findingLabel}</span>
                  {dosha.summary}
                </div>
                <div className={styles.doshaBlock}>
                  <span className={styles.doshaBlockLabel}>{copy.s3.meaningLabel}</span>
                  {dosha.meaning}
                </div>
                <div className={styles.doshaBlock}>
                  <span className={styles.doshaBlockLabel}>{copy.s3.guidanceLabel}</span>
                  {dosha.guidance}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== CHAPTER 4: CAREER & FINANCES ==================== */}
        <section id="chapter-career-finances" className={`${styles.section} ${styles.pdfPageBreak}`}>
          <div className={styles.chapterHeader}>
            <div className={styles.chapterBadge}><Briefcase size={20} /></div>
            <div>
              <div className={styles.chapterEyebrow}>{copy.s4.eyebrow}</div>
              <h2 className={styles.chapterTitle}>{copy.s4.title}</h2>
            </div>
          </div>

          <div className={styles.grid2}>
            <div className={`${styles.domainCard} ${styles.avoidBreak}`}>
              <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
                <Briefcase size={18} className={styles.subHeadingIcon} /> {copy.s4.careerHeading}
              </h3>
              <p className={styles.bodyText}>{viewReport.career.overview}</p>

              <div style={{ marginTop: '16px' }}>
                <div className={styles.infoLabel}>{copy.s4.strengthsLabel}</div>
                <ul className={styles.bulletList}>
                  {viewReport.career.strengths.map((s, idx) => (
                    <li key={idx} className={styles.bulletItem}>
                      <span className={styles.bulletMarker} />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ marginTop: '16px' }}>
                <div className={styles.infoLabel}>{copy.s4.directionsLabel}</div>
                <div className={styles.tagRow}>
                  {viewReport.career.suitableDirections.map((dir) => (
                    <span key={dir} className={`${styles.pill} ${styles.pillGold}`}>{dir}</span>
                  ))}
                </div>
              </div>

              <div className={styles.doshaBlock} style={{ marginTop: '14px' }}>
                <span className={styles.doshaBlockLabel}>{copy.s4.businessLabel}</span>
                {viewReport.career.businessVsEmployment}
              </div>

              <div className={styles.doshaBlock}>
                <span className={styles.doshaBlockLabel}>{copy.s4.timingLabel}</span>
                {viewReport.career.opportunityTiming}
              </div>
            </div>

            <div className={`${styles.domainCard} ${styles.avoidBreak}`}>
              <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
                <Coins size={18} className={styles.subHeadingIcon} /> {copy.s4.financeHeading}
              </h3>
              <p className={styles.bodyText}>{viewReport.finance.overview}</p>

              <ul className={styles.bulletList} style={{ marginTop: '16px' }}>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s4.wealthLabel}</strong> {viewReport.finance.wealthIndicators}</span>
                </li>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s4.savingsLabel}</strong> {viewReport.finance.savingsTendencies}</span>
                </li>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s4.investmentLabel}</strong> {viewReport.finance.investmentOutlook}</span>
                </li>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s4.periodsLabel}</strong> {viewReport.finance.majorPeriods}</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ==================== CHAPTER 5: RELATIONSHIPS & FAMILY ==================== */}
        <section id="chapter-relationships-family" className={styles.section}>
          <div className={styles.chapterHeader}>
            <div className={styles.chapterBadge}><Heart size={20} /></div>
            <div>
              <div className={styles.chapterEyebrow}>{copy.s5.eyebrow}</div>
              <h2 className={styles.chapterTitle}>{copy.s5.title}</h2>
            </div>
          </div>

          <div className={styles.grid2}>
            <div className={`${styles.domainCard} ${styles.avoidBreak}`}>
              <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
                <Heart size={18} className={styles.subHeadingIcon} /> {copy.s5.marriageHeading}
              </h3>
              <p className={styles.bodyText}>{viewReport.relationships.overview}</p>
              <ul className={styles.bulletList}>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s5.compatLabel}</strong> {viewReport.relationships.compatibilityThemes}</span>
                </li>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s5.dynamicsLabel}</strong> {viewReport.relationships.partnershipDynamics}</span>
                </li>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s5.relGuidanceLabel}</strong> {viewReport.relationships.guidance}</span>
                </li>
              </ul>
            </div>

            <div className={`${styles.domainCard} ${styles.avoidBreak}`}>
              <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
                <Users size={18} className={styles.subHeadingIcon} /> {copy.s5.familyHeading}
              </h3>
              <p className={styles.bodyText}>{viewReport.family.overview}</p>
              <ul className={styles.bulletList}>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s5.domesticLabel}</strong> {viewReport.family.domesticHarmony}</span>
                </li>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s5.childrenLabel}</strong> {viewReport.family.childrenObservations}</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ==================== CHAPTER 6: HEALTH & EDUCATION ==================== */}
        <section id="chapter-health-wellbeing" className={`${styles.section} ${styles.pdfPageBreak}`}>
          <div className={styles.chapterHeader}>
            <div className={styles.chapterBadge}><Activity size={20} /></div>
            <div>
              <div className={styles.chapterEyebrow}>{copy.s6.eyebrow}</div>
              <h2 className={styles.chapterTitle}>{copy.s6.title}</h2>
            </div>
          </div>

          <div className={styles.grid2}>
            <div className={`${styles.domainCard} ${styles.avoidBreak}`}>
              <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
                <Activity size={18} className={styles.subHeadingIcon} /> {copy.s6.healthHeading}
              </h3>
              <p className={styles.bodyText}>{viewReport.health.overview}</p>
              <ul className={styles.bulletList}>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s6.constitutionLabel}</strong> {viewReport.health.constitutionalProfile}</span>
                </li>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s6.indicatorsLabel}</strong> {viewReport.health.areasToMind}</span>
                </li>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s6.mindfulPeriodsLabel}</strong> {viewReport.health.mindfulPeriods}</span>
                </li>
              </ul>
              <div className={styles.wellnessDisclaimer}>
                <strong>{copy.s6.wellnessNoteLabel}</strong> {viewReport.health.wellnessNote}
              </div>
            </div>

            <div className={`${styles.domainCard} ${styles.avoidBreak}`}>
              <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
                <BookOpen size={18} className={styles.subHeadingIcon} /> {copy.s6.eduHeading}
              </h3>
              <p className={styles.bodyText}>{viewReport.education.overview}</p>
              <ul className={styles.bulletList}>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s6.learningLabel}</strong> {viewReport.education.learningStrengths}</span>
                </li>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s6.higherEduLabel}</strong> {viewReport.education.higherEducation}</span>
                </li>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletMarker} />
                  <span><strong>{copy.s6.skillsLabel}</strong> {viewReport.education.skillDevelopment}</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ==================== CHAPTER 7: DASHA TIMELINE ==================== */}
        <section id="chapter-dasha-timeline" className={`${styles.section} ${styles.pdfPageBreak}`}>
          <div className={styles.chapterHeader}>
            <div className={styles.chapterBadge}><Clock size={20} /></div>
            <div>
              <div className={styles.chapterEyebrow}>{copy.s7.eyebrow}</div>
              <h2 className={styles.chapterTitle}>{copy.s7.title(viewReport.dasha.system)}</h2>
            </div>
          </div>

          <div className={`${styles.dashaHighlight} ${styles.avoidBreak}`}>
            <div className={styles.grid4}>
              <div className={styles.infoCardWhite}>
                <div className={styles.infoLabel}>{copy.s7.currentMd}</div>
                <div className={styles.infoValue}>
                  {viewReport.dasha.currentMahadasha.lord} ({viewReport.dasha.currentMahadasha.sanskritName})
                </div>
                <div className={styles.infoSub}>
                  {viewReport.dasha.currentMahadasha.startDate} – {viewReport.dasha.currentMahadasha.endDate}
                </div>
              </div>
              <div className={styles.infoCardWhite}>
                <div className={styles.infoLabel}>{copy.s7.currentAd}</div>
                <div className={styles.infoValue}>
                  {viewReport.dasha.currentAntardasha.lord} ({viewReport.dasha.currentAntardasha.sanskritName})
                </div>
                <div className={styles.infoSub}>
                  {viewReport.dasha.currentAntardasha.startDate} – {viewReport.dasha.currentAntardasha.endDate}
                </div>
              </div>
              <div className={styles.infoCardWhite}>
                <div className={styles.infoLabel}>{copy.s7.remaining}</div>
                <div className={styles.infoValue}>{viewReport.dasha.remainingPeriod.mahadashaRemaining}</div>
                <div className={styles.infoSub}>
                  {copy.s7.adLeft}: {viewReport.dasha.remainingPeriod.antardashaRemaining}
                </div>
              </div>
              <div className={styles.infoCardWhite}>
                <div className={styles.infoLabel}>{copy.s7.nextMd}</div>
                <div className={styles.infoValue}>
                  {viewReport.dasha.nextMahadasha.lord} ({viewReport.dasha.nextMahadasha.sanskritName})
                </div>
                <div className={styles.infoSub}>
                  {copy.s7.beginsPrefix} {viewReport.dasha.nextMahadasha.startDate}
                </div>
              </div>
            </div>

            <p className={styles.bodyText} style={{ marginTop: '16px', fontSize: '13.8px' }}>
              <strong>{copy.s7.activeThemeLabel}</strong>{' '}
              {copy.s7.activeThemeBody(
                viewReport.dasha.currentMahadasha.lord,
                viewReport.dasha.currentMahadasha.theme,
                viewReport.dasha.currentAntardasha.lord,
                viewReport.dasha.currentAntardasha.theme
              )}
            </p>
          </div>

          <h3 className={styles.subHeading}>
            <Calendar size={18} className={styles.subHeadingIcon} /> {copy.s7.timelineHeading}
          </h3>
          <div className={`${styles.tableWrap} ${styles.avoidBreak}`}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {copy.s7.cols.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {viewReport.dasha.timeline.map((item, idx) => (
                  <tr key={`${item.lord}-${idx}`} className={item.isCurrent ? styles.tableRowActive : undefined}>
                    <td>
                      <strong>{item.lord}</strong>{' '}
                      <span style={{ color: '#8a785f', fontSize: '12px' }}>({item.sanskritName})</span>{' '}
                      {item.isCurrent && (
                        <span className={`${styles.pill} ${styles.pillGold}`} style={{ marginLeft: '6px' }}>
                          {copy.s7.currentBadge}
                        </span>
                      )}
                    </td>
                    <td>{item.startDate}</td>
                    <td>{item.endDate}</td>
                    <td>
                      {item.durationYears} {copy.s7.yearsUnit}
                    </td>
                    <td style={{ fontSize: '13px', color: '#4a4238' }}>{item.theme}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ==================== CHAPTER 8: TRANSITS, FAVOURABLE ELEMENTS & PANCHANG ==================== */}
        <section id="chapter-transits-panchang" className={`${styles.section} ${styles.pdfPageBreak}`}>
          <div className={styles.chapterHeader}>
            <div className={styles.chapterBadge}><Sun size={20} /></div>
            <div>
              <div className={styles.chapterEyebrow}>{copy.s8.eyebrow}</div>
              <h2 className={styles.chapterTitle}>{copy.s8.title}</h2>
            </div>
          </div>

          <div className={styles.avoidBreak}>
            <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
              <Sparkles size={18} className={styles.subHeadingIcon} />{' '}
              {copy.s8.transitsHeading(viewReport.transits.asOfDate)}
            </h3>
            <p className={styles.bodyText} style={{ marginBottom: '16px' }}>
              {viewReport.transits.overview}
            </p>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {copy.s8.transitCols.map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {viewReport.transits.items.map((t) => (
                    <tr key={t.planet}>
                      <td>
                        <strong>{t.planet}</strong>
                        {t.isRetrograde && (
                          <span style={{ color: '#9c6c26', fontSize: '11.5px', marginLeft: '4px' }}>(R)</span>
                        )}
                      </td>
                      <td>
                        {t.vedicSign} ({t.currentSign})
                      </td>
                      <td>{copy.s8.houseFromMoon(t.houseFromMoon)}</td>
                      <td>
                        <span className={`${styles.pill} ${getTonePillClass(t.tone)}`}>
                          {copy.s8.tones[t.tone]}
                        </span>
                      </td>
                      <td style={{ fontSize: '13px', color: '#4a4238' }}>{t.impact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className={styles.grid2} style={{ marginTop: '28px' }}>
            <div className={`${styles.domainCard} ${styles.avoidBreak}`}>
              <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
                <Compass size={18} className={styles.subHeadingIcon} /> {copy.s8.favourableHeading}
              </h3>
              <div className={styles.elementRow}>
                <span className={styles.elementKey}>{copy.s8.luckyColours}</span>
                <span className={styles.elementVal}>{viewReport.favourable.luckyColours.join(', ')}</span>
              </div>
              <div className={styles.elementRow}>
                <span className={styles.elementKey}>{copy.s8.luckyNumbers}</span>
                <span className={styles.elementVal}>{viewReport.favourable.luckyNumbers.join(', ')}</span>
              </div>
              <div className={styles.elementRow}>
                <span className={styles.elementKey}>{copy.s8.luckyDays}</span>
                <span className={styles.elementVal}>{viewReport.favourable.luckyDays.join(', ')}</span>
              </div>
              <div className={styles.elementRow}>
                <span className={styles.elementKey}>{copy.s8.favourableDirs}</span>
                <span className={styles.elementVal}>{viewReport.favourable.favourableDirections.join(', ')}</span>
              </div>
              <div className={styles.elementRow}>
                <span className={styles.elementKey}>{copy.s8.birthStone}</span>
                <span className={styles.elementVal}>{viewReport.favourable.birthStone}</span>
              </div>
              <div className={styles.elementRow}>
                <span className={styles.elementKey}>{copy.s8.rulingDeity}</span>
                <span className={styles.elementVal}>{viewReport.favourable.rulingDeity}</span>
              </div>
            </div>

            <div className={`${styles.domainCard} ${styles.avoidBreak}`}>
              <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`}>
                <Sun size={18} className={styles.subHeadingIcon} /> {copy.s8.panchangHeading}
              </h3>
              <p style={{ fontSize: '12.5px', color: '#7c6d58', marginBottom: '10px' }}>
                {viewReport.todayPanchang.dateFormatted} &bull; {viewReport.todayPanchang.weekday} &bull;{' '}
                {viewReport.todayPanchang.location}
              </p>
              <div className={styles.elementRow}>
                <span className={styles.elementKey}>{copy.s8.tithi}</span>
                <span className={styles.elementVal}>{viewReport.todayPanchang.tithi}</span>
              </div>
              <div className={styles.elementRow}>
                <span className={styles.elementKey}>{copy.s8.nakshatra}</span>
                <span className={styles.elementVal}>
                  {viewReport.todayPanchang.nakshatra} ({copy.s1.lordPrefix}:{' '}
                  {viewReport.todayPanchang.nakshatraLord})
                </span>
              </div>
              <div className={styles.elementRow}>
                <span className={styles.elementKey}>{copy.s8.yoga}</span>
                <span className={styles.elementVal}>{viewReport.todayPanchang.yoga}</span>
              </div>
              <div className={styles.elementRow}>
                <span className={styles.elementKey}>{copy.s8.karana}</span>
                <span className={styles.elementVal}>{viewReport.todayPanchang.karana}</span>
              </div>
              <div className={styles.elementRow}>
                <span className={styles.elementKey} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Sunrise size={14} color="#B5843C" /> {copy.s8.sunrise}
                </span>
                <span className={styles.elementVal}>{viewReport.todayPanchang.sunrise}</span>
              </div>
              <div className={styles.elementRow}>
                <span className={styles.elementKey} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Sunset size={14} color="#B5843C" /> {copy.s8.sunset}
                </span>
                <span className={styles.elementVal}>{viewReport.todayPanchang.sunset}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== CHAPTER 9: GENERAL GUIDANCE ==================== */}
        <section id="chapter-general-guidance" className={`${styles.section} ${styles.avoidBreak}`}>
          <div className={styles.chapterHeader}>
            <div className={styles.chapterBadge}><Scale size={20} /></div>
            <div>
              <div className={styles.chapterEyebrow}>{copy.s9.eyebrow}</div>
              <h2 className={styles.chapterTitle}>{copy.s9.title}</h2>
            </div>
          </div>

          <p className={styles.bodyText} style={{ marginBottom: '20px' }}>
            {viewReport.generalGuidance.opening}
          </p>

          <div className={styles.guidanceGrid}>
            {viewReport.generalGuidance.pillars.map((pillar) => (
              <div key={pillar.title} className={`${styles.pillarCard} ${styles.avoidBreak}`}>
                <h4 className={styles.pillarTitle}>{pillar.title}</h4>
                <p className={styles.houseDesc}>{pillar.advice}</p>
              </div>
            ))}
          </div>

          <p className={styles.bodyText} style={{ marginTop: '20px', fontStyle: 'italic', color: '#6b5e4c' }}>
            {viewReport.generalGuidance.closing}
          </p>
        </section>

        {/* ==================== CHAPTER 10: CONSULT AN EXPERT, ABOUT & DISCLAIMER ==================== */}
        <section id="chapter-consult-expert" className={`${styles.section} ${styles.avoidBreak}`}>
          <div className={styles.chapterHeader}>
            <div className={styles.chapterBadge}><Sparkles size={20} /></div>
            <div>
              <div className={styles.chapterEyebrow}>{copy.s10.eyebrow}</div>
              <h2 className={styles.chapterTitle}>{copy.s10.title}</h2>
            </div>
          </div>

          <div className={styles.ctaBanner}>
            <h3 className={styles.ctaHeading}>{copy.s10.ctaHeading}</h3>
            <p className={styles.ctaQuote}>&ldquo;{copy.s10.ctaQuote}&rdquo;</p>
            <Link href="/consultation" className={styles.ctaButton}>
              {copy.s10.ctaButton} <ArrowRight size={16} />
            </Link>
          </div>

          <div className={styles.aboutBox}>
            <h3 className={`${styles.subHeading} ${styles.subHeadingFirst}`} style={{ marginBottom: '10px', fontSize: '18px' }}>
              <Info size={18} className={styles.subHeadingIcon} /> {copy.s10.aboutHeading}
            </h3>
            <p className={styles.bodyText} style={{ fontSize: '13.8px' }}>
              {copy.s10.aboutText}
            </p>
          </div>

          <div className={styles.disclaimerBox}>
            <strong>{copy.s10.disclaimerLabel}</strong> {copy.s10.disclaimerText}{' '}
            {copy.s10.reportIdLabel} <strong>{viewReport.meta.reportId}</strong>.
          </div>
        </section>
      </article>
    </div>
  );
}
