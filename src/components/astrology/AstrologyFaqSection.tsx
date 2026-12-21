'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { GeneralQuestion } from './astrology-data';
import styles from './astrologyShared.module.css';

interface AstrologyFaqSectionProps {
  eyebrow: string;
  heading: string;
  items: GeneralQuestion[];
}

export default function AstrologyFaqSection({
  eyebrow,
  heading,
  items,
}: AstrologyFaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section className={styles.bandWhite} aria-labelledby="general-questions-heading">
      <div className="container">
        <div className={styles.stepsHeader}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            <span>{eyebrow}</span>
            <span className={styles.eyebrowLine} aria-hidden="true" />
          </div>
          <h2 id="general-questions-heading" className={styles.sectionHeading}>
            {heading}
          </h2>
        </div>

        <div className={styles.faqList}>
          {items.map((item, index) => {
            const isOpen = openIndex === index;
            const triggerId = `${baseId}-trigger-${index}`;
            const panelId = `${baseId}-panel-${index}`;

            return (
              <div
                key={item.question}
                className={`${styles.faqItem} ${isOpen ? styles.faqItemOpen : ''}`}
              >
                <h3 className={styles.faqHeading}>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className={styles.faqTrigger}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`${styles.faqChevron} ${isOpen ? styles.faqChevronOpen : ''}`}
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={styles.faqPanel}
                  >
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
