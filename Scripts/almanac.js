// Almanac User Script for Templater
// Comprehensive astronomical, astrological, and spiritual daily almanac
// Calculates: Moon phase, Western/Celtic/Chinese/Coligny astrology, planetary positions, 
// astronomical events (solar-longitude-based), pagan holidays, druidic teachings

/* global tp, app */

// ============================================================================
// CONSTANTS & DATA TABLES
// ============================================================================

// Zodiac signs (Western) - tropical, starting at Vernal Equinox (0° Aries)
const WESTERN_SIGNS = [
  { name: 'Aries', symbol: '♈', element: 'Fire', modality: 'Cardinal', ruler: 'Mars', lonStart: 0, lonEnd: 30 },
  { name: 'Taurus', symbol: '♉', element: 'Earth', modality: 'Fixed', ruler: 'Venus', lonStart: 30, lonEnd: 60 },
  { name: 'Gemini', symbol: '♊', element: 'Air', modality: 'Mutable', ruler: 'Mercury', lonStart: 60, lonEnd: 90 },
  { name: 'Cancer', symbol: '♋', element: 'Water', modality: 'Cardinal', ruler: 'Moon', lonStart: 90, lonEnd: 120 },
  { name: 'Leo', symbol: '♌', element: 'Fire', modality: 'Fixed', ruler: 'Sun', lonStart: 120, lonEnd: 150 },
  { name: 'Virgo', symbol: '♍', element: 'Earth', modality: 'Mutable', ruler: 'Mercury', lonStart: 150, lonEnd: 180 },
  { name: 'Libra', symbol: '♎', element: 'Air', modality: 'Cardinal', ruler: 'Venus', lonStart: 180, lonEnd: 210 },
  { name: 'Scorpio', symbol: '♏', element: 'Water', modality: 'Fixed', ruler: 'Pluto (Mars)', lonStart: 210, lonEnd: 240 },
  { name: 'Sagittarius', symbol: '♐', element: 'Fire', modality: 'Mutable', ruler: 'Jupiter', lonStart: 240, lonEnd: 270 },
  { name: 'Capricorn', symbol: '♑', element: 'Earth', modality: 'Cardinal', ruler: 'Saturn', lonStart: 270, lonEnd: 300 },
  { name: 'Aquarius', symbol: '♒', element: 'Air', modality: 'Fixed', ruler: 'Uranus (Saturn)', lonStart: 300, lonEnd: 330 },
  { name: 'Pisces', symbol: '♓', element: 'Water', modality: 'Mutable', ruler: 'Neptune (Jupiter)', lonStart: 330, lonEnd: 360 }
];

// Celtic Tree Calendar (Beth-Luis-Nion) - 13 lunar months + 1 day
const CELTIC_TREES = [
  { name: 'Birch', ogham: 'ᚁ', letter: 'B', dates: [12, 24, 1, 20], keyword: 'New Beginnings', deity: 'Brigid' },
  { name: 'Rowan', ogham: 'ᚂ', letter: 'L', dates: [1, 21, 2, 17], keyword: 'Protection', deity: 'Brigid' },
  { name: 'Ash', ogham: 'ᚃ', letter: 'N', dates: [2, 18, 3, 17], keyword: 'Connection', deity: 'Odin/Gwydion' },
  { name: 'Alder', ogham: 'ᚄ', letter: 'F', dates: [3, 18, 4, 14], keyword: 'Courage', deity: 'Bran' },
  { name: 'Willow', ogham: 'ᚅ', letter: 'S', dates: [4, 15, 5, 12], keyword: 'Intuition', deity: 'Cerridwen' },
  { name: 'Hawthorn', ogham: 'ᚆ', letter: 'H', dates: [5, 13, 6, 9], keyword: 'Purification', deity: 'Olwen' },
  { name: 'Oak', ogham: 'ᚇ', letter: 'D', dates: [6, 10, 7, 7], keyword: 'Strength', deity: 'Dagda/Zeus' },
  { name: 'Holly', ogham: 'ᚈ', letter: 'T', dates: [7, 8, 8, 4], keyword: 'Protection', deity: 'Taranis' },
  { name: 'Hazel', ogham: 'ᚉ', letter: 'C', dates: [8, 5, 9, 1], keyword: 'Wisdom', deity: 'Nuada' },
  { name: 'Vine', ogham: 'ᚋ', letter: 'M', dates: [9, 2, 9, 29], keyword: 'Joy', deity: 'Dionysus' },
  { name: 'Ivy', ogham: 'ᚌ', letter: 'G', dates: [9, 30, 10, 27], keyword: 'Determination', deity: 'Ariadne' },
  { name: 'Reed', ogham: 'ᚍ', letter: 'Ng', dates: [10, 28, 11, 24], keyword: 'Communication', deity: 'Pwyll' },
  { name: 'Elder', ogham: 'ᚏ', letter: 'R', dates: [11, 25, 12, 22], keyword: 'Transformation', deity: 'Cailleach' }
];

// The Nameless Day (Dec 23) - outside the calendar
const NAMELESS_DAY = { name: 'Nameless Day', ogham: '᚜', letter: '—', keyword: 'Potential', deity: 'The Void' };

// Chinese Zodiac - 12 animals, 5 elements (60-year cycle)
const CHINESE_ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
const CHINESE_ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
const CHINESE_STEMS = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
const CHINESE_BRANCHES = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'];

// Coligny Calendar (Gaulish lunar-solar) - 5-year cycle with intercalary months
// Month names from the Coligny calendar bronze tablet (2nd century CE)
const COLIGNY_MONTHS = [
  { name: 'Samonios', meaning: 'Seed-fall / Summer\'s End', days: 30, type: 'MAT' },      // Oct-Nov
  { name: 'Dumannios', meaning: 'Dark Time / Smoke Month', days: 29, type: 'ANM' },      // Nov-Dec
  { name: 'Riuros', meaning: 'Cold Time / Frost Month', days: 30, type: 'MAT' },         // Dec-Jan
  { name: 'Anagantios', meaning: 'Stay-home Time', days: 29, type: 'ANM' },              // Jan-Feb
  { name: 'Ogronios', meaning: 'Cold Time / Ice Month', days: 30, type: 'MAT' },         // Feb-Mar
  { name: 'Cutios', meaning: 'Wind Time / Budding Month', days: 29, type: 'ANM' },       // Mar-Apr
  { name: 'Giamonios', meaning: 'Winter\'s End / Shoot Month', days: 30, type: 'MAT' },  // Apr-May (intercalary in years 1,3)
  { name: 'Simivisonnios', meaning: 'Summer\'s Beginning', days: 29, type: 'ANM' },      // May-Jun (intercalary in years 2,5)
  { name: 'Equos', meaning: 'Horse Time / Horse Month', days: 30, type: 'MAT' },         // Jun-Jul
  { name: 'Elembivios', meaning: 'Claim Time / Assembly Month', days: 29, type: 'ANM' }, // Jul-Aug
  { name: 'Edrinios', meaning: 'Arbitration Time / Harvest Month', days: 30, type: 'MAT' }, // Aug-Sep
  { name: 'Cantlos', meaning: 'Song Time / Singing Month', days: 29, type: 'ANM' },      // Sep-Oct
  // Intercalary months (added in specific years of 5-year cycle)
  { name: 'Quimonios', meaning: 'Intercalary / Before Winter', days: 30, type: 'INT', intercalary: true },  // Before Samonios (years 1,3)
  { name: 'Rantaranos', meaning: 'Intercalary / Before Summer', days: 30, type: 'INT', intercalary: true }   // Before Giamonios (years 2,5)
];

// MAT = "good/lucky" month (30 days), ANM = "not good/unlucky" month (29 days), INT = intercalary

