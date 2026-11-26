export interface CityOption {
  name: string;
  coords: string;
  timezoneLabel: string;
  tzOffsetMinutes: number;
}

export const CITY_CATALOG: CityOption[] = [
  { name: 'Kochi, Kerala, India', coords: '9.9312,76.2673', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Thiruvananthapuram, Kerala, India', coords: '8.5241,76.9366', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Kozhikode, Kerala, India', coords: '11.2588,75.7804', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Thrissur, Kerala, India', coords: '10.5276,76.2144', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Kannur, Kerala, India', coords: '11.8745,75.3704', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Kottayam, Kerala, India', coords: '9.5916,76.5222', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Kollam, Kerala, India', coords: '8.8932,76.6141', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Palakkad, Kerala, India', coords: '10.7867,76.6548', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Malappuram, Kerala, India', coords: '11.0510,76.0711', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Alappuzha, Kerala, India', coords: '9.4981,76.3388', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'New Delhi, India', coords: '28.6139,77.2090', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Mumbai, India', coords: '19.0760,72.8777', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Bangalore, India', coords: '12.9716,77.5946', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Chennai, India', coords: '13.0827,80.2707', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Coimbatore, Tamil Nadu, India', coords: '11.0168,76.9558', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Madurai, Tamil Nadu, India', coords: '9.9252,78.1198', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Mangalore, Karnataka, India', coords: '12.9141,74.8560', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Mysore, Karnataka, India', coords: '12.2958,76.6394', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Hyderabad, India', coords: '17.3850,78.4867', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Kolkata, India', coords: '22.5726,88.3639', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Pune, India', coords: '18.5204,73.8567', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Ahmedabad, India', coords: '23.0225,72.5714', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Jaipur, India', coords: '26.9124,75.7873', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Surat, India', coords: '21.1702,72.8311', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Lucknow, India', coords: '26.8467,80.9462', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Kanpur, India', coords: '26.4499,80.3319', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Nagpur, India', coords: '21.1458,79.0882', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Indore, India', coords: '22.7196,75.8577', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Bhopal, India', coords: '23.2599,77.4126', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Patna, India', coords: '25.5941,85.1376', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Ludhiana, India', coords: '30.9010,75.8523', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Agra, India', coords: '27.1767,78.0081', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Varanasi, India', coords: '25.3176,83.0039', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Chandigarh, India', coords: '30.7333,76.7794', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Guwahati, India', coords: '26.1445,91.7362', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Bhubaneswar, India', coords: '20.2961,85.8245', timezoneLabel: 'IST (UTC +05:30)', tzOffsetMinutes: 330 },
  { name: 'Dubai, UAE', coords: '25.2048,55.2708', timezoneLabel: 'GST (UTC +04:00)', tzOffsetMinutes: 240 },
  { name: 'Abu Dhabi, UAE', coords: '24.4539,54.3773', timezoneLabel: 'GST (UTC +04:00)', tzOffsetMinutes: 240 },
  { name: 'Doha, Qatar', coords: '25.2854,51.5310', timezoneLabel: 'AST (UTC +03:00)', tzOffsetMinutes: 180 },
  { name: 'Riyadh, Saudi Arabia', coords: '24.7136,46.6753', timezoneLabel: 'AST (UTC +03:00)', tzOffsetMinutes: 180 },
  { name: 'Muscat, Oman', coords: '23.5880,58.3829', timezoneLabel: 'GST (UTC +04:00)', tzOffsetMinutes: 240 },
  { name: 'Singapore', coords: '1.3521,103.8198', timezoneLabel: 'SGT (UTC +08:00)', tzOffsetMinutes: 480 },
  { name: 'London, UK', coords: '51.5074,-0.1278', timezoneLabel: 'GMT (UTC +00:00)', tzOffsetMinutes: 0 },
  { name: 'New York, USA', coords: '40.7128,-74.0060', timezoneLabel: 'EST (UTC -05:00)', tzOffsetMinutes: -300 },
  { name: 'Toronto, Canada', coords: '43.6510,-79.3470', timezoneLabel: 'EST (UTC -05:00)', tzOffsetMinutes: -300 },
  { name: 'Sydney, Australia', coords: '-33.8688,151.2093', timezoneLabel: 'AEST (UTC +10:00)', tzOffsetMinutes: 600 },
];

export interface ReportInput {
  name: string;
  gender: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  place: string;
  coordinates: string; // "lat,lon"
  timezoneLabel?: string;
  tzOffsetMinutes?: number;
  generationDate?: string;
}

export interface ProkeralaNamedRef {
  name?: string;
}

export interface ProkeralaNakshatraRef {
  name?: string;
  pada?: number;
  lord?: ProkeralaNamedRef;
}

export interface ProkeralaAdditionalInfo {
  deity?: string;
  ganam?: string;
  symbol?: string;
  animal_sign?: string;
  nadi?: string;
  color?: string;
  best_direction?: string;
  syllables?: string;
  birth_stone?: string;
  gender?: string;
  planet?: string;
  enemy_yoni?: string;
}

export interface ProkeralaBirthDetails {
  nakshatra?: ProkeralaNakshatraRef;
  chandra_rasi?: { name?: string; lord?: ProkeralaNamedRef };
  soorya_rasi?: { name?: string; lord?: ProkeralaNamedRef };
  surya_rasi?: { name?: string; lord?: ProkeralaNamedRef };
  zodiac?: ProkeralaNamedRef;
  additional_info?: ProkeralaAdditionalInfo;
}

export interface ProkeralaPlanetItem {
  name?: string;
  rasi?: ProkeralaNamedRef;
  degree?: number;
  is_retrograde?: boolean;
}

export interface ProkeralaYogaItem {
  name?: string;
  description?: string;
  has_yoga?: boolean;
}

export interface ProkeralaMangalDosha {
  has_dosha?: boolean;
  has_mangal_dosha?: boolean;
  description?: string;
}

export interface ProkeralaKaalSarpDosha {
  has_dosha?: boolean;
  has_kaal_sarp_dosha?: boolean;
  kaal_sarp_type?: string;
  description?: string;
}

export interface ProkeralaKundli {
  nakshatra_details?: ProkeralaBirthDetails;
  planet_position?: ProkeralaPlanetItem[];
  yoga_details?: ProkeralaYogaItem[];
  mangal_dosha?: ProkeralaMangalDosha;
}

export interface ProkeralaPanchang {
  sunrise?: string;
  sunset?: string;
  tithi?: { name?: string; paksha?: string }[];
  nakshatra?: { name?: string; lord?: ProkeralaNamedRef }[];
  yoga?: { name?: string }[];
  karana?: { name?: string }[];
}

export interface ProkeralaPayload {
  birthDetails?: ProkeralaBirthDetails | null;
  kundli?: ProkeralaKundli | null;
  kundliAdvanced?: ProkeralaKundli | null;
  planetPosition?: { planet_position?: ProkeralaPlanetItem[] } | null;
  mangalDosha?: ProkeralaMangalDosha | null;
  kaalSarpDosha?: ProkeralaKaalSarpDosha | null;
  birthPanchang?: ProkeralaPanchang | null;
  todayPanchang?: ProkeralaPanchang | null;
}

export interface PlanetPlacement {
  name: string;
  shortCode: string;
  sanskritName: string;
  signIndex: number; // 0..11
  signName: string;
  vedicSignName: string;
  signLord: string;
  house: number; // 1..12
  longitude: number;
  degreeInSign: number;
  dms: string;
  nakshatra: string;
  pada: number;
  isRetrograde: boolean;
  dignity: string;
}

export interface HouseAnalysisItem {
  houseNumber: number;
  sanskritName: string;
  theme: string;
  signName: string;
  vedicSignName: string;
  lord: string;
  occupants: string[];
  summary: string;
}

export interface DashaPeriodItem {
  lord: string;
  sanskritName: string;
  startDate: string;
  endDate: string;
  durationYears: number;
  isCurrent: boolean;
  theme: string;
}

export interface YogaItem {
  name: string;
  category: string;
  status: string;
  formation: string;
  explanation: string;
}

export interface DoshaItem {
  name: string;
  status: string;
  severity: 'clear' | 'mild' | 'present';
  summary: string;
  meaning: string;
  guidance: string;
}

export interface TransitItem {
  planet: string;
  sanskritName: string;
  currentSign: string;
  vedicSign: string;
  houseFromMoon: number;
  houseFromLagna: number;
  isRetrograde: boolean;
  tone: 'Supportive' | 'Balanced' | 'Mindful';
  impact: string;
}

export interface PremiumHoroscopeReport {
  meta: {
    reportId: string;
    generatedAt: string;
    generatedDateFormatted: string;
    ayanamsaName: string;
    dataSource: string;
    verificationUrl: string;
  };
  customer: {
    name: string;
    gender: string;
    dob: string;
    dobFormatted: string;
    tob: string;
    tobFormatted: string;
    place: string;
    latitude: number;
    longitude: number;
    coordinatesDisplay: string;
    timezone: string;
    generationDateFormatted: string;
  };
  summary: {
    ascendant: string;
    ascendantVedic: string;
    ascendantLord: string;
    ascendantDegree: string;
    moonSign: string;
    moonSignVedic: string;
    moonSignLord: string;
    sunSign: string;
    sunSignVedic: string;
    sunSignLord: string;
    westernZodiac: string;
    nakshatra: string;
    nakshatraLord: string;
    nakshatraPada: number;
    birthTithi: string;
    birthYoga: string;
    birthKarana: string;
    weekday: string;
  };
  cosmological: {
    deity: string;
    ganam: string;
    symbol: string;
    animalSign: string;
    nadi: string;
    color: string;
    bestDirection: string;
    syllables: string;
    birthStone: string;
    gender: string;
    planet: string;
    enemyYoni: string;
  };
  ascendant: {
    signIndex: number;
    signName: string;
    vedicSignName: string;
    lord: string;
    degreeInSign: number;
    dms: string;
    nakshatra: string;
    pada: number;
  };
  planets: PlanetPlacement[];
  houses: HouseAnalysisItem[];
  dasha: {
    system: string;
    currentMahadasha: {
      lord: string;
      sanskritName: string;
      startDate: string;
      endDate: string;
      theme: string;
    };
    currentAntardasha: {
      lord: string;
      sanskritName: string;
      startDate: string;
      endDate: string;
      theme: string;
    };
    remainingPeriod: {
      mahadashaRemaining: string;
      antardashaRemaining: string;
    };
    nextMahadasha: {
      lord: string;
      sanskritName: string;
      startDate: string;
      endDate: string;
    };
    timeline: DashaPeriodItem[];
  };
  yogas: YogaItem[];
  doshas: DoshaItem[];
  career: {
    overview: string;
    strengths: string[];
    suitableDirections: string[];
    businessVsEmployment: string;
    opportunityTiming: string;
  };
  finance: {
    overview: string;
    wealthIndicators: string;
    savingsTendencies: string;
    investmentOutlook: string;
    majorPeriods: string;
  };
  relationships: {
    overview: string;
    compatibilityThemes: string;
    partnershipDynamics: string;
    guidance: string;
  };
  health: {
    overview: string;
    constitutionalProfile: string;
    areasToMind: string;
    mindfulPeriods: string;
    wellnessNote: string;
  };
  education: {
    overview: string;
    learningStrengths: string;
    higherEducation: string;
    skillDevelopment: string;
  };
  family: {
    overview: string;
    domesticHarmony: string;
    childrenObservations: string;
  };
  transits: {
    asOfDate: string;
    overview: string;
    items: TransitItem[];
  };
  favourable: {
    luckyColours: string[];
    luckyNumbers: number[];
    luckyDays: string[];
    favourableDirections: string[];
    birthStone: string;
    rulingDeity: string;
  };
  todayPanchang: {
    dateFormatted: string;
    location: string;
    tithi: string;
    paksha: string;
    nakshatra: string;
    nakshatraLord: string;
    yoga: string;
    karana: string;
    sunrise: string;
    sunset: string;
    weekday: string;
  };
  generalGuidance: {
    opening: string;
    pillars: { title: string; advice: string }[];
    closing: string;
  };
}

// ============================================================================
// CLASSICAL VEDIC REFERENCE TABLES
// ============================================================================

interface RashiMeta {
  index: number;
  english: string;
  vedic: string;
  lord: string;
  lordSanskrit: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  modality: 'Movable' | 'Fixed' | 'Dual';
  direction: string;
  colours: string[];
  numbers: number[];
  days: string[];
  trait: string;
  careerFields: string[];
}

