"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Sun, ShoppingBag, ShieldCheck, FileText, Video } from "lucide-react";
import styles from "../app/page.module.css";

type HeroSlide = {
  id: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  overlayVariant?: "warm" | "cosmic" | "studio";
  subtitle: string;
  titleLines: string[];
  tagline: string;
  description: string;
  highlights: string[];
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "spirituality",
    image: "/hero_bg.png",
    imageAlt: "Sacred temple sunrise with Lord Ganesha and traditional diyas",
    imagePosition: "center center",
    overlayVariant: "warm",
    subtitle: "Discover. Connect. Elevate.",
    titleLines: ["A WORLD OF", "SPIRITUALITY"],
    tagline: "All You Need. All in Punyam.",
    description:
      "Punyam is your one-stop destination for authentic spiritual products, astrology services, sacred journeys, enriching literature, cultural programs and a vibrant spiritual community.",
    highlights: ["Verified Astrologers", "1-on-1 Video Calls", "Authentic Store"],
    primaryCta: { label: "BOOK CONSULTATION", href: "/consultation" },
    secondaryCta: { label: "EXPLORE PRODUCTS", href: "/products" },
  },
  {
    id: "instant-astrology",
    image: "/video_2.png",
    imageAlt: "Golden Vedic astrology birth chart and zodiac mandala",
    imagePosition: "82% center",
    overlayVariant: "cosmic",
    subtitle: "Instant Vedic Horoscope",
    titleLines: ["INSTANT ASTROLOGY", "REPORT"],
    tagline: "Personalized Janma Kundli in Minutes.",
    description:
      "Generate your 10-chapter dynamic horoscope with North & South Indian charts, planetary positions, Vimshottari Dasha timelines, Yoga & Dosha insights, and downloadable PDF.",
    highlights: ["English & മലയാളം", "10 Chapters", "Instant PDF"],
    primaryCta: { label: "GET INSTANT REPORT", href: "/astrology/instant-report" },
    secondaryCta: { label: "BOOK CONSULTATION", href: "/consultation" },
  },
  {
    id: "product-details",
    image: "/product_2.png",
    imageAlt: "Handcrafted copper pooja thali set with lit diya and incense",
    imagePosition: "85% center",
    overlayVariant: "studio",
    subtitle: "Sacred Store Collection",
    titleLines: ["AUTHENTIC SPIRITUAL", "PRODUCTS"],
    tagline: "Crafted With Devotion. Verified Quality.",
    description:
      "Open each product page for full descriptions, live stock availability, pricing, and curated spiritual essentials — from copper pooja thalis to Himalayan rudraksha malas.",
    highlights: ["Full Product Details", "100% Authentic", "Fast Dispatch"],
    primaryCta: { label: "BROWSE PRODUCTS", href: "/products" },
    secondaryCta: { label: "VIEW FEATURED", href: "#featured-products" },
  },
];

const AUTO_ADVANCE_MS = 6000;

function HighlightIcon({ index }: { index: number }) {
  if (index === 0) return <Sun size={13} />;
  if (index === 1) return <ShieldCheck size={13} />;
  return <ShoppingBag size={13} />;
}

