import type { Metadata } from 'next';
import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import { ASTROLOGY_PAGE_CONTENT } from '../../../components/astrology/astrology-data';
import AstrologyFaqSection from '../../../components/astrology/AstrologyFaqSection';
import AstrologyPageHero from '../../../components/astrology/AstrologyPageHero';
import HowItWorksSection from '../../../components/astrology/HowItWorksSection';
import styles from '../../../components/astrology/astrologyShared.module.css';

const content = ASTROLOGY_PAGE_CONTENT['video-consultation'];

export const metadata: Metadata = {
  title: `${content.title} | Punyam`,
  description: content.description,
  openGraph: {
    title: `${content.title} | Punyam`,
    description: content.description,
    images: [content.heroImage],
  },
};

export default function VideoConsultationPage() {
  return (
    <div className={styles.pageWrapper}>
      <AstrologyPageHero
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Astrology', href: '/astrology' },
          { label: content.breadcrumbLabel },
        ]}
        eyebrow={content.eyebrow}
        title={content.title}
        description={content.description}
        imageSrc={content.heroImage}
        imageAlt={content.heroImageAlt}
      />

      <section className={styles.bandWhite} aria-labelledby="video-consultation-overview-heading">
        <div className="container">
          <div className={`${styles.splitGrid} ${styles.splitGridReverse}`}>
            <div className={styles.splitMedia}>
              <Image
                src={content.infoImage}
                alt={content.infoImageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 44vw"
                className={styles.splitImg}
              />
            </div>

            <div className={styles.splitContent}>
              <div className={styles.eyebrow}>
                <span className={styles.eyebrowLine} aria-hidden="true" />
                <span>{content.infoEyebrow}</span>
              </div>
              <h2 id="video-consultation-overview-heading" className={styles.sectionHeading}>
                {content.infoHeading}
              </h2>
              <p>{content.infoParagraph}</p>
              <ul className={styles.infoList}>
                {content.infoHighlights.map((item) => (
                  <li key={item} className={styles.infoListItem}>
                    <CheckCircle2 size={17} className={styles.infoListIcon} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <HowItWorksSection
        eyebrow={content.howItWorks.eyebrow}
        heading={content.howItWorks.heading}
        steps={content.howItWorks.steps}
      />

      <AstrologyFaqSection
        eyebrow={content.faq.eyebrow}
        heading={content.faq.heading}
        items={content.faq.items}
      />
    </div>
  );
}