const RASHIS: RashiMeta[] = [
  {
    index: 0, english: 'Aries', vedic: 'Mesha', lord: 'Mars', lordSanskrit: 'Mangala',
    element: 'Fire', modality: 'Movable', direction: 'East',
    colours: ['Coral Red', 'Saffron', 'Warm White'], numbers: [1, 9, 5], days: ['Tuesday', 'Sunday', 'Thursday'],
    trait: 'pioneering drive, initiative, and decisive energy',
    careerFields: ['Leadership & Operations', 'Engineering & Defence', 'Entrepreneurship', 'Sports & Athletics'],
  },
  {
    index: 1, english: 'Taurus', vedic: 'Vrishabha', lord: 'Venus', lordSanskrit: 'Shukra',
    element: 'Earth', modality: 'Fixed', direction: 'South',
    colours: ['Ivory White', 'Emerald Green', 'Pastel Pink'], numbers: [2, 6, 8], days: ['Friday', 'Wednesday', 'Saturday'],
    trait: 'steadfast resolve, aesthetic sensibility, and patient accumulation',
    careerFields: ['Finance & Banking', 'Design & Architecture', 'Hospitality & Luxury', 'Real Estate & Agriculture'],
  },
  {
    index: 2, english: 'Gemini', vedic: 'Mithuna', lord: 'Mercury', lordSanskrit: 'Budha',
    element: 'Air', modality: 'Dual', direction: 'West',
    colours: ['Leaf Green', 'Soft Yellow', 'Silver White'], numbers: [3, 5, 6], days: ['Wednesday', 'Friday', 'Monday'],
    trait: 'intellectual agility, eloquence, and versatile curiosity',
    careerFields: ['Communications & Media', 'Technology & Data', 'Consulting & Advisory', 'Commerce & Publishing'],
  },
  {
    index: 3, english: 'Cancer', vedic: 'Karka', lord: 'Moon', lordSanskrit: 'Chandra',
    element: 'Water', modality: 'Movable', direction: 'North',
    colours: ['Pearl White', 'Silver Cream', 'Light Blue'], numbers: [2, 7, 9], days: ['Monday', 'Thursday', 'Tuesday'],
    trait: 'deep emotional intelligence, protective care, and intuitive discernment',
    careerFields: ['Healthcare & Wellness', 'Education & Mentoring', 'Public Service', 'Hospitality & Real Estate'],
  },
  {
    index: 4, english: 'Leo', vedic: 'Simha', lord: 'Sun', lordSanskrit: 'Surya',
    element: 'Fire', modality: 'Fixed', direction: 'East',
    colours: ['Royal Gold', 'Saffron Orange', 'Ruby Red'], numbers: [1, 4, 9], days: ['Sunday', 'Tuesday', 'Thursday'],
    trait: 'dignified presence, creative vision, and natural authority',
    careerFields: ['Executive Management', 'Government & Administration', 'Creative Direction', 'Policy & Strategy'],
  },
  {
    index: 5, english: 'Virgo', vedic: 'Kanya', lord: 'Mercury', lordSanskrit: 'Budha',
    element: 'Earth', modality: 'Dual', direction: 'South',
    colours: ['Sage Green', 'Cream', 'Soft Blue'], numbers: [5, 6, 3], days: ['Wednesday', 'Friday', 'Saturday'],
    trait: 'analytical clarity, craftsmanship, and methodical problem-solving',
    careerFields: ['Analytics & Auditing', 'Healthcare & Research', 'Software Engineering', 'Quality & Precision Craft'],
  },
  {
    index: 6, english: 'Libra', vedic: 'Tula', lord: 'Venus', lordSanskrit: 'Shukra',
    element: 'Air', modality: 'Movable', direction: 'West',
    colours: ['Diamond White', 'Sky Blue', 'Light Gold'], numbers: [6, 5, 8], days: ['Friday', 'Wednesday', 'Saturday'],
    trait: 'diplomatic poise, fairness, and refined interpersonal harmony',
    careerFields: ['Law & Mediation', 'Brand & Creative Arts', 'Partnerships & Trade', 'Architecture & Styling'],
  },
  {
    index: 7, english: 'Scorpio', vedic: 'Vrishchika', lord: 'Mars', lordSanskrit: 'Mangala',
    element: 'Water', modality: 'Fixed', direction: 'North',
    colours: ['Deep Maroon', 'Warm Ochre', 'Cream'], numbers: [9, 3, 2], days: ['Tuesday', 'Thursday', 'Monday'],
    trait: 'penetrating insight, quiet resilience, and transformative depth',
    careerFields: ['Research & Investigation', 'Finance & Risk Strategy', 'Psychology & Healing', 'Deep Technology'],
  },
  {
    index: 8, english: 'Sagittarius', vedic: 'Dhanu', lord: 'Jupiter', lordSanskrit: 'Guru',
    element: 'Fire', modality: 'Dual', direction: 'East',
    colours: ['Turmeric Yellow', 'Gold', 'Warm Cream'], numbers: [3, 9, 1], days: ['Thursday', 'Sunday', 'Tuesday'],
    trait: 'philosophical breadth, ethical conviction, and expansive optimism',
    careerFields: ['Higher Education & Teaching', 'Law & Ethics', 'Advisory & Publishing', 'Global Operations & Travel'],
  },
  {
    index: 9, english: 'Capricorn', vedic: 'Makara', lord: 'Saturn', lordSanskrit: 'Shani',
    element: 'Earth', modality: 'Movable', direction: 'South',
    colours: ['Royal Blue', 'Charcoal', 'Earthy Olive'], numbers: [8, 6, 5], days: ['Saturday', 'Friday', 'Wednesday'],
    trait: 'disciplined endurance, structural planning, and long-term mastery',
    careerFields: ['Corporate Strategy', 'Infrastructure & Engineering', 'Governance & Operations', 'Institutional Finance'],
  },
  {
    index: 10, english: 'Aquarius', vedic: 'Kumbha', lord: 'Saturn', lordSanskrit: 'Shani',
    element: 'Air', modality: 'Fixed', direction: 'West',
    colours: ['Electric Blue', 'Silver Grey', 'Deep Violet'], numbers: [8, 4, 6], days: ['Saturday', 'Wednesday', 'Friday'],
    trait: 'independent thinking, systems vision, and humanitarian focus',
    careerFields: ['Innovation & Research', 'Systems Architecture', 'Social Impact & Policy', 'Network Platforms'],
  },
  {
    index: 11, english: 'Pisces', vedic: 'Meena', lord: 'Jupiter', lordSanskrit: 'Guru',
    element: 'Water', modality: 'Dual', direction: 'North',
    colours: ['Saffron Yellow', 'Seafoam', 'Pearl White'], numbers: [3, 7, 2], days: ['Thursday', 'Monday', 'Sunday'],
    trait: 'compassionate imagination, spiritual receptivity, and reflective wisdom',
    careerFields: ['Counselling & Spiritual Arts', 'Creative Media & Writing', 'Healthcare & Caregiving', 'Global & Maritime Trade'],
  },
];

interface NakshatraMeta {
  name: string;
  lord: string;
  deity: string;
  ganam: string;
  symbol: string;
  animalSign: string;
  nadi: string;
  color: string;
  bestDirection: string;
  syllables: string;
  birthStone: string;
  gender: string;
  enemyYoni: string;
}

const NAKSHATRAS: NakshatraMeta[] = [
  { name: 'Ashwini', lord: 'Ketu', deity: 'Ashwini Kumaras', ganam: 'Deva', symbol: 'Horse Head', animalSign: 'Horse', nadi: 'Vata', color: 'Blood Red', bestDirection: 'South', syllables: 'Chu, Che, Cho, La', birthStone: 'Cat’s Eye', gender: 'Male', enemyYoni: 'Buffalo' },
  { name: 'Bharani', lord: 'Venus', deity: 'Yama', ganam: 'Manushya', symbol: 'Vessel', animalSign: 'Elephant', nadi: 'Pitta', color: 'Crimson', bestDirection: 'West', syllables: 'Li, Lu, Le, Lo', birthStone: 'Diamond', gender: 'Female', enemyYoni: 'Lion' },
  { name: 'Krittika', lord: 'Sun', deity: 'Agni', ganam: 'Rakshasa', symbol: 'Sacred Flame', animalSign: 'Sheep', nadi: 'Kapha', color: 'White', bestDirection: 'North', syllables: 'A, E, U, Ea', birthStone: 'Ruby', gender: 'Female', enemyYoni: 'Monkey' },
  { name: 'Rohini', lord: 'Moon', deity: 'Brahma', ganam: 'Manushya', symbol: 'Chariot', animalSign: 'Serpent', nadi: 'Kapha', color: 'Pearl White', bestDirection: 'East', syllables: 'O, Va, Vi, Vu', birthStone: 'Pearl', gender: 'Female', enemyYoni: 'Mongoose' },
  { name: 'Mrigashira', lord: 'Mars', deity: 'Soma', ganam: 'Deva', symbol: 'Deer Head', animalSign: 'Serpent', nadi: 'Pitta', color: 'Silver Grey', bestDirection: 'South', syllables: 'Ve, Vo, Ka, Ki', birthStone: 'Red Coral', gender: 'Neutral', enemyYoni: 'Mongoose' },
  { name: 'Ardra', lord: 'Rahu', deity: 'Rudra', ganam: 'Manushya', symbol: 'Teardrop / Diamond', animalSign: 'Dog', nadi: 'Vata', color: 'Emerald Green', bestDirection: 'West', syllables: 'Ku, Gha, Ng, Chha', birthStone: 'Hessonite', gender: 'Female', enemyYoni: 'Deer' },
  { name: 'Punarvasu', lord: 'Jupiter', deity: 'Aditi', ganam: 'Deva', symbol: 'Bow & Quiver', animalSign: 'Cat', nadi: 'Vata', color: 'Lead Grey', bestDirection: 'North', syllables: 'Ke, Ko, Ha, Hi', birthStone: 'Yellow Sapphire', gender: 'Male', enemyYoni: 'Rat' },
  { name: 'Pushya', lord: 'Saturn', deity: 'Brihaspati', ganam: 'Deva', symbol: 'Lotus Flower', animalSign: 'Sheep', nadi: 'Pitta', color: 'Royal Blue', bestDirection: 'East', syllables: 'Hu, He, Ho, Da', birthStone: 'Blue Sapphire', gender: 'Male', enemyYoni: 'Monkey' },
  { name: 'Ashlesha', lord: 'Mercury', deity: 'Nagas (Sarpas)', ganam: 'Rakshasa', symbol: 'Coiled Serpent', animalSign: 'Cat', nadi: 'Kapha', color: 'Deep Red', bestDirection: 'South', syllables: 'Di, Du, De, Do', birthStone: 'Emerald', gender: 'Female', enemyYoni: 'Rat' },
  { name: 'Magha', lord: 'Ketu', deity: 'Pitris / Pitragana', ganam: 'Asura', symbol: 'Palanquin', animalSign: 'Rat', nadi: 'Kapha', color: 'Cream', bestDirection: 'West', syllables: 'Ma, Me, Mu, Mi', birthStone: 'Chrysoberyl', gender: 'Male', enemyYoni: 'Cat' },
  { name: 'Purva Phalguni', lord: 'Venus', deity: 'Bhaga', ganam: 'Manushya', symbol: 'Hammock', animalSign: 'Rat', nadi: 'Pitta', color: 'Light Brown', bestDirection: 'North', syllables: 'Mo, Ta, Ti, Tu', birthStone: 'Diamond', gender: 'Female', enemyYoni: 'Cat' },
  { name: 'Uttara Phalguni', lord: 'Sun', deity: 'Aryaman', ganam: 'Manushya', symbol: 'Four-poster Couch', animalSign: 'Cow', nadi: 'Vata', color: 'Bright Blue', bestDirection: 'East', syllables: 'Te, To, Pa, Pi', birthStone: 'Ruby', gender: 'Female', enemyYoni: 'Tiger' },
  { name: 'Hasta', lord: 'Moon', deity: 'Savitar', ganam: 'Deva', symbol: 'Open Hand', animalSign: 'Buffalo', nadi: 'Vata', color: 'Deep Green', bestDirection: 'South', syllables: 'Pu, Sha, Na, Tha', birthStone: 'Pearl', gender: 'Male', enemyYoni: 'Horse' },
  { name: 'Chitra', lord: 'Mars', deity: 'Vishwakarma', ganam: 'Rakshasa', symbol: 'Shining Jewel', animalSign: 'Tiger', nadi: 'Pitta', color: 'Black', bestDirection: 'West', syllables: 'Pe, Po, Ra, Ri', birthStone: 'Red Coral', gender: 'Female', enemyYoni: 'Cow' },
  { name: 'Swati', lord: 'Rahu', deity: 'Vayu, Pawan', ganam: 'Deva', symbol: 'Coral / Young Shoot', animalSign: 'Buffalo', nadi: 'Kapha', color: 'Black', bestDirection: 'North', syllables: 'Ru, Re, Ro, Taa', birthStone: 'Hessonite', gender: 'Male', enemyYoni: 'Horse' },
  { name: 'Vishakha', lord: 'Jupiter', deity: 'Indra & Agni', ganam: 'Rakshasa', symbol: 'Triumphal Arch', animalSign: 'Tiger', nadi: 'Kapha', color: 'Golden', bestDirection: 'East', syllables: 'Ti, Tu, Te, To', birthStone: 'Yellow Sapphire', gender: 'Female', enemyYoni: 'Cow' },
  { name: 'Anuradha', lord: 'Saturn', deity: 'Mitra', ganam: 'Deva', symbol: 'Lotus Blossom', animalSign: 'Deer', nadi: 'Pitta', color: 'Reddish Brown', bestDirection: 'South', syllables: 'Na, Ni, Nu, Ne', birthStone: 'Blue Sapphire', gender: 'Male', enemyYoni: 'Dog' },
  { name: 'Jyeshtha', lord: 'Mercury', deity: 'Indra', ganam: 'Rakshasa', symbol: 'Protective Talisman', animalSign: 'Deer', nadi: 'Vata', color: 'Cream', bestDirection: 'West', syllables: 'No, Ya, Yi, Yu', birthStone: 'Emerald', gender: 'Female', enemyYoni: 'Dog' },
  { name: 'Mula', lord: 'Ketu', deity: 'Nirriti', ganam: 'Rakshasa', symbol: 'Tied Roots', animalSign: 'Dog', nadi: 'Vata', color: 'Mustard Yellow', bestDirection: 'North', syllables: 'Ye, Yo, Bha, Bhi', birthStone: 'Cat’s Eye', gender: 'Neutral', enemyYoni: 'Deer' },
  { name: 'Purva Ashadha', lord: 'Venus', deity: 'Apas (Water)', ganam: 'Manushya', symbol: 'Elephant Tusk / Fan', animalSign: 'Monkey', nadi: 'Pitta', color: 'Black', bestDirection: 'East', syllables: 'Bhu, Dha, Pha, Dha', birthStone: 'Diamond', gender: 'Female', enemyYoni: 'Sheep' },
  { name: 'Uttara Ashadha', lord: 'Sun', deity: 'Vishwadevas', ganam: 'Manushya', symbol: 'Elephant Tusk', animalSign: 'Mongoose', nadi: 'Kapha', color: 'Copper', bestDirection: 'South', syllables: 'Be, Bo, Ja, Ji', birthStone: 'Ruby', gender: 'Female', enemyYoni: 'Serpent' },
  { name: 'Shravana', lord: 'Moon', deity: 'Lord Vishnu', ganam: 'Deva', symbol: 'Three Footprints', animalSign: 'Monkey', nadi: 'Kapha', color: 'Light Blue', bestDirection: 'West', syllables: 'Ju, Je, Jo, Gha', birthStone: 'Pearl', gender: 'Male', enemyYoni: 'Sheep' },
  { name: 'Dhanishta', lord: 'Mars', deity: 'Ashta Vasus', ganam: 'Rakshasa', symbol: 'Sacred Drum', animalSign: 'Lion', nadi: 'Pitta', color: 'Silver Grey', bestDirection: 'North', syllables: 'Ga, Gi, Gu, Ge', birthStone: 'Red Coral', gender: 'Female', enemyYoni: 'Elephant' },
  { name: 'Shatabhisha', lord: 'Rahu', deity: 'Varuna', ganam: 'Rakshasa', symbol: 'Empty Circle', animalSign: 'Horse', nadi: 'Vata', color: 'Blue Green', bestDirection: 'East', syllables: 'Go, Sa, Si, Su', birthStone: 'Hessonite', gender: 'Neutral', enemyYoni: 'Buffalo' },
  { name: 'Purva Bhadrapada', lord: 'Jupiter', deity: 'Aja Ekapada', ganam: 'Manushya', symbol: 'Sword / Two Faces', animalSign: 'Lion', nadi: 'Vata', color: 'Silver Grey', bestDirection: 'South', syllables: 'Se, So, Da, Di', birthStone: 'Yellow Sapphire', gender: 'Male', enemyYoni: 'Elephant' },
  { name: 'Uttara Bhadrapada', lord: 'Saturn', deity: 'Ahir Budhnya', ganam: 'Manushya', symbol: 'Twins / Sacred Bed', animalSign: 'Cow', nadi: 'Pitta', color: 'Purple', bestDirection: 'West', syllables: 'Du, Tha, Jha, Da', birthStone: 'Blue Sapphire', gender: 'Male', enemyYoni: 'Tiger' },
  { name: 'Revati', lord: 'Mercury', deity: 'Pushan', ganam: 'Deva', symbol: 'Pair of Fish', animalSign: 'Elephant', nadi: 'Kapha', color: 'Warm Brown', bestDirection: 'North', syllables: 'De, Do, Cha, Chi', birthStone: 'Emerald', gender: 'Female', enemyYoni: 'Lion' },
];