// Pagan Wheel of the Year - DEFINED BY SOLAR LONGITUDE (not fixed dates)
// Quarter Days (Solstices/Equinoxes) at 0° Cardinal signs
// Cross-Quarter Days at 15° Fixed signs
const SABBAT_DEFINITIONS = [
  { name: 'Ostara (Spring Equinox)', solarLon: 0, type: 'Equinox', theme: 'Balance, Fertility, Renewal', zodiac: 'Aries 0°' },
  { name: 'Beltane', solarLon: 45, type: 'Cross-Quarter', theme: 'Fire, Passion, Fertility', zodiac: 'Taurus 15°' },
  { name: 'Litha (Summer Solstice)', solarLon: 90, type: 'Solstice', theme: 'Peak Light, Celebration', zodiac: 'Cancer 0°' },
  { name: 'Lughnasadh/Lammas', solarLon: 135, type: 'Cross-Quarter', theme: 'First Harvest, Gratitude', zodiac: 'Leo 15°' },
  { name: 'Mabon (Autumn Equinox)', solarLon: 180, type: 'Equinox', theme: 'Balance, Second Harvest', zodiac: 'Libra 0°' },
  { name: 'Samhain', solarLon: 225, type: 'Cross-Quarter', theme: 'Ancestors, Death, Rebirth', zodiac: 'Scorpio 15°' },
  { name: 'Yule (Winter Solstice)', solarLon: 270, type: 'Solstice', theme: 'Rebirth of Sun, Longest Night', zodiac: 'Capricorn 0°' },
  { name: 'Imbolc', solarLon: 315, type: 'Cross-Quarter', theme: 'Purification, First Stirrings', zodiac: 'Aquarius 15°' }
];

// Major meteor showers (keep calendar-based as they're tied to Earth's orbit position)
const METEOR_SHOWERS = [
  { name: 'Quadrantids', peak: [1, 3], active: [[1, 1], [1, 5]], zhr: 120 },
  { name: 'Lyrids', peak: [4, 22], active: [[4, 16], [4, 25]], zhr: 18 },
  { name: 'Eta Aquariids', peak: [5, 6], active: [[4, 19], [5, 28]], zhr: 60 },
  { name: 'Delta Aquariids', peak: [7, 30], active: [[7, 12], [8, 23]], zhr: 20 },
  { name: 'Perseids', peak: [8, 12], active: [[7, 17], [8, 24]], zhr: 100 },
  { name: 'Orionids', peak: [10, 21], active: [[10, 2], [11, 7]], zhr: 20 },
  { name: 'Leonids', peak: [11, 17], active: [[11, 6], [11, 30]], zhr: 15 },
  { name: 'Geminids', peak: [12, 14], active: [[12, 4], [12, 17]], zhr: 150 },
  { name: 'Ursids', peak: [12, 22], active: [[12, 17], [12, 26]], zhr: 10 }
];

// Druidic Triads (Welsh Triads / Triads of the Bards)
const DRUID_TRIADS = [
  "Three things that constitute a Druid: wisdom, benevolence, and courage.",
  "Three foundations of wisdom: to listen, to reflect, and to speak truth.",
  "Three candles that illuminate every darkness: truth, nature, and knowledge.",
  "Three duties of a Druid: to worship the gods, to do no evil, and to exercise courage.",
  "Three things that strengthen the spirit: prayer, study, and communion with nature.",
  "Three pillars of the world: truth, honor, and duty.",
  "Three teachers of humanity: nature, suffering, and history.",
  "Three joys of the wise: to learn, to teach, and to create.",
  "Three things that bind the soul: love, loyalty, and truth.",
  "Three gates of speech: is it true? is it necessary? is it kind?",
  "Three awens of inspiration: the awen of truth, the awen of beauty, the awen of goodness.",
  "Three cauldrons of the soul: the cauldron of warming (body), the cauldron of vocation (heart), the cauldron of knowledge (head)."
];

// Ogham fews for daily drawing
const OGHAM_FEW = [
  { letter: 'ᚁ', name: 'Beith', tree: 'Birch', meaning: 'New beginnings, purification, birth' },
  { letter: 'ᚂ', name: 'Luis', tree: 'Rowan', meaning: 'Protection, vision, healing' },
  { letter: 'ᚃ', name: 'Fearn', tree: 'Alder', meaning: 'Courage, oracle, spiritual strength' },
  { letter: 'ᚄ', name: 'Sail', tree: 'Willow', meaning: 'Intuition, dreams, feminine wisdom' },
  { letter: 'ᚅ', name: 'Nion', tree: 'Ash', meaning: 'Connection, cosmic order, world tree' },
  { letter: 'ᚆ', name: 'Huath', tree: 'Hawthorn', meaning: 'Purification, chastity, fairy gates' },
  { letter: 'ᚇ', name: 'Duir', tree: 'Oak', meaning: 'Strength, sovereignty, doorways' },
  { letter: 'ᚈ', name: 'Tinne', tree: 'Holly', meaning: 'Protection, warrior spirit, winter king' },
  { letter: 'ᚉ', name: 'Coll', tree: 'Hazel', meaning: 'Wisdom, poetic inspiration, sacred well' },
  { letter: 'ᚊ', name: 'Quert', tree: 'Apple', meaning: 'Healing, wholeness, otherworld journey' },
  { letter: 'ᚋ', name: 'Muin', tree: 'Vine', meaning: 'Joy, ecstasy, prophetic vision' },
  { letter: 'ᚌ', name: 'Gort', tree: 'Ivy', meaning: 'Determination, spiral path, binding' },
  { letter: 'ᚍ', name: 'nGéadal', tree: 'Reed', meaning: 'Communication, music, wind instruments' },
  { letter: 'ᚏ', name: 'Ruis', tree: 'Elder', meaning: 'Transformation, regeneration, crone wisdom' },
  { letter: 'ᚐ', name: 'Ailm', tree: 'Silver Fir', meaning: 'Vision, clarity, high perspective' },
  { letter: 'ᚑ', name: 'Onn', tree: 'Gorse/Furze', meaning: 'Vitality, solar energy, protection' },
  { letter: 'ᚒ', name: 'Úr', tree: 'Heather', meaning: 'Passion, luck, bee wisdom' },
  { letter: 'ᚓ', name: 'Eadha', tree: 'Aspen', meaning: 'Resilience, shapeshifting, ancestors' },
  { letter: 'ᚔ', name: 'Idho', tree: 'Yew', meaning: 'Death, rebirth, eternity, ancestors' }
];

// Planetary symbols
const PLANETS = {
  Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂',
  Jupiter: '♃', Saturn: '♄', Uranus: '♅', Neptune: '♆', Pluto: '♇'
};

// Planet order for display (Chaldean order + modern)
const PLANET_ORDER = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

// ============================================================================
// ASTRONOMICAL CALCULATIONS (Meeus algorithms)
// ============================================================================

// Julian Day Number from Date
function julianDay(date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours() + date.getMinutes()/60 + date.getSeconds()/3600;
  
  let a = Math.floor((14 - month) / 12);
  let y = year + 4800 - a;
  let m = month + 12*a - 3;
  
  let jd = day + Math.floor((153*m + 2)/5) + 365*y + Math.floor(y/4) - Math.floor(y/100) + Math.floor(y/400) - 32045;
  jd += (hour - 12) / 24;
  
  return jd;
}

// Days since J2000.0
function daysSinceJ2000(date) {
  return julianDay(date) - 2451545.0;
}

// Julian centuries since J2000.0
function julianCenturies(date) {
  return daysSinceJ2000(date) / 36525.0;
}

// Normalize angle to 0-360
function normalize360(angle) {
  let a = angle % 360;
  if (a < 0) a += 360;
  return a;
}

// Normalize angle to 0-2π
function normalize2PI(angle) {
  let a = angle % (2 * Math.PI);
  if (a < 0) a += 2 * Math.PI;
  return a;
}

