import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  RotateCcw,
  Share2,
  Check,
  Trophy,
  Utensils,
} from 'lucide-react';
import { sfx } from '../../audio/sfx';

export interface ShaadiBuffetProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

interface BuffetDish {
  uid: number;
  slot: number;
  kind: 'good' | 'bad' | 'uncle';
  emoji: string;
  name: string;
  value: number;
  weight: number;
}

const GOOD_DISHES = [
  { emoji: '🍢', name: 'Paneer Tikka', value: 420, weight: 24 },
  { emoji: '🍮', name: 'Hot Gulab Jamun', value: 360, weight: 16 },
  { emoji: '🍛', name: 'Dal Makhani + Naan', value: 520, weight: 32 },
  { emoji: '🥟', name: 'Live Pani Puri', value: 320, weight: 15 },
  { emoji: '🍨', name: 'Matka Kulfi', value: 450, weight: 20 },
  { emoji: '🥟', name: 'Crispy Aloo Tikki', value: 380, weight: 22 },
];

const SHAGUN_PAID = 1100;

export const ShaadiBuffetApp: React.FC<ShaadiBuffetProps> = ({
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(25);
  const [bankedValue, setBankedValue] = useState(0);
  const [plateValue, setPlateValue] = useState(0);
  const [plateWeight, setPlateWeight] = useState(0);
  const [plateItems, setPlateItems] = useState<string[]>([]);
  const [slots, setSlots] = useState<BuffetDish[]>([]);
  const [toast, setToast] = useState('Stack Paneer Tikka & bank your plate before it snaps!');
  const [uncleStunSec, setUncleStunSec] = useState(0);
  const [bestProfit, setBestProfit] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('desi-fun-best-buffet') || '0');
    } catch {
      return 0;
    }
  });
  const [copied, setCopied] = useState(false);

  const uidRef = useRef(1);
  const phaseRef = useRef<'ready' | 'playing' | 'done'>('ready');
  const bankedRef = useRef(0);
  const plateValRef = useRef(0);
  const plateWeightRef = useRef(0);
  const bestRef = useRef(bestProfit);
  bestRef.current = bestProfit;

  const generateSlots = (): BuffetDish[] => {
    const out: BuffetDish[] = [];
    for (let s = 0; s < 6; s++) {
      const r = Math.random();
      if (r < 0.16) {
        out.push({
          uid: uidRef.current++,
          slot: s,
          kind: 'uncle',
          emoji: '👴🏽',
          name: 'Sharma Uncle!',
          value: 0,
          weight: 0,
        });
      } else if (r < 0.30) {
        out.push({
          uid: uidRef.current++,
          slot: s,
          kind: 'bad',
          emoji: '🥗',
          name: 'Soggy Salad',
          value: -150,
          weight: 28,
        });
      } else {
        const d = GOOD_DISHES[Math.floor(Math.random() * GOOD_DISHES.length)];
        out.push({
          uid: uidRef.current++,
          slot: s,
          kind: 'good',
          ...d,
        });
      }
    }
    return out;
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const secTimer = window.setInterval(() => {
      setUncleStunSec((u) => Math.max(0, u - 1));
      setTimeLeft((t) => {
        if (t <= 1) {
          // Auto-bank whatever is safely on plate at buzzer!
          const finalTotal = bankedRef.current + plateValRef.current;
          bankedRef.current = finalTotal;
          setBankedValue(finalTotal);
          phaseRef.current = 'done';
          setPhase('done');
          sfx.playWin();

          const profit = finalTotal - SHAGUN_PAID;
          if (profit > bestRef.current) {
            bestRef.current = profit;
            setBestProfit(profit);
            try {
              localStorage.setItem('desi-fun-best-buffet', String(profit));
            } catch {
              // ignore
            }
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const refreshTimer = window.setInterval(() => {
      setSlots(generateSlots());
    }, 2200);

    return () => {
      window.clearInterval(secTimer);
      window.clearInterval(refreshTimer);
    };
  }, [phase]);

  const startBuffet = () => {
    sfx.playClick();
    phaseRef.current = 'playing';
    bankedRef.current = 0;
    plateValRef.current = 0;
    plateWeightRef.current = 0;
    setBankedValue(0);
    setPlateValue(0);
    setPlateWeight(0);
    setPlateItems([]);
    setTimeLeft(25);
    setUncleStunSec(0);
    setCopied(false);
    setToast('Recover your ₹1,100 Shagun envelope! Watch the flimsy thermocol plate!');
    setSlots(generateSlots());
    setPhase('playing');
  };

  const handlePickDish = (dish: BuffetDish) => {
    if (phaseRef.current !== 'playing' || uncleStunSec > 0) return;

    if (dish.kind === 'uncle') {
      sfx.playFail();
      setUncleStunSec(2);
      setToast('👴🏽 TRAPPED BY UNCLE! “Beta shaadi kab?!” (Stunned 2s!)');
      return;
    }

    const nextWeight = plateWeightRef.current + dish.weight;
    const nextVal = Math.max(0, plateValRef.current + dish.value);

    if (nextWeight > 100) {
      sfx.playSlap();
      plateWeightRef.current = 0;
      plateValRef.current = 0;
      setPlateWeight(0);
      setPlateValue(0);
      setPlateItems([]);
      setToast('💥 THERMOCOL PLATE SNAPPED!! Lost unbanked food! Eat earlier next time!');
      return;
    }

    plateWeightRef.current = nextWeight;
    plateValRef.current = nextVal;
    setPlateWeight(nextWeight);
    setPlateValue(nextVal);
    setPlateItems((prev) => [...prev, dish.emoji]);

    if (dish.kind === 'bad') {
      sfx.playSlap();
      setToast('🥗 Why did you take Salad at a Shaadi?! (-₹150 value!)');
    } else {
      sfx.playPop(600 + nextWeight * 3);
      setToast(`+${dish.emoji} ${dish.name} (₹${dish.value}) stacked!`);
    }

    // Replace tapped slot immediately
    setSlots((prev) =>
      prev.map((s) => {
        if (s.uid !== dish.uid) return s;
        const d = GOOD_DISHES[Math.floor(Math.random() * GOOD_DISHES.length)];
        return { uid: uidRef.current++, slot: s.slot, kind: 'good', ...d };
      })
    );
  };

  const handleEatAndBank = () => {
    if (phaseRef.current !== 'playing' || plateValRef.current <= 0 || uncleStunSec > 0) return;
    sfx.playWin();
    const added = plateValRef.current;
    bankedRef.current += added;
    plateValRef.current = 0;
    plateWeightRef.current = 0;
    setBankedValue(bankedRef.current);
    setPlateValue(0);
    setPlateWeight(0);
    setPlateItems([]);
    setToast(`🍽️ DEVOURED! Banked ₹${added.toLocaleString('en-IN')}! Grab a fresh plate!`);
  };

  const netProfit = bankedValue - SHAGUN_PAID;

  const handleCopy = async () => {
    const text = [
      `🍛 desi.fun — Shaadi Buffet Speedrun`,
      `Food Eaten: ₹${bankedValue.toLocaleString('en-IN')} | Shagun Paid: ₹${SHAGUN_PAID.toLocaleString('en-IN')}`,
      `Net ROI: ${netProfit >= 0 ? `+₹${netProfit.toLocaleString('en-IN')} PAISA VASOOL!` : `-₹${Math.abs(netProfit).toLocaleString('en-IN')} LOSS 😭`}`,
      `Recover your Shagun at desi.fun`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    sfx.playPop(820);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="bg-dots" style={{ minHeight: '100vh', paddingBottom: 48 }}>
      <header
        style={{
          background: '#FAF8F3',
          borderBottom: '2.5px solid #18181B',
          position: 'sticky',
          top: 0,
          zIndex: 30,
        }}
      >
        <div
          className="container"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 62 }}
        >
          <button
            className="toy-btn"
            onClick={() => {
              sfx.playClick();
              onBackHome();
            }}
            style={{ padding: '7px 14px', fontSize: '0.88rem', borderRadius: 11 }}
          >
            <ArrowLeft size={16} />
            desi.fun
          </button>

          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem' }}>
            🍛 Shaadi Buffet Speedrun
          </div>

          <button
            className="toy-btn"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            style={{ padding: '7px 11px', borderRadius: 11 }}
          >
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
        </div>
      </header>

      <main className="container" style={{ paddingTop: 18 }}>
        <div className="stage-frame" style={{ maxWidth: 560 }}>
          {/* HUD */}
          <div
            style={{
              background: '#18181B',
              color: '#FFFFFF',
              padding: '11px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '0.9rem',
            }}
          >
            <span style={{ color: '#34D399' }}>EATEN: ₹{bankedValue.toLocaleString('en-IN')}</span>
            <span style={{ color: timeLeft <= 5 ? '#EF4444' : '#FFB703', fontFamily: 'var(--font-mono)' }}>
              ⏱️ {timeLeft}s
            </span>
            <span style={{ fontSize: '0.78rem', color: '#D4D4D8' }}>Shagun: ₹{SHAGUN_PAID}</span>
          </div>

          <div style={{ padding: '18px 16px', background: '#FFFBEB' }}>
            {phase === 'ready' && (
              <div style={{ textAlign: 'center', padding: '16px 8px' }}>
                <div style={{ fontSize: '3.8rem', lineHeight: 1, marginBottom: 10 }} className="animate-float">
                  🍢🍮🍛
                </div>
                <h1 style={{ margin: '0 0 10px', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.9rem' }}>
                  Recover Your ₹1,100 Shagun!
                </h1>
                <p style={{ margin: '0 auto 18px', maxWidth: 400, fontWeight: 600, color: '#52525B', fontSize: '0.94rem' }}>
                  Stack high-value Paneer Tikka, Dal Makhani &amp; Gulab Jamun onto your flimsy thermocol plate — hit <strong>EAT &amp; BANK</strong> before it snaps at 100%, and dodge Sharma Uncle!
                </p>
                {bestProfit > 0 && (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      background: '#DCFCE7',
                      border: '2px solid #18181B',
                      borderRadius: 999,
                      padding: '5px 14px',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      marginBottom: 16,
                    }}
                  >
                    <Trophy size={15} color="#059669" />
                    Best Net Profit: +₹{bestProfit.toLocaleString('en-IN')}
                  </div>
                )}
                <div>
                  <button
                    className="toy-btn toy-btn-primary"
                    onClick={startBuffet}
                    style={{ width: '100%', maxWidth: 320, padding: '16px', fontSize: '1.12rem' }}
                  >
                    🍽️ ATTACK THE BUFFET!
                  </button>
                </div>
              </div>
            )}

            {phase === 'playing' && (
              <>
                <div
                  style={{
                    background: uncleStunSec > 0 ? '#FEE2E2' : '#FFFFFF',
                    border: '2px solid #18181B',
                    borderRadius: 12,
                    padding: '8px 12px',
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    textAlign: 'center',
                    marginBottom: 12,
                  }}
                >
                  {toast}
                </div>

                {/* 3x2 Buffet Counter Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 9, marginBottom: 14 }}>
                  {slots.map((dish) => (
                    <button
                      key={`dish-${dish.uid}`}
                      onClick={() => handlePickDish(dish)}
                      disabled={uncleStunSec > 0}
                      className="toy-card"
                      style={{
                        padding: '10px 6px',
                        borderRadius: 14,
                        background:
                          dish.kind === 'uncle'
                            ? '#FEE2E2'
                            : dish.kind === 'bad'
                            ? '#F4F4F5'
                            : '#FFFFFF',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 3,
                        opacity: uncleStunSec > 0 ? 0.55 : 1,
                      }}
                    >
                      <span style={{ fontSize: '1.9rem', lineHeight: 1 }}>{dish.emoji}</span>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.74rem', lineHeight: 1.15 }}>
                        {dish.name}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          color: dish.kind === 'good' ? '#059669' : '#DC2626',
                        }}
                      >
                        {dish.kind === 'uncle'
                          ? 'AVOID!'
                          : dish.value > 0
                          ? `+₹${dish.value}`
                          : `-₹${Math.abs(dish.value)}`}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Thermocol Plate Load Meter */}
                <div
                  style={{
                    background: '#FFFFFF',
                    border: '2.5px solid #18181B',
                    borderRadius: 16,
                    padding: '12px 14px',
                    marginBottom: 12,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 800, marginBottom: 6 }}>
                    <span>🍽️ Plate: {plateItems.join(' ') || 'Empty'} (₹{plateValue})</span>
                    <span style={{ color: plateWeight >= 75 ? '#DC2626' : '#18181B' }}>
                      Bend: {plateWeight}% / 100%
                    </span>
                  </div>
                  <div
                    style={{
                      height: 14,
                      background: '#E4E4E7',
                      border: '2px solid #18181B',
                      borderRadius: 999,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${plateWeight}%`,
                        height: '100%',
                        background: plateWeight >= 75 ? '#EF4444' : plateWeight >= 50 ? '#F59E0B' : '#10B981',
                        transition: 'width 0.12s',
                      }}
                    />
                  </div>
                </div>

                <button
                  className="toy-btn toy-btn-success"
                  disabled={plateValue <= 0 || uncleStunSec > 0}
                  onClick={handleEatAndBank}
                  style={{ width: '100%', padding: '15px', fontSize: '1.08rem' }}
                >
                  <Utensils size={19} />
                  EAT &amp; BANK PLATE (+₹{plateValue})
                </button>
              </>
            )}

            {phase === 'done' && (
              <div className="animate-pop" style={{ textAlign: 'center', padding: '10px 4px' }}>
                <div style={{ fontSize: '3.8rem', lineHeight: 1, marginBottom: 8 }}>
                  {netProfit >= 1500 ? '👑' : netProfit >= 0 ? '😋' : '😭'}
                </div>
                <h2
                  style={{
                    margin: '0 0 8px',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: '1.8rem',
                    color: netProfit >= 0 ? '#059669' : '#DC2626',
                  }}
                >
                  {netProfit >= 0
                    ? `PAISA VASOOL! +₹${netProfit.toLocaleString('en-IN')} PROFIT`
                    : `SHAGUN LOSS! -₹${Math.abs(netProfit).toLocaleString('en-IN')}`}
                </h2>
                <p style={{ margin: '0 auto 16px', maxWidth: 380, fontWeight: 600, color: '#52525B' }}>
                  You devoured <strong>₹{bankedValue.toLocaleString('en-IN')}</strong> worth of shaadi food against your ₹{SHAGUN_PAID} Shagun envelope!
                </p>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="toy-btn toy-btn-blue" onClick={handleCopy}>
                    {copied ? <Check size={17} /> : <Share2 size={17} />}
                    {copied ? 'ROI Copied!' : 'Copy Buffet ROI'}
                  </button>
                  <button className="toy-btn toy-btn-primary" onClick={startBuffet}>
                    <RotateCcw size={17} />
                    Second Round!
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ShaadiBuffetApp;
