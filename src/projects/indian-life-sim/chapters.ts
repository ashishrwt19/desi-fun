import { LifeChapter } from './types';

export const LIFE_CHAPTERS: LifeChapter[] = [
  // AGE 0 — BIRTH
  {
    id: 'birth',
    age: 0,
    stage: 'baby',
    title: 'Welcome To India! 👶',
    avatar: '👶🏽',
    prompt:
      'You were just born in a bustling Indian hospital! Before you even open your eyes, 14 relatives crowd the crib arguing about your future.',
    choices: [
      {
        id: 'cry-loud',
        emoji: '😭',
        label: 'Cry at 110 decibels immediately',
        sublabel: 'Assert dominance over the ward',
        headline: 'FUTURE INDIAN IDOL OR POLITICIAN!',
        response:
          'Dadi beamed: “Kitni strong aawaaz hai!” Doctor approved your lungs. Already making noise before Day 1 ends.',
        delta: { health: 12, joy: 8, family: 4 },
        addTrait: 'Loud Lungs',
      },
      {
        id: 'smile-bua',
        emoji: '😊',
        label: 'Smile straight at grumpy Bua Ji',
        sublabel: 'Max early diplomacy',
        headline: 'BUA JI MELTED ON THE SPOT!',
        response:
          'Historic miracle! Bua Ji immediately slipped a ₹501 shagun note under your pillow and declared you look "100% like Papa’s side."',
        delta: { family: 16, wealth: 8, joy: 6 },
        addTrait: 'Bua’s Favorite',
      },
      {
        id: 'sleep-through',
        emoji: '😴',
        label: 'Ignore everyone & keep sleeping',
        sublabel: 'Pure unbothered energy',
        headline: 'CERTIFIED CHILL BABY!',
        response:
          'Aunties pinched your cheeks for 20 minutes and you refused to care. Unmatched inner peace from birth.',
        delta: { joy: 14, health: 8, family: -6 },
        addTrait: 'Unbothered Soul',
      },
    ],
  },

  // AGE 1 — MINI-GAME #1: ANNAPRASHAN DESTINY GRAB
  {
    id: 'baby-ritual',
    age: 1,
    stage: 'baby',
    title: '1st Birthday Destiny Ritual 🍼',
    avatar: '🎁',
    prompt:
      'Time for the classic Indian baby ritual! Relatives laid out a Book, ₹500 Note, Cricket Bat, and Papa’s Phone. Grab your destiny before it moves!',
    miniGame: 'baby-destiny',
  },

  // AGE 6 — FIRST SCHOOL & SUMMER VACATION
  {
    id: 'school-days',
    age: 6,
    stage: 'childhood',
    title: 'Primary School & Tiffin Politics 🎒',
    avatar: '🍱',
    prompt:
      'Recess bell rings! You open your steel tiffin to find Mummy’s hot Aloo Paratha & Achaar. Your bench partner offers to trade for Maggi.',
    choices: [
      {
        id: 'share-paratha',
        emoji: '🫓',
        label: 'Share half Paratha + half Maggi',
        sublabel: 'Build lifelong childhood squad',
        headline: 'BEST FRIEND FOR LIFE UNLOCKED!',
        response:
          'You forged an unbreakable recess alliance! Both of you grew up together, bunked tuition together, and still share memes 25 years later.',
        delta: { joy: 14, health: 6, family: 6 },
        addTrait: 'Tiffin Diplomat',
      },
      {
        id: 'trade-all',
        emoji: '🍜',
        label: 'Trade whole Paratha for cold Maggi',
        sublabel: 'Pure childhood dopamine',
        headline: 'MAGGI HEAVEN (MUMMY SUSPECTS!)',
        response:
          'Best 4 minutes of your week! Though Mummy noticed zero oil stains on your handkerchief and interrogated you like CBI.',
        delta: { joy: 16, health: -6, family: -6 },
      },
      {
        id: 'finish-fast-study',
        emoji: '📚',
        label: 'Finish fast & ask teacher for extra homework',
        sublabel: 'Early Sharmaji energy',
        headline: 'CLASS MONITOR PROMOTION!',
        response:
          'Teacher gave you a gold star on your forehead! Your classmates hated you for 3 days, while Papa framed your notebook.',
        delta: { family: 14, wealth: 6, joy: -10 },
        addTrait: 'Class Monitor',
      },
    ],
  },

  // AGE 11 — SUMMER VACATION & CRICKET
  {
    id: 'summer-vacation',
    age: 11,
    stage: 'childhood',
    title: 'May Summer Vacation (45°C) ☀️',
    avatar: '🏏',
    prompt:
      'Power cut hit the colony at 2 PM! The desert cooler stopped. Friends are shouting your name outside for Gully Cricket in 45°C heat.',
    choices: [
      {
        id: 'play-heat',
        emoji: '🏏',
        label: 'Sneak out for 45°C Gully Cricket',
        sublabel: 'Risk tan & flying chappal',
        headline: 'CORE CHILDHOOD MEMORY UNLOCKED!',
        response:
          'You hit 3 sixes, drank ₹2 orange pepsi-ice, came home drenched in sweat, and survived Mummy’s sandal attack!',
        delta: { joy: 18, health: 10, family: -10 },
        addTrait: 'Gully Legend',
      },
      {
        id: 'nani-house',
        emoji: '🥭',
        label: 'Chill indoors eating mangoes at Nani’s',
        sublabel: 'Peak 90s/2000s luxury',
        headline: 'INFINITE MANGO & ₹500 POCKET MONEY!',
        response:
          'Nani fed you 6 Dasheri mangoes, told ghost stories, and secretly tucked a crisp ₹500 note into your pocket before leaving!',
        delta: { health: 12, family: 14, wealth: 8, joy: 10 },
      },
      {
        id: 'cyber-cafe',
        emoji: '🖥️',
        label: 'Spend ₹20 at Cyber Café playing GTA Vice City',
        sublabel: '“PANZER” cheat code master',
        headline: 'CYBER CAFÉ HACKER ERA!',
        response:
          'You spawned 40 tanks in Vice City in 1 hour and learned more computer skills than your entire school syllabus!',
        delta: { joy: 14, wealth: 8, health: -6, family: -8 },
        addTrait: 'Tech Whiz',
      },
    ],
  },

  // AGE 16 — MINI-GAME #2: 10TH BOARD EXAM RAPID QUIZ
  {
    id: 'board-exam-mg',
    age: 16,
    stage: 'teen',
    title: '10th Board Exam Pressure Cooker 📐',
    avatar: '📝',
    prompt:
      'The entire colony’s honor rests on your 10th Board Exams! Relatives are already warming up their phones. Ace this 3-question rapid-fire board exam!',
    miniGame: 'board-exam',
  },

  // AGE 17 — THE GREAT INDIAN STREAM CHOICE (CAN BRANCH TO EARLY ENDINGS!)
  {
    id: 'stream-choice',
    age: 17,
    stage: 'teen',
    title: 'The Great Stream Crossroads 🧭',
    avatar: '🎓',
    prompt:
      '10th results are out! Papa wants JEE Coaching in Kota. Your heart wants something completely different. What path do you pick?',
    choices: [
      {
        id: 'kota-science',
        emoji: '⚗️',
        label: 'Take PCM Science + Kota Coaching',
        sublabel: 'The classic high-stress Indian highway',
        headline: 'WELCOME TO KOTA MESS FOOD!',
        response:
          'You survived on ₹10 chai, HC Verma physics, and 4 hours of sleep. Your dark circles grew, but your engineering future looks rock-solid.',
        delta: { wealth: 16, family: 16, health: -14, joy: -14 },
        addTrait: 'Kota Survivor',
      },
      {
        id: 'commerce-arts',
        emoji: '📊',
        label: 'Take Commerce / Design & Rebel Politely',
        sublabel: 'Protect sanity & build business instincts',
        headline: 'AUNTIES GASPED, YOU BREATHED!',
        response:
          'Relatives whispered “Science nahi mili hogi,” while you actually slept 8 hours, learned finance, and enjoyed teenage life!',
        delta: { joy: 16, health: 10, wealth: 10, family: -8 },
        addTrait: 'Street-Smart',
      },
      {
        id: 'go-pro-wild',
        emoji: '🎮',
        label: '⚡ WILD: Go All-In On Pro Gaming!',
        sublabel: 'Unlock eSports Crorepati ending!',
        headline: 'SHOCKED THE ENTIRE BLOODLINE!',
        response:
          'You walked out of coaching with your controller and qualified for the World Finals!',
        delta: {},
        endingId: 'esports-crorepati',
        tag: '⚡ SECRET ENDING',
      },
      {
        id: 'ranji-cricket-wild',
        emoji: '🏏',
        label: '⚡ WILD: Join Cricket Academy Over Kota!',
        sublabel: 'Unlock Ranji Trophy Cult Hero ending!',
        headline: 'ONE TIP ONE HAND PAID OFF!',
        response:
          'You traded HC Verma for a willow bat and stunned the state selectors!',
        delta: {},
        endingId: 'gully-ranji',
        tag: '⚡ SECRET ENDING',
      },
    ],
  },

  // AGE 19 — COLLEGE HOSTEL CHAOS
  {
    id: 'college-hostel',
    age: 19,
    stage: 'college',
    title: 'College Hostel 3 AM Decisions 🌙',
    avatar: '🎸',
    prompt:
      'It’s 3 AM before your Data Structures exam. Your roommate is strumming "Channa Mereya," Maggi is boiling in an electric kettle, and the mountains are calling.',
    choices: [
      {
        id: 'all-nighter-code',
        emoji: '💻',
        label: 'Pull an all-nighter & crush the exam',
        sublabel: 'Build strong CGPA & coding skills',
        headline: '9.4 CGPA ONE-NIGHT WONDER!',
        response:
          'Powered by 4 cups of Nescafe black coffee, you somehow topped the class and got shortlisted for top internships!',
        delta: { wealth: 16, family: 10, health: -10, joy: -4 },
        addTrait: 'One-Night Genius',
      },
      {
        id: 'hostel-jam',
        emoji: '🎶',
        label: 'Eat kettle Maggi & jam till sunrise',
        sublabel: 'Pass with 6.8 CGPA, peak college memories',
        headline: 'GOLDEN HOSTEL MEMORIES!',
        response:
          'Barely scraped a pass, got roasted by the professor, and made memories you’ll tell your grandkids at 85.',
        delta: { joy: 18, health: 4, wealth: -4 },
        addTrait: 'Backbencher',
      },
      {
        id: 'drop-out-kasol',
        emoji: '🏔️',
        label: '⚡ WILD: Drop out & open a Kasol Maggi Café!',
        sublabel: 'Unlock Secret Youth Ending!',
        headline: 'PACKED YOUR GUITAR FOR HIMACHAL!',
        response:
          'You left a dramatic note on the hostel noticeboard and caught the Volvo bus to Kasol!',
        delta: {},
        endingId: 'kasol-maggi',
        tag: '⚡ SECRET ENDING',
      },
    ],
  },

  // AGE 22 — MINI-GAME #3: CAMPUS PLACEMENT HR INTERVIEW
  {
    id: 'placement-mg',
    age: 22,
    stage: 'college',
    title: 'Campus Placement Boss Fight 💼',
    avatar: '👔',
    prompt:
      'Placement Day! You’re wearing your cousin’s borrowed blazer. Survive 3 rapid-fire Indian HR trap questions before the timer runs out!',
    miniGame: 'hr-interview',
  },

  // AGE 25 — QUARTER-LIFE CAREER CROSSROADS
  {
    id: 'quarter-life',
    age: 25,
    stage: 'hustle',
    title: 'Age 25: The Big Career Bet 🚀',
    avatar: '💡',
    prompt:
      'You’ve worked for 3 years. Friends are either flying to Canada, preparing for UPSC, or pitching wild startups. What’s your big move?',
    choices: [
      {
        id: 'climb-tech',
        emoji: '📈',
        label: 'Switch jobs for a 60% hike in Bangalore',
        sublabel: 'Solid salary, brutal Silk Board traffic',
        headline: 'PACKAGE UPGRADED! RELATIVES IMPRESSED!',
        response:
          'Your CTC finally silenced Sharma Uncle! You now earn great money and spend 2.5 hours daily admiring Outer Ring Road tail-lights.',
        delta: { wealth: 20, family: 12, health: -8, joy: -4 },
        addTrait: 'Bangalore Techie',
      },
      {
        id: 'shark-startup',
        emoji: '🫖',
        label: '⚡ WILD: Pitch AI Kulhad Chai on Shark Tank!',
        sublabel: 'Unlock Shark Tank Unicorn Ending!',
        headline: '“HUM BHI BANA LENGE!” — DEAL CLOSED!',
        response:
          'You walked into the Shark Tank studio with two clay kulhads and a pitch deck made at 4 AM!',
        delta: {},
        endingId: 'shark-tank-unicorn',
        tag: '⚡ SECRET ENDING',
      },
      {
        id: 'upsc-canada',
        emoji: '🏛️',
        label: '⚡ WILD: Full Mukherjee Nagar UPSC Mode!',
        sublabel: 'Unlock IAS Collector Ending!',
        headline: 'LOCKED IN FOR THE BIGGEST EXAM IN INDIA!',
        response:
          'You deleted Instagram, bought 40 Laxmikanth highlighters, and stunned your whole district!',
        delta: {},
        endingId: 'ias-collector',
        tag: '⚡ SECRET ENDING',
      },
      {
        id: 'canada-pr-wild',
        emoji: '🍁',
        label: '⚡ WILD: Fly To Canada On PR Immediately!',
        sublabel: 'Unlock Brampton PR & Fake Accent ending!',
        headline: 'AIRPORT TEARS + WINTER JACKET!',
        response:
          'Mummy packed 8 kg of homemade pickle in your suitcase as you boarded the flight to Toronto!',
        delta: {},
        endingId: 'canada-pr',
        tag: '⚡ SECRET ENDING',
      },
    ],
  },

  // AGE 28 — MINI-GAME #4: SHAADI JOOTA CHUPAI NEGOTIATION
  {
    id: 'shaadi-mg',
    age: 28,
    stage: 'hustle',
    title: 'The Great Indian Shaadi Era 💍',
    avatar: '👰🏽',
    prompt:
      'Wedding season arrived! The Saalis stole your shoes and are demanding ₹51,000! Bargain them down in 5 seconds — OR dodge the wedding completely!',
    miniGame: 'joota-chupai',
  },

  // AGE 32 — CITY LIFE & SANITY CHECK
  {
    id: 'age-32',
    age: 32,
    stage: 'hustle',
    title: 'Age 32: Landlord, Rent & Passion 🏠',
    avatar: '🔑',
    prompt:
      'Your landlord just hiked rent by 25% AND demanded 10 months’ deposit. Meanwhile, your weekend open-mic comedy reel just hit 2 million views!',
    choices: [
      {
        id: 'buy-2bhk',
        emoji: '🏢',
        label: 'Take a 20-year Home Loan for a 2BHK',
        sublabel: 'Papa’s proudest dream, heavy EMI',
        headline: 'OFFICIAL HOMEOWNER (BANK OWNS 90%)!',
        response:
          'Griha Pravesh puja went viral in the family group! Papa proudly told the whole colony you own property now.',
        delta: { family: 18, wealth: 8, joy: -6, health: -4 },
        addTrait: 'EMI Warrior',
      },
      {
        id: 'move-parents',
        emoji: '🏡',
        label: 'Work Remote & Live With Parents',
        sublabel: 'Zero rent, unlimited home parathas',
        headline: 'SAVED ₹6 LAKH + GAINED 4 KG!',
        response:
          'Your bank account skyrocketed and Mummy’s rajma-chawal healed your soul — though you still have an 11 PM curfew at age 32.',
        delta: { wealth: 18, health: 12, family: 14, joy: -6 },
      },
      {
        id: 'standup-special',
        emoji: '🎙️',
        label: '⚡ WILD: Quit Job For Stand-Up Comedy!',
        sublabel: 'Unlock Netflix Special Ending!',
        headline: 'MIC DROP HEARD ACROSS INDIA!',
        response:
          'You turned every childhood lecture and relative roast into pure comedy gold!',
        delta: {},
        endingId: 'netflix-comic',
        tag: '⚡ SECRET ENDING',
      },
    ],
  },

  // AGE 37 — MIDLIFE STATUS & HUSTLE
  {
    id: 'age-37',
    age: 37,
    stage: 'midlife',
    title: 'Age 37: Back Pain & Promotion Wars 💼',
    avatar: '🧘🏽',
    prompt:
      'You sneezed once and threw out your lower back. At office, your boss offers VP title if you work weekends — or you can prioritize health & family.',
    choices: [
      {
        id: 'vp-grind',
        emoji: '🏆',
        label: 'Accept VP Grind & Buy Luxury SUV',
        sublabel: 'Huge salary boost, goodbye sleep',
        headline: 'VP CABIN & SUNROOF SUV UNLOCKED!',
        response:
          'Colony kids now call you "Rich Uncle/Auntie!" Your portfolio soared, though your neck requires daily Volini spray.',
        delta: { wealth: 22, family: 6, health: -16, joy: -8 },
        addTrait: 'Corporate Boss',
      },
      {
        id: 'yoga-balance',
        emoji: '🌅',
        label: 'Start 6 AM Yoga & Set Hard Office Boundaries',
        sublabel: 'Heal your back & reclaim weekends',
        headline: 'ZEN FITNESS TRANSFORMATION!',
        response:
          'You logged off sharp at 6 PM, joined morning badminton, and your resting heart rate beat people half your age!',
        delta: { health: 20, joy: 16, family: 8, wealth: -6 },
        addTrait: 'Fitness Icon',
      },
      {
        id: 'linkedin-cringe',
        emoji: '📱',
        label: '⚡ WILD: Become A Full-Time LinkedIn Guru!',
        sublabel: 'Unlock Thought Leader Ending!',
        headline: '“AGREE?” — 400,000 FOLLOWERS!',
        response:
          'Every mundane event in your life became a 14-line B2B SaaS life lesson!',
        delta: {},
        endingId: 'linkedin-guru',
        tag: '⚡ SECRET ENDING',
      },
    ],
  },

  // AGE 42 — MINI-GAME #5: SENSEX & REAL ESTATE TIMING
  {
    id: 'sensex-mg',
    age: 42,
    stage: 'midlife',
    title: 'Age 42: Sensex & Gurgaon Plot Boom 📈',
    avatar: '📊',
    prompt:
      'Your savings are ready for the big midlife investment! Watch the wildly swinging Indian market meter and tap LOCK PROFIT right inside the GREEN BULL PEAK!',
    miniGame: 'sensex-timing',
  },

  // AGE 48 — FULL CIRCLE: YOU BECAME YOUR PARENTS!
  {
    id: 'age-48',
    age: 48,
    stage: 'midlife',
    title: 'Age 48: Full Circle Moment ❄️',
    avatar: '👨🏽‍🦱',
    prompt:
      'You walk into the bedroom and see the AC blasting at 16°C with nobody inside AND your teenager gaming instead of studying for Boards. How do you react?',
    choices: [
      {
        id: 'become-papa',
        emoji: '⚡',
        label: 'Scream “BIJLI KA BILL TERA BAAP BHAREGA?!”',
        sublabel: 'Complete the sacred Indian parent cycle',
        headline: 'THE CIRCLE OF LIFE IS COMPLETE!',
        response:
          'You set the AC to 24°C + Ceiling Fan ON. Somewhere in the distance, your own Papa shed a single tear of pride.',
        delta: { wealth: 12, family: 14, joy: 8 },
        addTrait: 'Classic Indian Parent',
      },
      {
        id: 'cool-parent',
        emoji: '🎮',
        label: 'Sit down, grab Player 2 controller & play!',
        sublabel: 'Break generational trauma',
        headline: 'WORLD’S COOLEST PARENT AWARD!',
        response:
          'You beat your kid 3-0 in FIFA, talked about their dreams over hot Maggi, and became their actual best friend.',
        delta: { joy: 20, family: 18, wealth: -6 },
        addTrait: 'Cycle Breaker',
      },
      {
        id: 'coorg-farm',
        emoji: '🌿',
        label: '⚡ WILD: Sell City Flat & Buy A Coorg Farm!',
        sublabel: 'Unlock Organic Farm Ending!',
        headline: 'GOODBYE TRAFFIC, HELLO COFFEE ESTATE!',
        response:
          'You packed your bags, left urban chaos behind, and built India’s coziest homestay!',
        delta: {},
        endingId: 'organic-farm',
        tag: '⚡ SECRET ENDING',
      },
    ],
  },

  // AGE 58 — GOLDEN HEALTH & RETIREMENT PREP
  {
    id: 'age-58',
    age: 58,
    stage: 'golden',
    title: 'Age 58: Morning Walk & Laughter Club 🌳',
    avatar: '🌅',
    prompt:
      '5:45 AM at the colony park! The legendary Senior Citizens Laughter Club invites you to join their clap-therapy circle and WhatsApp Good Morning brigade.',
    choices: [
      {
        id: 'join-laughter',
        emoji: '😂',
        label: 'Join 5:30 AM Laughter Club + Haldi Doodh',
        sublabel: 'Unlock immortal Indian elder stamina',
        headline: 'HA-HA-HA ECHOED ACROSS THE SECTOR!',
        response:
          'Your knees magically stopped creaking, blood pressure hit 120/80, and you made 15 new park buddies!',
        delta: { health: 22, joy: 16, family: 8 },
        addTrait: 'Laughter Club OG',
      },
      {
        id: 'world-tour',
        emoji: '✈️',
        label: 'Take Your Spouse On A 30-Day Europe Tour',
        sublabel: 'Carry homemade thepla & enjoy life!',
        headline: 'SWISS ALPS WITH HOMEMADE ACHAAR!',
        response:
          'You clicked 1,400 photos in Switzerland, ate parathas on Mount Titlis, and lived the dream you postponed for 30 years!',
        delta: { joy: 22, family: 14, wealth: -14, health: 8 },
        addTrait: 'World Traveler',
      },
      {
        id: 'rwa-election',
        emoji: '🏛️',
        label: 'Run For Colony RWA President!',
        sublabel: 'Ultimate housing society power',
        headline: 'ELECTED RWA PRESIDENT BY LANDSLIDE!',
        response:
          'You installed 40 CCTV cameras, banned unauthorized parking, and now even delivery trucks salute you at Gate #1!',
        delta: { family: 12, joy: 12, wealth: 8, health: -4 },
        addTrait: 'RWA President',
      },
    ],
  },

  // AGE 72 — GRANDKIDS & LEGACY
  {
    id: 'age-72',
    age: 72,
    stage: 'golden',
    title: 'Age 72: Grandkids & Secret Cash Stash 💵',
    avatar: '👴🏽',
    prompt:
      'Your grandkids visit for Diwali! They show you a holographic VR gadget and ask what life was like back in the 2000s without AI.',
    choices: [
      {
        id: 'spoil-grandkids',
        emoji: '💸',
        label: 'Slip ₹2,000 notes & tell 90s nostalgia stories',
        sublabel: 'Become the favorite grandparent ever',
        headline: 'GRANDKIDS WORSHIP YOU!',
        response:
          'You taught them One Tip One Hand cricket, told them how Doordarshan worked, and slipped crisp cash behind their parents’ backs!',
        delta: { family: 20, joy: 20, wealth: -8, health: 6 },
      },
      {
        id: 'write-memoir',
        emoji: '📖',
        label: 'Publish Your Wild Indian Life Autobiography',
        sublabel: 'Turn your journey into a bestseller',
        headline: 'NATIONAL BESTSELLER AT 72!',
        response:
          'Readers cried laughing at your stories of boiling milk, Kota coaching, and Bua Ji’s paneer drama!',
        delta: { wealth: 16, joy: 18, family: 8 },
        addTrait: 'Bestselling Author',
      },
      {
        id: 'stock-empire',
        emoji: '💎',
        label: 'Compound Your Investments Into A Dynasty',
        sublabel: 'Build generational wealth',
        headline: 'WARREN BUFFETT OF THE COLONY!',
        response:
          'Those boring index funds & colony plots you bought at 42 just multiplied 30x! Family lawyers are suddenly very polite.',
        delta: { wealth: 24, family: 6, health: -6 },
      },
    ],
  },

  // AGE 85 — THE FINAL CHAPTER (PASSING / MOKSHA)
  {
    id: 'age-85',
    age: 85,
    stage: 'golden',
    title: 'Age 85+: The Final Curtain 🕉️',
    avatar: '✨',
    prompt:
      'What a wild, unforgettable Indian journey from crib to golden twilight! One last evening on the veranda with cutting chai. What is your final legacy wish?',
    choices: [
      {
        id: 'final-peace',
        emoji: '🕉️',
        label: 'Bless the whole family & sip one last adrak chai',
        sublabel: 'Complete the journey with full heart',
        headline: 'A LEGENDARY INDIAN LIFE COMPLETE!',
        response:
          'You smiled watching the next generation argue over who gets the last Gulab Jamun, closed your eyes peacefully, and earned your final destiny.',
        delta: { family: 10, joy: 10 },
      },
      {
        id: 'final-prank',
        emoji: '😜',
        label: 'Leave a hilarious secret twist in the Will',
        sublabel: 'One last iconic prank for relatives',
        headline: 'LEGENDARY TILL THE VERY LAST BREATH!',
        response:
          'Your final video message made everyone laugh through their tears — including a final roast of Sharma Uncle’s grandson!',
        delta: { joy: 16, wealth: 6 },
      },
      {
        id: 'final-wisdom',
        emoji: '🌅',
        label: 'Remind everyone: “Switch off the geyser & enjoy life”',
        sublabel: 'Eternal middle-class wisdom',
        headline: 'IMMORTAL WISDOM PASSED DOWN!',
        response:
          'Your golden words were engraved in everyone’s hearts forever. From baby to passing — you truly lived it all.',
        delta: { health: 8, family: 12, joy: 12 },
      },
    ],
  },
];
