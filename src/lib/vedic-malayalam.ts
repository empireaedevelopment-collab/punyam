import type { PremiumHoroscopeReport } from './vedic-astrology';

export type ReportLanguage = 'en' | 'ml';

// ============================================================================
// AUTHENTIC MALAYALAM JYOTHISHAM DICTIONARIES
// ============================================================================

export const RASHI_ML = [
  'മേടം',       // 0 Aries / Mesha
  'ഇടവം',       // 1 Taurus / Vrishabha
  'മിഥുനം',     // 2 Gemini / Mithuna
  'കർക്കടകം',   // 3 Cancer / Karka
  'ചിങ്ങം',     // 4 Leo / Simha
  'കന്നി',       // 5 Virgo / Kanya
  'തുലാം',       // 6 Libra / Tula
  'വൃശ്ചികം',   // 7 Scorpio / Vrishchika
  'ധനു',        // 8 Sagittarius / Dhanu
  'മകരം',       // 9 Capricorn / Makara
  'കുംഭം',      // 10 Aquarius / Kumbha
  'മീനം',       // 11 Pisces / Meena
] as const;

const RASHI_BY_KEY_ML: Record<string, string> = {
  aries: 'മേടം', mesha: 'മേടം',
  taurus: 'ഇടവം', vrishabha: 'ഇടവം',
  gemini: 'മിഥുനം', mithuna: 'മിഥുനം',
  cancer: 'കർക്കടകം', karka: 'കർക്കടകം',
  leo: 'ചിങ്ങം', simha: 'ചിങ്ങം',
  virgo: 'കന്നി', kanya: 'കന്നി',
  libra: 'തുലാം', tula: 'തുലാം',
  scorpio: 'വൃശ്ചികം', vrishchika: 'വൃശ്ചികം',
  sagittarius: 'ധനു', dhanu: 'ധനു',
  capricorn: 'മകരം', makara: 'മകരം',
  aquarius: 'കുംഭം', kumbha: 'കുംഭം',
  pisces: 'മീനം', meena: 'മീനം',
};

const RASHI_TRAIT_ML = [
  'മുൻകൈയെടുക്കാനുള്ള ശേഷി, ധൈര്യം, നിശ്ചയദാർഢ്യം',
  'സ്ഥിരത, സൗന്ദര്യബോധം, ക്ഷമയോടെയുള്ള വളർച്ച',
  'ബുദ്ധിശക്തി, വാക്ചാതുര്യം, ബഹുമുഖ കഴിവുകൾ',
  'വൈകാരിക പക്വത, സംരക്ഷണമനോഭാവം, ഉൾക്കാഴ്ച',
  'നേതൃപാടവം, ആത്മവിശ്വാസം, സൃഷ്ടിപരമായ ദർശനം',
  'വിശകലനശേഷി, കൃത്യത, ചിട്ടയായ പ്രവർത്തനശൈലി',
  'നയതന്ത്രജ്ഞത, നീതിബോധം, ബന്ധങ്ങളിലെ സൗഹാർദ്ദം',
  'ആഴത്തിലുള്ള ചിന്ത, നിശ്ചയദാർഢ്യം, പ്രതിസന്ധികളെ അതിജീവിക്കാനുള്ള ശക്തി',
  'തത്വചിന്ത, ധാർമ്മികത, വിശാലമായ കാഴ്ചപ്പാട്',
  'അച്ചടക്കം, ദീർഘവീക്ഷണം, കഠിനാധ്വാനത്തിലൂടെയുള്ള ഉയർച്ച',
  'സ്വതന്ത്രചിന്ത, നൂതന കാഴ്ചപ്പാട്, സാമൂഹിക പ്രതിബദ്ധത',
  'കരുണ, ഭാവനാസമ്പത്ത്, ആത്മീയ ഉൾക്കാഴ്ച',
];

const RASHI_CAREER_ML: string[][] = [
  ['നേതൃത്വവും മാനേജ്‌മെന്റും', 'എഞ്ചിനീയറിംഗ് & പ്രതിരോധം', 'സ്വയംതൊഴിൽ & സംരംഭകത്വം', 'കായികവും സാങ്കേതിക മേഖലയും'],
  ['ധനകാര്യവും ബാങ്കിംഗും', 'ഡിസൈൻ & ആർക്കിടെക്ചർ', 'ഹോസ്പിറ്റാലിറ്റി & ആഡംബര മേഖല', 'റിയൽ എസ്റ്റേറ്റ് & കൃഷി'],
  ['ആശയവിനിമയവും മാധ്യമങ്ങളും', 'സാങ്കേതികവിദ്യ & ഡാറ്റ', 'കൺസൾട്ടിംഗ് & ഉപദേശക സേവനം', 'വ്യാപാരവും പ്രസിദ്ധീകരണവും'],
  ['ആരോഗ്യവും വെൽനസ്സും', 'വിദ്യാഭ്യാസവും അധ്യാപനവും', 'പൊതുസേവനം', 'ഹോസ്പിറ്റാലിറ്റി & ഭൂമി ഇടപാടുകൾ'],
  ['ഭരണവും എക്സിക്യൂട്ടീവ് നേതൃത്വവും', 'സർക്കാർ & പൊതുഭരണം', 'ക്രിയേറ്റീവ് ഡയറക്ഷൻ', 'നയരൂപീകരണവും തന്ത്രവും'],
  ['അനലിറ്റിക്സ് & ഓഡിറ്റിംഗ്', 'ആരോഗ്യരംഗവും ഗവേഷണവും', 'സോഫ്റ്റ്‌വെയർ എഞ്ചിനീയറിംഗ്', 'ഗുണനിലവാര നിയന്ത്രണവും കരകൗശലവും'],
  ['നിയമവും മധ്യസ്ഥതയും', 'കലയും ബ്രാൻഡിംഗും', 'പങ്കാളിത്ത വ്യാപാരം', 'ആർക്കിടെക്ചർ & ഡിസൈൻ'],
  ['ഗവേഷണവും അന്വേഷണവും', 'ധനകാര്യവും റിസ്ക് മാനേജ്‌മെന്റും', 'മനഃശാസ്ത്രവും ചികിത്സാരംഗവും', 'ആഴത്തിലുള്ള സാങ്കേതികവിദ്യ'],
  ['ഉന്നത വിദ്യാഭ്യാസവും അധ്യാപനവും', 'നിയമവും ധർമ്മശാസ്ത്രവും', 'ഉപദേശക സേവനവും പ്രസിദ്ധീകരണവും', 'അന്താരാഷ്ട്ര പ്രവർത്തനങ്ങൾ & യാത്ര'],
  ['കോർപ്പറേറ്റ് തന്ത്രരൂപീകരണം', 'അടിസ്ഥാന സൗകര്യവും എഞ്ചിനീയറിംഗും', 'ഭരണവും ഓപ്പറേഷൻസും', 'സ്ഥാപന ധനകാര്യം'],
  ['നവീനതയും ഗവേഷണവും', 'സിസ്റ്റംസ് ആർക്കിടെക്ചർ', 'സാമൂഹിക വികസനവും നയവും', 'നെറ്റ്‌വർക്ക് പ്ലാറ്റ്‌ഫോമുകൾ'],
  ['കൗൺസിലിംഗും ആത്മീയ മേഖലയും', 'എഴുത്തും ക്രിയേറ്റീവ് മീഡിയയും', 'ആരോഗ്യ പരിചരണം', 'ആഗോള വ്യാപാരവും സമുദ്രമേഖലയും'],
];

export const PLANET_ML: Record<string, string> = {
  Ascendant: 'ലഗ്നം',
  Sun: 'സൂര്യൻ',
  Moon: 'ചന്ദ്രൻ',
  Mars: 'കുജൻ (ചൊവ്വ)',
  Mercury: 'ബുധൻ',
  Jupiter: 'ഗുരു (വ്യാഴം)',
  Venus: 'ശുക്രൻ',
  Saturn: 'ശനി',
  Rahu: 'രാഹു',
  Ketu: 'കേതു',
};

export const PLANET_SHORT_ML: Record<string, string> = {
  Ascendant: 'ല',
  Sun: 'സൂ',
  Moon: 'ച',
  Mars: 'കു',
  Mercury: 'ബു',
  Jupiter: 'ഗു',
  Venus: 'ശു',
  Saturn: 'ശ',
  Rahu: 'രാ',
  Ketu: 'കേ',
};

const NAKSHATRA_ML: Record<string, string> = {
  Ashwini: 'അശ്വതി',
  Bharani: 'ഭരണി',
  Krittika: 'കാർത്തിക',
  Rohini: 'രോഹിണി',
  Mrigashira: 'മകയിരം',
  Ardra: 'തിരുവാതിര',
  Punarvasu: 'പുണർതം',
  Pushya: 'പൂയം',
  Ashlesha: 'ആയില്യം',
  Magha: 'മകം',
  'Purva Phalguni': 'പൂരം',
  'Uttara Phalguni': 'ഉത്രം',
  Hasta: 'അത്തം',
  Chitra: 'ചിത്തിര',
  Swati: 'ചോതി',
  Vishakha: 'വിശാഖം',
  Anuradha: 'അനിഴം',
  Jyeshtha: 'തൃക്കേട്ട',
  Mula: 'മൂലം',
  'Purva Ashadha': 'പൂരാടം',
  'Uttara Ashadha': 'ഉത്രാടം',
  Shravana: 'തിരുവോണം',
  Dhanishta: 'അവിട്ടം',
  Shatabhisha: 'ചതയം',
  'Purva Bhadrapada': 'പൂരുരുട്ടാതി',
  'Uttara Bhadrapada': 'ഉത്രട്ടാതി',
  Revati: 'രേവതി',
};

const TITHI_ML: Record<string, string> = {
  Pratipada: 'പ്രഥമ',
  Dwitiya: 'ദ്വിതീയ',
  Tritiya: 'തൃതീയ',
  Chaturthi: 'ചതുർത്ഥി',
  Panchami: 'പഞ്ചമി',
  Shashthi: 'ഷഷ്ഠി',
  Saptami: 'സപ്തമി',
  Ashtami: 'അഷ്ടമി',
  Navami: 'നവമി',
  Dashami: 'ദശമി',
  Ekadashi: 'ഏകാദശി',
  Dwadashi: 'ദ്വാദശി',
  Trayodashi: 'ത്രയോദശി',
  Chaturdashi: 'ചതുർദ്ദശി',
  Purnima: 'പൗർണമി',
  Amavasya: 'അമാവാസി',
};

const NITHYA_YOGA_ML: Record<string, string> = {
  Vishkumbha: 'വിഷ്കംഭം', Priti: 'പ്രീതി', Ayushman: 'ആയുഷ്മാൻ', Saubhagya: 'സൗഭാഗ്യം',
  Shobhana: 'ശോഭനം', Atiganda: 'അതിഗണ്ഡം', Sukarma: 'സുകർമ്മം', Dhriti: 'ധൃതി',
  Shula: 'ശൂലം', Ganda: 'ഗണ്ഡം', Vriddhi: 'വൃദ്ധി', Dhruva: 'ധ്രുവം',
  Vyaghata: 'വ്യാഘാതം', Harshana: 'ഹർഷണം', Vajra: 'വജ്രം', Siddhi: 'സിദ്ധി',
  Vyatipata: 'വ്യതീപാതം', Variyan: 'വരീയാൻ', Parigha: 'പരിഘം', Shiva: 'ശിവം',
  Siddha: 'സിദ്ധം', Sadhya: 'സാദ്ധ്യം', Shubha: 'ശുഭം', Shukla: 'ശുക്ലം',
  Brahma: 'ബ്രഹ്മം', Indra: 'ഇന്ദ്രം', Vaidhriti: 'വൈധൃതി',
};

const KARANA_ML: Record<string, string> = {
  Bava: 'ബവം', Balava: 'ബാലവം', Kaulava: 'കൗലവം', Taitila: 'തൈതിലം',
  Garaja: 'ഗരജം', Vanija: 'വണിജം', 'Vishti (Bhadra)': 'വിഷ്ടി (ഭദ്ര)', Vishti: 'വിഷ്ടി',
  Kimstughna: 'കിംസ്തുഘ്നം', Shakuni: 'ശകുനി', Chatushpada: 'ചതുഷ്പാദം', Naga: 'നാഗം',
};

const WEEKDAY_ML: Record<string, string> = {
  Sunday: 'ഞായറാഴ്ച', Monday: 'തിങ്കളാഴ്ച', Tuesday: 'ചൊവ്വാഴ്ച',
  Wednesday: 'ബുധനാഴ്ച', Thursday: 'വ്യാഴാഴ്ച', Friday: 'വെള്ളിയാഴ്ച', Saturday: 'ശനിയാഴ്ച',
};

const DIRECTION_ML: Record<string, string> = {
  East: 'കിഴക്ക്', West: 'പടിഞ്ഞാറ്', North: 'വടക്ക്', South: 'തെക്ക്',
  'North-East': 'വടക്കുകിഴക്ക്', 'North-West': 'വടക്കുപടിഞ്ഞാറ്',
  'South-East': 'തെക്കുകിഴക്ക്', 'South-West': 'തെക്കുപടിഞ്ഞാറ്',
};

