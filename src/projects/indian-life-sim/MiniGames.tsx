import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../../audio/sfx';
import { MiniGameOutcome, MiniGameType } from './types';

interface EmbeddedMiniGameProps {
  type: MiniGameType;
  onComplete: (outcome: MiniGameOutcome) => void;
}

/* ============================================================================
 * MINI-GAME #1 (AGE 1): ANNAPRASHAN DESTINY GRAB
 * ==========================================================================*/
const RITUAL_ITEMS = [
  {
    id: 'book',
    emoji: '📚',
    name: 'NCERT Book',
    trait: 'Born Topper',
    headline: 'YOU GRABBED THE BOOK! SHARMA UNCLE IS SHAKING!',
    response:
      'Relatives clapped wildly! Dadi declared you will become an IITian Doctor IAS Officer before turning 18.',
    delta: { family: 16, wealth: 10, joy: -4 },
  },
  {
    id: 'money',
    emoji: '💵',
    name: '₹500 Note',
    trait: 'Future Sethji',
    headline: 'YOU SNATCHED THE ₹500 NOTE INSTANTLY!',
    response:
      'Zero hesitation! Papa laughed and whispered "Business karega yeh bada hoke!" Wealth instincts unlocked early.',
    delta: { wealth: 18, joy: 8, family: 6 },
  },
  {
    id: 'bat',
    emoji: '🏏',
    name: 'Cricket Bat',
    trait: 'Little Tendulkar',
    headline: 'YOU SWUNG THE MINI CRICKET BAT!',
    response:
      'You accidentally smacked Chacha’s teacup off the table with pure lofted timing. Athletic genes activated!',
    delta: { health: 16, joy: 14, family: -4 },
  },
  {
    id: 'phone',
    emoji: '📱',
    name: 'Papa’s Phone',
    trait: 'Screen Addict',
    headline: 'YOU IGNORED EVERYTHING FOR PAPA’S PHONE!',
    response:
      'Already scrolling at age 1! Mummy sighed "Aaj kal ke bacche..." while you unlocked elite tech reflexes.',
    delta: { joy: 16, wealth: 10, health: -6, family: -6 },
  },
];

const BabyDestinyGame: React.FC<{ onComplete: (o: MiniGameOutcome) => void }> = ({
  onComplete,
}) => {
  const [highlightIdx, setHighlightIdx] = useState(0);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const timer = setInterval(() => {
      if (doneRef.current) return;
      setHighlightIdx((i) => (i + 1) % RITUAL_ITEMS.length);
    }, 340);
    return () => clearInterval(timer);
  }, []);

  const grab = (idx: number) => {
    if (doneRef.current) return;
    doneRef.current = true;
    const item = RITUAL_ITEMS[idx];
    sfx.playWin();
    onCompleteRef.current({
      emoji: item.emoji,
      headline: item.headline,
      response: item.response,
      delta: item.delta,
      addTrait: item.trait,
    });
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          display: 'inline-block',
          background: '#FEF3C7',
          border: '2px solid #18181B',
          borderRadius: 999,
          padding: '5px 14px',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.84rem',
          marginBottom: 16,
        }}
      >
        🍼 MINI-GAME: TAP ANY OBJECT (OR GRAB THE GLOWING ONE!)
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 14,
          maxWidth: 480,
          margin: '0 auto 18px',
        }}
      >
        {RITUAL_ITEMS.map((item, idx) => {
          const glowing = highlightIdx === idx;
          return (
            <button
              key={item.id}
              onClick={() => grab(idx)}
              className="toy-card toy-card-interactive"
              style={{
                padding: '22px 14px',
                background: glowing ? '#FFB703' : '#FFFFFF',
                transform: glowing ? 'scale(1.04)' : 'scale(1)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span style={{ fontSize: '3rem', lineHeight: 1 }}>{item.emoji}</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem' }}>
                {item.name}
              </span>
            </button>
          );
        })}
      </div>

      <button
        className="toy-btn toy-btn-dark"
        onClick={() => grab(highlightIdx)}
        style={{ padding: '14px 28px', fontSize: '1.05rem' }}
      >
        ✋ GRAB HIGHLIGHTED ({RITUAL_ITEMS[highlightIdx].emoji} {RITUAL_ITEMS[highlightIdx].name})
      </button>
    </div>
  );
};