const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
];

const NITHYA_YOGAS = [
  'Vishkumbha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula',
  'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

const MOVABLE_KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti (Bhadra)'];

const WEEKDAYS = [
  'Sunday (Ravivara)', 'Monday (Somavara)', 'Tuesday (Mangalavara)',
  'Wednesday (Budhavara)', 'Thursday (Guruvara)', 'Friday (Shukravara)', 'Saturday (Shanivara)',
];

const VIMSHOTTARI_ORDER = [
  { lord: 'Ketu', sanskrit: 'Ketu', years: 7, theme: 'Inner refinement, detachment from clutter, spiritual depth, and focused research.' },
  { lord: 'Venus', sanskrit: 'Shukra', years: 20, theme: 'Harmony, relationships, creative refinement, material comfort, and artistic growth.' },
  { lord: 'Sun', sanskrit: 'Surya', years: 6, theme: 'Visibility, leadership, self-assurance, recognition, and alignment with purpose.' },
  { lord: 'Moon', sanskrit: 'Chandra', years: 10, theme: 'Emotional enrichment, family connections, public receptivity, and intuition.' },
  { lord: 'Mars', sanskrit: 'Mangala', years: 7, theme: 'Action, initiative, courage, property or technical projects, and bold execution.' },
  { lord: 'Rahu', sanskrit: 'Rahu', years: 18, theme: 'Ambition, unconventional breakthroughs, global exposure, and rapid reinvention.' },
  { lord: 'Jupiter', sanskrit: 'Guru', years: 16, theme: 'Wisdom, expansion, mentorship, ethical growth, higher learning, and prosperity.' },
  { lord: 'Saturn', sanskrit: 'Shani', years: 19, theme: 'Discipline, enduring foundations, mastery through steady effort, and lasting authority.' },
  { lord: 'Mercury', sanskrit: 'Budha', years: 17, theme: 'Communication, intellect, skill acquisition, commerce, and strategic adaptability.' },
];

const PLANET_META: Record<string, { shortCode: string; sanskrit: string; exaltedSign: number; debilitatedSign: number; ownSigns: number[] }> = {
  Sun: { shortCode: 'Su', sanskrit: 'Surya', exaltedSign: 0, debilitatedSign: 6, ownSigns: [4] },
  Moon: { shortCode: 'Mo', sanskrit: 'Chandra', exaltedSign: 1, debilitatedSign: 7, ownSigns: [3] },
  Mars: { shortCode: 'Ma', sanskrit: 'Mangala', exaltedSign: 9, debilitatedSign: 3, ownSigns: [0, 7] },
  Mercury: { shortCode: 'Me', sanskrit: 'Budha', exaltedSign: 5, debilitatedSign: 11, ownSigns: [2, 5] },
  Jupiter: { shortCode: 'Ju', sanskrit: 'Guru', exaltedSign: 3, debilitatedSign: 9, ownSigns: [8, 11] },
  Venus: { shortCode: 'Ve', sanskrit: 'Shukra', exaltedSign: 11, debilitatedSign: 5, ownSigns: [1, 6] },
  Saturn: { shortCode: 'Sa', sanskrit: 'Shani', exaltedSign: 6, debilitatedSign: 0, ownSigns: [9, 10] },
  Rahu: { shortCode: 'Ra', sanskrit: 'Rahu', exaltedSign: 1, debilitatedSign: 7, ownSigns: [10] },
  Ketu: { shortCode: 'Ke', sanskrit: 'Ketu', exaltedSign: 7, debilitatedSign: 1, ownSigns: [7] },
};

const HOUSE_TEMPLATES: { num: number; sanskrit: string; theme: string; focus: string }[] = [
  { num: 1, sanskrit: 'Tanu Bhava', theme: 'Personality & Self', focus: 'core temperament, outward presence, vitality, and personal agency' },
  { num: 2, sanskrit: 'Dhana Bhava', theme: 'Wealth & Speech', focus: 'accumulated resources, family values, financial stability, and expressive speech' },
  { num: 3, sanskrit: 'Sahaja Bhava', theme: 'Communication & Courage', focus: 'self-effort, written and verbal expression, initiative, short travels, and sibling bonds' },
  { num: 4, sanskrit: 'Sukha Bhava', theme: 'Home & Domestic Peace', focus: 'emotional grounding, residence, property, maternal warmth, and inner contentment' },
  { num: 5, sanskrit: 'Putra Bhava', theme: 'Education & Creativity', focus: 'intellect, higher discernment, creative output, romance, and relationship with children' },
  { num: 6, sanskrit: 'Ripu Bhava', theme: 'Health & Daily Routine', focus: 'work ethic, resilience against obstacles, service, and day-to-day wellness habits' },
  { num: 7, sanskrit: 'Kalatra Bhava', theme: 'Marriage & Partnerships', focus: 'life partnership, collaborative ventures, mutual trust, and public dealings' },
  { num: 8, sanskrit: 'Randhra Bhava', theme: 'Transformation & Research', focus: 'deep inquiry, shared resources, adaptability during change, and quiet inner strength' },
  { num: 9, sanskrit: 'Dharma Bhava', theme: 'Fortune & Higher Wisdom', focus: 'ethics, mentorship, long-distance journeys, higher education, and philosophical outlook' },
  { num: 10, sanskrit: 'Karma Bhava', theme: 'Career & Profession', focus: 'vocation, public reputation, leadership responsibility, and measurable achievements' },
  { num: 11, sanskrit: 'Labha Bhava', theme: 'Gains & Aspirations', focus: 'long-term goals, social networks, income expansion, and fulfilment of ambitions' },
  { num: 12, sanskrit: 'Vyaya Bhava', theme: 'Spirituality & Reflection', focus: 'contemplation, global connections, charitable impulses, rest, and spiritual liberation' },
];

// ============================================================================
// ASTRONOMICAL HELPER FUNCTIONS (LAHIRI SIDEREAL)
// ============================================================================

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function norm360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function toDMS(degInSign: number): string {
  const d = Math.floor(degInSign);
  const mFloat = (degInSign - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.floor((mFloat - m) * 60);
  return `${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`;
}

function toJulianDay(utcDate: Date): number {
  let y = utcDate.getUTCFullYear();
  let m = utcDate.getUTCMonth() + 1;
  const d =
    utcDate.getUTCDate() +
    (utcDate.getUTCHours() + utcDate.getUTCMinutes() / 60 + utcDate.getUTCSeconds() / 3600) / 24;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function lahiriAyanamsa(jd: number): number {
  const yearsSinceJ2000 = (jd - 2451545.0) / 365.25;
  return 23.853056 + yearsSinceJ2000 * (50.2879695 / 3600);
}

function sunTropicalLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mrad = M * DEG2RAD;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  return norm360(L0 + C);
}

function moonTropicalLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * DEG2RAD;
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * DEG2RAD;
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * DEG2RAD;
  const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T) * DEG2RAD;

  const lon =
    Lp +
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * Math.sin(2 * D - M) -
    0.040923 * Math.sin(M - Mp) -
    0.034720 * Math.sin(D) -
    0.030383 * Math.sin(M + Mp) +
    0.015327 * Math.sin(2 * D - 2 * F);

  return norm360(lon);
}

interface OrbitalElements {
  a: number;
  e0: number;
  eRate: number;
  i0: number;
  L0: number;
  LRate: number;
  w0: number;
  wRate: number;
  node0: number;
}

const PLANET_ELEMENTS: Record<string, OrbitalElements> = {
  Earth: { a: 1.00000011, e0: 0.01671022, eRate: -0.00003804, i0: 0.00005, L0: 100.46435, LRate: 35999.37285, w0: 102.94719, wRate: 0.32327, node0: -11.26064 },
  Mercury: { a: 0.38709893, e0: 0.20563069, eRate: 0.00002527, i0: 7.00487, L0: 252.25084, LRate: 149472.67411, w0: 77.45645, wRate: 0.16047, node0: 48.33167 },
  Venus: { a: 0.72333199, e0: 0.00677323, eRate: -0.00004938, i0: 3.39471, L0: 181.97973, LRate: 58517.81539, w0: 131.53298, wRate: 0.00481, node0: 76.68069 },
  Mars: { a: 1.52366231, e0: 0.09341233, eRate: 0.00011902, i0: 1.85061, L0: 355.45332, LRate: 19140.29934, w0: 336.04084, wRate: 0.44441, node0: 49.57854 },
  Jupiter: { a: 5.20336301, e0: 0.04839266, eRate: -0.00012880, i0: 1.30530, L0: 34.40438, LRate: 3034.90567, w0: 14.75385, wRate: 0.21252, node0: 100.55615 },
  Saturn: { a: 9.53707032, e0: 0.05415060, eRate: -0.00036762, i0: 2.48446, L0: 49.94432, LRate: 1222.11379, w0: 92.43194, wRate: -0.41897, node0: 113.71504 },
};