const COLOUR_ML: Record<string, string> = {
  'Blood Red': 'കടും ചുവപ്പ്', Crimson: 'ചെഞ്ചുവപ്പ്', White: 'വെള്ള', 'Pearl White': 'മുത്തുപോലെ വെള്ള',
  'Silver Grey': 'വെള്ളി ചാരനിറം', 'Emerald Green': 'മരതകപ്പച്ച', 'Lead Grey': 'ചാരനിറം',
  'Royal Blue': 'രാജകീയ നീല', 'Deep Red': 'കടും ചുവപ്പ്', Cream: 'ക്രീം', 'Light Brown': 'ഇളം തവിട്ട്',
  'Bright Blue': 'തിളങ്ങുന്ന നീല', 'Deep Green': 'കടും പച്ച', Black: 'കറുപ്പ്', Golden: 'സ്വർണ്ണനിറം',
  'Reddish Brown': 'ചുവപ്പു കലർന്ന തവിട്ട്', 'Mustard Yellow': 'കടുക് മഞ്ഞ', Copper: 'ചെമ്പുനിറം',
  'Light Blue': 'ഇളം നീല', 'Blue Green': 'നീലപ്പച്ച', Purple: 'വയലറ്റ്', 'Warm Brown': 'തവിട്ട്',
  'Coral Red': 'പവിഴച്ചുവപ്പ്', Saffron: 'കുങ്കുമനിറം', 'Warm White': 'ഇളം വെള്ള',
  'Ivory White': 'ദന്തനിറം', 'Pastel Pink': 'ഇളം പിങ്ക്', 'Leaf Green': 'ഇലപ്പച്ച',
  'Soft Yellow': 'ഇളം മഞ്ഞ', 'Silver White': 'വെള്ളി വെള്ള', 'Silver Cream': 'വെള്ളി ക്രീം',
  'Royal Gold': 'രാജകീയ സ്വർണ്ണം', 'Saffron Orange': 'കുങ്കുമ ഓറഞ്ച്', 'Ruby Red': 'മാണിക്യച്ചുവപ്പ്',
  'Sage Green': 'ഇളം പച്ച', 'Soft Blue': 'ഇളം നീല', 'Diamond White': 'വജ്രവെള്ള',
  'Sky Blue': 'ആകാശനീല', 'Light Gold': 'ഇളം സ്വർണ്ണം', 'Deep Maroon': 'കടും മെറൂൺ',
  'Warm Ochre': 'കാവിനിറം', 'Turmeric Yellow': 'മഞ്ഞൾ മഞ്ഞ', Gold: 'സ്വർണ്ണനിറം',
  'Warm Cream': 'ഇളം ക്രീം', Charcoal: 'കരിനിറം', 'Earthy Olive': 'ഒലിവ് പച്ച',
  'Electric Blue': 'കടും നീല', 'Deep Violet': 'കടും വയലറ്റ്', 'Saffron Yellow': 'കുങ്കുമ മഞ്ഞ', Seafoam: 'ഇളം കടൽപ്പച്ച',
};

const GANAM_ML: Record<string, string> = {
  Deva: 'ദേവഗണം', Manushya: 'മനുഷ്യഗണം', Rakshasa: 'അസുരഗണം', Asura: 'അസുരഗണം',
};

const NADI_ML: Record<string, string> = {
  Vata: 'വാതം (ആദി നാഡി)', Pitta: 'പിത്തം (മധ്യ നാഡി)', Kapha: 'കഫം (അന്ത്യ നാഡി)',
};

const ANIMAL_ML: Record<string, string> = {
  Horse: 'കുതിര', Elephant: 'ആന', Sheep: 'ആട്', Serpent: 'സർപ്പം', Dog: 'നായ',
  Cat: 'പൂച്ച', Rat: 'എലി', Cow: 'പശു', Buffalo: 'എരുമ', Tiger: 'കടുവ',
  Deer: 'മാൻ', Monkey: 'കുരങ്ങ്', Mongoose: 'കീരി', Lion: 'സിംഹം',
};

const STONE_ML: Record<string, string> = {
  'Cat’s Eye': 'വൈഡൂര്യം', Diamond: 'വജ്രം', Ruby: 'മാണിക്യം', Pearl: 'മുത്ത്',
  'Red Coral': 'പവിഴം', Hessonite: 'ഗോമേദകം', 'Yellow Sapphire': 'പുഷ്യരാഗം',
  'Blue Sapphire': 'ഇന്ദ്രനീലം', Emerald: 'മരതകം', Chrysoberyl: 'വൈഡൂര്യം (Chrysoberyl)',
};

const GENDER_ML: Record<string, string> = {
  Male: 'പുരുഷൻ', Female: 'സ്ത്രീ', Neutral: 'നപുംസകം', Other: 'മറ്റുള്ളവ', 'Not Specified': 'രേഖപ്പെടുത്തിയിട്ടില്ല',
};

const DIGNITY_ML: Record<string, string> = {
  Exalted: 'ഉച്ചം',
  Debilitated: 'നീചം',
  'Own Sign': 'സ്വക്ഷേത്രം',
  Active: 'നേർഗതി',
  Neutral: 'സമം',
};

const DASHA_THEME_ML: Record<string, string> = {
  Ketu: 'ആത്മീയ വളർച്ച, ആന്തരിക തെളിച്ചം, ഗവേഷണം, അനാവശ്യ കാര്യങ്ങളിൽ നിന്നുള്ള മോചനം.',
  Venus: 'ബന്ധങ്ങളിലെ സൗഹാർദ്ദം, കലാപരമായ വളർച്ച, സുഖസൗകര്യങ്ങൾ, സാമ്പത്തിക അഭിവൃദ്ധി.',
  Sun: 'നേതൃത്വം, ആത്മവിശ്വാസം, സാമൂഹിക അംഗീകാരം, ലക്ഷ്യബോധത്തോടെയുള്ള മുന്നേറ്റം.',
  Moon: 'മാനസിക ശാന്തി, കുടുംബബന്ധങ്ങൾ, ജനപ്രീതി, ഉൾക്കാഴ്ചയുടെ വളർച്ച.',
  Mars: 'പ്രവർത്തനക്ഷമത, ധൈര്യം, ഭൂമി/സാങ്കേതിക കാര്യങ്ങളിലെ പുരോഗതി, ദൃഢനിശ്ചയം.',
  Rahu: 'ഉയർന്ന അഭിലാഷങ്ങൾ, അപ്രതീക്ഷിത അവസരങ്ങൾ, വിദേശബന്ധങ്ങൾ, നൂതന മാറ്റങ്ങൾ.',
  Jupiter: 'ജ്ഞാനം, ഭാഗ്യവർദ്ധന, ഗുരുകടാക്ഷം, ഉന്നതവിദ്യാഭ്യാസം, ധാർമ്മിക പുരോഗതി.',
  Saturn: 'അച്ചടക്കം, ദീർഘകാല അടിത്തറ, കഠിനാധ്വാനത്തിന്റെ ഫലം, സ്ഥിരതയാർന്ന ഉയർച്ച.',
  Mercury: 'ആശയവിനിമയം, ബുദ്ധിവികാസം, നൈപുണ്യ വളർച്ച, വ്യാപാരവും തന്ത്രപരമായ നേട്ടവും.',
};

const HOUSE_META_ML: { sanskrit: string; theme: string; focus: string }[] = [
  { sanskrit: 'തനു ഭാവം', theme: 'വ്യക്തിത്വവും സ്വഭാവവും', focus: 'സ്വഭാവം, ആരോഗ്യം, ആത്മവിശ്വാസം, വ്യക്തിപരമായ ദിശാബോധം' },
  { sanskrit: 'ധന ഭാവം', theme: 'ധനവും വാക്കും', focus: 'സമ്പാദ്യം, കുടുംബമൂല്യങ്ങൾ, സാമ്പത്തിക സ്ഥിരത, സംസാരശൈലി' },
  { sanskrit: 'സഹജ ഭാവം', theme: 'ആശയവിനിമയവും ധൈര്യവും', focus: 'സ്വയംപരിശ്രമം, ആശയവിനിമയം, സാഹസികത, ചെറുയാത്രകൾ, സഹോദരബന്ധം' },
  { sanskrit: 'സുഖ ഭാവം', theme: 'ഗൃഹവും മനസ്സമാധാനവും', focus: 'മനസ്സമാധാനം, വീട്, വസ്തുവകകൾ, മാതൃസ്നേഹം, ആന്തരിക സുരക്ഷിതത്വം' },
  { sanskrit: 'പുത്ര ഭാവം', theme: 'വിദ്യാഭ്യാസവും സൃഷ്ടിപരതയും', focus: 'ബുദ്ധിശക്തി, കലാപരമായ കഴിവുകൾ, പ്രണയം, സന്താനബന്ധങ്ങൾ' },
  { sanskrit: 'രിപു ഭാവം', theme: 'ആരോഗ്യവും ദിനചര്യയും', focus: 'പ്രവർത്തനശൈലി, പ്രതിസന്ധികളെ അതിജീവിക്കൽ, സേവനമനോഭാവം, ആരോഗ്യശീലങ്ങൾ' },
  { sanskrit: 'കളത്ര ഭാവം', theme: 'വിവാഹവും പങ്കാളിത്തവും', focus: 'ദാമ്പത്യം, ബിസിനസ്സ് പങ്കാളിത്തം, പരസ്പര വിശ്വാസം, പൊതുഇടപെടലുകൾ' },
  { sanskrit: 'രന്ധ്ര ഭാവം', theme: 'പരിവർത്തനവും ഗവേഷണവും', focus: 'ആഴത്തിലുള്ള പഠനം, സംയുക്ത സമ്പത്ത്, മാറ്റങ്ങളോടുള്ള പൊരുത്തപ്പെടൽ, ആന്തരിക ശക്തി' },
  { sanskrit: 'ധർമ്മ ഭാവം', theme: 'ഭാഗ്യവും ഉന്നതജ്ഞാനവും', focus: 'ധാർമ്മികത, ഗുരുകടാക്ഷം, ദീർഘയാത്രകൾ, ഉന്നതവിദ്യാഭ്യാസം, തത്വചിന്ത' },
  { sanskrit: 'കർമ്മ ഭാവം', theme: 'തൊഴിലും പ്രശസ്തിയും', focus: 'തൊഴിൽ, പൊതുപ്രശസ്തി, നേതൃത്വം, പ്രൊഫഷണൽ നേട്ടങ്ങൾ' },
  { sanskrit: 'ലാഭ ഭാവം', theme: 'ലാഭവും അഭിലാഷങ്ങളും', focus: 'ദീർഘകാല ലക്ഷ്യങ്ങൾ, സൗഹൃദവലയങ്ങൾ, വരുമാനവർദ്ധന, ആഗ്രഹസാഫല്യം' },
  { sanskrit: 'വ്യയ ഭാവം', theme: 'ആത്മീയതയും ചിന്തയും', focus: 'ആത്മീയത, വിദേശബന്ധങ്ങൾ, ദാനധർമ്മങ്ങൾ, വിശ്രമം, ആത്മപരിശോധന' },
];

const HOUSE_TRANSIT_THEME_ML = [
  'ആത്മനവീകരണവും ആരോഗ്യവും',
  'ധനകാര്യവും കുടുംബകാര്യങ്ങളും',
  'പരിശ്രമവും ആശയവിനിമയവും',
  'ഗൃഹസമാധാനവും വസ്തുവകകളും',
  'പഠനവും സൃഷ്ടിപരമായ കാര്യങ്ങളും',
  'ദിനചര്യയും പ്രതിസന്ധി അതിജീവനവും',
  'പങ്കാളിത്തവും ബന്ധങ്ങളും',
  'ആഴത്തിലുള്ള ആസൂത്രണവും പരിവർത്തനവും',
  'ഭാഗ്യവും ഉന്നത മാർഗ്ഗനിർദ്ദേശവും',
  'തൊഴിൽ പുരോഗതിയും പ്രശസ്തിയും',
  'ലാഭവും ലക്ഷ്യസാക്ഷാത്കാരവും',
  'വിശ്രമവും ആത്മീയ ചിന്തയും',
];

function trRashi(name: string): string {
  return RASHI_BY_KEY_ML[name.trim().toLowerCase()] || name;
}

function trPlanet(name: string): string {
  return PLANET_ML[name.trim()] || name;
}

function trNakshatra(name: string): string {
  return NAKSHATRA_ML[name.trim()] || name;
}

function trTithi(tithi: string): string {
  const parts = tithi.trim().split(/\s+/);
  if (parts.length >= 2) {
    const paksha = parts[0] === 'Shukla' ? 'ശുക്ലപക്ഷ' : parts[0] === 'Krishna' ? 'കൃഷ്ണപക്ഷ' : parts[0];
    const name = TITHI_ML[parts.slice(1).join(' ')] || parts.slice(1).join(' ');
    return `${paksha} ${name}`;
  }
  return TITHI_ML[tithi] || tithi;
}

function trWeekday(weekday: string): string {
  const eng = weekday.split(' ')[0];
  return WEEKDAY_ML[eng] || weekday;
}

function trDurationMl(text: string): string {
  return text
    .replace(/\bYears\b/g, 'വർഷം')
    .replace(/\bYear\b/g, 'വർഷം')
    .replace(/\bMonths\b/g, 'മാസം')
    .replace(/\bMonth\b/g, 'മാസം')
    .replace(/\bDays\b/g, 'ദിവസം')
    .replace(/\bDay\b/g, 'ദിവസം')
    .replace(/Less than 1 Month/g, 'ഒരു മാസത്തിൽ താഴെ')
    .replace(/Concluding soon/g, 'ഉടൻ പൂർത്തിയാകും');
}

function trDateMl(dateStr: string): string {
  const months: Record<string, string> = {
    January: 'ജനുവരി', February: 'ഫെബ്രുവരി', March: 'മാർച്ച്', April: 'ഏപ്രിൽ',
    May: 'മെയ്', June: 'ജൂൺ', July: 'ജൂലൈ', August: 'ഓഗസ്റ്റ്',
    September: 'സെപ്റ്റംബർ', October: 'ഒക്ടോബർ', November: 'നവംബർ', December: 'ഡിസംബർ',
    Jan: 'ജനു', Feb: 'ഫെബ്രു', Mar: 'മാർ', Apr: 'ഏപ്രി', Jun: 'ജൂൺ',
    Jul: 'ജൂലൈ', Aug: 'ഓഗ', Sep: 'സെപ്റ്റം', Oct: 'ഒക്ടോ', Nov: 'നവം', Dec: 'ഡിസം',
  };
  let out = dateStr;
  for (const [en, ml] of Object.entries(months)) {
    out = out.replace(new RegExp(`\\b${en}\\b`, 'g'), ml);
  }
  return out;
}

// ============================================================================
// UI LABELS FOR BOTH ENGLISH & MALAYALAM
// ============================================================================

