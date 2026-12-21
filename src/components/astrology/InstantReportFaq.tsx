'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { GeneralQuestion } from './astrology-data';
import styles from './InstantReportRedesign.module.css';

interface InstantReportFaqProps {
  eyebrow: string;
  heading: string;
  items: GeneralQuestion[];
}

export default function InstantReportFaq({
  eyebrow,
  heading,
  items,
}: InstantReportFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section className={styles.faqBand} aria-labelledby="instant-report-faq-heading">
      <div className="container">
        <div className={styles.faqLayout}>
          <div className={styles.faqIntro}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
            <h2 id="instant-report-faq-heading" className={styles.sectionHeading}>
              {heading}
            </h2>
            <p className={styles.faqIntroDesc}>
              Quick answers to common questions about birth details and preparing for a traditional
              Vedic horoscope report.
            </p>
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
                      <span
                        className={`${styles.faqChevronWrap} ${
                          isOpen ? styles.faqChevronWrapOpen : ''
                        }`}
                        aria-hidden="true"
                      >
                        <ChevronDown size={16} />
                      </span>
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
      </div>
    </section>
  );
}
