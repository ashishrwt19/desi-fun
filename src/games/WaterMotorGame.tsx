import React, { useEffect, useRef, useState } from 'react';
import { MicroGameProps } from '../types';
import { sfx } from '../audio/sfx';

const MIN_GREEN_PCT = 75;

export const WaterMotorGame: React.FC<MicroGameProps> = ({
  speedMultiplier,
  onWin,
  onFail,
}) => {
  const [level, setLevel] = useState(12);
  const [motorOn, setMotorOn] = useState(true);

  const levelRef = useRef(12);
  const doneRef = useRef(false);
  const mountedAtRef = useRef(performance.now());
  const onWinRef = useRef(onWin);
  const onFailRef = useRef(onFail);
  onWinRef.current = onWin;
  onFailRef.current = onFail;

  useEffect(() => {
    mountedAtRef.current = performance.now();
    const start = performance.now();
    // Smooth fill from 12% to 101% in ~2.8–3.4s / speedMultiplier
    const fillDuration = (2800 + Math.random() * 650) / speedMultiplier;
    let rafId = 0;

    const tick = (now: number) => {
      if (doneRef.current) return;
      const elapsed = now - start;
      const next = 12 + (elapsed / fillDuration) * 90;
      levelRef.current = next;
      setLevel(next);

      if (next >= 101 && !doneRef.current) {
        doneRef.current = true;
        sfx.playSlap();
        onFailRef.current('PAANI GIR RAHA HAI!! Tank overflowed & Uncle complained!');
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [speedMultiplier]);

  const handleFlipOff = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setMotorOn(false);
    const pct = Math.min(100, Math.round(levelRef.current));

    if (pct < MIN_GREEN_PCT) {
      onFailRef.current(`Only ${pct}% full! Mummy: "Subah nahaoge kaise?!"`);
    } else {
      sfx.playPop(860);
      onWinRef.current(`${pct}% tank perfection! Zero water wasted!`);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (performance.now() - mountedAtRef.current < 180) return;
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        handleFlipOff();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const displayPct = Math.min(100, Math.round(level));
  const inZone = displayPct >= MIN_GREEN_PCT && level <= 100;

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 18px 20px',
        background: '#F0F9FF',
      }}
    >
      {/* Status */}
      <div
        className={inZone ? 'animate-pulse-fast' : ''}
        style={{
          background: inZone ? '#10B981' : '#FFFFFF',
          color: inZone ? '#FFFFFF' : '#18181B',
          border: '2.5px solid #18181B',
          borderRadius: 999,
          padding: '6px 16px',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.92rem',
          boxShadow: '0 3px 0 #18181B',
        }}
      >
        {inZone ? '✅ GREEN ZONE! FLIP MCB OFF NOW!' : `💧 Filling Sintex Tank: ${displayPct}%`}
      </div>

      {/* Rooftop Sintex Tank Visual */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div
          style={{
            position: 'relative',
            width: 158,
            height: 185,
            borderRadius: '18px 18px 12px 12px',
            border: '4px solid #18181B',
            background: '#27272A',
            overflow: 'hidden',
            boxShadow: '0 6px 0 #18181B',
          }}
        >
          {/* Green Sweet Spot Zone (75% - 100%) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '25%',
              background: 'rgba(16, 185, 129, 0.34)',
              borderBottom: '3px dashed #34D399',
              zIndex: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '0.72rem',
              color: '#A7F3D0',
            }}
          >
            STOP HERE (75–100%)
          </div>

          {/* Water Fill */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: `${Math.min(100, level)}%`,
              background: inZone
                ? 'linear-gradient(180deg, #34D399 0%, #0EA5E9 100%)'
                : 'linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)',
              borderTop: '4px solid #BAE6FD',
            }}
          />

          {/* Tank Brand */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 4,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                background: 'rgba(24,24,27,0.78)',
                color: '#FFB703',
                border: '2px solid #FFB703',
                borderRadius: 8,
                padding: '3px 10px',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '0.88rem',
                letterSpacing: '0.06em',
              }}
            >
              SINTEX • {displayPct}%
            </div>
          </div>
        </div>

        {/* Side MCB Box Graphic */}
        <div
          style={{
            width: 82,
            background: '#E4E4E7',
            border: '3px solid #18181B',
            borderRadius: 14,
            padding: '12px 8px',
            textAlign: 'center',
            boxShadow: '0 4px 0 #18181B',
          }}
        >
          <div style={{ fontSize: '0.68rem', fontWeight: 800, marginBottom: 8 }}>MOTOR MCB</div>
          <div
            style={{
              width: 36,
              height: 54,
              margin: '0 auto',
              borderRadius: 8,
              background: '#18181B',
              padding: 4,
              display: 'flex',
              alignItems: motorOn ? 'flex-start' : 'flex-end',
            }}
          >
            <div
              style={{
                width: '100%',
                height: 24,
                borderRadius: 5,
                background: motorOn ? '#EF4444' : '#10B981',
                color: '#FFFFFF',
                fontSize: '0.65rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {motorOn ? 'ON' : 'OFF'}
            </div>
          </div>
        </div>
      </div>

      {/* Big MCB Flip Button */}
      <button
        className={`toy-btn ${inZone ? 'toy-btn-success animate-pulse-fast' : 'toy-btn-danger'}`}
        onClick={handleFlipOff}
        style={{
          width: '100%',
          maxWidth: 320,
          padding: '16px 24px',
          fontSize: '1.12rem',
        }}
      >
        ⚡ MOTOR BAND KARO! (SPACE)
      </button>
    </div>
  );
};
