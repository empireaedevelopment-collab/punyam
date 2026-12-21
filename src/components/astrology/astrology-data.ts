export type AstrologyServiceId =
  | 'instant-report'
  | 'video-consultation'
  | 'birth-chart';

export type AstrologyIconName = 'file-text' | 'video' | 'sun';

export interface AstrologyServiceMeta {
  id: AstrologyServiceId;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  icon: AstrologyIconName;
}

/**
 * Homepage Explore Astrology cards (matches original reference image).
 */
export const ASTROLOGY_SERVICES: AstrologyServiceMeta[] = [
  {
    id: 'instant-report',
    title: 'Instant Astrology Report',
    description:
      'Generate a detailed 10-chapter Vedic horoscope PDF instantly with Lagna, Navamsa, Dasha, and remedies.',
    ctaLabel: 'GET INSTANT REPORT',
    href: '/astrology/instant-report',
    icon: 'file-text',
  },
  {
    id: 'video-consultation',
    title: '1-on-1 Video Consultation',
    description:
      'Speak live with verified Vedic astrologers in Malayalam, English, Hindi, or Tamil for personalized guidance.',
    ctaLabel: 'BOOK CONSULTATION',
    href: '/astrology/video-consultation',
    icon: 'video',
  },
  {
    id: 'birth-chart',
    title: 'Birth Chart & Kundali',
    description:
      'Calculate your Janma Kundali, planetary positions, Nakshatra insights, and auspicious daily timings.',
    ctaLabel: 'OPEN ASTROLOGY',
    href: '/astrology/birth-chart',
    icon: 'sun',
  },
];

export interface HowItWorksStep {
  step: string;
  title: string;
  description: string;
}

export interface GeneralQuestion {
  question: string;
  answer: string;
}

export interface AstrologyPageCopy {
  breadcrumbLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  heroImage: string;
  heroImageAlt: string;
  infoEyebrow: string;
  infoHeading: string;
  infoParagraph: string;
  infoHighlights: string[];
  infoImage: string;
  infoImageAlt: string;
  howItWorks: {
    eyebrow: string;
    heading: string;
    steps: HowItWorksStep[];
  };
  faq: {
    eyebrow: string;
    heading: string;
    items: GeneralQuestion[];
  };
}

/**
 * Temporary informational placeholder content for the three dedicated astrology pages.
 * Update values here once final client-approved copy is ready.
 */