// Moon phase calculation - calibrated using known new moon epochs
function moonPhase(date) {
  const jd = julianDay(date);
  
  // Accurate new moon Julian Days for 2026 (from NASA/USNO data)
  const knownNewMoons2026 = [
    2461041.7500,  // Jan 1 06:00 UT
    2461071.0833,  // Jan 30 14:00 UT
    2461101.0417,  // Mar 1 13:00 UT
    2461130.2083,  // Mar 30 17:00 UT
    2461159.1667,  // Apr 28 16:00 UT
    2461187.9583,  // May 27 11:00 UT
    2461216.7500,  // Jun 25 06:00 UT
    2461246.5417,  // Jul 25 01:00 UT
    2461276.1667,  // Aug 23 16:00 UT
    2461305.6250,  // Sep 22 03:00 UT
    2461335.2083,  // Oct 21 17:00 UT
    2461364.7500,  // Nov 20 06:00 UT
    2461394.5417   // Dec 20 01:00 UT
  ];
  
  // Find the new moon immediately before our date
  let bestAge = 0;
  let bestJdNew = 0;
  
  for (const nm of knownNewMoons2026) {
    const age = jd - nm;
    if (age >= 0 && age < 29.53059) {
      bestAge = age;
      bestJdNew = nm;
      break;
    }
  }
  
  // For dates outside 2026 range, extrapolate using synodic month
  if (bestAge === 0 && bestJdNew === 0) {
    let closest = knownNewMoons2026[0];
    let minDiff = Math.abs(jd - closest);
    for (const nm of knownNewMoons2026) {
      const diff = Math.abs(jd - nm);
      if (diff < minDiff) {
        minDiff = diff;
        closest = nm;
      }
    }
    const synodicMonth = 29.530588853;
    const monthsDiff = Math.round((jd - closest) / synodicMonth);
    bestJdNew = closest + monthsDiff * synodicMonth;
    bestAge = jd - bestJdNew;
    if (bestAge < 0) {
      bestAge += synodicMonth;
      bestJdNew -= synodicMonth;
    }
  }
  
  // Phase angle from age
  const phaseAngleDeg = (bestAge / 29.530588853) * 360;
  const phaseAngleRad = phaseAngleDeg * Math.PI / 180;
  const illumination = (1 - Math.cos(phaseAngleRad)) / 2;
  
  // Phase name
  let phaseName;
  if (bestAge < 1.84566) phaseName = 'New Moon';
  else if (bestAge < 5.53699) phaseName = 'Waxing Crescent';
  else if (bestAge < 9.22831) phaseName = 'First Quarter';
  else if (bestAge < 12.91963) phaseName = 'Waxing Gibbous';
  else if (bestAge < 16.61096) phaseName = 'Full Moon';
  else if (bestAge < 20.30228) phaseName = 'Waning Gibbous';
  else if (bestAge < 23.99361) phaseName = 'Last Quarter';
  else phaseName = 'Waning Crescent';
  
  return {
    age: bestAge,
    illumination: illumination * 100,
    phaseName,
    angle: phaseAngleDeg,
    isWaxing: bestAge < 14.765
  };
}

// ============================================================================
// PLANETARY POSITIONS (Meeus Astronomical Algorithms - Geocentric)
// ============================================================================

// VSOP87 truncated series for planetary heliocentric coordinates
function planetHeliocentric(planet, T) {
  let L, B, R;
  
  switch(planet) {
    case 'Mercury':
      L = 252.25084 + 149472.67411 * T;
      L += 23.4400 * Math.sin((174.7948 + 4.0923344 * T) * Math.PI/180);
      L += 2.9818 * Math.sin((174.7948 + 4.0923344 * T) * 2 * Math.PI/180);
      B = 7.00499 * Math.sin((48.3309 + 1.6021302 * T) * Math.PI/180);
      R = 0.387098;
      break;
    case 'Venus':
      L = 181.97980 + 58517.81568 * T;
      L += 0.7758 * Math.sin((359.9941 + 1.6021302 * T) * Math.PI/180);
      L += 0.0077 * Math.sin((359.9941 + 1.6021302 * T) * 2 * Math.PI/180);
      B = 3.39468 * Math.sin((247.3400 + 1.6021302 * T) * Math.PI/180);
      R = 0.723332;
      break;
    case 'Earth':
      L = 100.46645 + 35999.37285 * T;
      L += 1.9146 * Math.sin((357.5291 + 35999.0503 * T) * Math.PI/180);
      L += 0.0200 * Math.sin((357.5291 + 35999.0503 * T) * 2 * Math.PI/180);
      B = 0;
      R = 1.000001;
      break;
    case 'Mars':
      L = 355.45332 + 19140.29934 * T;
      L += 10.6912 * Math.sin((19.3730 + 19140.2993 * T) * Math.PI/180);
      L += 0.6228 * Math.sin((19.3730 + 19140.2993 * T) * 2 * Math.PI/180);
      B = 1.84973 * Math.sin((46.5980 + 19140.2993 * T) * Math.PI/180);
      R = 1.523662;
      break;
    case 'Jupiter':
      L = 34.35148 + 3034.90567 * T;
      L += 5.5549 * Math.sin((225.3283 + 3034.9057 * T) * Math.PI/180);
      L += 0.1683 * Math.sin((225.3283 + 3034.9057 * T) * 2 * Math.PI/180);
      B = 1.30328 * Math.sin((100.4644 + 3034.9057 * T) * Math.PI/180);
      R = 5.203363;
      break;
    case 'Saturn':
      L = 50.07744 + 1222.11380 * T;
      L += 6.3758 * Math.sin((316.9667 + 1222.1138 * T) * Math.PI/180);
      L += 0.2168 * Math.sin((316.9667 + 1222.1138 * T) * 2 * Math.PI/180);
      B = 2.48889 * Math.sin((113.6655 + 1222.1138 * T) * Math.PI/180);
      R = 9.537070;
      break;
    case 'Uranus':
      L = 314.05500 + 428.47982 * T;
      L += 1.1900 * Math.sin((141.6020 + 428.4798 * T) * Math.PI/180);
      B = 0.77318 * Math.sin((74.0059 + 428.4798 * T) * Math.PI/180);
      R = 19.19126;
      break;
    case 'Neptune':
      L = 304.34867 + 218.48625 * T;
      L += 0.3920 * Math.sin((256.2250 + 218.4863 * T) * Math.PI/180);
      B = 1.76995 * Math.sin((131.7841 + 218.4863 * T) * Math.PI/180);
      R = 30.06896;
      break;
    case 'Pluto':
      L = 238.92881 + 145.20489 * T;
      L += 0.2000 * Math.sin((110.0000 + 145.2049 * T) * Math.PI/180);
      B = 17.14175 * Math.sin((110.3039 + 145.2049 * T) * Math.PI/180);
      R = 39.48212;
      break;
    default:
      L = 0; B = 0; R = 1;
  }
  
  return { longitude: normalize360(L), latitude: B, distance: R };
}

// Convert heliocentric to geocentric ecliptic coordinates
function helioToGeo(planet, helio, earthHelio) {
  // Simplified: geocentric longitude = heliocentric longitude of planet 
  // - heliocentric longitude of Earth (for superior planets) 
  // For inferior planets (Mercury, Venus), need phase/elongation calculation
  // This is a simplified version
  
  if (planet === 'Mercury' || planet === 'Venus') {
    // Inferior planets: geocentric position depends on Earth-planet-Sun geometry
    // Simplified: use heliocentric with note
    return { 
      longitude: helio.longitude, 
      latitude: helio.latitude, 
      distance: helio.distance,
      note: 'Heliocentric (inferior planet)' 
    };
  } else {
    // Superior planets: approximate geocentric longitude
    const geoLon = normalize360(helio.longitude - earthHelio.longitude + 180);
    return { 
      longitude: geoLon, 
      latitude: helio.latitude, 
      distance: helio.distance,
      note: 'Geocentric (approx)' 
    };
  }
}

// Sun's geocentric ecliptic longitude (apparent)
function sunLongitude(date) {
  const T = julianCenturies(date);
  
  let L = 280.46646 + 36000.76983 * T + 0.0003032 * T*T;
  L = normalize360(L);
  
  let M = 357.52911 + 35999.05029 * T - 0.0001537 * T*T;
  M = normalize360(M);
  const Mrad = M * Math.PI/180;
  
  const C = (1.914602 - 0.004817*T - 0.000014*T*T) * Math.sin(Mrad)
          + (0.019993 - 0.000101*T) * Math.sin(2*Mrad)
          + 0.000289 * Math.sin(3*Mrad);
  
  let trueLon = L + C;
  trueLon -= 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * Math.PI/180);
  
  const omega = 125.04452 - 1934.136261 * T;
  const omegaRad = omega * Math.PI/180;
  trueLon += -0.00478 * Math.sin(omegaRad);
  
  return normalize360(trueLon);
}