export interface ReportUiCopy {
  chapters: { id: string; num: number; label: string }[];
  actionBar: {
    editDetails: string;
    northChart: string;
    southChart: string;
    share: string;
    print: string;
    downloadPdf: string;
    preparingPdf: string;
  };
  cover: {
    eyebrow: string;
    title: string;
    subtitle: string;
    preparedFor: string;
    generatedDate: string;
    reportId: string;
    ayanamsa: string;
    engine: string;
    verifiedTitle: string;
    verifiedSub: string;
  };
  welcome: {
    title: string;
    paragraph: (name: string) => string;
    points: string[];
    customerHeading: string;
    fields: {
      fullName: string;
      dob: string;
      tob: string;
      place: string;
      coords: string;
      timezone: string;
      gender: string;
      genDate: string;
    };
  };
  s1: {
    eyebrow: string;
    title: string;
    northTitle: string;
    southTitle: string;
    northExplain: string;
    southExplain: string;
    lagnaLabel: string;
    moonLabel: string;
    sunLabel: string;
    lordPrefix: string;
    birthStarPrefix: string;
    westernPrefix: string;
    summaryHeading: string;
    cosmoHeading: string;
    summaryLabels: {
      lagna: string;
      moon: string;
      sun: string;
      nakshatra: string;
      pada: string;
      tithi: string;
      yoga: string;
      karana: string;
      weekday: string;
      padaValue: (p: number) => string;
      quarterValue: (p: number) => string;
    };
    cosmoLabels: [string, keyof PremiumHoroscopeReport['cosmological']][];
  };
  s2: {
    eyebrow: string;
    title: string;
    intro: (ayanamsa: string) => string;
    cols: [string, string, string, string, string, string];
    ascendantLabel: string;
    ascendantSub: string;
    risingPoint: string;
    houseFormat: (h: number) => string;
    retrograde: string;
    direct: string;
  };
  s3: {
    eyebrow: string;
    title: string;
    housesHeading: string;
    housesIntro: string;
    housePrefix: string;
    signLabel: string;
    lordLabel: string;
    yogasHeading: string;
    doshasHeading: string;
    doshasIntro: string;
    findingLabel: string;
    meaningLabel: string;
    guidanceLabel: string;
  };
  s4: {
    eyebrow: string;
    title: string;
    careerHeading: string;
    strengthsLabel: string;
    directionsLabel: string;
    businessLabel: string;
    timingLabel: string;
    financeHeading: string;
    wealthLabel: string;
    savingsLabel: string;
    investmentLabel: string;
    periodsLabel: string;
  };
  s5: {
    eyebrow: string;
    title: string;
    marriageHeading: string;
    compatLabel: string;
    dynamicsLabel: string;
    relGuidanceLabel: string;
    familyHeading: string;
    domesticLabel: string;
    childrenLabel: string;
  };
  s6: {
    eyebrow: string;
    title: string;
    healthHeading: string;
    constitutionLabel: string;
    indicatorsLabel: string;
    mindfulPeriodsLabel: string;
    wellnessNoteLabel: string;
    eduHeading: string;
    learningLabel: string;
    higherEduLabel: string;
    skillsLabel: string;
  };
  s7: {
    eyebrow: string;
    title: (system: string) => string;
    currentMd: string;
    currentAd: string;
    remaining: string;
    adLeft: string;
    nextMd: string;
    beginsPrefix: string;
    activeThemeLabel: string;
    activeThemeBody: (mdLord: string, mdTheme: string, adLord: string, adTheme: string) => string;
    timelineHeading: string;
    cols: [string, string, string, string, string];
    currentBadge: string;
    yearsUnit: string;
  };
  s8: {
    eyebrow: string;
    title: string;
    transitsHeading: (date: string) => string;
    transitCols: [string, string, string, string, string];
    houseFromMoon: (h: number) => string;
    tones: Record<'Supportive' | 'Balanced' | 'Mindful', string>;
    favourableHeading: string;
    luckyColours: string;
    luckyNumbers: string;
    luckyDays: string;
    favourableDirs: string;
    birthStone: string;
    rulingDeity: string;
    panchangHeading: string;
    tithi: string;
    nakshatra: string;
    yoga: string;
    karana: string;
    sunrise: string;
    sunset: string;
  };
  s9: {
    eyebrow: string;
    title: string;
  };
  s10: {
    eyebrow: string;
    title: string;
    ctaHeading: string;
    ctaQuote: string;
    ctaButton: string;
    aboutHeading: string;
    aboutText: string;
    disclaimerLabel: string;
    disclaimerText: string;
    reportIdLabel: string;
  };
}

