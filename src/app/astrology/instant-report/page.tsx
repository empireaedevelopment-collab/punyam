import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  CheckCircle2,
  ChevronRight,
  Globe2,
  Languages,
  Sparkles,
} from 'lucide-react';
import { ASTROLOGY_PAGE_CONTENT } from '../../../components/astrology/astrology-data';
import InstantReportFaq from '../../../components/astrology/InstantReportFaq';
import InstantReportForm from '../../../components/astrology/InstantReportForm';
import styles from '../../../components/astrology/InstantReportRedesign.module.css';

const content = ASTROLOGY_PAGE_CONTENT['instant-report'];

export const metadata: Metadata = {
  title: `${content.title} | Punyam`,
  description: content.description,
  openGraph: {
    title: `${content.title} | Punyam`,
    description: content.description,
    images: [content.heroImage],
  },
};

export default function InstantReportPage() {
  return (
    <div className={styles.page}>
      {/* SECTION 1: EDITORIAL HERO */}
      <section className={styles.hero}>
        <div className="container">
          <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
            <ol className={styles.breadcrumbList}>
              <li className={styles.breadcrumbItem}>
                <Link href="/" className={styles.breadcrumbLink}>
                  Home
                </Link>
                <ChevronRight size={13} aria-hidden="true" />
              </li>
              <li className={styles.breadcrumbItem}>
                <Link href="/astrology" className={styles.breadcrumbLink}>
                  Astrology
                </Link>
                <ChevronRight size={13} aria-hidden="true" />
              </li>
              <li className={styles.breadcrumbItem}>
                <span className={styles.breadcrumbCurrent} aria-current="page">
                  {content.breadcrumbLabel}
                </span>
              </li>
            </ol>
          </nav>

          <div className={styles.heroGrid}>
            <div>
              <div className={styles.eyebrow}>
                <span className={styles.eyebrowLine} aria-hidden="true" />
                <span>{content.eyebrow}</span>
              </div>
              <h1 className={styles.heroTitle}>{content.title}</h1>
              <p className={styles.heroDesc}>{content.description}</p>

              <div className={styles.heroActions}>
                <Link href="#instant-report-form" className={styles.btnPrimary}>
                  <span>Enter Birth Details</span>
                  <ArrowDown size={15} aria-hidden="true" />
                </Link>
                <Link href="#how-it-works" className={styles.btnSecondary}>
                  How It Works
                </Link>
              </div>

              <div className={styles.heroMetaRow}>
                <span className={styles.heroMetaItem}>
                  <Languages size={15} className={styles.heroMetaIcon} aria-hidden="true" />
                  <span>English &amp; മലയാളം</span>
                </span>
                <span className={styles.heroMetaItem}>
                  <Globe2 size={15} className={styles.heroMetaIcon} aria-hidden="true" />
                  <span>Worldwide Birth Locations</span>
                </span>
                <span className={styles.heroMetaItem}>
                  <Sparkles size={15} className={styles.heroMetaIcon} aria-hidden="true" />
                  <span>Traditional Vedic Format</span>
                </span>
              </div>
            </div>

            <div className={styles.heroMediaWrap}>
              <div className={styles.heroMediaCard}>
                <Image
                  src={content.heroImage}
                  alt={content.heroImageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 46vw"
                  className={styles.coverImg}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: REDESIGNED TWO-COLUMN BIRTH DETAILS FORM */}
      <section className={styles.formBand} aria-label="Instant Astrology Report Form">
        <div className="container">
          <InstantReportForm />
        </div>
      </section>

      {/* SECTION 3: OVERVIEW */}
      <section className={styles.overviewBand} aria-labelledby="instant-report-overview-heading">
        <div className="container">
          <div className={styles.overviewGrid}>
            <div className={styles.overviewMediaWrap}>
              <Image
                src={content.infoImage}
                alt={content.infoImageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 44vw"
                className={styles.coverImg}
              />
            </div>

            <div>
              <div className={styles.eyebrow}>
                <span className={styles.eyebrowLine} aria-hidden="true" />
                <span>{content.infoEyebrow}</span>
              </div>
              <h2 id="instant-report-overview-heading" className={styles.sectionHeading}>
                {content.infoHeading}
              </h2>
              <p className={styles.overviewPara}>{content.infoParagraph}</p>
              <ul className={styles.highlightList}>
                {content.infoHighlights.map((item) => (
                  <li key={item} className={styles.highlightItem}>
                    <CheckCircle2 size={18} className={styles.highlightIcon} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: CONNECTED 3-STEP HOW IT WORKS */}
      <section id="how-it-works" className={styles.stepsBand} aria-labelledby="how-it-works-heading">
        <div className="container">
          <div className={styles.stepsHeader}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} aria-hidden="true" />
              <span>{content.howItWorks.eyebrow}</span>
              <span className={styles.eyebrowLine} aria-hidden="true" />
            </div>
            <h2 id="how-it-works-heading" className={styles.sectionHeading}>
              {content.howItWorks.heading}
            </h2>
            <p className={styles.stepsLead}>
              A simple three-step outline of how a personalized Vedic horoscope report is prepared.
            </p>
          </div>

          <ol className={styles.stepsGrid}>
            {content.howItWorks.steps.map((item) => (
              <li key={item.step} className={styles.stepCard}>
                <span className={styles.stepBadge} aria-hidden="true">
                  {item.step}
                </span>
                <div className={styles.stepInner}>
                  <h3 className={styles.stepTitle}>{item.title}</h3>
                  <p className={styles.stepDesc}>{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SECTION 5: TWO-COLUMN EDITORIAL FAQ */}
      <InstantReportFaq
        eyebrow={content.faq.eyebrow}
        heading={content.faq.heading}
        items={content.faq.items}
      />
    </div>
  );
}