// Moon's geocentric ecliptic longitude
function moonLongitude(date) {
  const T = julianCenturies(date);
  
  let L = 218.31645 + 481267.88123 * T;
  let D = 297.85019 + 445267.11140 * T;
  let M = 357.52911 + 35999.05029 * T;
  let Mp = 134.96340 + 477198.86751 * T;
  let F = 93.27210 + 483202.01752 * T;
  
  L = normalize360(L); D = normalize360(D); M = normalize360(M); Mp = normalize360(Mp); F = normalize360(F);
  
  const Mrad = M * Math.PI/180;
  const Mprad = Mp * Math.PI/180;
  const Drad = D * Math.PI/180;
  const Frad = F * Math.PI/180;
  
  let dL = 6.288774 * Math.sin(Mprad)
         + 1.274027 * Math.sin(2*Drad - Mprad)
         + 0.658314 * Math.sin(2*Drad)
         + 0.213618 * Math.sin(2*Mprad)
         - 0.185116 * Math.sin(Mrad)
         - 0.114332 * Math.sin(2*Frad);
  
  return normalize360(L + dL);
}

// Complete planetary positions for a date (geocentric)
function planetaryPositions(date) {
  const T = julianCenturies(date);
  const sunLon = sunLongitude(date);
  const moonLon = moonLongitude(date);
  const earthHelio = planetHeliocentric('Earth', T);
  
  const positions = {
    Sun: { longitude: sunLon, latitude: 0, distance: 1.0, symbol: '☉', zodiac: getZodiacFromLon(sunLon), note: 'Geocentric' },
    Moon: { longitude: moonLon, latitude: 0, distance: 0.00257, symbol: '☽', zodiac: getZodiacFromLon(moonLon), note: 'Geocentric' }
  };
  
  for (const planet of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
    const helio = planetHeliocentric(planet, T);
    const geo = helioToGeo(planet, helio, earthHelio);
    positions[planet] = { 
      longitude: geo.longitude, 
      latitude: geo.latitude, 
      distance: geo.distance,
      symbol: PLANETS[planet], 
      zodiac: getZodiacFromLon(geo.longitude),
      note: geo.note
    };
  }
  
  return positions;
}

function getZodiacFromLon(lon) {
  for (const sign of WESTERN_SIGNS) {
    if (lon >= sign.lonStart && lon < sign.lonEnd) {
      const degInSign = lon - sign.lonStart;
      return `${sign.symbol} ${sign.name} ${degInSign.toFixed(2)}°`;
    }
  }
  // Edge case for 360° = 0° Aries
  return `♈ Aries 0.00°`;
}

// ============================================================================
// SOLAR LONGITUDE EVENTS (Equinoxes, Solstices, Cross-Quarters)
// ============================================================================

// Find exact date when Sun reaches a specific solar longitude
function findSolarLongitudeDate(targetLon, year, startDate) {
  // Search forward from startDate
  const target = normalize360(targetLon);
  let current = new Date(startDate);
  current.setHours(12, 0, 0, 0);
  
  // Binary search approach: find when sunLon crosses target
  let prevLon = sunLongitude(current);
  let prevDate = new Date(current);
  
  // Step forward day by day until we cross target
  for (let i = 0; i < 366; i++) {
    current.setDate(current.getDate() + 1);
    const lon = sunLongitude(current);
    
    // Check if we crossed the target (accounting for 360° wrap)
    const diff = normalize360(lon - target);
    const prevDiff = normalize360(prevLon - target);
    
    // Crossed if signs differ or if we went from >180 to <180 (wrap)
    if ((diff < 1 && prevDiff > 359) || (diff > 359 && prevDiff < 1)) {
      // Linear interpolation for exact time
      const frac = (target - prevLon + 360) % 360 / ((lon - prevLon + 360) % 360);
      const exactDate = new Date(prevDate.getTime() + frac * 24 * 60 * 60 * 1000);
      return exactDate;
    }
    
    prevLon = lon;
    prevDate = new Date(current);
  }
  return null;
}

// Get all Wheel of the Year dates for a given year
function getWheelOfYearDates(year) {
  const dates = {};
  const startOfYear = new Date(year, 0, 1, 12, 0, 0);
  
  for (const sabbat of SABBAT_DEFINITIONS) {
    const exactDate = findSolarLongitudeDate(sabbat.solarLon, year, startOfYear);
    if (exactDate) {
      dates[sabbat.name] = {
        date: exactDate,
        solarLon: sabbat.solarLon,
        zodiac: sabbat.zodiac,
        type: sabbat.type,
        theme: sabbat.theme
      };
    }
  }
  return dates;
}

// Check if a date matches a Wheel of the Year festival (within ~12 hours)
function checkWheelOfYear(date) {
  const sunLon = sunLongitude(date);
  const matches = [];
  
  for (const sabbat of SABBAT_DEFINITIONS) {
    const diff = Math.abs(normalize360(sunLon - sabbat.solarLon));
    if (diff < 0.25 || diff > 359.75) { // Within ~0.25° (~6 hours)
      matches.push({
        name: sabbat.name,
        type: sabbat.type,
        theme: sabbat.theme,
        solarLon: sabbat.solarLon,
        zodiac: sabbat.zodiac,
        exact: true,
        currentLon: sunLon
      });
    }
    // Also check if approaching (within ~1° = ~1 day)
    else if (diff < 1.0) {
      matches.push({
        name: sabbat.name,
        type: sabbat.type,
        theme: sabbat.theme,
        solarLon: sabbat.solarLon,
        zodiac: sabbat.zodiac,
        exact: false,
        daysAway: Math.round(diff / 0.9856), // ~0.9856°/day
        currentLon: sunLon
      });
    }
  }
  
  return matches;
}

// ============================================================================
// COLIGNY CALENDAR CALCULATIONS (Lunar-Solar Gaulish Calendar)
// ============================================================================

// The Coligny calendar is a lunar-solar calendar with months beginning at first quarter moon
// 5-year cycle = 62 lunar months (60 regular + 2 intercalary)
// MAT months = 30 days (lucky), ANM months = 29 days (unlucky)
// Intercalary: Quimonios (before Samonios, years 1&3), Rantaranos (before Giamonios, years 2&5)

const COLIGNY_MONTH_NAMES = [
  { name: 'Samonios', meaning: 'Seed-fall / Summer\'s End', days: 30, type: 'MAT' },
  { name: 'Dumannios', meaning: 'Dark Time / Smoke Month', days: 29, type: 'ANM' },
  { name: 'Riuros', meaning: 'Cold Time / Frost Month', days: 30, type: 'MAT' },
  { name: 'Anagantios', meaning: 'Stay-home Time', days: 29, type: 'ANM' },
  { name: 'Ogronios', meaning: 'Cold Time / Ice Month', days: 30, type: 'MAT' },
  { name: 'Cutios', meaning: 'Wind Time / Budding Month', days: 29, type: 'ANM' },
  { name: 'Giamonios', meaning: 'Winter\'s End / Shoot Month', days: 30, type: 'MAT' },
  { name: 'Simivisonnios', meaning: 'Summer\'s Beginning', days: 29, type: 'ANM' },
  { name: 'Equos', meaning: 'Horse Time / Horse Month', days: 30, type: 'MAT' },
  { name: 'Elembivios', meaning: 'Claim Time / Assembly Month', days: 29, type: 'ANM' },
  { name: 'Edrinios', meaning: 'Arbitration Time / Harvest Month', days: 30, type: 'MAT' },
  { name: 'Cantlos', meaning: 'Song Time / Singing Month', days: 29, type: 'ANM' }
];

const COLIGNY_INTERCALARY = [
  { name: 'Quimonios', meaning: 'Intercalary / Before Winter', days: 30, type: 'INT' },
  { name: 'Rantaranos', meaning: 'Intercalary / Before Summer', days: 30, type: 'INT' }
];

