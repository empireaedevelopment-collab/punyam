import Link from 'next/link';
import { ArrowRight, FileText, Sun, Video } from 'lucide-react';
import type { AstrologyIconName, AstrologyServiceMeta } from './astrology-data';
import styles from './astrologyShared.module.css';

function ServiceIcon({ name }: { name: AstrologyIconName }) {
  switch (name) {
    case 'file-text':
      return <FileText size={21} strokeWidth={1.7} aria-hidden="true" />;
    case 'video':
      return <Video size={21} strokeWidth={1.7} aria-hidden="true" />;
    case 'sun':
      return <Sun size={21} strokeWidth={1.7} aria-hidden="true" />;
  }
}

interface AstrologyServiceCardProps {
  service: AstrologyServiceMeta;
}

export default function AstrologyServiceCard({ service }: AstrologyServiceCardProps) {
  return (
    <Link href={service.href} className={styles.serviceCard}>
      <span className={styles.serviceIconWrap}>
        <ServiceIcon name={service.icon} />
      </span>
      <h3 className={styles.serviceCardTitle}>{service.title}</h3>
      <p className={styles.serviceCardDesc}>{service.description}</p>
      <span className={styles.serviceCardCta}>
        <span>{service.ctaLabel}</span>
        <span className={styles.serviceCardArrow} aria-hidden="true">
          <ArrowRight size={15} strokeWidth={2} />
        </span>
      </span>
    </Link>
  );
}