function heliocentricXY(el: OrbitalElements, T: number): { x: number; y: number } {
  const e = el.e0 + el.eRate * T;
  const L = norm360(el.L0 + el.LRate * T);
  const wbar = norm360(el.w0 + el.wRate * T);
  const node = norm360(el.node0);
  const argPeri = (wbar - node) * DEG2RAD;
  const M = norm360(L - wbar) * DEG2RAD;

  let E = M + e * Math.sin(M);
  for (let k = 0; k < 6; k++) {
    E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }

  const xv = el.a * (Math.cos(E) - e);
  const yv = el.a * Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);

  const u = v + argPeri;
  const nodeRad = node * DEG2RAD;
  const incRad = el.i0 * DEG2RAD;

  const x = r * (Math.cos(nodeRad) * Math.cos(u) - Math.sin(nodeRad) * Math.sin(u) * Math.cos(incRad));
  const y = r * (Math.sin(nodeRad) * Math.cos(u) + Math.cos(nodeRad) * Math.sin(u) * Math.cos(incRad));
  return { x, y };
}

function planetTropicalLongitude(planet: 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn', jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const earth = heliocentricXY(PLANET_ELEMENTS.Earth, T);
  const p = heliocentricXY(PLANET_ELEMENTS[planet], T);
  return norm360(Math.atan2(p.y - earth.y, p.x - earth.x) * RAD2DEG);
}

function rahuTropicalLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  return norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
}

function ascendantSiderealLongitude(jd: number, latDeg: number, lonDeg: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const gmst = norm360(
    280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000
  );
  const lst = norm360(gmst + lonDeg) * DEG2RAD;
  const eps = (23.439291 - 0.0130042 * T) * DEG2RAD;
  const lat = latDeg * DEG2RAD;

  const y = Math.cos(lst);
  const x = -(Math.sin(lst) * Math.cos(eps) + Math.tan(lat) * Math.sin(eps));
  const tropicalAsc = norm360(Math.atan2(y, x) * RAD2DEG);
  return norm360(tropicalAsc - lahiriAyanamsa(jd));
}

function computeSunriseSunset(date: Date, latDeg: number, lonDeg: number, tzOffsetMinutes: number): { sunrise: string; sunset: string } {
  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000) + 1;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);

  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = latDeg * DEG2RAD;
  const zenith = 90.833 * DEG2RAD;
  const cosHa = Math.cos(zenith) / (Math.cos(latRad) * Math.cos(decl)) - Math.tan(latRad) * Math.tan(decl);
  const clampedCosHa = Math.max(-0.999, Math.min(0.999, cosHa));
  const haDeg = Math.acos(clampedCosHa) * RAD2DEG;

  const sunriseMin = 720 - 4 * (lonDeg + haDeg) - eqTime + tzOffsetMinutes;
  const sunsetMin = 720 - 4 * (lonDeg - haDeg) - eqTime + tzOffsetMinutes;

  const fmt = (mins: number) => {
    const normalized = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h24 = Math.floor(normalized / 60);
    const m = normalized % 60;
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
  };

  return { sunrise: fmt(sunriseMin), sunset: fmt(sunsetMin) };
}

function getKaranaName(halfTithiIndex: number): string {
  const idx = ((halfTithiIndex % 60) + 60) % 60;
  if (idx === 0) return 'Kimstughna';
  if (idx === 57) return 'Shakuni';
  if (idx === 58) return 'Chatushpada';
  if (idx === 59) return 'Naga';
  return MOVABLE_KARANAS[(idx - 1) % 7];
}

function getDignity(planet: string, signIndex: number): string {
  const meta = PLANET_META[planet];
  if (!meta) return 'Neutral';
  if (meta.exaltedSign === signIndex) return 'Exalted';
  if (meta.debilitatedSign === signIndex) return 'Debilitated';
  if (meta.ownSigns.includes(signIndex)) return 'Own Sign';
  return 'Active';
}

function getNakshatraFromLon(siderealLon: number): { index: number; meta: NakshatraMeta; pada: number } {
  const span = 360 / 27;
  const normalized = norm360(siderealLon);
  const index = Math.floor(normalized / span) % 27;
  const offsetInNak = normalized - index * span;
  const pada = Math.min(4, Math.floor(offsetInNak / (span / 4)) + 1);
  return { index, meta: NAKSHATRAS[index], pada };
}

function computeSiderealSnapshot(utcDate: Date, lat: number, lon: number) {
  const jd = toJulianDay(utcDate);
  const ayanamsa = lahiriAyanamsa(jd);

  const sunTrop = sunTropicalLongitude(jd);
  const moonTrop = moonTropicalLongitude(jd);
  const sunSid = norm360(sunTrop - ayanamsa);
  const moonSid = norm360(moonTrop - ayanamsa);
  const rahuSid = norm360(rahuTropicalLongitude(jd) - ayanamsa);
  const ketuSid = norm360(rahuSid + 180);

  const innerOuterNames: ('Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn')[] = [
    'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn',
  ];

  const ascSid = ascendantSiderealLongitude(jd, lat, lon);
  const ascSignIndex = Math.floor(ascSid / 30) % 12;

  const rawLongitudes: { name: string; sidLon: number; isRetro: boolean }[] = [
    { name: 'Sun', sidLon: sunSid, isRetro: false },
    { name: 'Moon', sidLon: moonSid, isRetro: false },
  ];

  for (const name of innerOuterNames) {
    const tropNow = planetTropicalLongitude(name, jd);
    const tropNext = planetTropicalLongitude(name, jd + 0.5);
    let delta = tropNext - tropNow;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    rawLongitudes.push({
      name,
      sidLon: norm360(tropNow - ayanamsa),
      isRetro: delta < 0,
    });
  }

  rawLongitudes.push({ name: 'Rahu', sidLon: rahuSid, isRetro: true });
  rawLongitudes.push({ name: 'Ketu', sidLon: ketuSid, isRetro: true });

  const planets: PlanetPlacement[] = rawLongitudes.map((p) => {
    const signIndex = Math.floor(p.sidLon / 30) % 12;
    const degInSign = p.sidLon % 30;
    const rashi = RASHIS[signIndex];
    const meta = PLANET_META[p.name];
    const nak = getNakshatraFromLon(p.sidLon);
    const house = ((signIndex - ascSignIndex + 12) % 12) + 1;
    return {
      name: p.name,
      shortCode: meta.shortCode,
      sanskritName: meta.sanskrit,
      signIndex,
      signName: rashi.english,
      vedicSignName: rashi.vedic,
      signLord: rashi.lord,
      house,
      longitude: Number(p.sidLon.toFixed(4)),
      degreeInSign: Number(degInSign.toFixed(4)),
      dms: toDMS(degInSign),
      nakshatra: nak.meta.name,
      pada: nak.pada,
      isRetrograde: p.isRetro,
      dignity: getDignity(p.name, signIndex),
    };
  });

  // Panchang values
  const diff = norm360(moonTrop - sunTrop);
  const tithiIdx = Math.floor(diff / 12) % 30;
  const paksha = tithiIdx < 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const tithiName = `${tithiIdx < 15 ? 'Shukla' : 'Krishna'} ${TITHI_NAMES[tithiIdx]}`;
  const yogaIdx = Math.floor(norm360(sunSid + moonSid) / (360 / 27)) % 27;
  const karanaName = getKaranaName(Math.floor(diff / 6));
  const westernSunSignIndex = Math.floor(sunTrop / 30) % 12;

  const ascNak = getNakshatraFromLon(ascSid);
  const moonNak = getNakshatraFromLon(moonSid);

  return {
    jd,
    ayanamsa,
    ascendant: {
      signIndex: ascSignIndex,
      signName: RASHIS[ascSignIndex].english,
      vedicSignName: RASHIS[ascSignIndex].vedic,
      lord: RASHIS[ascSignIndex].lord,
      degreeInSign: Number((ascSid % 30).toFixed(4)),
      dms: toDMS(ascSid % 30),
      nakshatra: ascNak.meta.name,
      pada: ascNak.pada,
    },
    planets,
    moonNak,
    westernZodiac: RASHIS[westernSunSignIndex].english,
    tithiName,
    paksha,
    yogaName: NITHYA_YOGAS[yogaIdx],
    karanaName,
  };
}

// ============================================================================
// FORMATTING & HASH UTILITIES
// ============================================================================

function formatLongDate(date: Date): string {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatTime12h(time24: string): string {
  const [hStr, mStr] = (time24 || '12:00').split(':');
  const h = Number(hStr) || 0;
  const m = Number(mStr) || 0;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${time24} (${h12}:${String(m).padStart(2, '0')} ${period})`;
}

function formatDurationMs(ms: number): string {
  if (ms <= 0) return 'Concluding soon';
  const totalDays = Math.floor(ms / 86400000);
  const years = Math.floor(totalDays / 365.25);
  const remAfterYears = totalDays - Math.floor(years * 365.25);
  const months = Math.floor(remAfterYears / 30.44);
  const days = Math.max(0, Math.round(remAfterYears - months * 30.44));
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'Year' : 'Years'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'Month' : 'Months'}`);
  if (years === 0 && days > 0) parts.push(`${days} ${days === 1 ? 'Day' : 'Days'}`);
  return parts.length > 0 ? parts.join(', ') : 'Less than 1 Month';
}

function generateDeterministicReportId(seed: string, genDate: Date): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = Math.abs(hash).toString(36).toUpperCase().slice(0, 6).padStart(6, '0');
  const y = genDate.getFullYear();
  const m = String(genDate.getMonth() + 1).padStart(2, '0');
  const d = String(genDate.getDate()).padStart(2, '0');
  return `PUN-${y}${m}${d}-${code}`;
}

function parseRashiIndexByName(name?: string): number | null {
  if (!name) return null;
  const lower = name.trim().toLowerCase();
  const found = RASHIS.find(
    (r) =>
      r.english.toLowerCase() === lower ||
      r.vedic.toLowerCase() === lower ||
      lower.includes(r.vedic.toLowerCase()) ||
      lower.includes(r.english.toLowerCase())
  );
  return found ? found.index : null;
}

function parseNakshatraByName(name?: string): NakshatraMeta | null {
  if (!name) return null;
  const lower = name.trim().toLowerCase();
  return (
    NAKSHATRAS.find((n) => n.name.toLowerCase() === lower || lower.includes(n.name.toLowerCase())) ||
    null
  );
}

// ============================================================================
// VIMSHOTTARI DASHA CALCULATOR
// ============================================================================

const MS_PER_YEAR = 365.2425 * 86400000;

function computeVimshottariDasha(birthUtc: Date, moonSiderealLon: number, referenceDate: Date) {
  const span = 360 / 27;
  const normLon = norm360(moonSiderealLon);
  const nakIndex = Math.floor(normLon / span) % 27;
  const elapsedFraction = (normLon - nakIndex * span) / span;
  const remainingFraction = 1 - elapsedFraction;

  const startCycleIndex = nakIndex % 9;
  const firstEntry = VIMSHOTTARI_ORDER[startCycleIndex];
  const firstDurationMs = firstEntry.years * remainingFraction * MS_PER_YEAR;
  const cycleStartMs = birthUtc.getTime() - firstEntry.years * elapsedFraction * MS_PER_YEAR;

  const timeline: (DashaPeriodItem & { startMs: number; endMs: number; cycleIdx: number })[] = [];
  let cursorMs = birthUtc.getTime();

  // Build 9 Mahadashas covering full 120-year cycle from birth
  for (let i = 0; i < 9; i++) {
    const idx = (startCycleIndex + i) % 9;
    const entry = VIMSHOTTARI_ORDER[idx];
    const startMs = cursorMs;
    const durationMs = i === 0 ? firstDurationMs : entry.years * MS_PER_YEAR;
    const endMs = startMs + durationMs;
    const refMs = referenceDate.getTime();
    const isCurrent = refMs >= startMs && refMs < endMs;

    timeline.push({
      lord: entry.lord,
      sanskritName: entry.sanskrit,
      startDate: formatShortDate(new Date(startMs)),
      endDate: formatShortDate(new Date(endMs)),
      durationYears: i === 0 ? Number((entry.years * remainingFraction).toFixed(1)) : entry.years,
      isCurrent,
      theme: entry.theme,
      startMs,
      endMs,
      cycleIdx: idx,
    });
    cursorMs = endMs;
  }

  // If referenceDate is before birth (e.g. future test date) or past 120y, select closest active Mahadasha
  let activeIdx = timeline.findIndex((t) => t.isCurrent);
  if (activeIdx === -1) {
    activeIdx = referenceDate.getTime() < birthUtc.getTime() ? 0 : timeline.length - 1;
    timeline[activeIdx].isCurrent = true;
  }

  const activeMd = timeline[activeIdx];
  const nextMd = timeline[(activeIdx + 1) % timeline.length];

  // Compute Antardashas within the active Mahadasha using its true full cycle start
  const activeFullStartMs =
    activeIdx === 0 ? cycleStartMs : activeMd.startMs;
  const mdFullYears = VIMSHOTTARI_ORDER[activeMd.cycleIdx].years;

  let adCursor = activeFullStartMs;
  let activeAd = {
    lord: activeMd.lord,
    sanskritName: activeMd.sanskritName,
    startMs: activeMd.startMs,
    endMs: activeMd.endMs,
    theme: activeMd.theme,
  };

  for (let j = 0; j < 9; j++) {
    const adIdx = (activeMd.cycleIdx + j) % 9;
    const adEntry = VIMSHOTTARI_ORDER[adIdx];
    const adDurationMs = ((mdFullYears * adEntry.years) / 120) * MS_PER_YEAR;
    const adStart = adCursor;
    const adEnd = adStart + adDurationMs;
    const effectiveRef = Math.max(birthUtc.getTime(), referenceDate.getTime());
    if (effectiveRef >= adStart && effectiveRef < adEnd) {
      activeAd = {
        lord: adEntry.lord,
        sanskritName: adEntry.sanskrit,
        startMs: Math.max(adStart, birthUtc.getTime()),
        endMs: adEnd,
        theme: adEntry.theme,
      };
      break;
    }
    adCursor = adEnd;
  }

  const effectiveRef = Math.max(birthUtc.getTime(), referenceDate.getTime());

  return {
    system: 'Vimshottari Dasha (120-Year Nakshatra Cycle)',
    currentMahadasha: {
      lord: activeMd.lord,
      sanskritName: activeMd.sanskritName,
      startDate: activeMd.startDate,
      endDate: activeMd.endDate,
      theme: activeMd.theme,
    },
    currentAntardasha: {
      lord: activeAd.lord,
      sanskritName: activeAd.sanskritName,
      startDate: formatShortDate(new Date(activeAd.startMs)),
      endDate: formatShortDate(new Date(activeAd.endMs)),
      theme: activeAd.theme,
    },
    remainingPeriod: {
      mahadashaRemaining: formatDurationMs(activeMd.endMs - effectiveRef),
      antardashaRemaining: formatDurationMs(activeAd.endMs - effectiveRef),
    },
    nextMahadasha: {
      lord: nextMd.lord,
      sanskritName: nextMd.sanskritName,
      startDate: nextMd.startDate,
      endDate: nextMd.endDate,
    },
    timeline: timeline.map((item) => ({
      lord: item.lord,
      sanskritName: item.sanskritName,
      startDate: item.startDate,
      endDate: item.endDate,
      durationYears: item.durationYears,
      isCurrent: item.isCurrent,
      theme: item.theme,
    })),
  };
}