export const REPORT_UI_COPY: Record<ReportLanguage, ReportUiCopy> = {
  en: {
    chapters: [
      { id: 'chapter-birth-chart', num: 1, label: 'Your Birth Chart' },
      { id: 'chapter-planetary-positions', num: 2, label: 'Planetary Positions' },
      { id: 'chapter-personality-strengths', num: 3, label: 'Personality & Strengths' },
      { id: 'chapter-career-finances', num: 4, label: 'Career & Finances' },
      { id: 'chapter-relationships-family', num: 5, label: 'Relationships & Family' },
      { id: 'chapter-health-wellbeing', num: 6, label: 'Health & Well-being' },
      { id: 'chapter-dasha-timeline', num: 7, label: 'Dasha Timeline' },
      { id: 'chapter-transits-panchang', num: 8, label: 'Current Planetary Influences' },
      { id: 'chapter-general-guidance', num: 9, label: 'General Guidance' },
      { id: 'chapter-consult-expert', num: 10, label: 'Consult an Expert' },
    ],
    actionBar: {
      editDetails: 'New / Edit Details',
      northChart: 'North Indian Chart',
      southChart: 'South Indian Chart',
      share: 'Share',
      print: 'Print',
      downloadPdf: 'Download Full PDF',
      preparingPdf: 'Preparing PDF...',
    },
    cover: {
      eyebrow: 'Punyam Sacred Vedic Astrology',
      title: 'Punyam Premium Vedic Horoscope Report',
      subtitle: 'Comprehensive Janma Kundli, Planetary Analysis, Vimshottari Dasha & Personalized Life Guidance',
      preparedFor: 'Prepared Exclusively For',
      generatedDate: 'Date of Generation',
      reportId: 'Unique Report ID',
      ayanamsa: 'Ayanamsa System',
      engine: 'Calculation Engine',
      verifiedTitle: 'Verified Report',
      verifiedSub: 'Scan QR to verify authenticity & Report ID',
    },
    welcome: {
      title: 'Welcome to Your Personal Vedic Horoscope',
      paragraph: (name) =>
        `Namaste ${name}. This report has been prepared strictly from the birth details you provided, applying classical Sidereal Vedic Astrology (Jyotisha) calculations based on the Lahiri Chitrapaksha Ayanamsa. It is designed as a structured, thoughtful guide to illuminate your innate strengths, life rhythms, and planetary cycles. Because every life journey is unique, we warmly encourage you to book a personal consultation with a Punyam astrologer for deeper, context-specific interpretation tailored to your questions.`,
      points: [
        'Computed specifically from your birth date, time, and geographic coordinates.',
        'Follows traditional Sidereal Vedic Astrology & Vimshottari Dasha principles.',
        'Intended for reflection, self-understanding, and constructive guidance.',
        'Pair with a live Punyam consultation for tailored life & timing advice.',
      ],
      customerHeading: 'Customer & Birth Details',
      fields: {
        fullName: 'Full Name',
        dob: 'Date of Birth',
        tob: 'Time of Birth',
        place: 'Place of Birth',
        coords: 'Latitude & Longitude',
        timezone: 'Time Zone',
        gender: 'Gender',
        genDate: 'Report Generation Date',
      },
    },
    s1: {
      eyebrow: 'Section 01',
      title: 'Your Birth Chart (Janma Kundli)',
      northTitle: 'North Indian Lagna Kundli (Diamond)',
      southTitle: 'South Indian Rashi Kundli (Square)',
      northExplain:
        'In the North Indian style, house positions remain fixed (House 1 at the top diamond) while the numbers 1–12 indicate the Vedic Rashi (Mesha = 1 through Meena = 12) rising in each house.',
      southExplain:
        'In the South Indian style, zodiac signs remain fixed clockwise starting from Mesha (top-second cell), while the diagonal corner marks your Ascendant (Lagna / House 1).',
      lagnaLabel: 'Ascendant (Lagna)',
      moonLabel: 'Moon Sign (Chandra Rashi)',
      sunLabel: 'Sun Sign (Soorya Rashi)',
      lordPrefix: 'Lord',
      birthStarPrefix: 'Birth Star',
      westernPrefix: 'Western Sun Sign',
      summaryHeading: 'Basic Horoscope Summary',
      cosmoHeading: 'Detailed Cosmological Analysis',
      summaryLabels: {
        lagna: 'Ascendant (Lagna)',
        moon: 'Moon Sign (Rashi)',
        sun: 'Sun Sign',
        nakshatra: 'Nakshatra (Birth Star)',
        pada: 'Nakshatra Pada',
        tithi: 'Birth Tithi',
        yoga: 'Birth Yoga',
        karana: 'Birth Karana',
        weekday: 'Weekday (Vara)',
        padaValue: (p) => `Pada ${p}`,
        quarterValue: (p) => `Quarter ${p} of 4`,
      },
      cosmoLabels: [
        ['Deity', 'deity'], ['Ganam', 'ganam'], ['Symbol', 'symbol'], ['Animal Sign', 'animalSign'],
        ['Nadi', 'nadi'], ['Color', 'color'], ['Best Direction', 'bestDirection'], ['Syllables', 'syllables'],
        ['Birth Stone', 'birthStone'], ['Nakshatra Gender', 'gender'], ['Ruling Planet', 'planet'], ['Enemy Yoni', 'enemyYoni'],
      ],
    },
    s2: {
      eyebrow: 'Section 02',
      title: 'Planetary Positions (Graha Sthiti)',
      intro: (ayanamsa) =>
        `Sidereal planetary longitudes calculated using the ${ayanamsa} framework across all nine Vedic Grahas, showing each planet’s Rashi (sign), whole-sign house placement, exact degree within the sign, Nakshatra, and natural dignity.`,
      cols: ['Planet', 'Sign (Rashi)', 'House', 'Degree', 'Nakshatra (Pada)', 'Status'],
      ascendantLabel: 'Ascendant',
      ascendantSub: 'Lagna',
      risingPoint: 'Rising Point',
      houseFormat: (h) => `${h}${h === 1 ? 'st' : h === 2 ? 'nd' : h === 3 ? 'rd' : 'th'} House`,
      retrograde: 'Retrograde (R)',
      direct: 'Direct',
    },
    s3: {
      eyebrow: 'Section 03',
      title: 'Personality & Strengths — Houses, Yogas & Doshas',
      housesHeading: 'House-wise Analysis (All 12 Bhavas)',
      housesIntro:
        'Each of the twelve houses (Bhavas) illuminates a vital arena of life—from personality, wealth, and communication to career, partnerships, and spiritual evolution.',
      housePrefix: 'House',
      signLabel: 'Sign',
      lordLabel: 'Lord',
      yogasHeading: 'Prominent Yogas in Your Chart',
      doshasHeading: 'Dosha Analysis & Meaning',
      doshasIntro:
        'In classical Vedic astrology, a Dosha signals an area of heightened planetary intensity or karmic focus—not a fixed verdict. Below is both the chart assessment and an explanation of what each combination signifies.',
      findingLabel: 'Chart Finding:',
      meaningLabel: 'What It Means:',
      guidanceLabel: 'Balanced Approach:',
    },
    s4: {
      eyebrow: 'Section 04',
      title: 'Career & Financial Overview',
      careerHeading: 'Career Overview',
      strengthsLabel: 'Professional Strengths',
      directionsLabel: 'Suitable Career Directions',
      businessLabel: 'Business vs. Employment:',
      timingLabel: 'Timing of Opportunities:',
      financeHeading: 'Financial Overview',
      wealthLabel: 'Wealth Indicators:',
      savingsLabel: 'Savings Tendencies:',
      investmentLabel: 'Investment Outlook:',
      periodsLabel: 'Major Financial Periods:',
    },
    s5: {
      eyebrow: 'Section 05',
      title: 'Relationships & Family',
      marriageHeading: 'Marriage & Relationships',
      compatLabel: 'Compatibility Themes:',
      dynamicsLabel: 'Partnership Dynamics:',
      relGuidanceLabel: 'Relationship Guidance:',
      familyHeading: 'Children & Family',
      domesticLabel: 'Domestic Harmony:',
      childrenLabel: 'Children & Lineage Observations:',
    },
    s6: {
      eyebrow: 'Section 06',
      title: 'Health, Well-being & Education',
      healthHeading: 'Health Overview',
      constitutionLabel: 'Constitutional Profile:',
      indicatorsLabel: 'Wellness Indicators:',
      mindfulPeriodsLabel: 'Periods to Be Mindful Of:',
      wellnessNoteLabel: 'Wellness Note:',
      eduHeading: 'Education & Learning',
      learningLabel: 'Learning Strengths:',
      higherEduLabel: 'Higher Education Tendencies:',
      skillsLabel: 'Skill Development:',
    },
    s7: {
      eyebrow: 'Section 07',
      title: (system) => `Dasha Analysis — ${system}`,
      currentMd: 'Current Mahadasha',
      currentAd: 'Current Antardasha',
      remaining: 'Remaining Period',
      adLeft: 'Antardasha left',
      nextMd: 'Next Mahadasha',
      beginsPrefix: 'Begins',
      activeThemeLabel: 'Active Cycle Theme:',
      activeThemeBody: (mdLord, mdTheme, adLord, adTheme) =>
        `${mdLord} Mahadasha emphasizes ${mdTheme.toLowerCase()} Within this larger arc, the active ${adLord} Antardasha adds focus toward ${adTheme.toLowerCase()}`,
      timelineHeading: 'Mahadasha Timeline',
      cols: ['Mahadasha Lord', 'Start Date', 'End Date', 'Duration', 'Key Life Theme'],
      currentBadge: 'Current',
      yearsUnit: 'yrs',
    },
    s8: {
      eyebrow: 'Section 08',
      title: 'Current Planetary Influences, Favourable Elements & Panchang',
      transitsHeading: (date) => `Current Transit Overview (Gochar as of ${date})`,
      transitCols: ['Planet', 'Current Sign', 'From Moon', 'Tone', 'Transit Influence'],
      houseFromMoon: (h) => `House ${h}`,
      tones: { Supportive: 'Supportive', Balanced: 'Balanced', Mindful: 'Mindful' },
      favourableHeading: 'Favourable Elements',
      luckyColours: 'Lucky Colours',
      luckyNumbers: 'Lucky Numbers',
      luckyDays: 'Lucky Days',
      favourableDirs: 'Favourable Directions',
      birthStone: 'Traditional Birth Stone',
      rulingDeity: 'Nakshatra Deity',
      panchangHeading: 'Panchang Snapshot (Report Generation Day)',
      tithi: 'Tithi',
      nakshatra: 'Nakshatra',
      yoga: 'Yoga',
      karana: 'Karana',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
    },
    s9: {
      eyebrow: 'Section 09',
      title: 'General Guidance',
    },
    s10: {
      eyebrow: 'Section 10',
      title: 'Consult an Expert',
      ctaHeading: 'Personalized Astrological Consultation',
      ctaQuote:
        'This report provides a structured overview of your birth chart. For a detailed interpretation tailored to your personal circumstances, you may book a consultation with a Punyam astrologer.',
      ctaButton: 'Book Consultation',
      aboutHeading: 'About Punyam',
      aboutText:
        'Punyam is a dedicated spiritual and Vedic platform bringing together authentic Vedic astrology consultations, handcrafted pooja and spiritual products, curated sacred yatra journeys, classical literature, and cultural programs—helping seekers navigate modern life with timeless clarity, devotion, and balance.',
      disclaimerLabel: 'Disclaimer:',
      disclaimerText:
        'Astrology is an interpretive traditional discipline, and this report is generated strictly for informational, educational, and personal guidance purposes. No astrological observation should be treated as a guarantee or deterministic prediction of future events. This report does not replace professional advice in legal, financial, psychological, or medical matters; always consult licensed specialists for decisions in those domains.',
      reportIdLabel: 'Report ID:',
    },
  },
  ml: {
    chapters: [
      { id: 'chapter-birth-chart', num: 1, label: 'ജന്മകുണ്ഡലി' },
      { id: 'chapter-planetary-positions', num: 2, label: 'ഗ്രഹനില' },
      { id: 'chapter-personality-strengths', num: 3, label: 'വ്യക്തിത്വവും ശക്തികളും' },
      { id: 'chapter-career-finances', num: 4, label: 'തൊഴിലും സാമ്പത്തികവും' },
      { id: 'chapter-relationships-family', num: 5, label: 'ബന്ധങ്ങളും കുടുംബവും' },
      { id: 'chapter-health-wellbeing', num: 6, label: 'ആരോഗ്യവും വിദ്യാഭ്യാസവും' },
      { id: 'chapter-dasha-timeline', num: 7, label: 'ദശാഫല പട്ടിക' },
      { id: 'chapter-transits-panchang', num: 8, label: 'ഗ്രഹസ്വാധീനവും പഞ്ചാംഗവും' },
      { id: 'chapter-general-guidance', num: 9, label: 'പൊതുവായ മാർഗ്ഗനിർദ്ദേശം' },
      { id: 'chapter-consult-expert', num: 10, label: 'ജ്യോതിഷ കൺസൾട്ടേഷൻ' },
    ],
    actionBar: {
      editDetails: 'പുതിയ / വിവരങ്ങൾ മാറ്റുക',
      northChart: 'ഉത്തരേന്ത്യൻ ചാർട്ട്',
      southChart: 'ദക്ഷിണേന്ത്യൻ രാശിചക്രം',
      share: 'പങ്കിടുക',
      print: 'പ്രിന്റ്',
      downloadPdf: 'പൂർണ്ണ PDF ഡൗൺലോഡ് ചെയ്യുക',
      preparingPdf: 'PDF തയ്യാറാക്കുന്നു...',
    },
    cover: {
      eyebrow: 'പുണ്യം വേദ ജ്യോതിഷം',
      title: 'പുണ്യം പ്രീമിയം വേദ ജാതക റിപ്പോർട്ട്',
      subtitle: 'സമഗ്ര ജന്മകുണ്ഡലി, ഗ്രഹനില, വിംശോത്തരി ദശാഫലം & വ്യക്തിഗത മാർഗ്ഗനിർദ്ദേശം',
      preparedFor: 'പ്രത്യേകമായി തയ്യാറാക്കിയത്',
      generatedDate: 'റിപ്പോർട്ട് തയ്യാറാക്കിയ തീയതി',
      reportId: 'റിപ്പോർട്ട് ഐഡി',
      ayanamsa: 'അയനാംശ സമ്പ്രദായം',
      engine: 'ഗണന സമ്പ്രദായം',
      verifiedTitle: 'സാക്ഷ്യപ്പെടുത്തിയ റിപ്പോർട്ട്',
      verifiedSub: 'ആധികാരികത ഉറപ്പാക്കാൻ QR കോഡ് സ്കാൻ ചെയ്യുക',
    },
    welcome: {
      title: 'നിങ്ങളുടെ വ്യക്തിഗത വേദ ജാതക റിപ്പോർട്ടിലേക്ക് സ്വാഗതം',
      paragraph: (name) =>
        `നമസ്കാരം ${name}. നിങ്ങൾ നൽകിയ ജനനവിവരങ്ങളെ അടിസ്ഥാനമാക്കി പരമ്പരാഗത ഭാരതീയ വേദ ജ്യോതിഷ (ലാഹിരി ചിത്രപക്ഷ അയനാംശം) ഗണനാരീതികൾ പ്രകാരമാണ് ഈ റിപ്പോർട്ട് തയ്യാറാക്കിയിരിക്കുന്നത്. നിങ്ങളുടെ സഹജമായ കഴിവുകൾ, ജീവിതഘട്ടങ്ങൾ, ഗ്രഹസ്വാധീനങ്ങൾ എന്നിവ മനസ്സിലാക്കുന്നതിനുള്ള മാർഗ്ഗദർശിയായാണ് ഇത് രൂപകൽപ്പന ചെയ്തിരിക്കുന്നത്. നിങ്ങളുടെ ജീവിതസാഹചര്യങ്ങൾക്ക് അനുയോജ്യമായ കൂടുതൽ ആഴത്തിലുള്ള വ്യാഖ്യാനത്തിനായി പുണ്യത്തിലെ വിദഗ്ധ ജ്യോതിഷിയുമായി വ്യക്തിഗത കൺസൾട്ടേഷൻ ബുക്ക് ചെയ്യാൻ ഞങ്ങൾ പ്രോത്സാഹിപ്പിക്കുന്നു.`,
      points: [
        'നിങ്ങൾ നൽകിയ ജനനത്തീയതി, സമയം, സ്ഥലം എന്നിവ കൃത്യമായി അടിസ്ഥാനമാക്കി ഗണിച്ചെടുത്തത്.',
        'പരമ്പരാഗത വേദ ജ്യോതിഷവും വിംശോത്തരി ദശാസമ്പ്രദായവും പിന്തുടരുന്നു.',
        'സ്വയം തിരിച്ചറിവിനും ശരിയായ തീരുമാനങ്ങൾക്കുമുള്ള മാർഗ്ഗനിർദ്ദേശമായി ഉപയോഗിക്കാം.',
        'വ്യക്തിഗത സംശയങ്ങൾക്കും പരിഹാരങ്ങൾക്കും പുണ്യം ജ്യോതിഷിയുമായി നേരിട്ട് സംസാരിക്കാം.',
      ],
      customerHeading: 'വ്യക്തിഗത ജനനവിവരങ്ങൾ',
      fields: {
        fullName: 'പൂർണ്ണ നാമം',
        dob: 'ജനനത്തീയതി',
        tob: 'ജനനസമയം',
        place: 'ജനനസ്ഥലം',
        coords: 'അക്ഷാംശവും രേഖാംശവും',
        timezone: 'സമയമേഖല',
        gender: 'ലിംഗഭേദം',
        genDate: 'റിപ്പോർട്ട് തയ്യാറാക്കിയ തീയതി',
      },
    },
    s1: {
      eyebrow: 'ഭാഗം 01',
      title: 'നിങ്ങളുടെ ജന്മകുണ്ഡലി (രാശിചക്രം)',
      northTitle: 'ഉത്തരേന്ത്യൻ ലഗ്ന ചാർട്ട് (ഡയമണ്ട്)',
      southTitle: 'ദക്ഷിണേന്ത്യൻ രാശിചക്രം (കേരള രീതി)',
      northExplain:
        'ഉത്തരേന്ത്യൻ രീതിയിൽ ഭാവങ്ങളുടെ സ്ഥാനം സ്ഥിരമാണ് (ഒന്നാം ഭാവം മുകളിൽ മധ്യത്തിൽ). ഓരോ കളത്തിലുമുള്ള സംഖ്യകൾ ആ ഭാവത്തിൽ നിൽക്കുന്ന രാശിയെ (1 = മേടം മുതൽ 12 = മീനം വരെ) സൂചിപ്പിക്കുന്നു.',
      southExplain:
        'കേരളത്തിലും ദക്ഷിണേന്ത്യയിലും പ്രചാരമുള്ള ഈ രീതിയിൽ മേടം മുതൽ മീനം വരെയുള്ള 12 രാശികളുടെ സ്ഥാനം സ്ഥിരമാണ്. കോണിലെ വരകൾ നിങ്ങളുടെ ജന്മലഗ്നത്തെ (ഒന്നാം ഭാവം) സൂചിപ്പിക്കുന്നു.',
      lagnaLabel: 'ജന്മലഗ്നം',
      moonLabel: 'ജന്മരാശി (ചന്ദ്രരാശി)',
      sunLabel: 'സൂര്യരാശി',
      lordPrefix: 'അധിപൻ',
      birthStarPrefix: 'ജന്മനക്ഷത്രം',
      westernPrefix: 'പാശ്ചാത്യ രാശി',
      summaryHeading: 'അടിസ്ഥാന ജാതക സംഗ്രഹം',
      cosmoHeading: 'വിശദമായ ജ്യോതിഷ വിവരങ്ങൾ (നക്ഷത്ര പ്രത്യേകതകൾ)',
      summaryLabels: {
        lagna: 'ജന്മലഗ്നം',
        moon: 'ജന്മരാശി',
        sun: 'സൂര്യരാശി',
        nakshatra: 'ജന്മനക്ഷത്രം',
        pada: 'നക്ഷത്ര പാദം',
        tithi: 'ജന്മതിഥി',
        yoga: 'നിത്യയോഗം',
        karana: 'കരണം',
        weekday: 'ജന്മവാരം',
        padaValue: (p) => `${p}-ാം പാദം`,
        quarterValue: (p) => `4 പാദങ്ങളിൽ ${p}-ാമത്തേത്`,
      },
      cosmoLabels: [
        ['ദേവത', 'deity'], ['ഗണം', 'ganam'], ['പ്രതീകം', 'symbol'], ['മൃഗം (യോനി)', 'animalSign'],
        ['നാഡി', 'nadi'], ['അനുകൂല നിറം', 'color'], ['അനുകൂല ദിശ', 'bestDirection'], ['നാമാക്ഷരങ്ങൾ', 'syllables'],
        ['ജന്മരത്നം', 'birthStone'], ['നക്ഷത്ര ലിംഗം', 'gender'], ['നക്ഷത്രാധിപൻ', 'planet'], ['വൈരിയോനി', 'enemyYoni'],
      ],
    },
    s2: {
      eyebrow: 'ഭാഗം 02',
      title: 'ഗ്രഹനില (ഗ്രഹസ്ഥിതി പട്ടിക)',
      intro: (ayanamsa) =>
        `${ayanamsa} അടിസ്ഥാനമാക്കി ഗണിച്ചെടുത്ത നവഗ്രഹങ്ങളുടെ രാശി, ഭാവം, സ്ഫുടാംശം, നക്ഷത്രപാദം, ഗ്രഹബലം എന്നിവയുടെ വിശദമായ പട്ടിക.`,
      cols: ['ഗ്രഹം', 'രാശി', 'ഭാവം', 'ഡിഗ്രി (സ്ഫുടം)', 'നക്ഷത്രം (പാദം)', 'അവസ്ഥ'],
      ascendantLabel: 'ലഗ്നം',
      ascendantSub: 'ഉദയരാശി',
      risingPoint: 'ജന്മലഗ്നം',
      houseFormat: (h) => `${h}-ാം ഭാവം`,
      retrograde: 'വക്രം (R)',
      direct: 'നേർഗതി',
    },
    s3: {
      eyebrow: 'ഭാഗം 03',
      title: 'വ്യക്തിത്വവും ശക്തികളും — ദ്വാദശ ഭാവങ്ങൾ, യോഗങ്ങൾ & ദോഷങ്ങൾ',
      housesHeading: 'ഭാവഫല വിശകലനം (1 മുതൽ 12 വരെ ഭാവങ്ങൾ)',
      housesIntro:
        'ജാതകത്തിലെ 12 ഭാവങ്ങൾ വ്യക്തിത്വം, ധനം, ആശയവിനിമയം, ഗൃഹം, വിദ്യാഭ്യാസം, ആരോഗ്യം, വിവാഹം, തൊഴിൽ, ആത്മീയത തുടങ്ങിയ ജീവിതത്തിന്റെ ഓരോ മേഖലയെയും പ്രതിനിധീകരിക്കുന്നു.',
      housePrefix: 'ഭാവം',
      signLabel: 'രാശി',
      lordLabel: 'ഭാവനാഥൻ',
      yogasHeading: 'ജാതകത്തിലെ പ്രധാന യോഗങ്ങൾ',
      doshasHeading: 'ദോഷ പരിശോധനയും വിശദീകരണവും',
      doshasIntro:
        'വേദ ജ്യോതിഷത്തിൽ ദോഷം എന്നാൽ ഒരു ശാപമല്ല; കൂടുതൽ ശ്രദ്ധയും പക്വതയും ആവശ്യമുള്ള ഗ്രഹസ്വാധീനത്തെയാണ് അത് സൂചിപ്പിക്കുന്നത്. ഓരോ ദോഷത്തിന്റെയും നിലവിലെ അവസ്ഥയും അർത്ഥവും താഴെ നൽകുന്നു.',
      findingLabel: 'ജാതക നിരീക്ഷണം:',
      meaningLabel: 'എന്താണ് ഇതിന്റെ അർത്ഥം:',
      guidanceLabel: 'സന്തുലിത സമീപനം:',
    },
    s4: {
      eyebrow: 'ഭാഗം 04',
      title: 'തൊഴിലും സാമ്പത്തിക വിവരണവും',
      careerHeading: 'തൊഴിൽ വിവരണം',
      strengthsLabel: 'പ്രൊഫഷണൽ ശക്തികൾ',
      directionsLabel: 'അനുയോജ്യമായ തൊഴിൽ മേഖലകൾ',
      businessLabel: 'ബിസിനസ്സ് / ഉദ്യോഗ പ്രവണത:',
      timingLabel: 'അവസരങ്ങളുടെ കാലഘട്ടം:',
      financeHeading: 'സാമ്പത്തിക വിവരണം',
      wealthLabel: 'ധനസൂചകങ്ങൾ:',
      savingsLabel: 'സമ്പാദ്യശീലം:',
      investmentLabel: 'നിക്ഷേപ കാഴ്ചപ്പാട്:',
      periodsLabel: 'പ്രധാന സാമ്പത്തിക ഘട്ടങ്ങൾ:',
    },
    s5: {
      eyebrow: 'ഭാഗം 05',
      title: 'വിവാഹം, ബന്ധങ്ങൾ & കുടുംബം',
      marriageHeading: 'വിവാഹവും ബന്ധങ്ങളും',
      compatLabel: 'പൊരുത്തവും സ്വഭാവവും:',
      dynamicsLabel: 'പങ്കാളിത്ത ബന്ധം:',
      relGuidanceLabel: 'ബന്ധങ്ങൾക്കുള്ള നിർദ്ദേശം:',
      familyHeading: 'സന്താനങ്ങളും കുടുംബവും',
      domesticLabel: 'കുടുംബ സമാധാനം:',
      childrenLabel: 'സന്താന നിരീക്ഷണങ്ങൾ:',
    },
    s6: {
      eyebrow: 'ഭാഗം 06',
      title: 'ആരോഗ്യം, ക്ഷേമം & വിദ്യാഭ്യാസം',
      healthHeading: 'ആരോഗ്യ വിവരണം',
      constitutionLabel: 'ശാരീരിക പ്രകൃതി:',
      indicatorsLabel: 'ശ്രദ്ധിക്കേണ്ട കാര്യങ്ങൾ:',
      mindfulPeriodsLabel: 'പ്രത്യേക ശ്രദ്ധ വേണ്ട കാലഘട്ടം:',
      wellnessNoteLabel: 'ആരോഗ്യ കുറിപ്പ്:',
      eduHeading: 'വിദ്യാഭ്യാസവും പഠനവും',
      learningLabel: 'പഠനമികവ്:',
      higherEduLabel: 'ഉന്നതവിദ്യാഭ്യാസ പ്രവണത:',
      skillsLabel: 'നൈപുണ്യ വികസനം:',
    },
    s7: {
      eyebrow: 'ഭാഗം 07',
      title: (system) => `ദശാഫല വിശകലനം — ${system}`,
      currentMd: 'നിലവിലെ മഹാദശ',
      currentAd: 'നിലവിലെ അന്തർദശ (അപഹാരം)',
      remaining: 'ബാക്കിയുള്ള കാലാവധി',
      adLeft: 'അപഹാരം ബാക്കി',
      nextMd: 'അടുത്ത മഹാദശ',
      beginsPrefix: 'ആരംഭം',
      activeThemeLabel: 'നിലവിലെ ദശയുടെ പ്രധാന സ്വഭാവം:',
      activeThemeBody: (mdLord, mdTheme, adLord, adTheme) =>
        `നിലവിലെ ${mdLord} മഹാദശ ${mdTheme} എന്നീ മേഖലകൾക്ക് പ്രാധാന്യം നൽകുന്നു. ഇതിനുള്ളിലെ ${adLord} അപഹാരം ${adTheme} എന്നിവയിലേക്കാണ് ശ്രദ്ധ കേന്ദ്രീകരിക്കുന്നത്.`,
      timelineHeading: 'വിംശോത്തരി മഹാദശാ പട്ടിക',
      cols: ['ദശാനാഥൻ', 'ആരംഭ തീയതി', 'അവസാന തീയതി', 'കാലാവധി', 'പ്രധാന ഫലസൂചന'],
      currentBadge: 'നിലവിൽ',
      yearsUnit: 'വർഷം',
    },
    s8: {
      eyebrow: 'ഭാഗം 08',
      title: 'നിലവിലെ ഗ്രഹസ്വാധീനം, അനുകൂല ഘടകങ്ങൾ & പഞ്ചാംഗം',
      transitsHeading: (date) => `നിലവിലെ ഗോചരഫലം (${date} പ്രകാരം)`,
      transitCols: ['ഗ്രഹം', 'നിലവിലെ രാശി', 'ചന്ദ്രനിൽ നിന്ന്', 'സ്വഭാവം', 'ഗോചര സ്വാധീനം'],
      houseFromMoon: (h) => `${h}-ാം ഭാവം`,
      tones: { Supportive: 'അനുകൂലം', Balanced: 'സന്തുലിതം', Mindful: 'ശ്രദ്ധ വേണ്ടത്' },
      favourableHeading: 'അനുകൂല ഘടകങ്ങൾ',
      luckyColours: 'ഭാഗ്യനിറങ്ങൾ',
      luckyNumbers: 'ഭാഗ്യസംഖ്യകൾ',
      luckyDays: 'ഭാഗ്യദിവസങ്ങൾ',
      favourableDirs: 'അനുകൂല ദിശകൾ',
      birthStone: 'പരമ്പരാഗത ജന്മരത്നം',
      rulingDeity: 'നക്ഷത്ര ദേവത',
      panchangHeading: 'റിപ്പോർട്ട് ദിവസത്തെ പഞ്ചാംഗം',
      tithi: 'തിഥി',
      nakshatra: 'നക്ഷത്രം',
      yoga: 'യോഗം',
      karana: 'കരണം',
      sunrise: 'സൂര്യോദയം',
      sunset: 'സൂര്യാസ്തമയം',
    },
    s9: {
      eyebrow: 'ഭാഗം 09',
      title: 'പൊതുവായ മാർഗ്ഗനിർദ്ദേശം',
    },
    s10: {
      eyebrow: 'ഭാഗം 10',
      title: 'വിദഗ്ധ ജ്യോതിഷിയെ സമീപിക്കുക',
      ctaHeading: 'വ്യക്തിഗത ജ്യോതിഷ കൺസൾട്ടേഷൻ',
      ctaQuote:
        'ഈ റിപ്പോർട്ട് നിങ്ങളുടെ ജന്മകുണ്ഡലിയുടെ സമഗ്രമായ ഒരു രൂപരേഖ നൽകുന്നു. നിങ്ങളുടെ വ്യക്തിപരമായ സാഹചര്യങ്ങൾക്ക് അനുയോജ്യമായ വിശദമായ വ്യാഖ്യാനത്തിനായി പുണ്യത്തിലെ വിദഗ്ധ ജ്യോതിഷിയുമായി ഒരു കൺസൾട്ടേഷൻ ബുക്ക് ചെയ്യാവുന്നതാണ്.',
      ctaButton: 'കൺസൾട്ടേഷൻ ബുക്ക് ചെയ്യുക',
      aboutHeading: 'പുണ്യത്തെക്കുറിച്ച്',
      aboutText:
        'ആധികാരിക വേദ ജ്യോതിഷ കൺസൾട്ടേഷനുകൾ, ശുദ്ധമായ പൂജാ-ആത്മീയ ഉൽപ്പന്നങ്ങൾ, പുണ്യയാത്രകൾ, ആത്മീയ സാഹിത്യം, സാംസ്കാരിക പരിപാടികൾ എന്നിവ ഒരൊറ്റ വേദിയിൽ ലഭ്യമാക്കുന്ന പ്ലാറ്റ്‌ഫോമാണ് പുണ്യം — ആധുനിക ജീവിതത്തിൽ വ്യക്തതയും സമാധാനവും ആത്മീയ സന്തുലിതാവസ്ഥയും കണ്ടെത്താൻ സഹായിക്കുന്നു.',
      disclaimerLabel: 'നിരാകരണം (Disclaimer):',
      disclaimerText:
        'ജ്യോതിഷം ഒരു വ്യാഖ്യാനാത്മക പരമ്പരാഗത ശാസ്ത്രമാണ്. ഈ റിപ്പോർട്ട് അറിവിനും പൊതുവായ മാർഗ്ഗനിർദ്ദേശത്തിനും വേണ്ടി മാത്രമുള്ളതാണ്; യാതൊരു ഉറച്ച പ്രവചനമോ ഗ്യാരണ്ടിയോ നൽകുന്നില്ല. നിയമം, ധനകാര്യം, മാനസികാരോഗ്യം, വൈദ്യചികിത്സ തുടങ്ങിയ മേഖലകളിലെ വിദഗ്ധ ഉപദേശങ്ങൾക്ക് പകരമായി ഇത് ഉപയോഗിക്കരുത്.',
      reportIdLabel: 'റിപ്പോർട്ട് ഐഡി:',
    },
  },
};

