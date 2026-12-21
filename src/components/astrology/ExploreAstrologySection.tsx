import Link from 'next/link';
import { ASTROLOGY_SERVICES } from './astrology-data';
import AstrologyServiceCard from './AstrologyServiceCard';
import styles from './astrologyShared.module.css';

export default function ExploreAstrologySection() {
  return (
    <section
      id="explore-astrology"
      className={styles.exploreSection}
      aria-labelledby="explore-astrology-heading"
    >
      <div className="container">
        <div className={styles.exploreHeader}>
          <div>
            <div className={styles.exploreEyebrow}>VEDIC ASTROLOGY</div>
            <h2 id="explore-astrology-heading" className={styles.exploreTitle}>
              Explore Astrology
            </h2>
          </div>
          <Link href="/astrology" className={styles.exploreOutlineBtn}>
            EXPLORE ASTROLOGY
          </Link>
        </div>

        <div className={styles.servicesGrid}>
          {ASTROLOGY_SERVICES.map((service) => (
            <AstrologyServiceCard key={service.id} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
