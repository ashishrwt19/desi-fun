import React, { useEffect, useRef, useState } from 'react';
import { MicroGameProps } from '../types';
import { sfx } from '../audio/sfx';

interface ChappalWave {
  id: number;
  lanes: number[];
  y: number;
  telegraphing: boolean;
}

export const ChappalDodgeGame: React.FC<MicroGameProps> = ({
  speedMultiplier,
  onWin,
  onFail,
}) => {
  const [playerLane, setPlayerLane] = useState(1);
  const playerLaneRef = useRef(1);
  const [wave, setWave] = useState<ChappalWave>({ id: 1, lanes: [1], y: -12, telegraphing: true });
  const [wavesCleared, setWavesCleared] = useState(0);

  const doneRef = useRef(false);
  const onWinRef = useRef(onWin);
  const onFailRef = useRef(onFail);
  onWinRef.current = onWin;
  onFailRef.current = onFail;

  const TOTAL_WAVES = 3;

  const moveLane = (lane: number) => {
    if (doneRef.current) return;
    const clamped = Math.max(0, Math.min(2, lane));
    if (clamped !== playerLaneRef.current) {
      sfx.playClick();
    }
    playerLaneRef.current = clamped;
    setPlayerLane(clamped);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveLane(playerLaneRef.current - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveLane(playerLaneRef.current + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const makeWaveLanes = (waveIdx: number): number[] => {
      const target = playerLaneRef.current;
      const others = [0, 1, 2].filter((l) => l !== target);
      if (waveIdx >= 1) {
        const extra = others[Math.floor(Math.random() * others.length)];
        return [target, extra];
      }
      return [target];
    };

    const telegraphMs = 240 / speedMultiplier;
    const fallMs = 1150 / speedMultiplier;
    let currentWaveIdx = 0;
    let currentLanes = makeWaveLanes(0);
    let waveStart = performance.now();
    let whooshed = false;
    let rafId = 0;

    const tick = (now: number) => {
      if (doneRef.current) return;
      const elapsed = now - waveStart;

      if (elapsed < telegraphMs) {
        setWave({ id: currentWaveIdx + 1, lanes: currentLanes, y: -12, telegraphing: true });
      } else {
        if (!whooshed) {
          whooshed = true;
          sfx.playWhoosh();
        }
        const fallElapsed = elapsed - telegraphMs;
        const progress = fallElapsed / fallMs;
        const y = -6 + progress * 116;

        setWave({ id: currentWaveIdx + 1, lanes: currentLanes, y, telegraphing: false });

        // Collision check when chappal passes through player zone
        if (y >= 74 && y <= 92 && currentLanes.includes(playerLaneRef.current)) {
          doneRef.current = true;
          sfx.playSlap();
          onFailRef.current('BULLSEYE! Mummy’s Paragon Hawai Chappal never misses!');
          return;
        }

        if (progress >= 1) {
          currentWaveIdx += 1;
          setWavesCleared(currentWaveIdx);
          if (currentWaveIdx >= TOTAL_WAVES) {
            doneRef.current = true;
            onWinRef.current('Matrix-level reflexes! Dodged every Paragon missile!');
            return;
          }
          currentLanes = makeWaveLanes(currentWaveIdx);
          waveStart = now;
          whooshed = false;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [speedMultiplier]);

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '14px 16px 16px',
        background: '#EEF2FF',
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.88rem',
        }}
      >
        <span>👩🏽 Mummy’s Aim: HEAT-SEEKING</span>
        <span
          style={{
            background: '#FFFFFF',
            border: '2px solid #18181B',
            borderRadius: 999,
            padding: '2px 10px',
          }}
        >
          Dodged: {wavesCleared}/{TOTAL_WAVES}
        </span>
      </div>

      {/* 3-Lane Arena (Tap any lane directly!) */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          margin: '10px 0',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
          background: '#FFFFFF',
          border: '2.5px solid #18181B',
          borderRadius: 18,
          padding: 8,
          overflow: 'hidden',
          minHeight: 220,
        }}
      >
        {[0, 1, 2].map((lane) => {
          const isDanger = wave.lanes.includes(lane);
          const isPlayer = playerLane === lane;
          return (
            <div
              key={lane}
              onClick={() => moveLane(lane)}
              style={{
                position: 'relative',
                borderRadius: 12,
                background: isDanger
                  ? 'rgba(239, 68, 68, 0.14)'
                  : isPlayer
                  ? 'rgba(16, 185, 129, 0.14)'
                  : '#F4F4F5',
                border: isPlayer ? '2.5px solid #18181B' : '2px dashed #D4D4D8',
                cursor: 'pointer',
                transition: 'background 0.1s',
              }}
            >
              {/* Telegraph danger icon at top */}
              {isDanger && (wave.telegraphing || wave.y < 25) && (
                <div
                  style={{
                    position: 'absolute',
                    top: 6,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    color: '#DC2626',
                    fontFamily: 'var(--font-display)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  ⚠️ INCOMING
                </div>
              )}

              {/* Spinning Flying Chappal */}
              {isDanger && !wave.telegraphing && (
                <div
                  className="animate-chappal"
                  style={{
                    position: 'absolute',
                    top: `${wave.y}%`,
                    left: '50%',
                    marginLeft: -22,
                    marginTop: -22,
                    width: 44,
                    height: 44,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.2rem',
                    pointerEvents: 'none',
                  }}
                >
                  🩴
                </div>
              )}

              {/* Player Avatar at Bottom */}
              {isPlayer && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 10,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    textAlign: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <div style={{ fontSize: '2.1rem', lineHeight: 1 }}>😅</div>
                  <div
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-display)',
                      background: '#FFB703',
                      border: '1.5px solid #18181B',
                      borderRadius: 6,
                      padding: '1px 6px',
                      marginTop: 2,
                    }}
                  >
                    YOU
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tactile Lane Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <button
          className="toy-btn toy-btn-blue"
          onClick={() => moveLane(playerLaneRef.current - 1)}
          style={{ padding: '12px' }}
        >
          ⬅️ LEFT
        </button>
        <button
          className="toy-btn toy-btn-blue"
          onClick={() => moveLane(playerLaneRef.current + 1)}
          style={{ padding: '12px' }}
        >
          RIGHT ➡️
        </button>
      </div>
    </div>
  );
};