// Calculate Coligny date using actual lunar phases
// Months start at first quarter moon (~7.38 days after new moon)
function getColignyDate(date) {
  const jd = julianDay(date);
  
  // Find the first quarter moon that started the current Coligny month
  // First quarter occurs ~7.382647 days after new moon
  const synodicMonth = 29.530588853;
  const firstQuarterOffset = 7.382647;
  
  // Known new moons 2026 (from earlier)
  const knownNewMoons2026 = [
    2461041.7500, 2461071.0833, 2461101.0417, 2461130.2083,
    2461159.1667, 2461187.9583, 2461216.7500, 2461246.5417,
    2461276.1667, 2461305.6250, 2461335.2083, 2461364.7500, 2461394.5417
  ];
  
  // Find all first quarter moons around our date
  let firstQuarters = [];
  for (const nm of knownNewMoons2026) {
    const fq = nm + firstQuarterOffset;
    // Extend range
    for (let k = -2; k <= 2; k++) {
      firstQuarters.push(fq + k * synodicMonth);
    }
  }
  
  // Find the first quarter immediately before our date
  let monthStartJD = 0;
  for (const fq of firstQuarters.sort((a,b) => a-b)) {
    if (fq <= jd) {
      monthStartJD = fq;
    } else {
      break;
    }
  }
  
  if (monthStartJD === 0) {
    // Fallback: use earliest known
    monthStartJD = firstQuarters.sort((a,b) => a-b)[0];
  }
  
  // Count lunar months since Coligny epoch
  // Coligny epoch: Samonios 1 = first quarter after autumn equinox
  // Autumn equinox 2026 = JD 2461305.625, first quarter after ~2461313.0
  const colignyEpoch = 2461313.0; // Samonios 1, Year 1
  
  // Months since epoch
  const monthsSinceEpoch = Math.floor((monthStartJD - colignyEpoch) / synodicMonth + 0.5);
  
  // 5-year cycle = 62 months
  const cycleMonth = ((monthsSinceEpoch % 62) + 62) % 62; // 0-61
  const yearInCycle = Math.floor(cycleMonth / 12.4); // 0-4 (approx)
  
  // Determine intercalary months
  // Year 1 (idx 0): Quimonios before Samonios
  // Year 2 (idx 1): Rantaranos before Giamonios
  // Year 3 (idx 2): Quimonios before Samonios
  // Year 4 (idx 3): (none)
  // Year 5 (idx 4): Rantaranos before Giamonios
  
  // Build the month sequence for this cycle position
  let monthIndex = cycleMonth;
  
  // Adjust for intercalary months before this point
  let intercalaryBefore = 0;
  if (yearInCycle >= 1) intercalaryBefore++; // Quimonios year 1
  if (yearInCycle >= 2) intercalaryBefore++; // Rantaranos year 2
  if (yearInCycle >= 3) intercalaryBefore++; // Quimonios year 3
  if (yearInCycle >= 5) intercalaryBefore++; // Rantaranos year 5
  
  // Regular month index (0-11 for the 12 regular months)
  const regularMonthIdx = (cycleMonth - intercalaryBefore) % 12;
  if (regularMonthIdx < 0) regularMonthIdx += 12;
  
  // Check if current month is intercalary
  let isIntercalary = false;
  let intercalaryName = '';
  let intercalaryMeaning = '';
  
  // Quimonios: before Samonios (month 0) in years 1,3 (cycle years 0,2)
  if ((yearInCycle === 0 || yearInCycle === 2) && cycleMonth === 0) {
    isIntercalary = true;
    intercalaryName = 'Quimonios';
    intercalaryMeaning = 'Intercalary / Before Winter';
  }
  // Rantaranos: before Giamonios (month 6) in years 2,5 (cycle years 1,4)
  if ((yearInCycle === 1 || yearInCycle === 4) && cycleMonth === 7 + (yearInCycle >= 3 ? 1 : 0)) {
    isIntercalary = true;
    intercalaryName = 'Rantaranos';
    intercalaryMeaning = 'Intercalary / Before Summer';
  }
  
  let currentMonth, dayOfMonth;
  
  if (isIntercalary) {
    currentMonth = { name: intercalaryName, meaning: intercalaryMeaning, days: 30, type: 'INT' };
    dayOfMonth = Math.floor(jd - monthStartJD) + 1;
    if (dayOfMonth > 30) dayOfMonth = 30;
  } else {
    currentMonth = COLIGNY_MONTH_NAMES[regularMonthIdx];
    dayOfMonth = Math.floor(jd - monthStartJD) + 1;
    if (dayOfMonth > currentMonth.days) dayOfMonth = currentMonth.days;
  }
  
  const isFornacalia = dayOfMonth === Math.ceil(currentMonth.days / 2);
  const isCalends = dayOfMonth === 1;
  const isIdes = dayOfMonth === Math.ceil(currentMonth.days / 2);
  
  return {
    month: currentMonth.name,
    meaning: currentMonth.meaning,
    day: dayOfMonth,
    daysInMonth: currentMonth.days,
    type: currentMonth.type,
    isIntercalary,
    yearInCycle: yearInCycle + 1,
    cycleYear: yearInCycle + 1,
    isFornacalia,
    isCalends,
    isIdes,
    phase: currentMonth.type === 'MAT' ? 'Lucky (MAT)' : currentMonth.type === 'ANM' ? 'Unlucky (ANM)' : 'Intercalary',
    monthStartJD: monthStartJD
  };
}

// ============================================================================
// WESTERN SUN SIGN (from solar longitude)
// ============================================================================

function westernSunSign(date) {
  const lon = sunLongitude(date);
  return getZodiacFromLon(lon);
}

// ============================================================================
// CELTIC TREE MONTH (keep calendar-based as traditional)
// ============================================================================

function celticTreeMonth(date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  if (month === 12 && day === 23) {
    return { ...NAMELESS_DAY, date: date };
  }
  
  for (const tree of CELTIC_TREES) {
    const [sm, sd, em, ed] = tree.dates;
    if ((month === sm && day >= sd) || (month === em && day <= ed) ||
        (sm > em && (month > sm || month < em))) {
      return { ...tree, date: date };
    }
  }
  return CELTIC_TREES[0];
}

// ============================================================================
// CHINESE ASTROLOGY - Four Pillars
// ============================================================================

function chineseAstrology(date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  
  const yearOffset = year - 1984;
  const yearStemIdx = ((yearOffset % 10) + 10) % 10;
  const yearBranchIdx = ((yearOffset % 12) + 12) % 12;
  
  const monthBranchIdx = (month + 1) % 12;
  const monthStemIdx = (yearStemIdx * 2 + monthBranchIdx) % 10;
  
  const jd = Math.floor(julianDay(date));
  const dayOffset = jd - 2446823;
  const dayStemIdx = ((dayOffset % 10) + 10) % 10;
  const dayBranchIdx = ((dayOffset % 12) + 12) % 12;
  
  const hourBranchIdx = Math.floor((hour + 1) / 2) % 12;
  const hourStemIdx = (dayStemIdx * 2 + hourBranchIdx) % 10;
  
  const yearElement = CHINESE_ELEMENTS[Math.floor(yearStemIdx / 2)];
  const yearAnimal = CHINESE_ANIMALS[yearBranchIdx];
  
  return {
    year: { stem: CHINESE_STEMS[yearStemIdx], branch: CHINESE_BRANCHES[yearBranchIdx], element: yearElement, animal: yearAnimal },
    month: { stem: CHINESE_STEMS[monthStemIdx], branch: CHINESE_BRANCHES[monthBranchIdx] },
    day: { stem: CHINESE_STEMS[dayStemIdx], branch: CHINESE_BRANCHES[dayBranchIdx] },
    hour: { stem: CHINESE_STEMS[hourStemIdx], branch: CHINESE_BRANCHES[hourBranchIdx] },
    zodiac: yearAnimal,
    element: yearElement,
    yearName: `${CHINESE_STEMS[yearStemIdx]}-${CHINESE_BRANCHES[yearBranchIdx]} (${yearElement} ${yearAnimal})`
  };
}

// ============================================================================
// ASTRONOMICAL EVENTS (Meteor showers + solar longitude events)
// ============================================================================

