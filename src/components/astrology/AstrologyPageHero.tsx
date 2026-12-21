import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import styles from './astrologyShared.module.css';

interface CtaConfig {
  label: string;
  href: string;
}

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface AstrologyPageHeroProps {
  breadcrumbs: BreadcrumbItem[];
  eyebrow: string;
  title: string;
  description: string;
  primaryCta?: CtaConfig;
  secondaryCta?: CtaConfig;
  imageSrc: string;
  imageAlt: string;
}

export default function AstrologyPageHero({
  breadcrumbs,
  eyebrow,
  title,
  description,
  primaryCta,
  secondaryCta,
  imageSrc,
  imageAlt,
}: AstrologyPageHeroProps) {
  return (
    <section className={styles.heroSection}>
      <div className="container">
        <nav aria-label="Breadcrumb" className={styles.breadcrumbNav}>
          <ol className={styles.breadcrumbList}>
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <li
                  key={crumb.label}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                >
                  {crumb.href && !isLast ? (
                    <Link href={crumb.href} className={styles.breadcrumbLink}>
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      className={styles.breadcrumbCurrent}
                      aria-current={isLast ? 'page' : undefined}
                    >
                      {crumb.label}
                    </span>
                  )}
                  {!isLast && <ChevronRight size={13} aria-hidden="true" />}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className={styles.heroGrid}>
          <div>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
            <h1 className={styles.heroTitle}>{title}</h1>
            <p className={styles.heroDescription}>{description}</p>
            {(primaryCta || secondaryCta) && (
              <div className={styles.heroActions}>
                {primaryCta && (
                  <Link href={primaryCta.href} className={styles.btnPrimary}>
                    {primaryCta.label}
                  </Link>
                )}
                {secondaryCta && (
                  <Link href={secondaryCta.href} className={styles.btnSecondary}>
                    {secondaryCta.label}
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className={styles.heroMediaCard}>
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
              className={styles.heroMediaImg}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