// ============================================================================
// YOGAS, DOSHAS, HOUSES & DOMAIN INTERPRETATIONS
// ============================================================================

function evaluateYogas(planets: PlanetPlacement[], ascSignIndex: number, apiYogas?: ProkeralaYogaItem[]): YogaItem[] {
  const yogas: YogaItem[] = [];
  const byName = new Map(planets.map((p) => [p.name, p]));
  const sun = byName.get('Sun')!;
  const moon = byName.get('Moon')!;
  const mars = byName.get('Mars')!;
  const mercury = byName.get('Mercury')!;
  const jupiter = byName.get('Jupiter')!;
  const venus = byName.get('Venus')!;
  const saturn = byName.get('Saturn')!;

  const distFromMoon = (p: PlanetPlacement) => ((p.signIndex - moon.signIndex + 12) % 12) + 1;
  const isKendra = (h: number) => [1, 4, 7, 10].includes(h);
  const isOwnOrExalted = (p: PlanetPlacement) => p.dignity === 'Own Sign' || p.dignity === 'Exalted';

  // 1. Gajakesari Yoga
  if (isKendra(distFromMoon(jupiter))) {
    yogas.push({
      name: 'Gajakesari Yoga',
      category: 'Major Benefic Yoga',
      status: 'Active',
      formation: `Jupiter in ${jupiter.vedicSignName} forms a Kendra (${distFromMoon(jupiter)}th house) from natal Moon in ${moon.vedicSignName}.`,
      explanation: 'Traditionally associated with clarity of intellect, respected reputation, ethical judgment, and enduring goodwill over time.',
    });
  }

  // 2. Budhaditya Yoga
  if (sun.signIndex === mercury.signIndex) {
    yogas.push({
      name: 'Budhaditya Yoga',
      category: 'Intellect & Expression Yoga',
      status: 'Active',
      formation: `Sun and Mercury conjoin in ${sun.vedicSignName} (House ${sun.house}).`,
      explanation: 'Highlights analytical sharpness, persuasive communication, structured thinking, and competence in advisory or leadership work.',
    });
  }

  // 3. Chandra-Mangala Yoga
  const marsFromMoon = distFromMoon(mars);
  if (marsFromMoon === 1 || marsFromMoon === 7) {
    yogas.push({
      name: 'Chandra-Mangala Yoga',
      category: 'Enterprise & Drive Yoga',
      status: 'Active',
      formation: `Moon (${moon.vedicSignName}) and Mars (${mars.vedicSignName}) connect across Houses ${moon.house} & ${mars.house}.`,
      explanation: 'Indicates practical resourcefulness, courageous initiative, and strong drive to convert ideas into tangible material progress.',
    });
  }

  // 4. Pancha Mahapurusha Yogas
  const mahapurushaCandidates: { planet: PlanetPlacement; yogaName: string; desc: string }[] = [
    { planet: mars, yogaName: 'Ruchaka Mahapurusha Yoga', desc: 'Signifies bold courage, executive discipline, and protective strength in competitive environments.' },
    { planet: mercury, yogaName: 'Bhadra Mahapurusha Yoga', desc: 'Enhances articulate intellect, commercial acumen, and graceful problem-solving.' },
    { planet: jupiter, yogaName: 'Hamsa Mahapurusha Yoga', desc: 'Reflects noble ideals, spiritual wisdom, mentorship capacity, and trusted standing.' },
    { planet: venus, yogaName: 'Malavya Mahapurusha Yoga', desc: 'Supports aesthetic refinement, harmonious relationships, and appreciation for quality and comfort.' },
    { planet: saturn, yogaName: 'Sasa Mahapurusha Yoga', desc: 'Bestows administrative endurance, strategic patience, and steady rise to authority.' },
  ];

  for (const item of mahapurushaCandidates) {
    if (isKendra(item.planet.house) && isOwnOrExalted(item.planet)) {
      yogas.push({
        name: item.yogaName,
        category: 'Pancha Mahapurusha Yoga',
        status: 'Active',
        formation: `${item.planet.name} occupies ${item.planet.dignity.toLowerCase()} ${item.planet.vedicSignName} in Kendra House ${item.planet.house}.`,
        explanation: item.desc,
      });
    }
  }

  // 5. Sunapha / Anapha / Durudhara Yoga (planets excluding Sun/Rahu/Ketu in 2nd & 12th from Moon)
  const lunarFlankers = [mars, mercury, jupiter, venus, saturn];
  const in2ndFromMoon = lunarFlankers.filter((p) => distFromMoon(p) === 2);
  const in12thFromMoon = lunarFlankers.filter((p) => distFromMoon(p) === 12);
  if (in2ndFromMoon.length > 0 && in12thFromMoon.length > 0) {
    yogas.push({
      name: 'Durudhara Yoga',
      category: 'Chandra (Lunar) Yoga',
      status: 'Active',
      formation: `Moon is flanked by ${in2ndFromMoon.map((p) => p.name).join(', ')} (2nd) and ${in12thFromMoon.map((p) => p.name).join(', ')} (12th).`,
      explanation: 'Provides emotional balance, supportive networks, and steadiness when navigating major life decisions.',
    });
  } else if (in2ndFromMoon.length > 0) {
    yogas.push({
      name: 'Sunapha Yoga',
      category: 'Chandra (Lunar) Yoga',
      status: 'Active',
      formation: `${in2ndFromMoon.map((p) => p.name).join(', ')} placed in the 2nd house from natal Moon.`,
      explanation: 'Encourages self-earned progress, practical foresight, and steady personal achievement through one’s own capabilities.',
    });
  } else if (in12thFromMoon.length > 0) {
    yogas.push({
      name: 'Anapha Yoga',
      category: 'Chandra (Lunar) Yoga',
      status: 'Active',
      formation: `${in12thFromMoon.map((p) => p.name).join(', ')} placed in the 12th house from natal Moon.`,
      explanation: 'Promotes dignified conduct, calm composure, reflective awareness, and respected social presence.',
    });
  }

  // 6. Amala Yoga (Natural benefic in 10th from Lagna or Moon)
  const benefics = [jupiter, venus, mercury];
  const tenthBenefic = benefics.find((p) => p.house === 10 || distFromMoon(p) === 10);
  if (tenthBenefic) {
    yogas.push({
      name: 'Amala Yoga',
      category: 'Career & Reputation Yoga',
      status: 'Active',
      formation: `Natural benefic ${tenthBenefic.name} occupies the 10th house from ${tenthBenefic.house === 10 ? 'Ascendant' : 'Moon'}.`,
      explanation: 'Indicates integrity in professional conduct, lasting goodwill, and respect earned through principled work.',
    });
  }

  // 7. Dhana / Prosperity Connection (2nd, 5th, 9th, 11th house lords)
  const getLordOfHouse = (h: number) => RASHIS[(ascSignIndex + h - 1) % 12].lord;
  const wealthHouseLords = [2, 5, 9, 11].map((h) => ({ h, lord: getLordOfHouse(h) }));
  const wealthPlanetsInWealthHouses = wealthHouseLords.filter(({ lord }) => {
    const p = byName.get(lord);
    return p && [1, 2, 5, 9, 11].includes(p.house);
  });
  if (wealthPlanetsInWealthHouses.length >= 2) {
    const uniqueLords = Array.from(new Set(wealthPlanetsInWealthHouses.map((w) => w.lord)));
    yogas.push({
      name: 'Dhana & Prosperity Combination',
      category: 'Wealth Indicator',
      status: 'Active',
      formation: `Key prosperity lords (${uniqueLords.slice(0, 3).join(', ')}) occupy supportive trine or wealth houses.`,
      explanation: 'Points toward capacity for long-term resource building, prudent financial judgment, and cumulative gains across mature life stages.',
    });
  }

  // 8. Rajayoga (Kendra-Trikona Lord Conjunction)
  const kendraLords = new Set([1, 4, 7, 10].map(getLordOfHouse));
  const trikonaLords = new Set([1, 5, 9].map(getLordOfHouse));
  for (const kLord of kendraLords) {
    for (const tLord of trikonaLords) {
      if (kLord === tLord) continue;
      const pk = byName.get(kLord);
      const pt = byName.get(tLord);
      if (pk && pt && pk.signIndex === pt.signIndex) {
        yogas.push({
          name: 'Kendra-Trikona Rajayoga',
          category: 'Elevation Yoga',
          status: 'Active',
          formation: `Kendra lord ${kLord} and Trikona lord ${tLord} conjoin in ${pk.vedicSignName} (House ${pk.house}).`,
          explanation: 'Unites effort with good fortune, supporting meaningful recognition, leadership opportunities, and purpose-driven success.',
        });
        break;
      }
    }
    if (yogas.some((y) => y.name === 'Kendra-Trikona Rajayoga')) break;
  }

  // Merge Prokerala API yogas if provided
  if (Array.isArray(apiYogas)) {
    for (const y of apiYogas) {
      if (y?.name && y?.description && !yogas.some((existing) => existing.name.toLowerCase() === String(y.name).toLowerCase())) {
        yogas.push({
          name: String(y.name),
          category: 'Vedic API Summary',
          status: y.has_yoga === false ? 'Not Active' : 'Observed',
          formation: 'Identified via Prokerala Vedic Yoga Engine.',
          explanation: String(y.description).trim(),
        });
      }
    }
  }

  // Ensure at least 2 meaningful yogas/combinations are always presented
  if (yogas.length < 2) {
    const lagnaLord = getLordOfHouse(1);
    const lagnaLordPlanet = byName.get(lagnaLord);
    yogas.push({
      name: 'Lagna Bala Combination',
      category: 'Foundational Chart Strength',
      status: 'Active',
      formation: `Ascendant lord ${lagnaLord} sits in ${lagnaLordPlanet?.vedicSignName || 'its natal sign'} (House ${lagnaLordPlanet?.house || 1}).`,
      explanation: 'Directs life energy through the themes of its house placement, helping you build resilience and distinct personal strengths through focused effort.',
    });
  }

  return yogas.slice(0, 7);
}