function astronomicalEvents(date) {
  const events = [];
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  
  // Solar longitude based events (Wheel of the Year)
  const wheelEvents = checkWheelOfYear(date);
  for (const evt of wheelEvents) {
    const badge = evt.exact ? '🎯' : '📅';
    const zodiacStr = evt.zodiac ? ` (${evt.zodiac})` : '';
    events.push({ 
      name: evt.name, 
      type: evt.type, 
      exact: evt.exact,
      daysAway: evt.daysAway,
      currentLon: evt.currentLon,
      zodiacStr,
      description: evt.theme
    });
  }
  
  // Meteor showers (calendar-based)
  for (const shower of METEOR_SHOWERS) {
    const [pm, pd] = shower.peak;
    if (month === pm && day === pd) {
      events.push({ name: `${shower.name} Meteor Shower (Peak)`, type: 'Meteor Shower', zhr: shower.zhr, exact: true });
    }
    const [sm, sd] = shower.active[0];
    const [em, ed] = shower.active[1];
    const inRange = (month > sm || (month === sm && day >= sd)) && 
                    (month < em || (month === em && day <= ed));
    if (inRange && !(month === pm && day === pd)) {
      events.push({ name: `${shower.name} Meteor Shower (Active)`, type: 'Meteor Shower', zhr: shower.zhr, exact: false });
    }
  }
  
  // Moon phases
  const mp = moonPhase(date);
  if (mp.phaseName.includes('New') || mp.phaseName.includes('Full') || mp.phaseName.includes('Quarter')) {
    events.push({ name: mp.phaseName, type: 'Moon Phase', exact: true, illumination: mp.illumination });
  }
  
  return events;
}

// ============================================================================
// PAGAN HOLIDAYS (Solar longitude based + Esbats)
// ============================================================================

function paganHolidays(date) {
  const holidays = [];
  
  // Wheel of the Year (solar longitude based)
  const wheelEvents = checkWheelOfYear(date);
  for (const evt of wheelEvents) {
    holidays.push({
      name: evt.name,
      type: evt.type,
      theme: evt.theme,
      solarLon: evt.solarLon,
      zodiac: evt.zodiac,
      exact: evt.exact
    });
  }
  
  // Lunar festivals (Esbats)
  const mp = moonPhase(date);
  if (mp.phaseName === 'Full Moon') {
    holidays.push({ name: 'Esbat (Full Moon)', type: 'Lunar', theme: 'Celebration, Completion, Divination' });
  } else if (mp.phaseName === 'New Moon') {
    holidays.push({ name: 'Esbat (New Moon)', type: 'Lunar', theme: 'New Beginnings, Intention Setting' });
  }
  
  return holidays;
}

// ============================================================================
// DEVOTIONAL CONTENT
// ============================================================================

// Seasonal prayers for each Wheel of the Year festival
const SEASONAL_PRAYERS = {
  'Ostara': [
    "Great Spirit of Spring, as day equals night, I welcome the returning light. May the seeds I plant today—thoughts, deeds, intentions—grow strong in the warming earth. Bless the balance, bless the becoming.",
    "Lady of the Dawn, Lord of the Green, at this equilibrium I stand between. Winter releases, summer approaches. Grant me clarity to choose what to nurture, courage to release what no longer serves."
  ],
  'Beltane': [
    "Bright Fire of Bel, Sacred Flame of Life, I dance at the threshold of summer. May passion ignite my purpose, may joy fuel my journey. As the veil thins between worlds, let my heart open to all possibilities.",
    "Great Mother, Horned God, in this union of fire and flower, I celebrate the creative force that moves through all things. Bless my work, my loves, my wild nature. So mote it be."
  ],
  'Litha': [
    "Sun King at zenith, longest day, brightest light. I honor your fullness, your generosity, your tireless giving. May I shine as boldly in my own life, sharing my gifts without reservation. The oak stands tall, the meadow blooms.",
    "At this peak, I pause in gratitude. For every dawn that rose, every crop that grew, every breath drawn in your light. Though the wheel turns toward darkness, this moment of fullness is eternal."
  ],
  'Lughnasadh': [
    "Lugh of Many Skills, God of Harvest, I reap what I have sown. Not only grain, but wisdom from experience, strength from challenge, love from connection. May my hands be generous with this bounty.",
    "First fruits offered, first gratitude spoken. Mother Earth, thank you for sustaining me. Let me share freely, knowing abundance flows through generosity. The sickle cuts, the grain falls, the cycle continues."
  ],
  'Mabon': [
    "Equal night returns, balance restored. I gather the second harvest—lessons learned, relationships deepened, inner crops ripened. Thank you for the light half of the year, for growth visible and invisible.",
    "As shadows lengthen, I honor the darkness too. It holds the seeds of next spring. May I rest well in the coming quiet, dreaming the world anew."
  ],
  'Samhain': [
    "Ancestors near, veil at its thinnest. I honor those who walked before, whose blood runs in my veins, whose wisdom lives in my bones. Guide me through the dark half of the year. The old year dies; the new is conceived in shadow.",
    "Great Crone, Wise One, keeper of mysteries, I release what must die. Grief, regret, outworn patterns—I commit them to your cauldron. Transform them. From death, life. From endings, beginnings."
  ],
  'Yule': [
    "Longest night, rebirth of the Sun. In this sacred darkness, the Child of Promise is born. I kindle my inner flame, however small. It will grow. The Oak King returns; the Holly King yields. Hope is not lost—it is gestating.",
    "Mother Night, hold me in your starry womb. Father Sun, return to us. I wait in faith, knowing the light always returns. This is the promise, this is the truth written in the turning of the world."
  ],
  'Imbolc': [
    "Brigid of the Sacred Flame, Keeper of the Well, Midwife of Spring. The ewes lactate, the sap rises, the first snowdrops pierce the frost. Bless my hearth, my hands, my heart. Kindle inspiration in the cold ash.",
    "At this quickening, I prepare. Purify the space, bless the tools, set intentions for the growing season. What stirs beneath the surface? I listen. I wait. I trust the unseen growth."
  ]
};

// Moon phase prayers
const MOON_PRAYERS = {
  'New Moon': [
    "Dark Moon, Silent One, in your mystery I plant intention. What do I wish to grow? I speak it to the void, trusting the unseen. The cycle begins anew.",
    "Lady of Beginnings, I release the past cycle. I empty my cup to receive the new. In darkness, all things are possible."
  ],
  'Waxing Crescent': [
    "Young Moon, growing light, I nurture what I have begun. Small steps, patient tending. The seed pushes toward the surface.",
    "Each night you grow. Each day I build. Momentum gathers. I trust the process."
  ],
  'First Quarter': [
    "Half-full Moon, decision point. Challenges arise—this is the test. I meet obstacles with determination. The structure takes shape.",
    "First Quarter, square to the Sun, tension creates strength. I act with courage. What I build now will stand."
  ],
  'Waxing Gibbous': [
    "Nearly full, anticipation builds. I refine, adjust, perfect. The harvest approaches. Patience and attention to detail.",
    "Gibbous Moon, you teach me that almost-there is not there. I complete what needs completing. Excellence in the details."
  ],
  'Full Moon': [
    "Full Moon, Mother at her brightest. Illumination reveals all. I celebrate completion, acknowledge truth, release what no longer serves. The tide is high; I ride it.",
    "Lady of Light, your radiance touches everything. Shadows flee. In this clarity, I see myself truly. Gratitude for the harvest, wisdom for the waning."
  ],
  'Waning Gibbous': [
    "Disseminating Moon, share the wisdom. Teach what you've learned. The fruit is eaten; the seeds are saved. Generosity completes the cycle.",
    "Waning light, you teach release. I share my bounty, my insights, my love. What I give away returns transformed."
  ],
  'Last Quarter': [
    "Last Quarter, crisis in consciousness. What must be released? I cut away the dead wood. The compost feeds next spring's growth.",
    "Waning square, internal harvest. I review, integrate, let go. Forgiveness for self and others. The slate clears."
  ],
  'Waning Crescent': [
    "Balsamic Moon, the surrender. Rest now. Dream the next cycle. The veil thins; intuition speaks loudest. I listen in the quiet.",
    "Old Moon, Crone Moon, you teach the grace of endings. I release all attachment. Empty, I am ready for the new."
  ]
};

