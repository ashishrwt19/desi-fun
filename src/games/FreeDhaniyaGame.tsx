import React, { useEffect, useRef, useState } from 'react';
import { MicroGameProps } from '../types';
import { sfx } from '../audio/sfx';

function getSabziwalaQuote(pct: number): string {
  if (pct < 22) return '"₹20 extra lagega bhaiya/didi!"';
  if (pct < 48) return '"Are tamatar ₹100 kilo hai, free kaise doon?!"';
  if (pct < 74) return '"Accha 2 hari mirchi lelo bas..."';
  if (pct < 98) return '"THEEK HAI thoda sa daal raha hoon..."';
  return '"LE JAO!! AB JAAN BAKSH DO!! 🌿"';
}

export const FreeDhaniyaGame: React.FC<MicroGameProps> = ({
  speedMultiplier,
  onWin,
}) => {
  const [persuasion, setPersuasion] = useState(10);
  const [shakeTick, setShakeTick] = useState(0);

  const persuasionRef = useRef(10);
  const doneRef = useRef(false);
  const onWinRef = useRef(onWin);
  onWinRef.current = onWin;

  // Gentle resistance decay so player keeps tapping
  useEffect(() => {
    const interval = setInterval(() => {
      if (doneRef.current) return;
      const next = Math.max(4, persuasionRef.current - 0.8 * speedMultiplier);
      persuasionRef.current = next;
      setPersuasion(next);
    }, 100);
    return () => clearInterval(interval);
  }, [speedMultiplier]);

  const handleHaggle = () => {
    if (doneRef.current) return;
    const next = Math.min(100, persuasionRef.current + 12);
    persuasionRef.current = next;
    setPersuasion(next);
    setShakeTick((t) => t + 1);
    sfx.playPop(480 + next * 3);

    if (next >= 100) {
      doneRef.current = true;
      onWinRef.current('Secured FREE Dhaniya + 4 Hari Mirchi! Legendary bargaining!');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        handleHaggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 18px 20px',
        background: '#ECFDF5',
      }}
    >
      {/* Speech Bubble */}
      <div
        key={Math.floor(persuasion / 25)}
        className="animate-pop"
        style={{
          background: '#FFFFFF',
          border: '2.5px solid #18181B',
          borderRadius: 16,
          padding: '10px 16px',
          boxShadow: '0 4px 0 #18181B',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.96rem',
          textAlign: 'center',
          maxWidth: 360,
        }}
      >
        {getSabziwalaQuote(persuasion)}
      </div>

      {/* Sabziwala Cart Visual */}
      <div style={{ textAlign: 'center', position: 'relative' }}>
        <div
          style={{
            fontSize: '3.6rem',
            lineHeight: 1,
            transform: shakeTick % 2 === 0 ? 'rotate(-3deg)' : 'rotate(3deg)',
            transition: 'transform 0.06s',
          }}
        >
          👨🏽‍🌾
        </div>
        <div
          style={{
            marginTop: 6,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            background: '#FEF3C7',
            border: '2.5px solid #18181B',
            borderRadius: 14,
            padding: '8px 16px',
            boxShadow: '0 4px 0 #18181B',
            fontSize: '1.5rem',
          }}
        >
          <span>🍅</span>
          <span>🧅</span>
          <span>🌶️</span>
          <span
            style={{
              background: '#10B981',
              border: '2px solid #18181B',
              borderRadius: 10,
              padding: '2px 8px',
              transform: `scale(${1 + (persuasion / 100) * 0.28})`,
              transition: 'transform 0.08s',
            }}
          >
            🌿
          </span>
        </div>
      </div>

      {/* Persuasion Meter */}
      <div style={{ width: '100%', maxWidth: 340 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '0.82rem',
            marginBottom: 5,
          }}
        >
          <span>Bhaiya’s Guilt Meter</span>
          <span>{Math.round(persuasion)}%</span>
        </div>
        <div
          style={{
            height: 20,
            background: '#FFFFFF',
            border: '2.5px solid #18181B',
            borderRadius: 999,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${persuasion}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #F59E0B, #10B981)',
              transition: 'width 0.06s linear',
            }}
          />
        </div>
      </div>

      {/* Mash Button */}
      <button
        className="toy-btn toy-btn-success"
        onClick={handleHaggle}
        style={{
          width: '100%',
          maxWidth: 340,
          padding: '16px 20px',
          fontSize: '1.05rem',
        }}
      >
        🌿 BHAIYA FREE DHANIYA DO!! (TAP FAST)
      </button>
    </div>
  );
};
