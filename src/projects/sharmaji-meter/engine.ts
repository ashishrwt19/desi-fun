export interface ComparisonResult {
  achievement: string;
  yourScore: number;
  sharmajiScore: number;
  uncleQuote: string;
  sharmajiFlex: string;
  mummySigh: string;
  defenses: { button: string; counter: string }[];
  categoryEmoji: string;
}

export const PRESET_ACHIEVEMENTS = [
  'Got 98.4% in 12th Boards',
  'Landed a ₹28 LPA Job',
  'Built a viral website game',
  'Bought a brand new iPhone',
  'Ran a 10K marathon',
  'Made a perfectly round roti',
  'Got promoted to Manager',
  'Went on a solo Europe trip',
];

function extractFirstNumber(text: string): number | null {
  const match = text.match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : null;
}

export function generateSharmajiComparison(rawInput: string): ComparisonResult {
  const achievement = rawInput.trim() || 'Woke up before 9 AM';
  const lower = achievement.toLowerCase();
  const num = extractFirstNumber(achievement);

  const yourScore = 62 + Math.floor(Math.random() * 24);
  const sharmajiScore = 128 + Math.floor(Math.random() * 38);

  const baseDefenses = [
    {
      button: '😤 “At least I have mental peace!”',
      counter:
        '“Beta, Sharmaji ka beta meditates for 2 hours daily inside his Tesla Autopilot!”',
    },
    {
      button: '🙄 “Stop comparing me to him!”',
      counter:
        '“We don’t compare! We just benchmark! By the way, he also learned German on weekends.”',
    },
    {
      button: '🙏 “Fine Uncle, Namaste…”',
      counter:
        '“Good sanskaar beta! Have one Kaju Katli. Still, try writing UPSC once just for backup.”',
    },
  ];

  // 1. Marks / Exams / Degrees
  if (/(%|percent|board|marks|cgpa|gpa|iit|jee|neet|upsc|exam|rank|degree|topper)/i.test(lower)) {
    const sharmajiPct =
      num && num <= 100
        ? (num + 3.2).toFixed(1) + '%'
        : '102.5%';
    return {
      achievement,
      yourScore,
      sharmajiScore,
      categoryEmoji: '🎓',
      uncleQuote: num && num < 100
        ? `“Accha hai beta, par woh ${(100 - num).toFixed(1)}% kahan gaya? Phone chalane mein?”`
        : '“Very good beta, par Sharmaji ka beta toh bina coaching ke AIR 1 laaya tha!”',
      sharmajiFlex: `Sharmaji ka beta scored ${sharmajiPct} — examiner gave 3 extra marks for neat margins & touching invigilator’s feet.`,
      mummySigh: '9.4 / 10 (Audible from kitchen)',
      defenses: baseDefenses,
    };
  }

  // 2. Salary / Package / Job / Promotion / Startup
  if (/(lpa|salary|package|job|offer|google|microsoft|amazon|promoted|manager|ceo|startup|business|crore|lakh|₹|\$)/i.test(lower)) {
    const bigger = num ? Math.round(num * 3.2) : 95;
    return {
      achievement,
      yourScore,
      sharmajiScore,
      categoryEmoji: '💼',
      uncleQuote:
        '“Accha hai, par CTC mat batao, in-hand kitna bachta hai tax ke baad?”',
      sharmajiFlex: `Sharmaji ka beta just got ₹${bigger} LPA in Silicon Valley USD + free almond milk + Sundar Pichai calls him for advice.`,
      mummySigh: '9.7 / 10 (Already dialing Mausi)',
      defenses: baseDefenses,
    };
  }

  // 3. Coding / AI / App / Website / Game
  if (/(code|coding|app|website|game|ai|project|github|deploy|hack|tech|software)/i.test(lower)) {
    return {
      achievement,
      yourScore,
      sharmajiScore,
      categoryEmoji: '💻',
      uncleQuote:
        '“Website-game theek hai beta, par ismein government pension milti hai kya?”',
      sharmajiFlex:
        'Sharmaji ka beta built his own AI operating system in Class 9 using only Notepad and a ₹500 BSNL broadband connection.',
      mummySigh: '8.9 / 10 (“Aankhein kharab ho jayengi”)',
      defenses: baseDefenses,
    };
  }

  // 4. Fitness / Gym / Marathon / Run / Weight
  if (/(gym|run|ran|marathon|5k|10k|kg|weight|abs|workout|yoga|fitness|steps)/i.test(lower)) {
    const biggerKm = num ? Math.round(num * 3) : 42;
    return {
      achievement,
      yourScore,
      sharmajiScore,
      categoryEmoji: '🏃🏽',
      uncleQuote:
        '“Itna paisa gym mein kyun waste kiya? Subah 5 baje park mein chala karo!”',
      sharmajiFlex: `Sharmaji ka beta runs ${biggerKm}K barefoot to Vaishno Devi every Sunday while doing Suryanamaskar.`,
      mummySigh: '8.5 / 10 (“Doodh-badam khao bas”)',
      defenses: baseDefenses,
    };
  }

  // 5. Gadgets / Car / Bike / House / Shopping
  if (/(iphone|macbook|car|bike|flat|house|bhk|bought|watch|ps5|scooter)/i.test(lower)) {
    return {
      achievement,
      yourScore,
      sharmajiScore,
      categoryEmoji: '🚗',
      uncleQuote:
        '“EMI pe liya ya cash? Aur seat ke plastic cover mat utaarna!”',
      sharmajiFlex:
        'Sharmaji ka beta bought two of those in full cash — one for himself and one for his dog, AND got a 12% cash discount.',
      mummySigh: '9.1 / 10 (“Itna kharcha kyun?”)',
      defenses: baseDefenses,
    };
  }

  // 6. Cooking / Roti / Chai / Food
  if (/(roti|cook|chai|maggi|biryani|food|kitchen|paneer|dal|cake)/i.test(lower)) {
    return {
      achievement,
      yourScore,
      sharmajiScore,
      categoryEmoji: '🫓',
      uncleQuote:
        '“Accha bana hai beta, par namak thoda 0.2% zyada lag raha hai.”',
      sharmajiFlex:
        'Sharmaji ka beta makes perfectly spherical rotis using a compass while simultaneously winning MasterChef India.',
      mummySigh: '8.2 / 10 (“Kitchen ganda kar diya”)',
      defenses: baseDefenses,
    };
  }

  // 7. Travel / Trip / Europe / Goa
  if (/(trip|travel|europe|goa|paris|dubai|bali|flight|vacation|solo)/i.test(lower)) {
    return {
      achievement,
      yourScore,
      sharmajiScore,
      categoryEmoji: '✈️',
      uncleQuote:
        '“Ghoomna-phirna theek hai, par ghar se thepla aur achaar lekar gaye the na?”',
      sharmajiFlex:
        'Sharmaji ka beta already owns a vacation villa in Switzerland and flies business class using only credit card reward points.',
      mummySigh: '9.0 / 10 (“Shaadi ke baad ghoomna”)',
      defenses: baseDefenses,
    };
  }

  // 8. Smart Universal Satirical Fallback
  return {
    achievement,
    yourScore,
    sharmajiScore,
    categoryEmoji: '📊',
    uncleQuote: `“‘${achievement}’ accha hai beta… par thoda aur jaldi kar sakte the na?”`,
    sharmajiFlex: `Sharmaji ka beta already did “${achievement}” twice before turning 18, got featured in Times of India, and still wakes up at 5:15 AM.`,
    mummySigh: '9.3 / 10 (Colony WhatsApp notified)',
    defenses: baseDefenses,
  };
}