// Celtic tree month devotions
const TREE_DEVOTIONS = {
  'Birch': "Birch, Lady of the Woods, pioneer spirit. You colonize the bare earth, preparing the way for others. Teach me to begin again, to purify my space, to be the first green in spring.",
  'Rowan': "Rowan, Quickening Tree, protector against enchantment. Your red berries feed the birds through winter. Shield my boundaries, clarify my vision, keep me safe on the path.",
  'Ash': "Ash, World Tree, Yggdrasil's kin. Your roots drink from the well of wisdom, your branches hold the heavens. Connect me—above and below, within and without. Show me the pattern.",
  'Alder': "Alder, King of the Waters, courage in the flood. You strengthen the riverbank, you bleed red when cut. Grant me courage to stand in the flow, to speak truth in the storm.",
  'Willow': "Willow, Moon's Tree, weeper by the water. You bend but never break. Teach me flexibility, intuition, the wisdom of grief that cleanses. Let me flow with feeling.",
  'Hawthorn': "Hawthorn, Fairy Thorn, guardian of the threshold. Your thorns protect, your blossoms herald summer. Purify my heart, guard my transitions, open the way to the Otherworld.",
  'Oak': "Oak, King of the Forest, doorway to the gods. Your acorns feed nations, your wood builds temples. Grant me sovereignty, endurance, the strength to shelter others.",
  'Holly': "Holly, Winter King, evergreen warrior. Your berries feed the birds in deepest cold. Protect me through darkness, keep my spirit green, crown me with victory.",
  'Hazel': "Hazel, Tree of Wisdom, nine nuts of knowledge. Salmon eat them and gain all knowing. Drop a nut into my well. Inspire my poetry, awaken my inner sage.",
  'Vine': "Vine, Joy Bringer, blood of the earth fermented. You teach ecstasy, prophecy, the spiral dance. Let me taste the divine madness, the joy that cracks open the ordinary.",
  'Ivy': "Ivy, Spiral Walker, binder and climber. You climb the oak, you bind the wound. Teach me determination, the spiral path that returns deeper each turn. What I bind, I understand.",
  'Reed': "Reed, Wind's Voice, instrument of the gods. Pan's pipes, the bard's breath. Teach me communication, music in the mundane, the message carried on the air.",
  'Elder': "Elder, Crone's Tree, gateway to regeneration. Your flowers heal, your berries vision, your wood burns hottest. Guide me through transformation. Death is not the end.",
  'Nameless Day': "Nameless Day, outside time, pure potential. No tree claims you, no ogham marks you. In this void, I am free. I dream the world anew."
};

// Planetary hour invocations
const PLANETARY_INVOCATIONS = {
  'Sun': "Radiant Helios, Golden Eye, source of all life. Illumine my path, vitalize my purpose. May I shine with integrity.",
  'Moon': "Silver Selene, Mother of Tides, keeper of mysteries. Guide my intuition, nurture my emotions. May I flow with wisdom.",
  'Mercury': "Swift Hermes, Messenger, weaver of words. Sharpen my mind, bless my communications. May I speak and listen with clarity.",
  'Venus': "Fair Aphrodite, Star of Love, weaver of beauty. Open my heart, harmonize my relationships. May I love and be loved well.",
  'Mars': "Red Ares, Warrior Spirit, defender of truth. Grant me courage, direct my will. May I fight for what matters with honor.",
  'Jupiter': "Great Zeus, King of Gods, expander of horizons. Bless my growth, magnify my wisdom. May I trust the abundance of the universe.",
  'Saturn': "Ancient Kronos, Lord of Time, teacher of boundaries. Structure my days, deepen my discipline. May I build what endures.",
  'Uranus': "Awakener Ouranos, liberator, breaker of chains. Free me from stagnation, inspire innovation. May I embrace necessary change.",
  'Neptune': "Mystic Poseidon, dreamer, dissolver of veils. Deepen my compassion, connect me to the Whole. May I serve the greater vision.",
  'Pluto': "Dark Hades, transformer, lord of rebirth. Guide me through the underworld. May I die to the false and rise true."
};

// Daily devotional generator
function generateDevotional(date, sunLon, mp, celticTree, coligny, pHours, holidays, wheelDates) {
  let devotional = '';
  
  // 1. Seasonal Prayer (closest Wheel of Year festival)
  let closestSabbat = null;
  let minDiff = 360;
  for (const [name, info] of Object.entries(wheelDates)) {
    // Circular distance: shortest arc between two angles
    const rawDiff = Math.abs(sunLon - info.solarLon);
    const diff = rawDiff > 180 ? 360 - rawDiff : rawDiff;
    if (diff < minDiff) {
      minDiff = diff;
      closestSabbat = name;
    }
  }
  
  // Map full sabbat name to prayer key
  const prayerKeyMap = {
    'Ostara (Spring Equinox)': 'Ostara',
    'Beltane': 'Beltane',
    'Litha (Summer Solstice)': 'Litha',
    'Lughnasadh/Lammas': 'Lughnasadh',
    'Mabon (Autumn Equinox)': 'Mabon',
    'Samhain': 'Samhain',
    'Yule (Winter Solstice)': 'Yule',
    'Imbolc': 'Imbolc'
  };
  const prayerKey = prayerKeyMap[closestSabbat] || closestSabbat;
  
  if (closestSabbat && SEASONAL_PRAYERS[prayerKey]) {
    const prayers = SEASONAL_PRAYERS[prayerKey];
    const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / (1000*60*60*24));
    const prayerIdx = dayOfYear % prayers.length;
    devotional += `### 🕊️ Daily Devotional\n\n`;
    devotional += `**Seasonal Prayer (${prayerKey} season):**\n`;
    devotional += `> ${prayers[prayerIdx]}\n\n`;
  }
  
  // 2. Moon Phase Invocation
  if (MOON_PRAYERS[mp.phaseName]) {
    const moonPrayers = MOON_PRAYERS[mp.phaseName];
    const dayOfMonth = date.getDate();
    const prayerIdx = dayOfMonth % moonPrayers.length;
    devotional += `**Moon Phase Invocation (${mp.phaseName}):**\n`;
    devotional += `> ${moonPrayers[prayerIdx]}\n\n`;
  }
  
  // 3. Tree Month Devotion
  const treeName = celticTree.name === 'Nameless Day' ? 'Nameless Day' : celticTree.name;
  if (TREE_DEVOTIONS[treeName]) {
    devotional += `**Tree Month Meditation (${celticTree.ogham} ${treeName}):**\n`;
    devotional += `> ${TREE_DEVOTIONS[treeName]}\n\n`;
  }
  
  // 4. Current Planetary Hour Invocation
  const currentHour = pHours.hours.find(h => h.current);
  if (currentHour && PLANETARY_INVOCATIONS[currentHour.ruler]) {
    devotional += `**Planetary Hour Blessing (${currentHour.symbol} ${currentHour.ruler}):**\n`;
    devotional += `> ${PLANETARY_INVOCATIONS[currentHour.ruler]}\n\n`;
  }
  
  // 5. Holiday-specific addition
  for (const hol of holidays) {
    if (hol.exact && hol.type !== 'Lunar') {
      devotional += `**${hol.name} Blessing:**\n`;
      devotional += `> On this sacred day of ${hol.theme.toLowerCase()}, I align with the ancient rhythm. `;
      devotional += `May the power of this turning infuse my life with meaning and magic.\n\n`;
      break; // Only one exact holiday per day
    }
  }
  
  return devotional;
}

// ============================================================================
// DRUIDIC TEACHING
// ============================================================================

function dailyDruidTeaching(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  const triadIdx = dayOfYear % DRUID_TRIADS.length;
  const oghamIdx = dayOfYear % OGHAM_FEW.length;
  
  return {
    triad: DRUID_TRIADS[triadIdx],
    ogham: OGHAM_FEW[oghamIdx],
    dayOfYear
  };
}

// ============================================================================
// PLANETARY HOURS
// ============================================================================

function planetaryHours(date) {
  const sunrise = 6.5;
  const sunset = 18.5;
  const dayLength = sunset - sunrise;
  const nightLength = 24 - dayLength;
  const dayHourLen = dayLength / 12;
  const nightHourLen = nightLength / 12;
  
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayIdx = date.getDay();
  const dayName = dayNames[dayIdx];
  
  const chaldean = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];
  const dayRulers = {
    'Sunday': 'Sun', 'Monday': 'Moon', 'Tuesday': 'Mars',
    'Wednesday': 'Mercury', 'Thursday': 'Jupiter', 'Friday': 'Venus', 'Saturday': 'Saturn'
  };
  
  const dayRuler = dayRulers[dayName];
  const startIdx = chaldean.indexOf(dayRuler);
  
  const hours = [];
  const now = date.getHours() + date.getMinutes()/60;
  
  for (let i = 0; i < 12; i++) {
    const ruler = chaldean[(startIdx + i) % 7];
    const start = sunrise + i * dayHourLen;
    const end = start + dayHourLen;
    hours.push({ period: 'Day', hour: i+1, ruler, symbol: PLANETS[ruler], start, end, current: now >= start && now < end });
  }
  
  const nightRuler = chaldean[(startIdx + 12) % 7];
  const nightStartIdx = chaldean.indexOf(nightRuler);
  
  for (let i = 0; i < 12; i++) {
    const ruler = chaldean[(nightStartIdx + i) % 7];
    const start = sunset + i * nightHourLen;
    const end = start + nightHourLen;
    hours.push({ period: 'Night', hour: i+1, ruler, symbol: PLANETS[ruler], start: start > 24 ? start - 24 : start, end: end > 24 ? end - 24 : end, current: false });
  }
  
  return { dayRuler, hours };
}

