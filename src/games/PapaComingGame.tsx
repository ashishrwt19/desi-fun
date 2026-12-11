import React, { useEffect, useRef, useState } from 'react';
import { MicroGameProps } from '../types';
import { sfx } from '../audio/sfx';

interface Distraction {
  id: number;
  badEmoji: string;
  badTitle: string;
  badSub: string;
  goodEmoji: string;
  goodTitle: string;
  bg: string;
}

const ITEMS: Distraction[] = [
  {
    id: 1,
    badEmoji: '🎮',
    badTitle: 'GTA Vice City',
    badSub: 'Tap to ALT+TAB!',
    goodEmoji: '📘',
    goodTitle: 'NCERT Physics PDF',
    bg: '#DBEAFE',
  },
  {
    id: 2,
    badEmoji: '📱',
    badTitle: 'Insta Reels (Full Vol)',
    badSub: 'Tap to hide under pillow!',
    goodEmoji: '🛏️',
    goodTitle: 'Phone Hidden!',
    bg: '#FCE7F3',
  },
  {
    id: 3,
    badEmoji: '🦸',
    badTitle: 'Chacha Chaudhary',
    badSub: 'Tap to swap book!',
    goodEmoji: '📐',
    goodTitle: 'R.S. Aggarwal Maths',
    bg: '#FEF3C7',
  },
];

export const PapaComingGame: React.FC<MicroGameProps> = ({
  durationMs,
  onWin,
  onFail,
}) => {
  const [hiddenIds, setHiddenIds] = useState<number[]>([]);
  const [footsteps, setFootsteps] = useState(0);

  const hiddenSetRef = useRef<Set<number>>(new Set());
  const doneRef = useRef(false);
  const onWinRef = useRef(onWin);
  const onFailRef = useRef(onFail);
  onWinRef.current = onWin;
  onFailRef.current = onFail;

  useEffect(() => {
    const start = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      if (doneRef.current) return;
      const pct = Math.min(100, ((now - start) / durationMs) * 100);
      setFootsteps(pct);
      if (pct >= 100 && !doneRef.current) {
        doneRef.current = true;
        onFailRef.current('Papa opened the door & caught you! Wi-Fi cut for 3 months.');
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [durationMs]);

  const hideItem = (id: number) => {
    if (doneRef.current) return;
    if (hiddenSetRef.current.has(id)) return;

    hiddenSetRef.current.add(id);
    sfx.playSlap();
    const nextArr = Array.from(hiddenSetRef.current);
    setHiddenIds(nextArr);

    if (nextArr.length >= ITEMS.length) {
      doneRef.current = true;
      onWinRef.current('Papa saw NCERT & smiled proudly! (+500 Sanskaar)');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === '1') hideItem(1);
      if (e.key === '2') hideItem(2);
      if (e.key === '3') hideItem(3);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const remaining = ITEMS.length - hiddenIds.length;

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 18px 18px',
        background: '#EFF6FF',
      }}
    >
      {/* Papa Footsteps Meter */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 6,
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '0.88rem',
          }}
        >
          <span>👞 Papa’s chappal footsteps...</span>
          <span style={{ color: '#EF4444' }}>🚪 Bedroom Door</span>
        </div>
        <div
          style={{
            position: 'relative',
            height: 24,
            background: '#FFFFFF',
            border: '2.5px solid #18181B',
            borderRadius: 999,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${footsteps}%`,
              height: '100%',
              background: footsteps > 70 ? '#EF4444' : '#F59E0B',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: `calc(${Math.max(4, Math.min(92, footsteps))}% - 8px)`,
              transform: 'translateY(-50%)',
              fontSize: '1rem',
            }}
          >
            👨🏽‍🦱
          </div>
        </div>
      </div>

      {/* 3 Distraction Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, margin: '10px 0' }}>
        {ITEMS.map((item) => {
          const isHidden = hiddenIds.includes(item.id);
          return (
            <button
              key={item.id}
              onClick={() => hideItem(item.id)}
              disabled={isHidden}
              className="toy-card"
              style={{
                width: '100%',
                padding: '11px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: isHidden ? '#D1FAE5' : item.bg,
                borderRadius: 16,
                boxShadow: isHidden ? '0 2px 0 #18181B' : '0 4px 0 #18181B',
                transform: isHidden ? 'translateY(2px)' : 'none',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: '1.85rem', lineHeight: 1 }}>
                  {isHidden ? item.goodEmoji : item.badEmoji}
                </span>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '0.98rem',
                      color: '#18181B',
                    }}
                  >
                    {isHidden ? item.goodTitle : item.badTitle}
                  </div>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: isHidden ? '#065F46' : '#52525B' }}>
                    {isHidden ? 'SAFE! Looks 100% studious' : item.badSub}
                  </div>
                </div>
              </div>
              <span
                style={{
                  background: isHidden ? '#10B981' : '#EF4444',
                  color: '#FFFFFF',
                  border: '2px solid #18181B',
                  borderRadius: 10,
                  padding: '5px 10px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  whiteSpace: 'nowrap',
                }}
              >
                {isHidden ? 'HIDDEN ✓' : `HIDE [${item.id}]`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Prompt */}
      <div
        style={{
          textAlign: 'center',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.9rem',
          color: '#1E3A8A',
        }}
      >
        {remaining > 0 ? `Tap ${remaining} more before Papa walks in!` : 'Studying intensely... 🤓'}
      </div>
    </div>
  );
};
