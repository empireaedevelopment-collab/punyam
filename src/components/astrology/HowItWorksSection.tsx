import type { HowItWorksStep } from './astrology-data';
import styles from './astrologyShared.module.css';

interface HowItWorksSectionProps {
  eyebrow: string;
  heading: string;
  steps: HowItWorksStep[];
}

export default function HowItWorksSection({
  eyebrow,
  heading,
  steps,
}: HowItWorksSectionProps) {
  return (
    <section className={styles.bandIvory} aria-labelledby="how-it-works-heading">
      <div className="container">
        <div className={styles.stepsHeader}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            <span>{eyebrow}</span>
            <span className={styles.eyebrowLine} aria-hidden="true" />
          </div>
          <h2 id="how-it-works-heading" className={styles.sectionHeading}>
            {heading}
          </h2>
        </div>

        <ol className={styles.stepsGrid}>
          {steps.map((item) => (
            <li key={item.step} className={styles.stepCard}>
              <span className={styles.stepNumber} aria-hidden="true">
                {item.step}
              </span>
              <h3 className={styles.stepTitle}>{item.title}</h3>
              <p className={styles.stepDesc}>{item.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