function evaluateDoshas(
  planets: PlanetPlacement[],
  todayTransits: PlanetPlacement[],
  apiMangal?: ProkeralaMangalDosha | null,
  apiKaalSarp?: ProkeralaKaalSarpDosha | null
): DoshaItem[] {
  const byName = new Map(planets.map((p) => [p.name, p]));
  const sun = byName.get('Sun')!;
  const moon = byName.get('Moon')!;
  const mars = byName.get('Mars')!;
  const jupiter = byName.get('Jupiter')!;
  const saturn = byName.get('Saturn')!;
  const rahu = byName.get('Rahu')!;
  const ketu = byName.get('Ketu')!;

  // 1. Mangal Dosha
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const marsFromMoon = ((mars.signIndex - moon.signIndex + 12) % 12) + 1;
  const computedMangal = manglikHouses.includes(mars.house);
  const marsCancelled =
    mars.dignity === 'Own Sign' ||
    mars.dignity === 'Exalted' ||
    ((jupiter.signIndex - mars.signIndex + 12) % 12) === 0 ||
    [4, 6, 8].includes((mars.signIndex - jupiter.signIndex + 12) % 12);

  const hasMangal =
    typeof apiMangal?.has_dosha === 'boolean'
      ? apiMangal.has_dosha
      : typeof apiMangal?.has_mangal_dosha === 'boolean'
      ? apiMangal.has_mangal_dosha
      : computedMangal;

  const mangalSeverity: 'clear' | 'mild' | 'present' = !hasMangal
    ? 'clear'
    : marsCancelled || mars.house === 2
    ? 'mild'
    : 'present';

  const mangalStatus = !hasMangal
    ? 'Not Present'
    : mangalSeverity === 'mild'
    ? 'Mild / Mitigated (Anshik)'
    : 'Present';

  const mangalSummary =
    apiMangal?.description ||
    (!hasMangal
      ? `Mars is positioned in House ${mars.house} (${mars.vedicSignName}) from Ascendant, outside the primary Mangal Dosha placements.`
      : marsCancelled
      ? `Mars occupies House ${mars.house} (${mars.vedicSignName}), indicating mild Manglik energy that is moderated by planetary dignity or benefic Jupiter influence.`
      : `Mars occupies House ${mars.house} (${mars.vedicSignName}) from Ascendant${manglikHouses.includes(marsFromMoon) ? ` and House ${marsFromMoon} from Moon` : ''}, indicating Mangal Dosha.`);

  // 2. Kaal Sarp Dosha
  const classicalPlanets = planets.filter((p) => !['Rahu', 'Ketu'].includes(p.name));
  const arcRahuToKetu = classicalPlanets.every((p) => norm360(p.longitude - rahu.longitude) < 180);
  const arcKetuToRahu = classicalPlanets.every((p) => norm360(p.longitude - ketu.longitude) < 180);
  const computedKaalSarp = arcRahuToKetu || arcKetuToRahu;
  const hasKaalSarp =
    typeof apiKaalSarp?.has_dosha === 'boolean'
      ? apiKaalSarp.has_dosha
      : typeof apiKaalSarp?.has_kaal_sarp_dosha === 'boolean'
      ? apiKaalSarp.has_kaal_sarp_dosha
      : computedKaalSarp;

  const kaalSarpTypes = [
    'Anant', 'Kulik', 'Vasuki', 'Shankhpal', 'Padma', 'Mahapadma',
    'Takshak', 'Karkotak', 'Shankhachur', 'Ghatak', 'Vishdhar', 'Sheshnag',
  ];
  const ksType = apiKaalSarp?.kaal_sarp_type || `${kaalSarpTypes[(rahu.house - 1) % 12]} Kaal Sarp`;

  const kaalSarpSummary =
    apiKaalSarp?.description ||
    (hasKaalSarp
      ? `All seven classical planets fall on one side of the Rahu (House ${rahu.house}) – Ketu (House ${ketu.house}) axis, forming ${ksType} Yoga.`
      : `Planets are distributed across both sides of the Rahu (House ${rahu.house}) – Ketu (House ${ketu.house}) nodal axis, so Kaal Sarp Dosha is not formed.`);

  // 3. Pitra Dosha
  const sunWithRahu = sun.signIndex === rahu.signIndex;
  const sunWithKetu = sun.signIndex === ketu.signIndex;
  const sunWithNode = sunWithRahu || sunWithKetu;
  const moonWithRahu = moon.signIndex === rahu.signIndex;
  const moonWithKetu = moon.signIndex === ketu.signIndex;
  const moonWithNode = moonWithRahu || moonWithKetu;
  const ninthMalefics = [rahu, ketu, saturn].filter((p) => p.house === 9);
  const ninthAfflicted = ninthMalefics.length > 0;
  const hasPitra = sunWithNode || (ninthAfflicted && moonWithNode);
  const mildPitra = !hasPitra && (ninthAfflicted || sun.signIndex === saturn.signIndex);

  const pitraTriggers: string[] = [];
  if (sunWithRahu) pitraTriggers.push(`Sun conjoins Rahu in House ${sun.house} (${sun.vedicSignName})`);
  if (sunWithKetu) pitraTriggers.push(`Sun conjoins Ketu in House ${sun.house} (${sun.vedicSignName})`);
  if (moonWithRahu) pitraTriggers.push(`Moon conjoins Rahu in House ${moon.house} (${moon.vedicSignName})`);
  if (moonWithKetu) pitraTriggers.push(`Moon conjoins Ketu in House ${moon.house} (${moon.vedicSignName})`);
  if (ninthAfflicted) pitraTriggers.push(`${ninthMalefics.map((p) => p.name).join(' & ')} ${ninthMalefics.length === 1 ? 'occupies' : 'occupy'} the 9th house of Dharma`);
  if (!hasPitra && sun.signIndex === saturn.signIndex) pitraTriggers.push(`Sun conjoins Saturn in House ${sun.house} (${sun.vedicSignName})`);

  const pitraSeverity: 'clear' | 'mild' | 'present' = hasPitra ? 'present' : mildPitra ? 'mild' : 'clear';
  const pitraStatus = hasPitra ? 'Indicated' : mildPitra ? 'Mild Influence' : 'Not Present';
  const pitraSummary = hasPitra
    ? `${pitraTriggers.join('; ')}, reflecting classical Pitra Dosha indicators in the natal chart.`
    : mildPitra
    ? `${pitraTriggers.join('; ')}; this indicates a mild ancestral karma note rather than a full Pitra Dosha.`
    : `Sun (House ${sun.house}, ${sun.vedicSignName}), Moon (House ${moon.house}, ${moon.vedicSignName}), and the 9th house are free from primary nodal conjunctions, indicating supportive ancestral blessings.`;

  // 4. Shani Sade Sati / Dhaiya (Current Transit Influence)
  const transitSaturn = todayTransits.find((p) => p.name === 'Saturn')!;
  const saturnHouseFromMoon = ((transitSaturn.signIndex - moon.signIndex + 12) % 12) + 1;
  const isSadeSati = [12, 1, 2].includes(saturnHouseFromMoon);
  const isDhaiya = [4, 8].includes(saturnHouseFromMoon);
  const sadeSatiPhase =
    saturnHouseFromMoon === 12
      ? 'Rising Phase (1st Phase)'
      : saturnHouseFromMoon === 1
      ? 'Peak Phase (2nd Phase)'
      : saturnHouseFromMoon === 2
      ? 'Setting Phase (3rd Phase)'
      : isDhaiya
      ? `Kantaka / Ashtama Shani (House ${saturnHouseFromMoon} from Moon)`
      : 'Not Active';

  return [
    {
      name: 'Mangal Dosha (Kuja Dosha)',
      status: mangalStatus,
      severity: mangalSeverity,
      summary: mangalSummary,
      meaning:
        'Mangal Dosha evaluates the placement of Mars (the planet of drive, assertiveness, and passion) in relationship-sensitive houses (1st, 2nd, 4th, 7th, 8th, or 12th). Rather than being a curse, it reflects high emotional intensity, direct communication, and a need for balanced partnership matching.',
      guidance:
        hasMangal
          ? 'Cultivate patient listening in partnerships and review full chart compatibility (Ashtakoota + planetary balance) with a Vedic astrologer before major relationship decisions.'
          : 'Mars energy flows naturally without creating friction in primary relationship houses; channel its drive constructively toward goals and physical vitality.',
    },
    {
      name: 'Kaal Sarp Dosha',
      status: hasKaalSarp ? `Present (${ksType})` : 'Not Present',
      severity: hasKaalSarp ? 'present' : 'clear',
      summary: kaalSarpSummary,
      meaning:
        'Kaal Sarp Dosha arises when all seven classical planets lie within the 180° hemisphere bounded by Rahu and Ketu. In Vedic tradition, it symbolizes intense focus, karmic turning points, and periods of rapid inner growth followed by late-blooming stability.',
      guidance:
        hasKaalSarp
          ? 'Maintain consistent daily grounding routines, avoid impulsive shortcuts, and seek periodic guidance during Rahu/Ketu dasha transitions.'
          : 'Planetary energies remain well-balanced across the nodal axis, allowing steadier expression across personal and material pursuits.',
    },
    {
      name: 'Pitra Dosha',
      status: pitraStatus,
      severity: pitraSeverity,
      summary: pitraSummary,
      meaning:
        'Pitra Dosha in Vedic astrology reflects karmic responsibilities linked to lineage, elders, and the 9th house of Dharma (traditionally assessed through Sun, Jupiter, and nodal placements). It invites conscious respect for heritage, ethics, and selfless charity.',
      guidance:
        pitraSeverity === 'clear'
          ? 'Continue honoring elders, ethical conduct, and gratitude practices to sustain the natural harmony of your 9th house.'
          : 'Practicing gratitude toward elders, fulfilling commitments conscientiously, and engaging in charitable acts help harmonize ancestral themes.',
    },
    {
      name: 'Shani Sade Sati & Transit Check',
      status: isSadeSati ? `Active — ${sadeSatiPhase}` : isDhaiya ? `Active — ${sadeSatiPhase}` : 'Not Active',
      severity: isSadeSati ? 'present' : isDhaiya ? 'mild' : 'clear',
      summary: `Saturn is currently transiting ${transitSaturn.vedicSignName} (${transitSaturn.signName}), which falls in House ${saturnHouseFromMoon} from your natal Moon in ${moon.vedicSignName}.`,
      meaning:
        'Sade Sati is Saturn’s ~7.5-year transit across the 12th, 1st, and 2nd houses from the natal Moon. Far from being purely difficult, it is a period of maturity, disciplined restructuring, and long-lasting foundations rewarded through patience and integrity.',
      guidance:
        isSadeSati || isDhaiya
          ? 'Prioritize steady routines, conservative commitments, and long-term patience; disciplined work done now yields durable results.'
          : 'Saturn’s current transit does not place Sade Sati pressure on your Moon, making this a constructive window for steady progress.',
    },
  ];
}

function buildHouseWiseAnalysis(planets: PlanetPlacement[], ascSignIndex: number): HouseAnalysisItem[] {
  return HOUSE_TEMPLATES.map((tpl) => {
    const signIdx = (ascSignIndex + tpl.num - 1) % 12;
    const rashi = RASHIS[signIdx];
    const occupants = planets.filter((p) => p.house === tpl.num);
    const occupantText =
      occupants.length > 0
        ? `Occupied by ${occupants.map((o) => `${o.name}${o.isRetrograde ? ' (R)' : ''}`).join(', ')}, activating this domain with heightened focus and direct life experiences.`
        : `No natal planets occupy this house directly, so its results unfold primarily through its ruler ${rashi.lord} (${rashi.lordSanskrit}) and planetary transits.`;

    const lordPlanet = planets.find((p) => p.name === rashi.lord);
    const lordLink = lordPlanet
      ? lordPlanet.house === tpl.num
        ? `Its lord ${rashi.lord} resides directly in its own house (House ${lordPlanet.house}, ${lordPlanet.vedicSignName}), strongly reinforcing ${tpl.theme.toLowerCase()}.`
        : `Its lord ${rashi.lord} sits in House ${lordPlanet.house} (${lordPlanet.vedicSignName}), weaving ${tpl.theme.toLowerCase()} with ${HOUSE_TEMPLATES[lordPlanet.house - 1].theme.toLowerCase()}.`
      : '';

    return {
      houseNumber: tpl.num,
      sanskritName: tpl.sanskrit,
      theme: tpl.theme,
      signName: rashi.english,
      vedicSignName: rashi.vedic,
      lord: `${rashi.lord} (${rashi.lordSanskrit})`,
      occupants: occupants.map((o) => o.name),
      summary: `Ruled by ${rashi.vedic} (${rashi.english}), this house governs ${tpl.focus} with ${rashi.trait}. ${occupantText} ${lordLink}`.trim(),
    };
  });
}

function buildTransitItems(natalMoonSignIdx: number, natalAscSignIdx: number, todayPlanets: PlanetPlacement[]): TransitItem[] {
  const ordered = ['Jupiter', 'Saturn', 'Rahu', 'Ketu', 'Mars', 'Sun', 'Venus', 'Mercury'];
  const goodFromMoon: Record<string, number[]> = {
    Jupiter: [2, 5, 7, 9, 11],
    Saturn: [3, 6, 11],
    Rahu: [3, 6, 11],
    Ketu: [3, 6, 11],
    Mars: [3, 6, 11],
    Sun: [3, 6, 10, 11],
    Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Mercury: [2, 4, 6, 8, 10, 11],
  };

  const mindfulFromMoon: Record<string, number[]> = {
    Jupiter: [3, 6, 8, 12],
    Saturn: [1, 2, 4, 8, 12],
    Rahu: [1, 4, 7, 8, 12],
    Ketu: [1, 4, 7, 8, 12],
    Mars: [1, 4, 7, 8, 12],
    Sun: [1, 4, 8, 12],
    Venus: [6, 7, 10],
    Mercury: [1, 5, 7, 9, 12],
  };

  const houseThemes = [
    'self-renewal and vitality',
    'finances, values, and speech',
    'initiative, skills, and communication',
    'home, emotional peace, and property',
    'creativity, learning, and discernment',
    'routines, resilience, and service',
    'partnerships and collaboration',
    'transformation, planning, and deep focus',
    'fortune, guidance, and higher vision',
    'career momentum and public recognition',
    'gains, networks, and goals',
    'rest, reflection, and global outlook',
  ];

  return ordered.map((name) => {
    const p = todayPlanets.find((tp) => tp.name === name)!;
    const hMoon = ((p.signIndex - natalMoonSignIdx + 12) % 12) + 1;
    const hLagna = ((p.signIndex - natalAscSignIdx + 12) % 12) + 1;
    const tone: 'Supportive' | 'Balanced' | 'Mindful' = goodFromMoon[name]?.includes(hMoon)
      ? 'Supportive'
      : mindfulFromMoon[name]?.includes(hMoon)
      ? 'Mindful'
      : 'Balanced';

    const themeText = houseThemes[hMoon - 1];
    const impact =
      tone === 'Supportive'
        ? `Transiting your ${hMoon}${ordinalSuffix(hMoon)} house from Moon in ${p.vedicSignName}, encouraging constructive momentum in ${themeText}.`
        : tone === 'Mindful'
        ? `Moving through your ${hMoon}${ordinalSuffix(hMoon)} house from Moon in ${p.vedicSignName}; invites patience, careful pacing, and thoughtful decisions around ${themeText}.`
        : `Moving through your ${hMoon}${ordinalSuffix(hMoon)} house from Moon in ${p.vedicSignName}, bringing steady, measured developments around ${themeText}.`;

    return {
      planet: p.name,
      sanskritName: p.sanskritName,
      currentSign: p.signName,
      vedicSign: p.vedicSignName,
      houseFromMoon: hMoon,
      houseFromLagna: hLagna,
      isRetrograde: p.isRetrograde,
      tone,
      impact,
    };
  });
}