/* ============================================================================
 * MINI-GAME #2 (AGE 16): 10TH BOARD EXAM RAPID QUIZ
 * ==========================================================================*/
const BOARD_QUESTIONS = [
  {
    q: 'Q1/3 (Biology): Mitochondria is famously the ______ of the cell.',
    options: ['Powerhouse ⚡', 'Wi-Fi Router 📡', 'Geyser Switch 🚿'],
    correct: 0,
  },
  {
    q: 'Q2/3 (Maths): sin²θ + cos²θ is ALWAYS equal to...',
    options: ['0', '1 ✅', 'Sharmaji’s Rank'],
    correct: 1,
  },
  {
    q: 'Q3/3 (Indian Survival): If you get 96%, what will Relatives ask first?',
    options: ['“Proud of you!”', '“Where did the other 4% go?”', '“Take a vacation!”'],
    correct: 1,
  },
];

const BoardExamGame: React.FC<{ onComplete: (o: MiniGameOutcome) => void }> = ({
  onComplete,
}) => {
  const [qIdx, setQIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(100);

  const correctRef = useRef(0);
  const qIdxRef = useRef(0);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishExam = (score: number) => {
    if (doneRef.current) return;
    doneRef.current = true;

    if (score === 3) {
      sfx.playWin();
      onCompleteRef.current({
        emoji: '🏆',
        headline: '98.8% DISTRICT TOPPER!!',
        response:
          'Your photo appeared in the local newspaper! Mummy distributed 5kg Kaju Katli and Sharma Uncle suddenly got a migraine.',
        delta: { family: 22, wealth: 14, joy: 16, health: -4 },
        addTrait: 'Board Topper',
      });
    } else if (score === 2) {
      sfx.playPop(740);
      onCompleteRef.current({
        emoji: '📘',
        headline: '84% RESPECTABLE FIRST DIVISION!',
        response:
          'Safe zone! Not high enough for newspaper fame, not low enough for flying chappals. Sweet middle-class victory.',
        delta: { family: 8, joy: 8, wealth: 6 },
      });
    } else {
      sfx.playFail();
      onCompleteRef.current({
        emoji: '🎒',
        headline: '58% — SURVIVED BY PURE GRACE MARKS!',
        response:
          'Papa hid the report card from the neighbors, while your friends crowned you Backbencher Legend of the decade!',
        delta: { family: -16, joy: 10, wealth: -6 },
        addTrait: 'Grace Mark Survivor',
      });
    }
  };

  useEffect(() => {
    const start = performance.now();
    const totalMs = 12000;
    let rafId = 0;

    const tick = (now: number) => {
      if (doneRef.current) return;
      const pct = Math.max(0, 100 - ((now - start) / totalMs) * 100);
      setTimeLeft(pct);
      if (pct <= 0) {
        finishExam(correctRef.current);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const answer = (choiceIdx: number) => {
    if (doneRef.current) return;
    const isRight = choiceIdx === BOARD_QUESTIONS[qIdxRef.current].correct;
    if (isRight) {
      sfx.playPop(820);
      correctRef.current += 1;
      setCorrectCount(correctRef.current);
    } else {
      sfx.playSlap();
    }

    if (qIdxRef.current + 1 >= BOARD_QUESTIONS.length) {
      finishExam(correctRef.current);
    } else {
      qIdxRef.current += 1;
      setQIdx(qIdxRef.current);
    }
  };

  const current = BOARD_QUESTIONS[qIdx];

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.88rem',
        }}
      >
        <span>📝 BOARD EXAM HALL</span>
        <span>Score: {correctCount}/3</span>
      </div>

      <div
        style={{
          height: 12,
          background: '#E4E4E7',
          border: '2px solid #18181B',
          borderRadius: 999,
          overflow: 'hidden',
          marginBottom: 18,
        }}
      >
        <div
          style={{
            width: `${timeLeft}%`,
            height: '100%',
            background: timeLeft < 30 ? '#EF4444' : '#EC4899',
          }}
        />
      </div>

      <div
        className="toy-card"
        style={{ padding: '20px 18px', marginBottom: 16, background: '#FFFFFF', textAlign: 'center' }}
      >
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.22rem', lineHeight: 1.3 }}>
          {current.q}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {current.options.map((opt, idx) => (
          <button
            key={`${qIdx}-${idx}`}
            className="toy-btn"
            onClick={() => answer(idx)}
            style={{
              width: '100%',
              padding: '15px 18px',
              fontSize: '1rem',
              justifyContent: 'flex-start',
              background: '#FAF8F3',
            }}
          >
            <span
              style={{
                width: 26,
                height: 26,
                borderRadius: 8,
                background: '#18181B',
                color: '#FFB703',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8rem',
              }}
            >
              {String.fromCharCode(65 + idx)}
            </span>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * MINI-GAME #3 (AGE 22): CAMPUS PLACEMENT HR INTERVIEW
 * ==========================================================================*/
const HR_TRAPS = [
  {
    q: 'HR: “Why should we hire you instead of 400 other candidates?”',
    options: [
      { text: '“I thrive in fast-paced synergy & love learning!”', good: true },
      { text: '“Honestly I just need money for Goa & biryani.”', good: false },
    ],
  },
  {
    q: 'HR: “What is your biggest weakness?”',
    options: [
      { text: '“I wake up at 11 AM & hate Mondays.”', good: false },
      { text: '“Sometimes I work TOO hard and care TOO much!”', good: true },
    ],
  },
  {
    q: 'HR: “Are you comfortable with flexible weekends?”',
    options: [
      { text: '“Of course! Team impact comes first!” (lie)', good: true },
      { text: '“Only if you pay triple overtime.”', good: false },
    ],
  },
];

const HrInterviewGame: React.FC<{ onComplete: (o: MiniGameOutcome) => void }> = ({
  onComplete,
}) => {
  const [step, setStep] = useState(0);
  const [hits, setHits] = useState(0);
  const hitsRef = useRef(0);
  const stepRef = useRef(0);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const pick = (good: boolean) => {
    if (doneRef.current) return;
    if (good) {
      sfx.playPop(840);
      hitsRef.current += 1;
      setHits(hitsRef.current);
    } else {
      sfx.playSlap();
    }

    if (stepRef.current + 1 >= HR_TRAPS.length) {
      doneRef.current = true;
      if (hitsRef.current === 3) {
        sfx.playWin();
        onCompleteRef.current({
          emoji: '💼',
          headline: 'CRACKED ₹32 LPA DREAM PACKAGE!!',
          response:
            'Your corporate buzzwords hypnotized the HR panel! Free MacBook, Sodexo coupons, and Papa instantly changed his WhatsApp status!',
          delta: { wealth: 24, family: 18, joy: 12, health: -4 },
          addTrait: 'FAANG Material',
        });
      } else if (hitsRef.current >= 1) {
        sfx.playPop(680);
        onCompleteRef.current({
          emoji: '🪪',
          headline: 'LANDED ₹4.5 LPA MASS RECRUITER OFFER!',
          response:
            'Lanyard around your neck, free office tea, and 6 months of Mysore training! Solid start to Indian corporate life.',
          delta: { wealth: 12, family: 10, joy: 8 },
        });
      } else {
        sfx.playFail();
        onCompleteRef.current({
          emoji: '😅',
          headline: '“WE WILL GET BACK TO YOU” (GHOSTED!)',
          response:
            'Too brutally honest for HR! You spent 4 months freelancing in pajamas — low pay at first, peak mental sanity.',
          delta: { wealth: -8, family: -10, joy: 16, health: 8 },
          addTrait: 'Brutally Honest',
        });
      }
    } else {
      stepRef.current += 1;
      setStep(stepRef.current);
    }
  };

  const current = HR_TRAPS[step];

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 12,
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.88rem',
        }}
      >
        <span>👔 HR INTERVIEW PANEL ({step + 1}/3)</span>
        <span>Buzzwords Landed: {hits}/3</span>
      </div>

      <div
        className="toy-card"
        style={{ padding: '22px 18px', marginBottom: 16, background: '#FFFFFF', textAlign: 'center' }}
      >
        <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🧐</div>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.18rem', lineHeight: 1.35 }}>
          {current.q}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {current.options.map((opt, idx) => (
          <button
            key={`${step}-${idx}`}
            className="toy-btn"
            onClick={() => pick(opt.good)}
            style={{
              width: '100%',
              padding: '16px 18px',
              fontSize: '0.98rem',
              background: '#FAF8F3',
              textAlign: 'left',
              justifyContent: 'flex-start',
            }}
          >
            💬 {opt.text}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * MINI-GAME #4 (AGE 28): SHAADI JOOTA CHUPAI HAGGLE BLITZ
 * ==========================================================================*/
const JootaChupaiGame: React.FC<{ onComplete: (o: MiniGameOutcome) => void }> = ({
  onComplete,
}) => {
  const [ransom, setRansom] = useState(51000);
  const [timeLeft, setTimeLeft] = useState(100);
  const ransomRef = useRef(51000);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishHaggle = (finalRansom: number) => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (finalRansom <= 5100) {
      sfx.playWin();
      onCompleteRef.current({
        emoji: '💎',
        headline: 'NEGOTIATED DOWN TO ₹5,100!! LEGEND!',
        response:
          'The Saalis applauded your bargaining skills! Your in-laws turned out to be ultra-wealthy too — huge wedding celebration!',
        delta: { wealth: 20, family: 16, joy: 18 },
        addTrait: 'Shaadi Negotiator',
      });
    } else if (finalRansom <= 21000) {
      sfx.playPop(740);
      onCompleteRef.current({
        emoji: '💍',
        headline: 'SETTLED AT ₹' + finalRansom.toLocaleString('en-IN') + ' — HAPPY SHAADI!',
        response:
          'Great Sangeet, unforgettable paneer tikka, and only mild damage to your wallet. Married life begins!',
        delta: { wealth: -4, family: 18, joy: 14 },
      });
    } else {
      sfx.playFail();
      onCompleteRef.current({
        emoji: '💸',
        headline: 'PAID FULL ₹' + finalRansom.toLocaleString('en-IN') + ' SHOE RANSOM!',
        response:
          'The Saalis ruthlessly emptied your UPI account! Everyone danced till 3 AM while you checked your bank SMS.',
        delta: { wealth: -16, family: 14, joy: 8 },
      });
    }
  };

  useEffect(() => {
    const start = performance.now();
    const dur = 5500;
    let rafId = 0;

    const tick = (now: number) => {
      if (doneRef.current) return;
      const pct = Math.max(0, 100 - ((now - start) / dur) * 100);
      setTimeLeft(pct);
      if (pct <= 0) {
        finishHaggle(ransomRef.current);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const tapBargain = () => {
    if (doneRef.current) return;
    const next = Math.max(5100, ransomRef.current - 4500);
    ransomRef.current = next;
    setRansom(next);
    sfx.playPop(520 + ((51000 - next) / 46000) * 380);
    if (next <= 5100) {
      finishHaggle(5100);
    }
  };

  const staySingle = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    sfx.playHorn();
    onCompleteRef.current({
      emoji: '😎',
      headline: 'SKIPPED SHAADI! SOLO FREEDOM UNLOCKED!',
      response:
        'You politely declined every rishta, saved ₹25 Lakh in wedding costs, and booked a solo trip to Japan instead!',
      delta: { wealth: 20, joy: 20, family: -14 },
      addTrait: 'Cool Unmarried Relative',
    });
  };

  const billionaireMatch = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    sfx.playWin();
    onCompleteRef.current({
      emoji: '💎',
      headline: 'MARRIED INTO A BILLIONAIRE DYNASTY!',
      response: 'Rihanna showed up to the Sangeet and your shoes were returned on a silver platter!',
      delta: {},
      endingId: 'ambani-shaadi',
    });
  };

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
      <div
        style={{
          height: 12,
          background: '#E4E4E7',
          border: '2px solid #18181B',
          borderRadius: 999,
          overflow: 'hidden',
          marginBottom: 16,
        }}
      >
        <div
          style={{
            width: `${timeLeft}%`,
            height: '100%',
            background: timeLeft < 30 ? '#EF4444' : '#10B981',
          }}
        />
      </div>

      <div className="toy-card" style={{ padding: '20px 16px', marginBottom: 16, background: '#FFFBEB' }}>
        <div style={{ fontSize: '3rem', lineHeight: 1, marginBottom: 6 }}>👞💃🏽</div>
        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#52525B' }}>
          SAALIS’ SHOE RANSOM DEMAND
        </div>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '2.5rem',
            color: ransom <= 10000 ? '#059669' : '#DC2626',
          }}
        >
          ₹{ransom.toLocaleString('en-IN')}
        </div>
        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#52525B' }}>
          Tap fast to bargain down to ₹5,100 before time runs out!
        </div>
      </div>

      <button
        className="toy-btn toy-btn-primary"
        onClick={tapBargain}
        style={{ width: '100%', padding: '16px', fontSize: '1.14rem', marginBottom: 12 }}
      >
        🙏 “BEHENJI ₹5,100 LELO!!” (TAP FAST!)
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <button
          className="toy-btn"
          onClick={staySingle}
          style={{ padding: '10px', fontSize: '0.82rem', background: '#E0F2FE' }}
        >
          😎 Skip Shaadi (Stay Single)
        </button>
        <button
          className="toy-btn"
          onClick={billionaireMatch}
          style={{ padding: '10px', fontSize: '0.82rem', background: '#EDE9FE' }}
        >
          ⚡ Marry Billionaire Heir
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
 * MINI-GAME #5 (AGE 42): SENSEX / GURGAON REAL ESTATE PEAK TIMING
 * ==========================================================================*/
const SensexTimingGame: React.FC<{ onComplete: (o: MiniGameOutcome) => void }> = ({
  onComplete,
}) => {
  const [val, setVal] = useState(50);
  const valRef = useRef(50);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (doneRef.current) return;
      const t = (now - start) / 1000;
      // Smooth bouncing wave between 8 and 96
      const next = 52 + Math.sin(t * 2.4) * 44;
      valRef.current = next;
      setVal(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const lockInvestment = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    const v = valRef.current;

    if (v >= 68 && v <= 95) {
      sfx.playWin();
      onCompleteRef.current({
        emoji: '📈',
        headline: 'TIMED THE BULL RUN! 10X MULTIBAGGER!!',
        response:
          'Your Gurgaon plot and Nifty index funds exploded 10x! Every uncle now asks you for Diwali stock picks.',
        delta: { wealth: 28, joy: 16, family: 12 },
        addTrait: 'Real Estate Baron',
      });
    } else if (v >= 42 && v < 68) {
      sfx.playPop(740);
      onCompleteRef.current({
        emoji: '🏦',
        headline: 'SAFE 12% RETURNS — PAPA APPROVES!',
        response:
          'Steady compounding! Not Lamborghinis overnight, but zero sleepless nights and rock-solid retirement security.',
        delta: { wealth: 14, joy: 8, health: 6 },
      });
    } else {
      sfx.playFail();
      onCompleteRef.current({
        emoji: '📉',
        headline: 'MARKET CRASH! CAUGHT THE FALLING KNIFE!',
        response:
          'You panic-sold at the exact bottom! Lost a chunk of savings, learned a painful financial lesson.',
        delta: { wealth: -18, joy: -10, health: -6 },
      });
    }
  };

  const trustChachaScheme = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    sfx.playFail();
    onCompleteRef.current({
      emoji: '📉',
      headline: 'TRUSTED CHACHA’S “DOUBLE IN 21 DAYS” SCHEME!',
      response: 'Chacha vanished to Goa with your PF money!',
      delta: {},
      endingId: 'chit-fund-ruin',
    });
  };

  const inBullPeak = val >= 68 && val <= 95;

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
      <div className="toy-card" style={{ padding: '20px 18px', marginBottom: 16, background: '#FFFFFF' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem', marginBottom: 12 }}>
          📊 TAP “LOCK PROFIT” INSIDE THE GREEN BULL ZONE (68–95%)!
        </div>

        {/* Horizontal Oscillating Market Meter */}
        <div
          style={{
            position: 'relative',
            height: 44,
            background: '#FEE2E2',
            border: '3px solid #18181B',
            borderRadius: 14,
            overflow: 'hidden',
            marginBottom: 10,
          }}
        >
          {/* Mid Safe Zone 42-68 */}
          <div
            style={{
              position: 'absolute',
              left: '42%',
              width: '26%',
              top: 0,
              bottom: 0,
              background: '#FEF3C7',
            }}
          />
          {/* Green Bull Peak 68-95 */}
          <div
            style={{
              position: 'absolute',
              left: '68%',
              width: '27%',
              top: 0,
              bottom: 0,
              background: '#34D399',
              borderLeft: '2.5px dashed #065F46',
              borderRight: '2.5px dashed #065F46',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.68rem',
              fontWeight: 800,
              color: '#064E3B',
            }}
          >
            BULL PEAK
          </div>

          {/* Moving Needle */}
          <div
            style={{
              position: 'absolute',
              left: `${val}%`,
              top: 0,
              bottom: 0,
              width: 8,
              marginLeft: -4,
              background: '#18181B',
              boxShadow: '0 0 0 2px #FFFFFF',
            }}
          />
        </div>

        <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.92rem' }}>
          SENSEX INDEX: {Math.round(val)}% {inBullPeak ? '🚀 PEAK NOW!!' : ''}
        </div>
      </div>

      <button
        className={`toy-btn ${inBullPeak ? 'toy-btn-success' : 'toy-btn-primary'}`}
        onPointerDown={(e) => {
          e.preventDefault();
          lockInvestment();
        }}
        style={{ width: '100%', padding: '16px', fontSize: '1.15rem', marginBottom: 12 }}
      >
        💰 LOCK INVESTMENT NOW!
      </button>

      <button
        className="toy-btn"
        onClick={trustChachaScheme}
        style={{ width: '100%', padding: '10px', fontSize: '0.84rem', background: '#FEE2E2' }}
      >
        ⚡ WILD: Invest All Savings In Chacha’s “21-Day Paisa Double” Scheme
      </button>
    </div>
  );
};

export const EmbeddedLifeMiniGame: React.FC<EmbeddedMiniGameProps> = ({
  type,
  onComplete,
}) => {
  switch (type) {
    case 'baby-destiny':
      return <BabyDestinyGame onComplete={onComplete} />;
    case 'board-exam':
      return <BoardExamGame onComplete={onComplete} />;
    case 'hr-interview':
      return <HrInterviewGame onComplete={onComplete} />;
    case 'joota-chupai':
      return <JootaChupaiGame onComplete={onComplete} />;
    case 'sensex-timing':
      return <SensexTimingGame onComplete={onComplete} />;
  }
};