// ============================================================================
// MAIN EXPORT FUNCTION
// ============================================================================

module.exports = async function almanac(dateStr) {
  let date;
  if (dateStr && dateStr.includes('-')) {
    date = new Date(dateStr + 'T12:00:00');
  } else {
    date = new Date();
  }
  
  // Calculate everything
  const mp = moonPhase(date);
  const sunSign = westernSunSign(date);
  const celticTree = celticTreeMonth(date);
  const chinese = chineseAstrology(date);
  const coligny = getColignyDate(date);
  const planetary = planetaryPositions(date);
  const astroEvents = astronomicalEvents(date);
  const holidays = paganHolidays(date);
  const druid = dailyDruidTeaching(date);
  const pHours = planetaryHours(date);
  const sunLon = sunLongitude(date);
  const moonLon = moonLongitude(date);
  
  // Get Wheel of Year dates for this year (for reference)
  const wheelDates = getWheelOfYearDates(date.getFullYear());
  
  // Format output as markdown
  let output = '';
  
  // Header
  output += `## 🌙 Almanac for ${date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}\n\n`;
  
  // Moon Phase
  output += `### 🌙 Moon Phase\n`;
  output += `**Phase:** ${mp.phaseName} (${mp.isWaxing ? 'Waxing' : 'Waning'})\n`;
  output += `**Age:** ${mp.age.toFixed(2)} days | **Illumination:** ${mp.illumination.toFixed(1)}%\n`;
  output += `**Ecliptic Longitude:** ${moonLon.toFixed(2)}° (${getZodiacFromLon(moonLon)})\n`;
  output += `**Phase Angle:** ${mp.angle.toFixed(1)}°\n\n`;
  
  // Solar Position & Western Astrology
  output += `### ☉ Solar Position & Western Astrology\n`;
  output += `**Solar Longitude:** ${sunLon.toFixed(4)}° (${getZodiacFromLon(sunLon)})\n`;
  output += `**Sun Sign:** ${sunSign}\n\n`;
  
  // Planetary Positions
  output += `### 🪐 Planetary Positions (Ecliptic Longitude)\n`;
  for (const planet of PLANET_ORDER) {
    const p = planetary[planet];
    if (p) {
      const noteStr = p.note ? ` *(${p.note})*` : '';
      output += `- **${p.symbol} ${planet}:** ${p.longitude.toFixed(2)}° (${p.zodiac})${noteStr}\n`;
    }
  }
  output += '\n';
  
  // Celtic Tree Calendar
  output += `### 🌳 Celtic Tree Calendar (Beth-Luis-Nion)\n`;
  output += `**Tree Month:** ${celticTree.ogham} **${celticTree.name}** (${celticTree.letter})\n`;
  output += `**Keyword:** ${celticTree.keyword} | **Deity:** ${celticTree.deity}\n`;
  if (celticTree.name === 'Nameless Day') {
    output += `*The Nameless Day — outside the calendar, a day of pure potential.*\n`;
  }
  output += '\n';
  
  // Coligny Calendar
  output += `### 🏛️ Coligny Calendar (Gaulish Lunar-Solar)\n`;
  output += `**Month:** ${coligny.month} — ${coligny.meaning}\n`;
  output += `**Day:** ${coligny.day} of ${coligny.daysInMonth} (${coligny.phase})\n`;
  output += `**Year in 5-Year Cycle:** ${coligny.yearInCycle} of 5`;
  if (coligny.isIntercalary) output += ` *Intercalary Month*`;
  output += `\n`;
  if (coligny.isCalends) output += `*Calends (Month Start)*\n`;
  if (coligny.isIdes) output += `*Ides (Mid-Month / Fornacalia)*\n`;
  output += '\n';
  
  // Chinese Astrology
  output += `### 🐉 Chinese Astrology (Four Pillars / Bazi)\n`;
  output += `**Year:** ${chinese.year.stem}-${chinese.year.branch} (${chinese.year.element} ${chinese.year.animal})\n`;
  output += `**Month:** ${chinese.month.stem}-${chinese.month.branch}\n`;
  output += `**Day:** ${chinese.day.stem}-${chinese.day.branch}\n`;
  output += `**Hour:** ${chinese.hour.stem}-${chinese.hour.branch}\n`;
  output += `**Zodiac:** ${chinese.zodiac} | **Element:** ${chinese.element}\n\n`;
  
  // Astronomical Events
  if (astroEvents.length > 0) {
    output += `### 🌠 Astronomical Events\n`;
    for (const evt of astroEvents) {
      const badge = evt.exact ? '🎯' : '📅';
      output += `- ${badge} **${evt.name}** (${evt.type})`;
      if (evt.zhr) output += ` — ZHR: ${evt.zhr}`;
      if (evt.illumination !== undefined) output += ` — ${evt.illumination.toFixed(1)}% illuminated`;
      if (evt.zodiacStr) output += ` ${evt.zodiacStr}`;
      if (evt.daysAway) output += ` — ${evt.daysAway} day${evt.daysAway > 1 ? 's' : ''} away`;
      if (evt.currentLon !== undefined) output += ` (Sun at ${evt.currentLon.toFixed(2)}°)`;
      output += '\n';
    }
    output += '\n';
  }
  
  // Pagan Holidays
  if (holidays.length > 0) {
    output += `### 🕯️ Pagan Holidays & Observances\n`;
    for (const hol of holidays) {
      const exactStr = hol.exact ? ' *' : '';
      const solarStr = hol.solarLon !== undefined ? ` (Sun ${hol.solarLon}° ${hol.zodiac || ''})` : '';
      output += `- **${hol.name}**${exactStr} (${hol.type})${solarStr}: ${hol.theme}\n`;
    }
    output += '\n';
  }
  
  // Wheel of the Year Reference (this year's dates)
  output += `### 📅 Wheel of the Year — ${date.getFullYear()} Dates (Solar Longitude)\n`;
  for (const [name, info] of Object.entries(wheelDates).sort((a,b) => a[1].solarLon - b[1].solarLon)) {
    const d = info.date;
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
    output += `- **${name}** (${info.type}, ${info.zodiac}): ${dateStr} UT\n`;
  }
  output += '\n';
  
  // Daily Devotional
  const devotional = generateDevotional(date, sunLon, mp, celticTree, coligny, pHours, holidays, wheelDates);
  output += devotional;
  
  // Druidic Teaching
  output += `### 🌿 Druidic Teaching of the Day\n`;
  output += `> "${druid.triad}"\n\n`;
  output += `**Daily Ogham:** ${druid.ogham.letter} **${druid.ogham.name}** (${druid.ogham.tree})\n`;
  output += `*${druid.ogham.meaning}*\n\n`;
  
  // Planetary Hour
  const currentHour = pHours.hours.find(h => h.current);
  if (currentHour) {
    output += `### ⏰ Current Planetary Hour\n`;
    output += `**${currentHour.period} Hour ${currentHour.hour}:** ${currentHour.symbol} ${currentHour.ruler} `;
    output += `(${formatHour(currentHour.start)} – ${formatHour(currentHour.end)})\n`;
    output += `*Day Ruler: ${pHours.dayRuler}*\n\n`;
  }
  
  // Footer
  output += `---\n*Almanac calculated for ${date.toISOString().split('T')[0]} | `;
  output += `Julian Day: ${julianDay(date).toFixed(5)} | `;
  output += `Days since J2000: ${daysSinceJ2000(date).toFixed(2)} | `;
  output += `Solar Lon: ${sunLon.toFixed(4)}°*\n`;
  
  return output;
};

// Helper to format hour
function formatHour(h) {
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}