function ordinalSuffix(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return 'th';
  switch (n % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

// ============================================================================
// MAIN REPORT BUILDER (MERGES PROKERALA API + REAL SIDEREAL ENGINE)
// ============================================================================

export function buildPremiumHoroscopeReport(
  input: ReportInput,
  api?: ProkeralaPayload
): PremiumHoroscopeReport {
  // Resolve coordinates & timezone
  const matchedCity =
    CITY_CATALOG.find((c) => c.coords === input.coordinates) ||
    CITY_CATALOG.find((c) => c.name.toLowerCase().includes((input.place || '').toLowerCase())) ||
    CITY_CATALOG[0];

  const [latStr, lonStr] = (input.coordinates || matchedCity.coords).split(',');
  const lat = Number(latStr) || 28.6139;
  const lon = Number(lonStr) || 77.209;
  const tzOffsetMinutes = input.tzOffsetMinutes ?? matchedCity.tzOffsetMinutes ?? 330;
  const timezoneLabel = input.timezoneLabel || matchedCity.timezoneLabel || 'IST (UTC +05:30)';
  const placeName = input.place || matchedCity.name;

  // Parse local DOB & TOB into exact UTC Date
  const [y, m, d] = (input.date || '1995-08-15').split('-').map(Number);
  const [hh, mm] = (input.time || '12:00').split(':').map(Number);
  const localAsUtcMs = Date.UTC(y || 1995, (m || 1) - 1, d || 1, hh || 12, mm || 0, 0);
  const birthUtc = new Date(localAsUtcMs - tzOffsetMinutes * 60000);
  const displayDobDate = new Date(y || 1995, (m || 1) - 1, d || 1);

  const genDate = input.generationDate ? new Date(input.generationDate) : new Date();

  // Compute exact Lahiri sidereal charts for Birth & Today
  const birthCalc = computeSiderealSnapshot(birthUtc, lat, lon);
  const todayCalc = computeSiderealSnapshot(genDate, lat, lon);

  // Extract optional Prokerala fields (gracefully supporting both birth-details & kundli shapes)
  const bd = api?.birthDetails || api?.kundli?.nakshatra_details || api?.kundliAdvanced?.nakshatra_details || null;
  const apiPlanetsRaw: ProkeralaPlanetItem[] =
    api?.planetPosition?.planet_position ||
    api?.kundliAdvanced?.planet_position ||
    [];

  // Merge planet placements with Prokerala planet-position if present
  let planets = birthCalc.planets;
  let ascendant = birthCalc.ascendant;

  if (Array.isArray(apiPlanetsRaw) && apiPlanetsRaw.length >= 9) {
    const ascApi = apiPlanetsRaw.find((p) => String(p.name || '').toLowerCase() === 'ascendant');
    if (ascApi) {
      const idx = parseRashiIndexByName(ascApi.rasi?.name) ?? ascendant.signIndex;
      const deg = Number(ascApi.degree ?? ascendant.degreeInSign);
      ascendant = {
        ...ascendant,
        signIndex: idx,
        signName: RASHIS[idx].english,
        vedicSignName: RASHIS[idx].vedic,
        lord: RASHIS[idx].lord,
        degreeInSign: deg,
        dms: toDMS(deg),
      };
    }

    planets = birthCalc.planets.map((calcP) => {
      const match = apiPlanetsRaw.find(
        (ap) => String(ap.name || '').toLowerCase() === calcP.name.toLowerCase()
      );
      if (!match) return calcP;
      const signIdx = parseRashiIndexByName(match.rasi?.name) ?? calcP.signIndex;
      const deg = typeof match.degree === 'number' ? match.degree : calcP.degreeInSign;
      const house = ((signIdx - ascendant.signIndex + 12) % 12) + 1;
      const lonEst = signIdx * 30 + deg;
      const nak = getNakshatraFromLon(lonEst);
      return {
        ...calcP,
        signIndex: signIdx,
        signName: RASHIS[signIdx].english,
        vedicSignName: RASHIS[signIdx].vedic,
        signLord: RASHIS[signIdx].lord,
        house,
        longitude: lonEst,
        degreeInSign: deg,
        dms: toDMS(deg),
        nakshatra: nak.meta.name,
        pada: nak.pada,
        isRetrograde: typeof match.is_retrograde === 'boolean' ? match.is_retrograde : calcP.isRetrograde,
        dignity: getDignity(calcP.name, signIdx),
      };
    });
  }

  // Merge Nakshatra & Rashi summary from Prokerala birth-details if available
  const moonPlanet = planets.find((p) => p.name === 'Moon')!;
  const sunPlanet = planets.find((p) => p.name === 'Sun')!;

  const apiMoonIdx = parseRashiIndexByName(bd?.chandra_rasi?.name);
  const moonSignIndex = apiMoonIdx ?? moonPlanet.signIndex;
  const moonRashi = RASHIS[moonSignIndex];

  const apiSunIdx = parseRashiIndexByName(bd?.soorya_rasi?.name || bd?.surya_rasi?.name);
  const sunSignIndex = apiSunIdx ?? sunPlanet.signIndex;
  const sunRashi = RASHIS[sunSignIndex];

  const apiNakMeta = parseNakshatraByName(bd?.nakshatra?.name);
  const nakMeta = apiNakMeta || birthCalc.moonNak.meta;
  const nakPada = Number(bd?.nakshatra?.pada) || birthCalc.moonNak.pada;

  const additional = bd?.additional_info || {};
  const cosmological = {
    deity: additional.deity || nakMeta.deity,
    ganam: additional.ganam || nakMeta.ganam,
    symbol: additional.symbol || nakMeta.symbol,
    animalSign: additional.animal_sign || nakMeta.animalSign,
    nadi: additional.nadi || nakMeta.nadi,
    color: additional.color || nakMeta.color,
    bestDirection: additional.best_direction || nakMeta.bestDirection,
    syllables: additional.syllables || nakMeta.syllables,
    birthStone: additional.birth_stone || nakMeta.birthStone,
    gender: additional.gender || nakMeta.gender,
    planet: additional.planet || nakMeta.lord,
    enemyYoni: additional.enemy_yoni || nakMeta.enemyYoni,
  };

  // Birth Panchang (prefer Prokerala birthPanchang if available)
  const bp = api?.birthPanchang || null;
  const birthTithi = bp?.tithi?.[0]?.name
    ? `${bp.tithi[0].paksha ? `${bp.tithi[0].paksha} ` : ''}${bp.tithi[0].name}`
    : birthCalc.tithiName;
  const birthYoga = bp?.yoga?.[0]?.name || birthCalc.yogaName;
  const birthKarana = bp?.karana?.[0]?.name || birthCalc.karanaName;
  const birthWeekday = WEEKDAYS[displayDobDate.getDay()];

  // Today's Panchang (Report Generation Day)
  const tp = api?.todayPanchang || null;
  const sunTimes = computeSunriseSunset(genDate, lat, lon, tzOffsetMinutes);
  const formatApiTime = (iso?: string, fallback?: string) => {
    if (!iso) return fallback || '06:05 AM';
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return fallback || '06:05 AM';
    return dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const todayPanchang = {
    dateFormatted: formatLongDate(genDate),
    location: placeName,
    tithi: tp?.tithi?.[0]?.name
      ? `${tp.tithi[0].paksha ? `${tp.tithi[0].paksha} ` : ''}${tp.tithi[0].name}`
      : todayCalc.tithiName,
    paksha: tp?.tithi?.[0]?.paksha ? `${tp.tithi[0].paksha} Paksha` : todayCalc.paksha,
    nakshatra: tp?.nakshatra?.[0]?.name || todayCalc.moonNak.meta.name,
    nakshatraLord: tp?.nakshatra?.[0]?.lord?.name || todayCalc.moonNak.meta.lord,
    yoga: tp?.yoga?.[0]?.name || todayCalc.yogaName,
    karana: tp?.karana?.[0]?.name || todayCalc.karanaName,
    sunrise: formatApiTime(tp?.sunrise, sunTimes.sunrise),
    sunset: formatApiTime(tp?.sunset, sunTimes.sunset),
    weekday: WEEKDAYS[genDate.getDay()],
  };

  // Core chart interpretations
  const dasha = computeVimshottariDasha(birthUtc, moonPlanet.longitude, genDate);
  const apiYogas = api?.kundliAdvanced?.yoga_details || api?.kundli?.yoga_details || [];
  const yogas = evaluateYogas(planets, ascendant.signIndex, apiYogas);
  const doshas = evaluateDoshas(
    planets,
    todayCalc.planets,
    api?.mangalDosha || api?.kundli?.mangal_dosha || api?.kundliAdvanced?.mangal_dosha,
    api?.kaalSarpDosha
  );
  const houses = buildHouseWiseAnalysis(planets, ascendant.signIndex);
  const transitItems = buildTransitItems(moonSignIndex, ascendant.signIndex, todayCalc.planets);

  // Domain overviews grounded in chart houses & planets
  const lagnaRashi = RASHIS[ascendant.signIndex];
  const tenthRashi = RASHIS[(ascendant.signIndex + 9) % 12];
  const secondRashi = RASHIS[(ascendant.signIndex + 1) % 12];
  const fourthRashi = RASHIS[(ascendant.signIndex + 3) % 12];
  const fifthRashi = RASHIS[(ascendant.signIndex + 4) % 12];
  const sixthRashi = RASHIS[(ascendant.signIndex + 5) % 12];
  const seventhRashi = RASHIS[(ascendant.signIndex + 6) % 12];
  const ninthRashi = RASHIS[(ascendant.signIndex + 8) % 12];
  const eleventhRashi = RASHIS[(ascendant.signIndex + 10) % 12];

  const tenthOccupants = planets.filter((p) => p.house === 10);
  const seventhOccupants = planets.filter((p) => p.house === 7);
  const jupiterPlanet = planets.find((p) => p.name === 'Jupiter')!;
  const venusPlanet = planets.find((p) => p.name === 'Venus')!;
  const mercuryPlanet = planets.find((p) => p.name === 'Mercury')!;
  const saturnPlanet = planets.find((p) => p.name === 'Saturn')!;

  const career = {
    overview: `With ${lagnaRashi.vedic} (${lagnaRashi.english}) Ascendant and ${tenthRashi.vedic} (${tenthRashi.english}) governing your 10th house of profession (Karma Bhava), your professional path thrives on ${tenthRashi.trait}. ${tenthOccupants.length > 0 ? `The presence of ${tenthOccupants.map((p) => p.name).join(' and ')} in your 10th house adds visible momentum and distinct focus to your career ambitions.` : `Your career unfolds steadily through the strength of 10th lord ${tenthRashi.lord} (${tenthRashi.lordSanskrit}) and disciplined long-term execution.`}`,
    strengths: [
      `Core orientation marked by ${lagnaRashi.trait}`,
      `Strategic aptitude guided by ${tenthRashi.lord} ruling the 10th house of work and status`,
      `Intellectual agility supported by Mercury in ${mercuryPlanet.vedicSignName} (House ${mercuryPlanet.house})`,
      `Sustained perseverance indicated by Saturn in ${saturnPlanet.vedicSignName} (House ${saturnPlanet.house})`,
    ],
    suitableDirections: Array.from(new Set([...tenthRashi.careerFields, ...lagnaRashi.careerFields])).slice(0, 6),
    businessVsEmployment:
      ['Fire', 'Air'].includes(lagnaRashi.element) || seventhOccupants.length > 0
        ? `Your chart balances structured organizational leadership with strong independent initiative. Early-to-mid career growth often benefits from mastering institutional systems, while advisory, consulting, or entrepreneurial ventures become increasingly attractive once your network matures.`
        : `Your chart favors steady, structured progression where depth of expertise and reliability compound over time. Leadership roles within established organizations—or well-capitalized, partnership-backed businesses built after solid groundwork—align most harmoniously.`,
    opportunityTiming: `You are currently navigating ${dasha.currentMahadasha.lord} Mahadasha with ${dasha.currentAntardasha.lord} Antardasha (active through ${dasha.currentAntardasha.endDate}). Constructive windows for career expansion typically strengthen when Jupiter transits your trine or career houses and as ${dasha.nextMahadasha.lord} Mahadasha approaches.`,
  };

  const finance = {
    overview: `Your 2nd house of accumulated wealth (${secondRashi.vedic}, ruled by ${secondRashi.lord}) and 11th house of gains (${eleventhRashi.vedic}, ruled by ${eleventhRashi.lord}) point toward wealth built through ${secondRashi.trait} combined with purposeful networks.`,
    wealthIndicators: `Jupiter—the natural significator of abundance—sits in House ${jupiterPlanet.house} (${jupiterPlanet.vedicSignName}), emphasizing that ethical decisions, specialized knowledge, and well-chosen alliances support steady asset creation over time.`,
    savingsTendencies: `${secondRashi.element === 'Earth' || secondRashi.element === 'Water' ? 'You tend to value financial security and structured reserves, preferring tangible stability before taking calculated risks.' : 'You are inclined to reinvest earnings into growth, learning, or lifestyle upgrades; automating disciplined savings helps preserve momentum.'}`,
    investmentOutlook:
      eleventhRashi.element === 'Earth' || secondRashi.element === 'Earth'
        ? `With earthy ${secondRashi.element === 'Earth' ? secondRashi.vedic : eleventhRashi.vedic} shaping your wealth axis and ${eleventhRashi.lord} guiding 11th-house gains, tangible long-horizon investments and diversified compounding assets align best with your chart.`
        : `With ${eleventhRashi.vedic} (${eleventhRashi.element} element) on your 11th house of gains and Jupiter in House ${jupiterPlanet.house} (${jupiterPlanet.vedicSignName}), balanced growth-oriented investments paired with disciplined risk limits suit you better than speculative bets.`,
    majorPeriods: `Current ${dasha.currentMahadasha.lord}–${dasha.currentAntardasha.lord} Dasha sets the near-term tone for cash-flow planning, while transitions into ${dasha.nextMahadasha.lord} Mahadasha (${dasha.nextMahadasha.startDate}) represent an important milestone for restructuring financial goals.`,
  };

  const mangalItem = doshas[0];
  const relationships = {
    overview: `Your 7th house of partnerships falls in ${seventhRashi.vedic} (${seventhRashi.english}), ruled by ${seventhRashi.lord}, while Venus resides in ${venusPlanet.vedicSignName} (House ${venusPlanet.house}). Together, these highlight a longing for mutual respect, emotional sincerity, and shared values.`,
    compatibilityThemes: `You naturally resonate with partners who appreciate ${moonRashi.trait} and offer grounded communication. Balancing independence with attentive emotional presence nurtures deep long-term trust.`,
    partnershipDynamics:
      seventhOccupants.length > 0
        ? `With ${seventhOccupants.map((p) => p.name).join(', ')} in the 7th house, relationships play a central, transformative role in your personal growth. Clear expectations and shared decision-making bring out the best in this placement.`
        : `With an uncluttered 7th house ruled by ${seventhRashi.lord}, partnership harmony depends heavily on conscious communication, mutual appreciation, and aligned life rhythms.`,
    guidance: `${mangalItem.severity !== 'clear' ? 'Because Mangal Dosha indicators are noted in this chart, thoughtful compatibility review and calm conflict resolution are especially helpful. ' : ''}Honouring open dialogue and shared rituals strengthens relational longevity.`,
  };

  const health = {
    overview: `In Vedic astrology, vitality is viewed through the Ascendant (${lagnaRashi.vedic}, ${lagnaRashi.element} element), the 6th house of daily routine (${sixthRashi.vedic}), and your birth Nakshatra’s Nadi constitution (${cosmological.nadi}).`,
    constitutionalProfile: `Your ${cosmological.nadi} Nadi and ${lagnaRashi.element}-element Ascendant suggest that consistency in sleep, hydration, mindful breathing, and seasonal nourishment supports your overall equilibrium.`,
    areasToMind: `${cosmological.nadi === 'Vata' ? 'Overexertion, irregular schedules, and mental restlessness can gently drain energy if left unchecked; grounding routines and warm, nourishing meals are traditionally supportive.' : cosmological.nadi === 'Pitta' ? 'High drive and intense focus can sometimes build internal tension or fatigue; cooling practices, measured pacing, and restful pauses help maintain balance.' : 'Steady endurance is a strength, though sluggish routines can creep in during quieter periods; consistent daily movement and invigorating morning habits keep vitality crisp.'}`,
    mindfulPeriods: `Pay extra attention to rest, stress management, and restorative habits during intense Antardasha transitions (around ${dasha.currentAntardasha.endDate}) and whenever Saturn or Mars forms challenging transits relative to your Moon sign (${moonRashi.vedic}).`,
    wellnessNote: 'These observations reflect traditional astrological symbolism only and are not medical diagnoses or treatment recommendations. Always consult qualified healthcare professionals for medical concerns.',
  };

  const education = {
    overview: `Your 4th house of foundational learning (${fourthRashi.vedic}), 5th house of intellect (${fifthRashi.vedic}), and 9th house of higher wisdom (${ninthRashi.vedic}) reveal a mind shaped by ${fifthRashi.trait}.`,
    learningStrengths: `With Mercury positioned in ${mercuryPlanet.vedicSignName} (House ${mercuryPlanet.house}), you absorb concepts best when theory connects directly to clear frameworks, dialogue, and practical application.`,
    higherEducation: `Jupiter in ${jupiterPlanet.vedicSignName} (House ${jupiterPlanet.house}) and ${ninthRashi.vedic} on the 9th house encourage lifelong learning, structured mentorship, certifications, or specialized postgraduate study.`,
    skillDevelopment: `With ${fifthRashi.lord} governing your 5th house of intellect and Mercury in ${mercuryPlanet.vedicSignName} (House ${mercuryPlanet.house}), cultivating skills aligned with ${tenthRashi.careerFields.slice(0, 2).join(' and ')} will amplify your natural aptitude during the active ${dasha.currentMahadasha.lord} Mahadasha.`,
  };

  const family = {
    overview: `Domestic life and family heritage are reflected through the 2nd house (${secondRashi.vedic}), 4th house (${fourthRashi.vedic}), and 5th house (${fifthRashi.vedic}). Emotional loyalty and a meaningful sense of responsibility toward loved ones stand out.`,
    domesticHarmony: `Creating a calm, orderly, and aesthetically welcoming home environment strongly supports your emotional clarity—particularly honoring your ${moonRashi.vedic} Moon sign’s need for genuine connection.`,
    childrenObservations: `Your 5th house (${fifthRashi.vedic}, ruled by ${fifthRashi.lord}) and Jupiter’s placement in House ${jupiterPlanet.house} indicate affectionate guidance, value-driven upbringing, and rewarding mentoring bonds with children or younger family members.`,
  };

  // Favourable Elements (blending Nakshatra additional_info + Lagna & Moon Rashi without near-duplicates)
  const rawColours = [cosmological.color, ...lagnaRashi.colours, ...moonRashi.colours].filter(Boolean);
  const luckyColours: string[] = [];
  for (const col of rawColours) {
    const norm = col.toLowerCase();
    const isNearDup = luckyColours.some((c) => {
      const existing = c.toLowerCase();
      return existing === norm || existing.includes(norm) || norm.includes(existing);
    });
    if (!isNearDup) luckyColours.push(col);
    if (luckyColours.length >= 4) break;
  }
  const luckyNumbers = Array.from(new Set([...lagnaRashi.numbers, ...moonRashi.numbers])).slice(0, 4);
  const luckyDays = Array.from(new Set([...lagnaRashi.days, ...moonRashi.days])).slice(0, 3);
  const favourableDirections = Array.from(
    new Set([cosmological.bestDirection, lagnaRashi.direction, moonRashi.direction].filter(Boolean))
  ).slice(0, 3);

  const reportId = generateDeterministicReportId(
    `${input.name}|${input.date}|${input.time}|${lat.toFixed(3)},${lon.toFixed(3)}`,
    genDate
  );

  const hasLiveProkerala = Boolean(api?.birthDetails || api?.kundli || api?.planetPosition || api?.todayPanchang);
  const dataSource = hasLiveProkerala
    ? 'Prokerala Vedic Engine + Lahiri Sidereal Computation'
    : 'Punyam Lahiri Sidereal Vedic Engine (Chitrapaksha Ayanamsa)';

  const supportiveTransits = transitItems.filter((t) => t.tone === 'Supportive').map((t) => t.planet);
  const mindfulTransits = transitItems.filter((t) => t.tone === 'Mindful').map((t) => t.planet);
  const supportiveList = supportiveTransits.slice(0, 3);
  const mindfulList = mindfulTransits.slice(0, 2);
  const formatList = (items: string[]) =>
    items.length <= 1 ? items[0] || '' : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
  const supportiveClause =
    supportiveList.length > 0
      ? `${formatList(supportiveList)} ${supportiveList.length === 1 ? 'offers' : 'offer'} constructive planetary support`
      : 'planetary transits remain measured';
  const mindfulClause =
    mindfulList.length > 0
      ? `${formatList(mindfulList)} ${mindfulList.length === 1 ? 'calls' : 'call'} for thoughtful pacing and patience`
      : 'steady discipline continues to yield progress';

  return {
    meta: {
      reportId,
      generatedAt: genDate.toISOString(),
      generatedDateFormatted: formatLongDate(genDate),
      ayanamsaName: `Lahiri / Chitrapaksha (${birthCalc.ayanamsa.toFixed(2)}°)`,
      dataSource,
      verificationUrl: `https://punyam.store/astrology/report?id=${encodeURIComponent(reportId)}`,
    },
    customer: {
      name: input.name?.trim() || 'Valued Seeker',
      gender: input.gender ? input.gender.charAt(0).toUpperCase() + input.gender.slice(1) : 'Not Specified',
      dob: input.date,
      dobFormatted: formatLongDate(displayDobDate),
      tob: input.time,
      tobFormatted: formatTime12h(input.time),
      place: placeName,
      latitude: Number(lat.toFixed(4)),
      longitude: Number(lon.toFixed(4)),
      coordinatesDisplay: `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}`,
      timezone: timezoneLabel,
      generationDateFormatted: formatLongDate(genDate),
    },
    summary: {
      ascendant: ascendant.signName,
      ascendantVedic: ascendant.vedicSignName,
      ascendantLord: ascendant.lord,
      ascendantDegree: ascendant.dms,
      moonSign: moonRashi.english,
      moonSignVedic: moonRashi.vedic,
      moonSignLord: moonRashi.lord,
      sunSign: sunRashi.english,
      sunSignVedic: sunRashi.vedic,
      sunSignLord: sunRashi.lord,
      westernZodiac: bd?.zodiac?.name || birthCalc.westernZodiac,
      nakshatra: bd?.nakshatra?.name || nakMeta.name,
      nakshatraLord: bd?.nakshatra?.lord?.name || nakMeta.lord,
      nakshatraPada: nakPada,
      birthTithi,
      birthYoga,
      birthKarana,
      weekday: birthWeekday,
    },
    cosmological,
    ascendant,
    planets,
    houses,
    dasha,
    yogas,
    doshas,
    career,
    finance,
    relationships,
    health,
    education,
    family,
    transits: {
      asOfDate: formatLongDate(genDate),
      overview: `As of ${formatLongDate(genDate)}, ${supportiveClause}, while ${mindfulClause}.`,
      items: transitItems,
    },
    favourable: {
      luckyColours,
      luckyNumbers,
      luckyDays,
      favourableDirections,
      birthStone: cosmological.birthStone,
      rulingDeity: cosmological.deity,
    },
    todayPanchang,
    generalGuidance: {
      opening: `Your chart weaves together the ${lagnaRashi.element.toLowerCase()}-element outlook of ${lagnaRashi.vedic} (${lagnaRashi.english}) Ascendant with the emotional depth of ${moonRashi.vedic} Moon in ${nakMeta.name} Nakshatra. Rather than fixing rigid outcomes, Vedic astrology illuminates timing, tendencies, and areas where conscious choices carry the greatest leverage.`,
      pillars: [
        {
          title: 'Align With Your Active Dasha Rhythm',
          advice: `During your current ${dasha.currentMahadasha.lord} Mahadasha and ${dasha.currentAntardasha.lord} Antardasha, prioritize initiatives that resonate with ${dasha.currentMahadasha.lord}’s core themes: ${dasha.currentMahadasha.theme.toLowerCase()}`,
        },
        {
          title: 'Build on Core Strengths',
          advice: `Lean deliberately into ${lagnaRashi.trait}, while pacing high-stakes commitments with structured preparation rather than haste.`,
        },
        {
          title: 'Cultivate Grounded Daily Practices',
          advice: `Regular reflection, mindful routines suited to your ${cosmological.nadi} constitution, and gratitude practices help turn challenging transits into enduring maturity.`,
        },
      ],
      closing: `Treat this horoscope as a reflective compass. Personal effort, clarity of intention, and timely counsel remain decisive forces in shaping your path.`,
    },
  };
}