// ============================================================================
// DYNAMIC REPORT LOCALIZER (CONVERTS ANY COMPUTED REPORT INTO MALAYALAM)
// ============================================================================

export function localizeHoroscopeReport(
  report: PremiumHoroscopeReport,
  lang: ReportLanguage
): PremiumHoroscopeReport {
  if (lang === 'en') return report;

  const ascIdx = report.ascendant.signIndex;
  const moonPlanet = report.planets.find((p) => p.name === 'Moon')!;
  const moonIdx = moonPlanet.signIndex;
  const lagnaMl = RASHI_ML[ascIdx];
  const moonMl = RASHI_ML[moonIdx];
  const nakMl = trNakshatra(report.summary.nakshatra);
  const tenthIdx = (ascIdx + 9) % 12;
  const secondIdx = (ascIdx + 1) % 12;
  const fourthIdx = (ascIdx + 3) % 12;
  const fifthIdx = (ascIdx + 4) % 12;
  const sixthIdx = (ascIdx + 5) % 12;
  const seventhIdx = (ascIdx + 6) % 12;
  const ninthIdx = (ascIdx + 8) % 12;
  const eleventhIdx = (ascIdx + 10) % 12;

  const planetsMl = report.planets.map((p) => ({
    ...p,
    name: trPlanet(p.name),
    shortCode: PLANET_SHORT_ML[p.name] || p.shortCode,
    sanskritName: p.name,
    signName: p.signName,
    vedicSignName: RASHI_ML[p.signIndex],
    signLord: trPlanet(p.signLord),
    nakshatra: trNakshatra(p.nakshatra),
    dignity: DIGNITY_ML[p.dignity] || p.dignity,
  }));

  const byEngName = new Map(report.planets.map((p) => [p.name, p]));
  const jup = byEngName.get('Jupiter')!;
  const ven = byEngName.get('Venus')!;
  const mer = byEngName.get('Mercury')!;
  const sat = byEngName.get('Saturn')!;
  const mar = byEngName.get('Mars')!;
  const sun = byEngName.get('Sun')!;
  const rah = byEngName.get('Rahu')!;
  const ket = byEngName.get('Ketu')!;

  const housesMl = report.houses.map((h) => {
    const idx = h.houseNumber - 1;
    const hSignIdx = (ascIdx + idx) % 12;
    const meta = HOUSE_META_ML[idx];
    const engLord = h.lord.split(' ')[0];
    const lordMl = trPlanet(engLord);
    const lordPlanet = byEngName.get(engLord);
    const occMl = h.occupants.map(trPlanet);

    const occLine =
      occMl.length > 0
        ? `ഈ ഭാവത്തിൽ ${occMl.join(', ')} സ്ഥിതി ചെയ്യുന്നതിനാൽ ഈ ജീവിതമേഖലയിൽ പ്രത്യേക ശ്രദ്ധയും അനുഭവങ്ങളും ഉണ്ടാകും.`
        : `ഈ ഭാവത്തിൽ ഗ്രഹങ്ങൾ നേരിട്ടില്ലാത്തതിനാൽ ഭാവനാഥനായ ${lordMl}ന്റെ ബലവും ഗോചരഫലങ്ങളുമാണ് ഫലങ്ങൾ നിർണ്ണയിക്കുന്നത്.`;

    const lordLine = lordPlanet
      ? lordPlanet.house === h.houseNumber
        ? `ഭാവനാഥനായ ${lordMl} സ്വന്തം ഭാവമായ ${lordPlanet.house}-ാം ഭാവത്തിൽ (${RASHI_ML[lordPlanet.signIndex]}) തന്നെ നിൽക്കുന്നത് ${meta.theme} കൂടുതൽ ശക്തിപ്പെടുത്തുന്നു.`
        : `ഭാവനാഥനായ ${lordMl} ${lordPlanet.house}-ാം ഭാവത്തിൽ (${RASHI_ML[lordPlanet.signIndex]}) നിൽക്കുന്നതിനാൽ ${meta.theme}, ${HOUSE_META_ML[lordPlanet.house - 1].theme} എന്നിവ പരസ്പരം ബന്ധപ്പെട്ടിരിക്കുന്നു.`
      : '';

    return {
      ...h,
      sanskritName: meta.sanskrit,
      theme: meta.theme,
      vedicSignName: RASHI_ML[hSignIdx],
      signName: h.signName,
      lord: lordMl,
      occupants: occMl,
      summary: `${RASHI_ML[hSignIdx]} രാശി വരുന്ന ഈ ഭാവം ${meta.focus} എന്നിവയെ സൂചിപ്പിക്കുന്നു (${RASHI_TRAIT_ML[hSignIdx]}). ${occLine} ${lordLine}`.trim(),
    };
  });

  const yogaNameMap: Record<string, { name: string; cat: string; desc: string }> = {
    'Gajakesari Yoga': {
      name: 'ഗജകേസരി യോഗം',
      cat: 'ശുഭയോഗം',
      desc: 'ചന്ദ്രനിൽ നിന്ന് കേന്ദ്രഭാവത്തിൽ വ്യാഴം നിൽക്കുന്നതിനാൽ ഉണ്ടാകുന്ന ഈ യോഗം ബുദ്ധിശക്തി, മാന്യത, നീതിബോധം, സമൂഹത്തിലെ അംഗീകാരം എന്നിവ നൽകുന്നു.',
    },
    'Budhaditya Yoga': {
      name: 'ബുധാദിത്യ യോഗം',
      cat: 'ബുദ്ധി & ആശയവിനിമയ യോഗം',
      desc: 'സൂര്യനും ബുധനും ഒരേ രാശിയിൽ നിൽക്കുന്നത് കൂർമ്മബുദ്ധി, വാക്ചാതുര്യം, വ്യക്തമായ വിശകലനശേഷി, നേതൃപാടവം എന്നിവ വളർത്തുന്നു.',
    },
    'Chandra-Mangala Yoga': {
      name: 'ചന്ദ്രമംഗള യോഗം',
      cat: 'ധന & പ്രയത്ന യോഗം',
      desc: 'ചന്ദ്രനും കുജനും തമ്മിലുള്ള ബന്ധം പ്രായോഗിക ബുദ്ധി, ധൈര്യം, ആശയങ്ങളെ സാമ്പത്തിക നേട്ടമാക്കി മാറ്റാനുള്ള കഴിവ് എന്നിവ നൽകുന്നു.',
    },
    'Ruchaka Mahapurusha Yoga': {
      name: 'രുചക മഹാപുരുഷ യോഗം',
      cat: 'പഞ്ചമഹാപുരുഷ യോഗം',
      desc: 'കുജൻ സ്വക്ഷേത്രത്തിലോ ഉച്ചത്തിലോ കേന്ദ്രഭാവത്തിൽ നിൽക്കുന്നത് ധൈര്യം, അച്ചടക്കം, മത്സരരംഗത്തെ വിജയം എന്നിവ നൽകുന്നു.',
    },
    'Bhadra Mahapurusha Yoga': {
      name: 'ഭദ്ര മഹാപുരുഷ യോഗം',
      cat: 'പഞ്ചമഹാപുരുഷ യോഗം',
      desc: 'ബുധന്റെ ശക്തമായ കേന്ദ്രസ്ഥാനം ഉന്നത ബുദ്ധിശക്തി, വ്യാപാരമികവ്, സമർത്ഥമായ പ്രശ്നപരിഹാരശേഷി എന്നിവ നൽകുന്നു.',
    },
    'Hamsa Mahapurusha Yoga': {
      name: 'ഹംസ മഹാപുരുഷ യോഗം',
      cat: 'പഞ്ചമഹാപുരുഷ യോഗം',
      desc: 'വ്യാഴത്തിന്റെ ഉച്ച/സ്വക്ഷേത്ര കേന്ദ്രസ്ഥാനം ധാർമ്മികത, ആത്മീയ ജ്ഞാനം, ആദരവ്, മാർഗ്ഗദർശന ശേഷി എന്നിവ പ്രദാനം ചെയ്യുന്നു.',
    },
    'Malavya Mahapurusha Yoga': {
      name: 'മാളവ്യ മഹാപുരുഷ യോഗം',
      cat: 'പഞ്ചമഹാപുരുഷ യോഗം',
      desc: 'ശുക്രന്റെ ശക്തമായ കേന്ദ്രസ്ഥാനം സൗന്ദര്യബോധം, ബന്ധങ്ങളിലെ സന്തോഷം, ജീവിതസൗകര്യങ്ങൾ എന്നിവ നൽകുന്നു.',
    },
    'Sasa Mahapurusha Yoga': {
      name: 'ശശ മഹാപുരുഷ യോഗം',
      cat: 'പഞ്ചമഹാപുരുഷ യോഗം',
      desc: 'ശനിയുടെ ശക്തമായ കേന്ദ്രസ്ഥാനം ഭരണശേഷി, ക്ഷമ, ക്രമാനുഗതവും സ്ഥിരവുമായ ഉന്നതി എന്നിവ നൽകുന്നു.',
    },
    'Durudhara Yoga': {
      name: 'ദുരുധരാ യോഗം',
      cat: 'ചന്ദ്രയോഗം',
      desc: 'ചന്ദ്രന്റെ ഇരുവശങ്ങളിലും (2, 12 ഭാവങ്ങളിൽ) ഗ്രഹങ്ങൾ ഉള്ളതിനാൽ മാനസിക സ്ഥിരത, നല്ല സുഹൃദ്ബന്ധങ്ങൾ, തീരുമാനങ്ങളിലെ പക്വത എന്നിവ ലഭിക്കുന്നു.',
    },
    'Sunapha Yoga': {
      name: 'സുനഫ യോഗം',
      cat: 'ചന്ദ്രയോഗം',
      desc: 'ചന്ദ്രന്റെ രണ്ടാം ഭാവത്തിൽ ഗ്രഹസാന്നിധ്യം ഉള്ളതിനാൽ സ്വന്തം പ്രയത്നത്തിലൂടെയുള്ള വളർച്ചയും ദീർഘവീക്ഷണവും ഉണ്ടാകുന്നു.',
    },
    'Anapha Yoga': {
      name: 'അനഫ യോഗം',
      cat: 'ചന്ദ്രയോഗം',
      desc: 'ചന്ദ്രന്റെ പന്ത്രണ്ടാം ഭാവത്തിൽ ഗ്രഹസാന്നിധ്യം ഉള്ളതിനാൽ ശാന്തമായ പെരുമാറ്റം, ആത്മസംയമനം, സമൂഹത്തിലെ മാന്യത എന്നിവ ലഭിക്കുന്നു.',
    },
    'Amala Yoga': {
      name: 'അമല യോഗം',
      cat: 'കർമ്മ & കീർത്തി യോഗം',
      desc: 'പത്താം ഭാവത്തിലെ ശുഭഗ്രഹ സ്വാധീനം തൊഴിൽരംഗത്തെ സത്യസന്ധതയും ദീർഘകാല പ്രശസ്തിയും സൂചിപ്പിക്കുന്നു.',
    },
    'Dhana & Prosperity Combination': {
      name: 'ധന-ഐശ്വര്യ യോഗം',
      cat: 'സാമ്പത്തിക സൂചകം',
      desc: 'ധനഭാവങ്ങളുടെ അധിപന്മാർ അനുകൂല സ്ഥാനങ്ങളിൽ നിൽക്കുന്നത് ദീർഘകാല സമ്പത്ത് സമാഹരണത്തിനും സാമ്പത്തിക ഭദ്രതയ്ക്കും വഴിയൊരുക്കുന്നു.',
    },
    'Kendra-Trikona Rajayoga': {
      name: 'കേന്ദ്ര-ത്രികോണ രാജയോഗം',
      cat: 'രാജയോഗം',
      desc: 'കേന്ദ്രാധിപനും ത്രികോണാധിപനും തമ്മിലുള്ള സംയോഗം പ്രയത്നത്തെയും ഭാഗ്യത്തെയും ഒന്നിപ്പിച്ച് ഉന്നത നേട്ടങ്ങളിലേക്ക് നയിക്കുന്നു.',
    },
    'Lagna Bala Combination': {
      name: 'ലഗ്നബല യോഗം',
      cat: 'അടിസ്ഥാന ജാതകബലം',
      desc: 'ലഗ്നാധിപന്റെ സ്ഥിതി വ്യക്തിപരമായ ആത്മബലവും നിശ്ചയദാർഢ്യവും വ്യക്തമായ ദിശാബോധവും നൽകുന്നു.',
    },
  };

  const yogasMl = report.yogas.map((y) => {
    const mapped = yogaNameMap[y.name];
    return {
      ...y,
      name: mapped?.name || y.name,
      category: mapped?.cat || 'ജാതക യോഗം',
      status: 'സജീവം',
      formation: mapped ? `${y.name} — ജന്മഗ്രഹനില പ്രകാരം സ്ഥിരീകരിച്ചിരിക്കുന്നു.` : y.formation,
      explanation: mapped?.desc || y.explanation,
    };
  });

  const doshasMl = report.doshas.map((d, idx) => {
    if (idx === 0) {
      const status =
        d.severity === 'clear'
          ? 'ദോഷമില്ല'
          : d.severity === 'mild'
          ? 'നേരിയ സ്വാധീനം (പരിഹൃതം)'
          : 'ദോഷസൂചനയുണ്ട്';
      return {
        name: 'കുജദോഷം (ചൊവ്വാദോഷം)',
        status,
        severity: d.severity,
        summary:
          d.severity === 'clear'
            ? `കുജൻ (ചൊവ്വ) ${mar.house}-ാം ഭാവത്തിൽ (${RASHI_ML[mar.signIndex]}) നിൽക്കുന്നതിനാൽ പ്രധാന കുജദോഷമില്ല.`
            : d.severity === 'mild'
            ? `കുജൻ ${mar.house}-ാം ഭാവത്തിൽ (${RASHI_ML[mar.signIndex]}) ആണെങ്കിലും ഗുരുദൃഷ്ടിയോ ഗ്രഹബലമോ മൂലം ദോഷതീവ്രത കുറഞ്ഞിരിക്കുന്നു.`
            : `കുജൻ ${mar.house}-ാം ഭാവത്തിൽ (${RASHI_ML[mar.signIndex]}) സ്ഥിതി ചെയ്യുന്നതിനാൽ കുജദോഷ സൂചന കാണുന്നു.`,
        meaning:
          'ലഗ്നത്തിൽ നിന്നോ ചന്ദ്രനിൽ നിന്നോ 1, 2, 4, 7, 8, 12 ഭാവങ്ങളിൽ കുജൻ നിൽക്കുമ്പോഴാണ് കുജദോഷം പരിശോധിക്കുന്നത്. ഇത് ഒരു ഭയപ്പെടേണ്ട ദോഷമല്ല; ബന്ധങ്ങളിലെ തീവ്രതയും നേരിട്ടുള്ള സംസാരശൈലിയും പൊരുത്തപരിശോധനയുടെ പ്രാധാന്യവുമാണ് സൂചിപ്പിക്കുന്നത്.',
        guidance:
          d.severity === 'clear'
            ? 'കുജന്റെ ഊർജ്ജം ലക്ഷ്യബോധത്തോടെയുള്ള പ്രവർത്തനങ്ങൾക്കും ആരോഗ്യത്തിനും പ്രയോജനപ്പെടുത്താം.'
            : 'വിവാഹസമയത്ത് സമഗ്ര ജാതകപ്പൊരുത്തം (ദശസന്ധിയും ഗ്രഹസാമ്യവും) വിദഗ്ധ ജ്യോതിഷിയെക്കൊണ്ട് പരിശോധിക്കുന്നത് ഉത്തമമാണ്.',
      };
    }
    if (idx === 1) {
      return {
        name: 'കാളസർപ്പ ദോഷം',
        status: d.severity === 'clear' ? 'ദോഷമില്ല' : 'ദോഷസൂചനയുണ്ട്',
        severity: d.severity,
        summary:
          d.severity === 'clear'
            ? `രാഹു (${rah.house}-ാം ഭാവം) - കേതു (${ket.house}-ാം ഭാവം) അക്ഷത്തിന്റെ ഇരുവശങ്ങളിലുമായി ഗ്രഹങ്ങൾ വിന്യസിക്കപ്പെട്ടിരിക്കുന്നതിനാൽ കാളസർപ്പ ദോഷമില്ല.`
            : `ഏഴ് ഗ്രഹങ്ങളും രാഹു (${rah.house}-ാം ഭാവം) - കേതു (${ket.house}-ാം ഭാവം) അക്ഷത്തിനുള്ളിൽ വരുന്നതിനാൽ കാളസർപ്പ യോഗം കാണുന്നു.`,
        meaning:
          'സൂര്യൻ മുതൽ ശനി വരെയുള്ള ഏഴ് ഗ്രഹങ്ങളും രാഹുവിനും കേതുവിനും ഇടയിൽ ഒരേ വശത്ത് വരുമ്പോഴാണ് കാളസർപ്പ ദോഷം രൂപപ്പെടുന്നത്. ഇത് തീവ്രമായ ഏകാഗ്രതയും ജീവിതത്തിലെ നിർണ്ണായക വഴിത്തിരിവുകളും സൂചിപ്പിക്കുന്നു.',
        guidance:
          d.severity === 'clear'
            ? 'ഗ്രഹനില രാഹു-കേതു അക്ഷത്തിൽ സന്തുലിതമായതിനാൽ സുഗമമായ മുന്നേറ്റത്തിന് അനുകൂലമാണ്.'
            : 'ചിട്ടയായ ദിനചര്യ, ക്ഷമ, രാഹു-കേതു ദശാമാറ്റങ്ങളിൽ ജ്യോതിഷ മാർഗ്ഗനിർദ്ദേശം എന്നിവ സഹായകമാണ്.',
      };
    }
    if (idx === 2) {
      return {
        name: 'പിതൃദോഷം',
        status:
          d.severity === 'clear'
            ? 'ദോഷമില്ല'
            : d.severity === 'mild'
            ? 'നേരിയ സ്വാധീനം'
            : 'സൂചനയുണ്ട്',
        severity: d.severity,
        summary:
          d.severity === 'clear'
            ? `സൂര്യൻ (${sun.house}-ാം ഭാവം, ${RASHI_ML[sun.signIndex]}) ഉം 9-ാം ഭാവവും പ്രധാന രാഹു-കേതു സംയോഗങ്ങളിൽ നിന്ന് മുക്തമാണ്; പിതൃഅനുഗ്രഹത്തിന് അനുകൂലം.`
            : `9-ാം ഭാവത്തിലോ സൂര്യ/ചന്ദ്രന്മാരിലോ രാഹു-കേതു/ശനി സ്വാധീനം കാണുന്നതിനാൽ പരമ്പരാഗത പിതൃകർമ്മ സൂചനകൾ നിരീക്ഷിക്കപ്പെടുന്നു.`,
        meaning:
          'പൂർവ്വികരോടുള്ള കടപ്പാട്, ധർമ്മം (9-ാം ഭാവം), കുടുംബമൂല്യങ്ങൾ എന്നിവയുമായി ബന്ധപ്പെട്ടാണ് ജ്യോതിഷത്തിൽ പിതൃദോഷം വിലയിരുത്തുന്നത്. മുതിർന്നവരോടുള്ള ആദരവും ദാനധർമ്മങ്ങളും ഇത് പ്രോത്സാഹിപ്പിക്കുന്നു.',
        guidance:
          'മാതാപിതാക്കളോടും മുതിർന്നവരോടും നന്ദിയും ആദരവും പുലർത്തുക, അർഹരായവരെ സഹായിക്കുക എന്നിവ ഏറ്റവും ഉത്തമമായ സമീപനമാണ്.',
      };
    }
    // 4th: Shani Sade Sati / Transit Check
    const isSade = d.severity === 'present';
    const isDhaiya = d.severity === 'mild';
    return {
      name: 'ഏഴരശനി / കണ്ടകശനി പരിശോധന',
      status: isSade ? 'ഏഴരശനി കാലം' : isDhaiya ? 'കണ്ടക / അഷ്ടമശനി' : 'നിലവിൽ ഇല്ല',
      severity: d.severity,
      summary: `നിലവിൽ ഗോചര ശനി നിങ്ങളുടെ ജന്മരാശിയായ ${moonMl} രാശിയിൽ നിന്ന് ${isSade ? 'ഏഴരശനി ഭാവത്തിൽ' : isDhaiya ? '4 അല്ലെങ്കിൽ 8-ാം ഭാവത്തിൽ' : 'അനുകൂല/സന്തുലിത ഭാവത്തിൽ'} സഞ്ചരിക്കുന്നു.`,
      meaning:
        'ജന്മരാശിയുടെ 12, 1, 2 ഭാവങ്ങളിലൂടെ ശനി സഞ്ചരിക്കുന്ന ഏഴര വർഷക്കാലമാണ് ഏഴരശനി. ഇത് അച്ചടക്കം, പക്വത, ദീർഘകാല വിജയത്തിനുള്ള ഉറച്ച അടിത്തറ എന്നിവ പഠിപ്പിക്കുന്ന കാലഘട്ടമാണ്.',
      guidance:
        d.severity === 'clear'
          ? 'ഏഴരശനി സമ്മർദ്ദമില്ലാത്തതിനാൽ ദീർഘകാല പദ്ധതികൾ ആത്മവിശ്വാസത്തോടെ മുന്നോട്ട് കൊണ്ടുപോകാം.'
          : 'ക്ഷമ, ചിട്ടയായ പ്രവർത്തനം, വലിയ തീരുമാനങ്ങളിൽ കൃത്യമായ ആലോചന എന്നിവയിലൂടെ മികച്ച നേട്ടങ്ങൾ കൈവരിക്കാം.',
    };
  });

  const currentMdMl = trPlanet(report.dasha.currentMahadasha.lord);
  const currentAdMl = trPlanet(report.dasha.currentAntardasha.lord);
  const nextMdMl = trPlanet(report.dasha.nextMahadasha.lord);
  const currentMdThemeMl = DASHA_THEME_ML[report.dasha.currentMahadasha.lord] || report.dasha.currentMahadasha.theme;
  const currentAdThemeMl = DASHA_THEME_ML[report.dasha.currentAntardasha.lord] || report.dasha.currentAntardasha.theme;

  const dashaMl = {
    system: 'വിംശോത്തരി ദശ (120 വർഷ നക്ഷത്രചക്രം)',
    currentMahadasha: {
      lord: currentMdMl,
      sanskritName: report.dasha.currentMahadasha.lord,
      startDate: trDateMl(report.dasha.currentMahadasha.startDate),
      endDate: trDateMl(report.dasha.currentMahadasha.endDate),
      theme: currentMdThemeMl,
    },
    currentAntardasha: {
      lord: currentAdMl,
      sanskritName: report.dasha.currentAntardasha.lord,
      startDate: trDateMl(report.dasha.currentAntardasha.startDate),
      endDate: trDateMl(report.dasha.currentAntardasha.endDate),
      theme: currentAdThemeMl,
    },
    remainingPeriod: {
      mahadashaRemaining: trDurationMl(report.dasha.remainingPeriod.mahadashaRemaining),
      antardashaRemaining: trDurationMl(report.dasha.remainingPeriod.antardashaRemaining),
    },
    nextMahadasha: {
      lord: nextMdMl,
      sanskritName: report.dasha.nextMahadasha.lord,
      startDate: trDateMl(report.dasha.nextMahadasha.startDate),
      endDate: trDateMl(report.dasha.nextMahadasha.endDate),
    },
    timeline: report.dasha.timeline.map((t) => ({
      ...t,
      lord: trPlanet(t.lord),
      sanskritName: t.lord,
      startDate: trDateMl(t.startDate),
      endDate: trDateMl(t.endDate),
      theme: DASHA_THEME_ML[t.lord] || t.theme,
    })),
  };

  const tenthOccupantsMl = report.planets.filter((p) => p.house === 10).map((p) => trPlanet(p.name));
  const seventhOccupantsMl = report.planets.filter((p) => p.house === 7).map((p) => trPlanet(p.name));

  const careerMl = {
    overview: `${lagnaMl} ലഗ്നവും കർമ്മഭാവമായ 10-ാം ഭാവത്തിൽ ${RASHI_ML[tenthIdx]} രാശിയും വരുന്നതിനാൽ ${RASHI_TRAIT_ML[tenthIdx]} എന്നിവയിലൂടെ തൊഴിൽരംഗത്ത് മികവ് പുലർത്താൻ കഴിയും. ${tenthOccupantsMl.length > 0 ? `10-ാം ഭാവത്തിൽ ${tenthOccupantsMl.join(', ')} സ്ഥിതി ചെയ്യുന്നത് തൊഴിൽരംഗത്ത് വ്യക്തമായ ദിശാബോധവും അംഗീകാരവും നൽകുന്നു.` : `10-ാം ഭാവാധിപന്റെ ബലവും ചിട്ടയായ പ്രയത്നവും ക്രമാനുഗതമായ ഉയർച്ച നൽകും.`}`,
    strengths: [
      `${lagnaMl} ലഗ്നത്തിന്റെ സ്വാഭാവിക മികവ്: ${RASHI_TRAIT_ML[ascIdx]}`,
      `10-ാം ഭാവമായ ${RASHI_ML[tenthIdx]} രാശി നൽകുന്ന പ്രവർത്തനക്ഷമതയും തന്ത്രപരമായ കാഴ്ചപ്പാടും`,
      `${mer.house}-ാം ഭാവത്തിൽ (${RASHI_ML[mer.signIndex]}) നിൽക്കുന്ന ബുധൻ നൽകുന്ന ബുദ്ധികൂർമ്മത`,
      `${sat.house}-ാം ഭാവത്തിൽ (${RASHI_ML[sat.signIndex]}) നിൽക്കുന്ന ശനി നൽകുന്ന സ്ഥിരതയും ക്ഷമയും`,
    ],
    suitableDirections: Array.from(new Set([...RASHI_CAREER_ML[tenthIdx], ...RASHI_CAREER_ML[ascIdx]])).slice(0, 6),
    businessVsEmployment:
      seventhOccupantsMl.length > 0 || [0, 2, 4, 6, 8, 10].includes(ascIdx)
        ? 'ഉദ്യോഗരംഗത്തെ നേതൃത്വവും സ്വതന്ത്ര സംരംഭകത്വവും ഒരുപോലെ വിജയിക്കാനുള്ള സാധ്യതയുണ്ട്. തുടക്കത്തിൽ അനുഭവസമ്പത്ത് നേടിയ ശേഷം കൺസൾട്ടിംഗ് അല്ലെങ്കിൽ സ്വന്തം സംരംഭത്തിലേക്ക് കടക്കുന്നത് കൂടുതൽ ഫലപ്രദമാകും.'
        : 'വ്യവസ്ഥാപിതമായ ഉദ്യോഗത്തിലോ വിദഗ്ധ വൈദഗ്ധ്യം ആവശ്യമുള്ള മേഖലകളിലോ സ്ഥിരതയോടെ വളരാൻ ഈ ജാതകം അനുകൂലമാണ്. ഉറച്ച അടിത്തറയ്ക്കുശേഷം പങ്കാളിത്ത ബിസിനസ്സുകളും പരിഗണിക്കാം.',
    opportunityTiming: `നിലവിൽ ${currentMdMl} മഹാദശയും ${currentAdMl} അപഹാരവും (${trDateMl(report.dasha.currentAntardasha.endDate)} വരെ) നടക്കുന്നു. വ്യാഴം അനുകൂല ഭാവങ്ങളിൽ സഞ്ചരിക്കുമ്പോഴും ${nextMdMl} മഹാദശയിലേക്ക് പ്രവേശിക്കുമ്പോഴും പുതിയ തൊഴിൽ അവസരങ്ങൾ ശക്തിപ്പെടും.`,
  };

  const financeMl = {
    overview: `ധനഭാവമായ രണ്ടാം ഭാവത്തിൽ ${RASHI_ML[secondIdx]} രാശിയും ലാഭഭാവമായ 11-ാം ഭാവത്തിൽ ${RASHI_ML[eleventhIdx]} രാശിയും വരുന്നതിനാൽ ആസൂത്രിതമായ പരിശ്രമത്തിലൂടെയും നല്ല ബന്ധങ്ങളിലൂടെയും സാമ്പത്തിക ഭദ്രത നേടാനാകും.`,
    wealthIndicators: `ധനകാരകനായ വ്യാഴം ${jup.house}-ാം ഭാവത്തിൽ (${RASHI_ML[jup.signIndex]}) നിൽക്കുന്നത് ശരിയായ അറിവും ധാർമ്മിക തീരുമാനങ്ങളും വഴി ക്രമാനുഗതമായ സമ്പദ്‌വളർച്ച സൂചിപ്പിക്കുന്നു.`,
    savingsTendencies: [1, 3, 5, 7, 9, 11].includes(secondIdx)
      ? 'സാമ്പത്തിക സുരക്ഷിതത്വത്തിനും ചിട്ടയായ സമ്പാദ്യത്തിനും പ്രാധാന്യം നൽകുന്ന സ്വഭാവമാണ്.'
      : 'വളർച്ചയ്ക്കും പുതിയ കഴിവുകൾക്കുമായി ചെലവഴിക്കാൻ താല്പര്യമുണ്ടാകും; പതിവായ സമ്പാദ്യശീലം സാമ്പത്തിക സ്ഥിരത വർദ്ധിപ്പിക്കും.',
    investmentOutlook: `${RASHI_ML[eleventhIdx]} 11-ാം ഭാവവും ${jup.house}-ാം ഭാവത്തിലെ വ്യാഴവും ദീർഘകാലവും വൈവിധ്യമാർന്നതുമായ നിക്ഷേപങ്ങൾക്കാണ് കൂടുതൽ അനുകൂലത നൽകുന്നത്; തിടുക്കപ്പെട്ട അപകടസാധ്യതയുള്ള നിക്ഷേപങ്ങൾ ഒഴിവാക്കുന്നതാണ് ഉത്തമം.`,
    majorPeriods: `നിലവിലെ ${currentMdMl}–${currentAdMl} ദശ സാമ്പത്തിക ആസൂത്രണത്തിന് നിർണ്ണായകമാണ്. ${trDateMl(report.dasha.nextMahadasha.startDate)}-ന് ആരംഭിക്കുന്ന ${nextMdMl} മഹാദശ സാമ്പത്തിക ലക്ഷ്യങ്ങൾ പുനഃക്രമീകരിക്കാൻ പ്രധാന വഴിത്തിരിവാകും.`,
  };

  const relationshipsMl = {
    overview: `കളത്രഭാവമായ ഏഴാം ഭാവത്തിൽ ${RASHI_ML[seventhIdx]} രാശിയും ${ven.house}-ാം ഭാവത്തിൽ (${RASHI_ML[ven.signIndex]}) ശുക്രനും സ്ഥിതി ചെയ്യുന്നത് പരസ്പര ബഹുമാനവും വൈകാരിക ആത്മാർത്ഥതയും നിറഞ്ഞ ബന്ധങ്ങളോടുള്ള താല്പര്യം കാണിക്കുന്നു.`,
    compatibilityThemes: `${moonMl} രാശിയുടെ സ്വഭാവമായ ${RASHI_TRAIT_ML[moonIdx]} എന്നിവയെ മനസ്സിലാക്കുന്ന, തുറന്ന ആശയവിനിമയമുള്ള പങ്കാളിയുമായി മികച്ച പൊരുത്തം ഉണ്ടാകും.`,
    partnershipDynamics:
      seventhOccupantsMl.length > 0
        ? `ഏഴാം ഭാവത്തിൽ ${seventhOccupantsMl.join(', ')} നിൽക്കുന്നതിനാൽ ജീവിതപങ്കാളിത്തം വ്യക്തിത്വ വികസനത്തിൽ വലിയ പങ്കുവഹിക്കും. വ്യക്തമായ ആശയവിനിമയം ബന്ധം ദൃഢമാക്കും.`
        : `ഏഴാം ഭാവാധിപന്റെ സ്വാധീനം അനുസരിച്ച് പരസ്പര വിശ്വാസവും സ്നേഹപൂർണ്ണമായ സംഭാഷണവും ദാമ്പത്യസന്തോഷം വർദ്ധിപ്പിക്കും.`,
    guidance: `${report.doshas[0].severity !== 'clear' ? 'കുജദോഷ സൂചനകൾ ഉള്ളതിനാൽ വിവാഹത്തിന് മുൻപ് സമഗ്ര പൊരുത്തപരിശോധനയും ക്ഷമയോടെയുള്ള സംഭാഷണവും വളരെ ഗുണകരമാകും. ' : ''}പരസ്പര ബഹുമാനവും ഒരുമിച്ചുള്ള നല്ല ശീലങ്ങളും ബന്ധങ്ങളുടെ ദീർഘായുസ്സ് കൂട്ടും.`,
  };

  const nadiMl = NADI_ML[report.cosmological.nadi] || report.cosmological.nadi;
  const healthMl = {
    overview: `വേദ ജ്യോതിഷപ്രകാരം ${lagnaMl} ലഗ്നം, ആറാം ഭാവമായ ${RASHI_ML[sixthIdx]} രാശി, ജന്മനക്ഷത്ര നാഡിയായ ${nadiMl} എന്നിവയെ അടിസ്ഥാനമാക്കിയാണ് ആരോഗ്യപ്രവണതകൾ വിലയിരുത്തുന്നത്.`,
    constitutionalProfile: `${nadiMl} പ്രകൃതിയും ${lagnaMl} ലഗ്നവും പരിഗണിക്കുമ്പോൾ കൃത്യമായ ഉറക്കം, മിതമായ ഭക്ഷണക്രമം, ശ്വസനവ്യായാമം എന്നിവ ശരീരത്തിന്റെയും മനസ്സിന്റെയും സന്തുലിതാവസ്ഥ നിലനിർത്താൻ സഹായിക്കും.`,
    areasToMind:
      report.cosmological.nadi === 'Vata'
        ? 'അമിത അധ്വാനവും ക്രമരഹിതമായ സമയക്രമവും ക്ഷീണം വർദ്ധിപ്പിക്കാം; കൃത്യമായ വിശ്രമവും ചൂടുള്ള പോഷകാഹാരവും അനുകൂലമാണ്.'
        : report.cosmological.nadi === 'Pitta'
        ? 'അമിത മാനസിക സമ്മർദ്ദവും തിടുക്കവും ഒഴിവാക്കി ശാന്തമായ വിശ്രമവും ശീതളമായ ഭക്ഷണശീലങ്ങളും പാലിക്കുന്നത് നല്ലതാണ്.'
        : 'ദൈനംദിന വ്യായാമവും പ്രഭാതത്തിലെ സജീവ ശീലങ്ങളും ആലസ്യം ഒഴിവാക്കി ഉന്മേഷം നിലനിർത്താൻ സഹായിക്കും.',
    mindfulPeriods: `${trDateMl(report.dasha.currentAntardasha.endDate)} അടുത്തുള്ള അപഹാര മാറ്റങ്ങളിലും ശനി/കുജ ഗോചര മാറ്റങ്ങളിലും വിശ്രമത്തിനും മാനസിക ശാന്തിക്കും പ്രത്യേക ശ്രദ്ധ നൽകുക.`,
    wellnessNote: 'ഈ നിരീക്ഷണങ്ങൾ പരമ്പരാഗത ജ്യോതിഷ സൂചനകൾ മാത്രമാണ്; വൈദ്യശാസ്ത്ര രോഗനിർണ്ണയമോ ചികിത്സയോ അല്ല. ആരോഗ്യപ്രശ്നങ്ങൾക്ക് എപ്പോഴും യോഗ്യരായ ഡോക്ടറെ സമീപിക്കുക.',
  };

  const educationMl = {
    overview: `4-ാം ഭാവം (${RASHI_ML[fourthIdx]}), 5-ാം ഭാവം (${RASHI_ML[fifthIdx]}), 9-ാം ഭാവം (${RASHI_ML[ninthIdx]}) എന്നിവ ${RASHI_TRAIT_ML[fifthIdx]} നിറഞ്ഞ പഠനമികവിനെ സൂചിപ്പിക്കുന്നു.`,
    learningStrengths: `ബുധൻ ${mer.house}-ാം ഭാവത്തിൽ (${RASHI_ML[mer.signIndex]}) നിൽക്കുന്നതിനാൽ ആശയങ്ങൾ പ്രായോഗിക ഉദാഹരണങ്ങളിലൂടെയും സംവാദത്തിലൂടെയും വേഗത്തിൽ ഗ്രഹിക്കാനുള്ള കഴിവുണ്ട്.`,
    higherEducation: `വ്യാഴം ${jup.house}-ാം ഭാവത്തിലും (${RASHI_ML[jup.signIndex]}) 9-ാം ഭാവത്തിൽ ${RASHI_ML[ninthIdx]} രാശിയും ഉള്ളത് ഉന്നതപഠനം, ഗവേഷണം, വിദഗ്ധ സർട്ടിഫിക്കേഷനുകൾ എന്നിവയ്ക്ക് അനുകൂലമാണ്.`,
    skillDevelopment: `നിലവിലെ ${currentMdMl} മഹാദശയിൽ ${RASHI_CAREER_ML[tenthIdx].slice(0, 2).join(', ')} എന്നിവയുമായി ബന്ധപ്പെട്ട നൈപുണ്യങ്ങൾ വികസിപ്പിക്കുന്നത് വലിയ മുന്നേറ്റം നൽകും.`,
  };

  const familyMl = {
    overview: `2-ാം ഭാവം (${RASHI_ML[secondIdx]}), 4-ാം ഭാവം (${RASHI_ML[fourthIdx]}), 5-ാം ഭാവം (${RASHI_ML[fifthIdx]}) എന്നിവ കുടുംബബന്ധങ്ങളോടുള്ള ആത്മാർത്ഥതയും ഉത്തരവാദിത്തബോധവും പ്രതിഫലിപ്പിക്കുന്നു.`,
    domesticHarmony: `ശാന്തവും വൃത്തിയുള്ളതുമായ ഗൃഹാന്തരീക്ഷം ${moonMl} രാശിയുടെ മാനസിക തെളിച്ചത്തിനും കുടുംബ സന്തോഷത്തിനും ഏറെ ഗുണകരമാണ്.`,
    childrenObservations: `5-ാം ഭാവമായ ${RASHI_ML[fifthIdx]} രാശിയും ${jup.house}-ാം ഭാവത്തിലെ വ്യാഴവും സന്താനങ്ങളുമായും ഇളയ തലമുറയുമായും സ്നേഹവും മൂല്യാധിഷ്ഠിതവുമായ നല്ല ബന്ധം സൂചിപ്പിക്കുന്നു.`,
  };

  const transitsMl = {
    asOfDate: trDateMl(report.transits.asOfDate),
    overview: `${trDateMl(report.transits.asOfDate)} പ്രകാരമുള്ള നവഗ്രഹ ഗോചരനില നിങ്ങളുടെ ജന്മരാശിയായ ${moonMl} രാശിയെ അടിസ്ഥാനമാക്കി താഴെ വിശകലനം ചെയ്തിരിക്കുന്നു.`,
    items: report.transits.items.map((t) => {
      const themeMl = HOUSE_TRANSIT_THEME_ML[t.houseFromMoon - 1];
      const vSignMl = trRashi(t.vedicSign);
      const impact =
        t.tone === 'Supportive'
          ? `ജന്മരാശിയിൽ നിന്ന് ${t.houseFromMoon}-ാം ഭാവമായ ${vSignMl} രാശിയിലൂടെ സഞ്ചരിക്കുന്നതിനാൽ ${themeMl} എന്നിവയിൽ അനുകൂല പുരോഗതിക്ക് സഹായകം.`
          : t.tone === 'Mindful'
          ? `ജന്മരാശിയിൽ നിന്ന് ${t.houseFromMoon}-ാം ഭാവമായ ${vSignMl} രാശിയിലൂടെ സഞ്ചരിക്കുന്നതിനാൽ ${themeMl} എന്നിവയിൽ ക്ഷമയും ശ്രദ്ധയും പുലർത്തുക.`
          : `ജന്മരാശിയിൽ നിന്ന് ${t.houseFromMoon}-ാം ഭാവമായ ${vSignMl} രാശിയിലൂടെ സഞ്ചരിക്കുന്നതിനാൽ ${themeMl} എന്നിവയിൽ സന്തുലിതമായ ഫലം.`;
      return {
        ...t,
        planet: trPlanet(t.planet),
        sanskritName: t.planet,
        vedicSign: vSignMl,
        currentSign: t.currentSign,
        impact,
      };
    }),
  };

  return {
    ...report,
    meta: {
      ...report.meta,
      generatedDateFormatted: trDateMl(report.meta.generatedDateFormatted),
      ayanamsaName: report.meta.ayanamsaName.replace('Lahiri / Chitrapaksha', 'ലാഹിരി ചിത്രപക്ഷ അയനാംശം'),
      dataSource: report.meta.dataSource.includes('Prokerala')
        ? 'പ്രൊകേരള വേദ എഞ്ചിൻ + ലാഹിരി ഗണന'
        : 'പുണ്യം ലാഹിരി വേദ ജ്യോതിഷ ഗണന',
    },
    customer: {
      ...report.customer,
      gender: GENDER_ML[report.customer.gender] || report.customer.gender,
      dobFormatted: trDateMl(report.customer.dobFormatted),
      generationDateFormatted: trDateMl(report.customer.generationDateFormatted),
    },
    summary: {
      ...report.summary,
      ascendant: report.summary.ascendant,
      ascendantVedic: lagnaMl,
      ascendantLord: trPlanet(report.summary.ascendantLord),
      moonSign: report.summary.moonSign,
      moonSignVedic: moonMl,
      moonSignLord: trPlanet(report.summary.moonSignLord),
      sunSign: report.summary.sunSign,
      sunSignVedic: trRashi(report.summary.sunSignVedic),
      sunSignLord: trPlanet(report.summary.sunSignLord),
      westernZodiac: trRashi(report.summary.westernZodiac),
      nakshatra: nakMl,
      nakshatraLord: trPlanet(report.summary.nakshatraLord),
      birthTithi: trTithi(report.summary.birthTithi),
      birthYoga: NITHYA_YOGA_ML[report.summary.birthYoga] || report.summary.birthYoga,
      birthKarana: KARANA_ML[report.summary.birthKarana] || report.summary.birthKarana,
      weekday: trWeekday(report.summary.weekday),
    },
    cosmological: {
      deity: report.cosmological.deity,
      ganam: GANAM_ML[report.cosmological.ganam] || report.cosmological.ganam,
      symbol: report.cosmological.symbol,
      animalSign: ANIMAL_ML[report.cosmological.animalSign] || report.cosmological.animalSign,
      nadi: nadiMl,
      color: COLOUR_ML[report.cosmological.color] || report.cosmological.color,
      bestDirection: DIRECTION_ML[report.cosmological.bestDirection] || report.cosmological.bestDirection,
      syllables: report.cosmological.syllables,
      birthStone: STONE_ML[report.cosmological.birthStone] || report.cosmological.birthStone,
      gender: GENDER_ML[report.cosmological.gender] || report.cosmological.gender,
      planet: trPlanet(report.cosmological.planet),
      enemyYoni: ANIMAL_ML[report.cosmological.enemyYoni] || report.cosmological.enemyYoni,
    },
    ascendant: {
      ...report.ascendant,
      vedicSignName: lagnaMl,
      lord: trPlanet(report.ascendant.lord),
      nakshatra: trNakshatra(report.ascendant.nakshatra),
    },
    planets: planetsMl,
    houses: housesMl,
    dasha: dashaMl,
    yogas: yogasMl,
    doshas: doshasMl,
    career: careerMl,
    finance: financeMl,
    relationships: relationshipsMl,
    health: healthMl,
    education: educationMl,
    family: familyMl,
    transits: transitsMl,
    favourable: {
      luckyColours: report.favourable.luckyColours.map((c) => COLOUR_ML[c] || c),
      luckyNumbers: report.favourable.luckyNumbers,
      luckyDays: report.favourable.luckyDays.map((d) => WEEKDAY_ML[d] || d),
      favourableDirections: report.favourable.favourableDirections.map((d) => DIRECTION_ML[d] || d),
      birthStone: STONE_ML[report.favourable.birthStone] || report.favourable.birthStone,
      rulingDeity: report.favourable.rulingDeity,
    },
    todayPanchang: {
      ...report.todayPanchang,
      dateFormatted: trDateMl(report.todayPanchang.dateFormatted),
      tithi: trTithi(report.todayPanchang.tithi),
      nakshatra: trNakshatra(report.todayPanchang.nakshatra),
      nakshatraLord: trPlanet(report.todayPanchang.nakshatraLord),
      yoga: NITHYA_YOGA_ML[report.todayPanchang.yoga] || report.todayPanchang.yoga,
      karana: KARANA_ML[report.todayPanchang.karana] || report.todayPanchang.karana,
      weekday: trWeekday(report.todayPanchang.weekday),
    },
    generalGuidance: {
      opening: `${lagnaMl} ലഗ്നത്തിന്റെ ഊർജ്ജവും ${moonMl} രാശിയിലെ ${nakMl} നക്ഷത്രത്തിന്റെ ആഴവും ചേരുന്നതാണ് നിങ്ങളുടെ ജാതകം. വിധിയുടെ കർശനമായ വിധിയല്ല, മറിച്ച് അവസരങ്ങളും സമയവും ശരിയായി മനസ്സിലാക്കി മുന്നേറാനുള്ള വഴികാട്ടിയാണ് വേദ ജ്യോതിഷം.`,
      pillars: [
        {
          title: 'നിലവിലെ ദശയുമായി പൊരുത്തപ്പെടുക',
          advice: `നിലവിലെ ${currentMdMl} മഹാദശയും ${currentAdMl} അപഹാരവും നൽകുന്ന പ്രവണതകൾക്കനുസരിച്ച് പ്രധാന ലക്ഷ്യങ്ങൾ ചിട്ടപ്പെടുത്തുക.`,
        },
        {
          title: 'സഹജമായ കഴിവുകൾ വളർത്തുക',
          advice: `${RASHI_TRAIT_ML[ascIdx]} എന്നീ ഗുണങ്ങൾ പ്രയോജനപ്പെടുത്തി, തിടുക്കമില്ലാതെ ആസൂത്രിത തീരുമാനങ്ങൾ എടുക്കുക.`,
        },
        {
          title: 'ചിട്ടയായ ദിനചര്യയും പ്രാർത്ഥനയും',
          advice: `${nadiMl} പ്രകൃതിക്ക് അനുയോജ്യമായ ദിനചര്യ, മുതിർന്നവരോടുള്ള ആദരവ്, ആത്മപരിശോധന എന്നിവ വെല്ലുവിളികളെ വളർച്ചയാക്കി മാറ്റും.`,
        },
      ],
      closing: 'ഈ ജാതക റിപ്പോർട്ട് ഒരു മാർഗ്ഗദർശിയായി കാണുക. നിരന്തരമായ പരിശ്രമവും ശരിയായ തീരുമാനങ്ങളും എപ്പോഴും ജീവിതവിജയത്തിന് നിർണ്ണായകമാണ്.',
    },
  };
}