export default function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused || HERO_SLIDES.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.changedTouches[0];
    if (touch && touchStartX.current !== null && touchStartY.current !== null) {
      const dx = touch.clientX - touchStartX.current;
      const dy = touch.clientY - touchStartY.current;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) {
          goNext();
        } else {
          goPrev();
        }
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
    setIsPaused(false);
  };

  const formattedCurrent = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(HERO_SLIDES.length).padStart(2, "0");

  return (
    <div className={styles.heroSectionWrap}>
      <section
        className={styles.hero}
        aria-roledescription="carousel"
        aria-label="Featured highlights"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
      {HERO_SLIDES.map((slide, index) => {
        const isActive = index === activeIndex;
        const overlayClass =
          slide.overlayVariant === "cosmic"
            ? styles.heroOverlayCosmic
            : slide.overlayVariant === "studio"
              ? styles.heroOverlayStudio
              : styles.heroOverlay;

        return (
          <div
            key={slide.id}
            className={`${styles.heroSlide} ${isActive ? styles.heroSlideActive : ""}`}
            aria-hidden={!isActive}
          >
            <img
              src={slide.image}
              alt={slide.imageAlt}
              className={`${styles.heroBg} ${isActive ? styles.heroBgActive : ""}`}
              style={slide.imagePosition ? { objectPosition: slide.imagePosition } : undefined}
            />
            <div className={overlayClass}></div>
            <div className={styles.heroTopScrim} aria-hidden="true"></div>

            <div className={`container ${styles.heroContent}`}>
              <div className={`${styles.heroText} ${isActive ? styles.heroTextActive : ""}`}>
                <div className={styles.heroSubtitle}>
                  <span className={styles.line}></span>
                  {slide.subtitle}
                  <span className={styles.line}></span>
                </div>
                {index === 0 ? (
                  <h1 className={styles.heroTitle}>
                    {slide.titleLines[0]}
                    <br />
                    {slide.titleLines[1]}
                  </h1>
                ) : (
                  <h2 className={styles.heroTitle}>
                    {slide.titleLines[0]}
                    <br />
                    {slide.titleLines[1]}
                  </h2>
                )}
                <h2 className={styles.heroTagline}>{slide.tagline}</h2>
                <p className={styles.heroDesc}>{slide.description}</p>

                <div className={styles.heroHighlights}>
                  {slide.highlights.map((item, i) => (
                    <span key={item} className={styles.heroHighlightPill}>
                      <HighlightIcon index={i} />
                      {item}
                    </span>
                  ))}
                </div>

                <div className={styles.heroActions}>
                  <Link
                    href={slide.primaryCta.href}
                    tabIndex={isActive ? 0 : -1}
                    className={`btn btn-primary ${styles.heroPrimaryBtn}`}
                  >
                    {slide.primaryCta.label}
                  </Link>
                  {slide.secondaryCta && (
                    <Link
                      href={slide.secondaryCta.href}
                      tabIndex={isActive ? 0 : -1}
                      className={`btn btn-outline ${styles.heroSecondaryBtn}`}
                    >
                      {slide.secondaryCta.label}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous slide"
        className={`${styles.heroArrow} ${styles.heroArrowPrev}`}
      >
        <ChevronLeft size={22} />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="Next slide"
        className={`${styles.heroArrow} ${styles.heroArrowNext}`}
      >
        <ChevronRight size={22} />
      </button>
    </section>

    <div className={styles.heroControlsBottom}>
      <span className={styles.heroCounter} aria-hidden="true">
        {formattedCurrent} / {formattedTotal}
      </span>
      <div className={styles.heroDots} role="tablist" aria-label="Choose slide">
        {HERO_SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Go to slide ${index + 1}: ${slide.titleLines.join(" ")}`}
            onClick={() => setActiveIndex(index)}
            className={`${styles.heroDot} ${index === activeIndex ? styles.heroDotActive : ""}`}
          />
        ))}
      </div>
    </div>

    <div className={styles.mobileQuickGrid} aria-label="Quick astrology actions">
      <Link href="/astrology/instant-report" className={styles.mobileQuickCard}>
        <div className={styles.mobileQuickThumbWrap}>
          <img
            src="/video_2.png"
            alt="Instant Astrology"
            className={styles.mobileQuickThumb}
          />
        </div>
        <h3 className={styles.mobileQuickTitle}>Instant Astrology</h3>
        <span className={styles.mobileQuickMeta}>
          <FileText size={13} aria-hidden="true" />
          10-Chapter PDF
        </span>
      </Link>

      <Link href="/consultation" className={styles.mobileQuickCard}>
        <div className={styles.mobileQuickThumbWrap}>
          <img
            src="/avatar_1.png"
            alt="Book Consultation"
            className={styles.mobileQuickThumb}
          />
        </div>
        <h3 className={styles.mobileQuickTitle}>Book Consultation</h3>
        <span className={styles.mobileQuickMeta}>
          <Video size={13} aria-hidden="true" />
          1-on-1 Video Call
        </span>
      </Link>
    </div>
  </div>
  );
}
