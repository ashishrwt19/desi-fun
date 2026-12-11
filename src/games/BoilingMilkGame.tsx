import React, { useEffect, useRef, useState } from 'react';
import { MicroGameProps } from '../types';
import { sfx } from '../audio/sfx';

export const BoilingMilkGame: React.FC<MicroGameProps> = ({
  speedMultiplier,
  onWin,
  onFail,
}) => {
  const [phase, setPhase] = useState<'simmer' | 'boiling' | 'done'>('simmer');
  const [foamLevel, setFoamLevel] = useState(18);
  const [tempC, setTempC] = useState(55);

  const doneRef = useRef(false);
  const phaseRef = useRef<'simmer' | 'boiling' | 'done'>('simmer');
  const mountedAtRef = useRef(performance.now());
  const onWinRef = useRef(onWin);
  const onFailRef = useRef(onFail);
  onWinRef.current = onWin;
  onFailRef.current = onFail;

  useEffect(() => {
    mountedAtRef.current = performance.now();
    const waitMs = (1100 + Math.random() * 1300) / speedMultiplier;
    const startTime = performance.now();
    const boilRiseDuration = 1450 / speedMultiplier;
    let rafId = 0;
    let boilStartedAt = 0;

    const tick = (now: number) => {
      if (doneRef.current) return;
      const elapsed = now - startTime;

      if (elapsed < waitMs) {
        const progress = elapsed / waitMs;
        const wiggle = 18 + Math.sin(elapsed / 110) * 3 + progress * 16;
        setFoamLevel(wiggle);
        setTempC(Math.min(99, Math.round(55 + progress * 44)));
      } else {
        if (phaseRef.current === 'simmer') {
          phaseRef.current = 'boiling';
          boilStartedAt = now;
          setPhase('boiling');
          setTempC(100);
          sfx.playBeep(780, 0.09);
        }
        const boilElapsed = now - boilStartedAt;
        const progress = Math.min(1, boilElapsed / boilRiseDuration);
        const eased = Math.pow(progress, 1.3);
        const level = 34 + eased * 70;
        setFoamLevel(level);

        if (level >= 100 && !doneRef.current) {
          doneRef.current = true;
          phaseRef.current = 'done';
          setPhase('done');
          sfx.playSlap();
          onFailRef.current('UBAL GAYA DOODH! Now scrape the burnt patila for 2 hours.');
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [speedMultiplier]);

  const handleTurnOff = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    const current = phaseRef.current;
    phaseRef.current = 'done';
    setPhase('done');

    if (current === 'simmer') {
      onFailRef.current('Kachha doodh! Mummy says it didn’t even boil yet!');
    } else {
      sfx.playPop(820);
      onWinRef.current('Saved the milk! Zero burnt patila & Mummy is proud!');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (performance.now() - mountedAtRef.current < 180) return;
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        handleTurnOff();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isBoiling = phase === 'boiling';

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 18px 20px',
        background: isBoiling ? '#FFF1F2' : '#FFFBEB',
        transition: 'background-color 0.15s ease',
      }}
    >
      {/* Status Banner */}
      <div
        className={isBoiling ? 'animate-pulse-fast' : ''}
        style={{
          background: isBoiling ? '#EF4444' : '#FFFFFF',
          color: isBoiling ? '#FFFFFF' : '#18181B',
          border: '2.5px solid #18181B',
          borderRadius: 999,
          padding: '6px 16px',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.9rem',
          boxShadow: '0 3px 0 #18181B',
          textAlign: 'center',
        }}
      >
        {isBoiling
          ? '🚨 100°C BOILING!! TURN OFF GAS NOW!!'
          : `⏳ Warming up (${tempC}°C)... wait for 100°C!`}
      </div>

      {/* Patila & Stove Scene */}
      <div
        style={{
          position: 'relative',
          width: 220,
          height: 200,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        {isBoiling && (
          <div
            style={{
              position: 'absolute',
              top: 4,
              fontSize: '1.35rem',
              fontWeight: 800,
              color: '#EF4444',
              fontFamily: 'var(--font-display)',
            }}
          >
            🫧 FSSSSHHHH!! 🫧
          </div>
        )}

        {/* Steel Patila Cutaway */}
        <div
          style={{
            position: 'relative',
            width: 170,
            height: 132,
            borderRadius: '8px 8px 26px 26px',
            border: '4px solid #18181B',
            background: '#E4E4E7',
            overflow: 'hidden',
            marginBottom: 26,
            boxShadow: 'inset 8px 0 0 rgba(255,255,255,0.5), inset -8px 0 0 rgba(0,0,0,0.08)',
          }}
        >
          {/* Danger Rim Line */}
          <div
            style={{
              position: 'absolute',
              top: 12,
              left: 0,
              right: 0,
              borderTop: '2.5px dashed #EF4444',
              zIndex: 3,
            }}
          />

          {/* Rising Milk Foam */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: `${Math.min(105, foamLevel)}%`,
              background: isBoiling
                ? 'linear-gradient(180deg, #FFFFFF 0%, #FEF3C7 100%)'
                : '#FFFDF7',
              borderTop: '4px solid #FDE68A',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: -10 }}>
              {[0, 1, 2, 3, 4].map((b) => (
                <div
                  key={b}
                  style={{
                    width: 28,
                    height: 18,
                    borderRadius: '50%',
                    background: '#FFFFFF',
                    border: '2px solid #FDE68A',
                  }}
                />
              ))}
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: 10,
              left: '50%',
              transform: 'translateX(-50%)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: '#52525B',
              background: 'rgba(255,255,255,0.82)',
              padding: '2px 8px',
              borderRadius: 6,
              whiteSpace: 'nowrap',
            }}
          >
            AMUL GOLD • {tempC}°C
          </div>
        </div>

        {/* Blue Gas Flames */}
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            display: 'flex',
            gap: 10,
            alignItems: 'flex-end',
          }}
        >
          {[0, 1, 2, 3, 4].map((f) => (
            <div
              key={f}
              style={{
                width: 14,
                height: isBoiling ? 24 : 16,
                background: 'linear-gradient(180deg, #60A5FA 0%, #2563EB 100%)',
                borderRadius: '50% 50% 20% 20%',
                border: '1.5px solid #1E3A8A',
                animation: 'flameFlicker 0.18s ease-in-out infinite',
                animationDelay: `${f * 0.04}s`,
              }}
            />
          ))}
        </div>

        {/* Stove Grate */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            width: 205,
            height: 10,
            background: '#27272A',
            borderRadius: 6,
            border: '2px solid #18181B',
          }}
        />
      </div>

      {/* Big Tactile Gas Knob Button */}
      <button
        className={`toy-btn ${isBoiling ? 'toy-btn-danger animate-pulse-fast' : 'toy-btn-dark'}`}
        onClick={handleTurnOff}
        style={{
          width: '100%',
          maxWidth: 320,
          padding: '16px 24px',
          fontSize: '1.12rem',
        }}
      >
        🔥 TURN OFF GAS! (SPACE)
      </button>
    </div>
  );
};