export const ASTROLOGY_PAGE_CONTENT: Record<AstrologyServiceId, AstrologyPageCopy> = {
  'instant-report': {
    breadcrumbLabel: 'Instant Astrology Report',
    eyebrow: 'VEDIC ASTROLOGY',
    title: 'Instant Astrology Report',
    description: 'Explore personalized Vedic astrology insights based on your birth details.',
    heroImage: '/images/astrology/instant-report-hero.webp',
    heroImageAlt:
      'Ivory linen Vedic astrology report booklet embossed with antique gold celestial geometry beside brass dividers',
    infoEyebrow: 'OVERVIEW',
    infoHeading: 'About This Service',
    infoParagraph:
      'A traditional Vedic horoscope report brings together planetary placements and astrological interpretations in a digital format. Full service details will be shared here once finalized.',
    infoHighlights: [
      'Prepared from date, time, and place of birth.',
      'Traditional Vedic interpretations in a readable digital layout.',
      'Intended for reflection and cultural awareness.',
    ],
    infoImage: '/images/astrology/vedic-manuscript.webp',
    infoImageAlt:
      'Traditional Vedic palm-leaf and cotton paper scrolls beside an antique brass lamp and decorative geometric chart drawing',
    howItWorks: {
      eyebrow: 'HOW IT WORKS',
      heading: 'How Instant Astrology Report Works',
      steps: [
        {
          step: '01',
          title: 'Share Birth Details',
          description: 'Provide your date, time, and place of birth.',
        },
        {
          step: '02',
          title: 'Chart Preparation',
          description: 'Your Vedic chart and planetary placements are calculated.',
        },
        {
          step: '03',
          title: 'Receive Your Report',
          description: 'View and download your digital horoscope report.',
        },
      ],
    },
    faq: {
      eyebrow: 'GENERAL QUESTIONS',
      heading: 'Frequently Asked Questions',
      items: [
        {
          question: 'What details are generally needed for a Vedic report?',
          answer:
            'A standard Vedic horoscope typically uses your date of birth, exact time of birth, and place of birth to determine planetary placements.',
        },
        {
          question: 'Why does birth time matter?',
          answer:
            'In Vedic astrology, the rising sign (Lagna) shifts roughly every two hours, so an accurate birth time helps align the astrological houses.',
        },
        {
          question: 'Is a horoscope report a guarantee of future events?',
          answer:
            'No. Traditional astrology is offered as a reflective, cultural perspective rather than a guarantee of financial, medical, or personal outcomes.',
        },
        {
          question: 'When will final report details be available?',
          answer:
            'Final service details, pricing, and approved content will be updated on this page once confirmed.',
        },
      ],
    },
  },
  'video-consultation': {
    breadcrumbLabel: '1-on-1 Video Consultation',
    eyebrow: 'VEDIC ASTROLOGY',
    title: '1-on-1 Video Consultation',
    description:
      'Connect with a Vedic astrologer through a personalized online video consultation.',
    heroImage: '/images/astrology/video-consultation-hero.webp',
    heroImageAlt:
      'Indian Vedic astrologer conducting an online video consultation from a warm traditional study',
    infoEyebrow: 'OVERVIEW',
    infoHeading: 'About This Service',
    infoParagraph:
      'Online video consultations offer a dedicated space for one-on-one traditional astrological guidance from the comfort of home. Full service details will be shared here once finalized.',
    infoHighlights: [
      'Direct one-on-one video conversation.',
      'Attend comfortably from home on your schedule.',
      'Helpful for asking personal questions about your chart.',
    ],
    infoImage: '/images/astrology/consultation-study.webp',
    infoImageAlt:
      'Traditional wooden astrology desk prepared for a remote consultation with a laptop, brass lamp, and rolled charts',
    howItWorks: {
      eyebrow: 'HOW IT WORKS',
      heading: 'How 1-on-1 Video Consultation Works',
      steps: [
        {
          step: '01',
          title: 'Choose an Astrologer',
          description: 'Select an available astrologer and preferred language.',
        },
        {
          step: '02',
          title: 'Pick a Time Slot',
          description: 'Choose a convenient date and session duration.',
        },
        {
          step: '03',
          title: 'Join Video Call',
          description: 'Connect live online at your scheduled appointment time.',
        },
      ],
    },
    faq: {
      eyebrow: 'GENERAL QUESTIONS',
      heading: 'Frequently Asked Questions',
      items: [
        {
          question: 'What can I ask during a consultation?',
          answer:
            'Common topics include career, relationships, family matters, personal growth, and understanding your birth chart through a traditional Vedic lens.',
        },
        {
          question: 'Should I keep my birth details ready?',
          answer:
            'Yes. Having your date, time, and place of birth ready helps the astrologer review your chart during the session.',
        },
        {
          question: 'Do I need special software to join?',
          answer:
            'Online sessions are designed to work smoothly from a standard web browser with a camera and microphone.',
        },
        {
          question: 'When will final booking details and policies be posted?',
          answer:
            'Final schedules, supported languages, and rescheduling policies will be updated here once approved.',
        },
      ],
    },
  },
  'birth-chart': {
    breadcrumbLabel: 'Birth Chart & Kundali',
    eyebrow: 'VEDIC ASTROLOGY',
    title: 'Birth Chart & Kundali',
    description:
      'Explore your birth chart, planetary positions, and traditional Vedic astrology insights.',
    heroImage: '/images/astrology/birth-chart-hero.webp',
    heroImageAlt:
      'Decorative antique gold celestial zodiac wheel and traditional Vedic Kundali diamond illustration on warm ivory parchment',
    infoEyebrow: 'OVERVIEW',
    infoHeading: 'About Janma Kundali',
    infoParagraph:
      'A Janma Kundali is a traditional Vedic chart illustrating planetary placements in the sky. Illustrations shown here are decorative and do not represent a personalized calculation.',
    infoHighlights: [
      'Maps traditional positions of the Sun, Moon, and planets.',
      'Highlights Lagna (Ascendant), Rashi, and Nakshatra.',
      'Decorative visuals only on this overview page.',
    ],
    infoImage: '/images/astrology/nakshatra-celestial.webp',
    infoImageAlt:
      'Decorative antique gold constellation line art with crescent moon and radiant sun emblem on warm cream paper',
    howItWorks: {
      eyebrow: 'HOW IT WORKS',
      heading: 'How Birth Chart & Kundali Works',
      steps: [
        {
          step: '01',
          title: 'Provide Birth Info',
          description: 'Start with your date, time, and location of birth.',
        },
        {
          step: '02',
          title: 'View Your Kundali',
          description: 'See your Lagna, Rashi, and planetary placements.',
        },
        {
          step: '03',
          title: 'Explore Daily Insights',
          description: 'Check Nakshatra notes and auspicious daily timings.',
        },
      ],
    },
    faq: {
      eyebrow: 'GENERAL QUESTIONS',
      heading: 'Frequently Asked Questions',
      items: [
        {
          question: 'What is a Janma Kundali?',
          answer:
            'A Janma Kundali is a traditional Vedic astrological chart representing planetary positions at the time and place of birth.',
        },
        {
          question: 'What is the difference between Lagna and Rashi?',
          answer:
            'Lagna (Ascendant) is the sign rising on the eastern horizon at birth, while Rashi (Moon sign) is the sign occupied by the Moon.',
        },
        {
          question: 'What is a Nakshatra?',
          answer:
            'Vedic astrology divides the sky into 27 lunar constellations called Nakshatras. Your birth star is linked to the Moon’s position at birth.',
        },
        {
          question: 'Are the illustrations on this page personalized?',
          answer:
            'No. All diagrams and celestial artwork shown on this page are decorative placeholders until final content is added.',
        },
      ],
    },
  },
};
