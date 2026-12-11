import React, { useEffect, useRef, useState } from 'react';
import { MicroGameProps } from '../types';
import { sfx } from '../audio/sfx';

const LOCK_THRESHOLD = 82;
const HOLD_REQUIRED_MS = 420;

export const TvSignalGame: React.FC<MicroGameProps> = ({
  onWin,
}) => {
  const [target] = useState(() => {
    const left = Math.random() < 0.5;
    return left ? 14 + Math.floor(Math.random() * 24) : 64 + Math.floor(Math.random() * 24);
  });
  const [angle, setAngle] = useState(50);
  const [slapped, setSlapped] = useState(false);
  const [lockProgress, setLockProgress] = useState(0);

  const angleRef = useRef(50);
  const doneRef = useRef(false);
  const onWinRef = useRef(onWin);
  onWinRef.current = onWin;

  const dist = Math.abs(angle - target);
  const clarity = Math.max(0, Math.min(100, Math.round(100 - dist * 2.5)));
  const isLocked = clarity >= LOCK_THRESHOLD;

  useEffect(() => {
    let holdMs = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (doneRef.current) return;
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      const d = Math.abs(angleRef.current - target);
      const c = Math.max(0, 100 - d * 2.5);
      if (c >= LOCK_THRESHOLD) {
        holdMs += dt;
        const pct = Math.min(100, (holdMs / HOLD_REQUIRED_MS) * 100);
        setLockProgress(pct);
        if (holdMs >= HOLD_REQUIRED_MS && !doneRef.current) {
          doneRef.current = true;
          sfx.playPop(920);
          onWinRef.current('HD Signal Locked! Sachin hits a SIX on the last ball! 🏏');
          return;
        }
      } else {
        holdMs = Math.max(0, holdMs - dt * 1.4);
        setLockProgress((holdMs / HOLD_REQUIRED_MS) * 100);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target]);

  const updateAngle = (val: number) => {
    if (doneRef.current) return;
    const clamped = Math.max(0, Math.min(100, val));
    angleRef.current = clamped;
    setAngle(clamped);
  };

  const handleSlapTv = () => {
    if (slapped || doneRef.current) return;
    setSlapped(true);
    sfx.playSlap();
    // Classic Indian TV slap magically nudges signal 75% closer to target!
    const nudged = Math.round(angleRef.current + (target - angleRef.current) * 0.75);
    updateAngle(nudged);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        updateAngle(angleRef.current - 4);
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        updateAngle(angleRef.current + 4);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const staticOpacity = Math.max(0, (100 - clarity) / 100);

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 18px 18px',
        background: '#F5F3FF',
      }}
    >
      {/* Signal Badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.86rem',
        }}
      >
        <span
          style={{
            background: isLocked ? '#10B981' : '#FFFFFF',
            color: isLocked ? '#FFFFFF' : '#18181B',
            border: '2px solid #18181B',
            borderRadius: 999,
            padding: '4px 12px',
          }}
        >
          📡 Signal: {clarity}% {isLocked ? '• HOLD STILL!!' : clarity > 55 ? '• GETTING CLEAR!' : ''}
        </span>
        {!slapped && (
          <button
            className="toy-btn toy-btn-primary"
            onClick={handleSlapTv}
            style={{ padding: '4px 11px', fontSize: '0.78rem', borderRadius: 10 }}
          >
            👋 Slap TV
          </button>
        )}
      </div>

      {/* Retro 90s CRT TV */}
      <div
        style={{
          width: '100%',
          maxWidth: 320,
          background: '#3F3F46',
          border: '3.5px solid #18181B',
          borderRadius: 22,
          padding: 14,
          boxShadow: '0 6px 0 #18181B',
          position: 'relative',
        }}
      >
        {/* Bunny Ears Antenna */}
        <div
          style={{
            position: 'absolute',
            top: -18,
            left: '50%',
            transform: `translateX(-50%) rotate(${(angle - 50) * 0.9}deg)`,
            fontSize: '1.1rem',
            fontWeight: 800,
            color: '#18181B',
            letterSpacing: -2,
          }}
        >
          ╲●╱
        </div>

        {/* CRT Screen */}
        <div
          style={{
            position: 'relative',
            height: 145,
            borderRadius: 14,
            border: '3px solid #18181B',
            background: 'linear-gradient(135deg, #065F46 0%, #10B981 100%)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
          }}
        >
          <div style={{ textAlign: 'center', filter: `blur(${(100 - clarity) * 0.06}px)` }}>
            <div
              style={{
                background: '#EF4444',
                borderRadius: 6,
                padding: '2px 8px',
                fontSize: '0.68rem',
                fontWeight: 800,
                display: 'inline-block',
                marginBottom: 6,
              }}
            >
              ● DD NATIONAL LIVE
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem' }}>
              🏏 IND vs PAK
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: '#FEF08A' }}>
              4 NEEDED OFF 1 BALL!
            </div>
          </div>

          {/* Static Snow Overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: staticOpacity,
              backgroundImage:
                'repeating-radial-gradient(circle at 0 0, #111 0, #e5e5e5 2px, #222 4px, #fff 5px)',
              backgroundSize: '12px 12px',
              pointerEvents: 'none',
            }}
          />

          {/* Lock Progress Bar */}
          {lockProgress > 0 && (
            <div
              style={{
                position: 'absolute',
                bottom: 8,
                left: 14,
                right: 14,
                height: 10,
                background: 'rgba(0,0,0,0.55)',
                borderRadius: 999,
                overflow: 'hidden',
                border: '1.5px solid #FFFFFF',
              }}
            >
              <div style={{ width: `${lockProgress}%`, height: '100%', background: '#FFB703' }} />
            </div>
          )}
        </div>

        {/* TV Brand */}
        <div
          style={{
            marginTop: 8,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#D4D4D8',
            fontSize: '0.72rem',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <span>ONIDA DEVIL 1998</span>
          <span>● ● ●</span>
        </div>
      </div>

      {/* Rooftop Antenna Slider */}
      <div style={{ width: '100%', maxWidth: 340 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '0.8rem',
            marginBottom: 6,
          }}
        >
          <span>⬅️ Turn Roof Antenna</span>
          <span>"Haan wahi ruko!!" ➡️</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={angle}
          aria-label="Roof antenna angle"
          onChange={(e) => {
            updateAngle(Number(e.target.value));
          }}
          className="desi-slider"
        />
      </div>
    </div>
  );
};
