import React, { useEffect, useRef, useState } from 'react';
import { MicroGameProps } from '../types';
import { sfx } from '../audio/sfx';

interface GuestSlot {
  uid: number;
  slot: number;
  kind: 'rishtedaar' | 'gulab';
  emoji: string;
  quote: string;
}

const RISHTEDAAR_POOL = [
  { emoji: '👴🏽', quote: 'Package kitna?' },
  { emoji: '👵🏽', quote: 'Shaadi kab?' },
  { emoji: '👨🏽‍🦳', quote: 'Weight badha!' },
  { emoji: '👩🏽‍🦱', quote: 'Sharmaji → US!' },
  { emoji: '🧔🏽‍♂️', quote: 'UPSC try karo!' },
];

export const RishtedaarDodgeGame: React.FC<MicroGameProps> = ({
  speedMultiplier,
  onWin,
  onFail,
}) => {
  const TARGET_DODGES = 4;
  const [dodged, setDodged] = useState(0);
  const [active, setActive] = useState<GuestSlot[]>([]);

  const dodgedRef = useRef(0);
  const uidRef = useRef(1);
  const doneRef = useRef(false);
  const activeRef = useRef<GuestSlot[]>([]);
  const onWinRef = useRef(onWin);
  const onFailRef = useRef(onFail);
  onWinRef.current = onWin;
  onFailRef.current = onFail;

  const pickDistinctRishtedaar = (excludeQuote?: string) => {
    const pool = excludeQuote
      ? RISHTEDAAR_POOL.filter((r) => r.quote !== excludeQuote)
      : RISHTEDAAR_POOL;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  // Build a fair board: 2 distinct Rishtedaar + 1 Gulab Jamun decoy in distinct slots
  const buildBoard = (avoidGulabSlots: number[] = []): GuestSlot[] => {
    const slots = [0, 1, 2, 3, 4, 5];
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }

    const r1 = pickDistinctRishtedaar();
    const r2 = pickDistinctRishtedaar(r1.quote);

    // Choose a gulab slot that wasn't just occupied by a rishtedaar so players never get bait-switched!
    const gulabSlot =
      slots.find((s) => s !== slots[0] && s !== slots[1] && !avoidGulabSlots.includes(s)) ??
      slots[2];

    const next: GuestSlot[] = [
      { uid: uidRef.current++, slot: slots[0], kind: 'rishtedaar', emoji: r1.emoji, quote: r1.quote },
      { uid: uidRef.current++, slot: slots[1], kind: 'rishtedaar', emoji: r2.emoji, quote: r2.quote },
      { uid: uidRef.current++, slot: gulabSlot, kind: 'gulab', emoji: '🍮', quote: 'Gulab Jamun!' },
    ];
    return next;
  };

  useEffect(() => {
    const initial = buildBoard();
    activeRef.current = initial;
    setActive(initial);

    // Calmly reposition only if player hasn't tapped for a while, avoiding unfair bait-swaps
    const interval = setInterval(() => {
      if (doneRef.current) return;
      const oldRishtedaarSlots = activeRef.current
        .filter((g) => g.kind === 'rishtedaar')
        .map((g) => g.slot);
      const next = buildBoard(oldRishtedaarSlots);
      activeRef.current = next;
      setActive(next);
    }, Math.max(1500, Math.round(2200 / speedMultiplier)));

    return () => clearInterval(interval);
  }, [speedMultiplier]);

  const handleTap = (guest: GuestSlot) => {
    if (doneRef.current) return;

    if (guest.kind === 'gulab') {
      doneRef.current = true;
      sfx.playSlap();
      onFailRef.current('You shooed away the HOT GULAB JAMUN waiter?! Unforgivable!');
      return;
    }

    sfx.playPop(780);
    dodgedRef.current += 1;
    setDodged(dodgedRef.current);

    if (dodgedRef.current >= TARGET_DODGES) {
      doneRef.current = true;
      onWinRef.current('Hit them with "Mummy bula rahi hai!" & reached Paneer Tikka safely!');
      return;
    }

    // Immediately replace the cleared rishtedaar in a different empty slot so tapping stays crisp!
    const remaining = activeRef.current.filter((g) => g.uid !== guest.uid);
    const occupied = new Set(remaining.map((g) => g.slot));
    occupied.add(guest.slot);
    const openSlots = [0, 1, 2, 3, 4, 5].filter((s) => !occupied.has(s));
    const existingQuote = remaining.find((g) => g.kind === 'rishtedaar')?.quote;
    const newR = pickDistinctRishtedaar(existingQuote);
    const targetSlot =
      openSlots.length > 0
        ? openSlots[Math.floor(Math.random() * openSlots.length)]
        : guest.slot;

    const updated: GuestSlot[] = [
      ...remaining,
      {
        uid: uidRef.current++,
        slot: targetSlot,
        kind: 'rishtedaar',
        emoji: newR.emoji,
        quote: newR.quote,
      },
    ];
    activeRef.current = updated;
    setActive(updated);
  };

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '14px 16px 16px',
        background: '#FDF2F8',
      }}
    >
      {/* Top Status */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.84rem',
        }}
      >
        <span>🙏 Tap Relatives (Spare 🍮!)</span>
        <span
          style={{
            background: '#FFFFFF',
            border: '2px solid #18181B',
            borderRadius: 999,
            padding: '3px 10px',
          }}
        >
          Escaped: {dodged}/{TARGET_DODGES}
        </span>
      </div>

      {/* 3x2 Shaadi Buffet Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gridTemplateRows: '1fr 1fr',
          gap: 10,
          flex: 1,
          margin: '10px 0 2px',
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((slotIdx) => {
          const guest = active.find((g) => g.slot === slotIdx);
          if (!guest) {
            return (
              <div
                key={`empty-${slotIdx}`}
                style={{
                  borderRadius: 16,
                  border: '2px dashed #F9A8D4',
                  background: 'rgba(255,255,255,0.55)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: '#DB2777',
                }}
              >
                🍛 Buffet
              </div>
            );
          }

          const isGulab = guest.kind === 'gulab';
          return (
            <button
              key={`guest-${guest.uid}`}
              onClick={() => handleTap(guest)}
              className="toy-card animate-pop"
              style={{
                padding: '8px 6px',
                borderRadius: 16,
                background: isGulab ? '#FEF3C7' : '#FFFFFF',
                borderColor: isGulab ? '#D97706' : '#18181B',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                overflow: 'hidden',
              }}
            >
              <div style={{ fontSize: '1.95rem', lineHeight: 1 }}>{guest.emoji}</div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  lineHeight: 1.15,
                  color: isGulab ? '#92400E' : '#18181B',
                }}
              >
                {guest.quote}
              </div>
              <span
                style={{
                  fontSize: '0.6rem',
                  fontWeight: 800,
                  background: isGulab ? '#F59E0B' : '#EC4899',
                  color: '#FFFFFF',
                  padding: '2px 6px',
                  borderRadius: 999,
                  whiteSpace: 'nowrap',
                }}
              >
                {isGulab ? 'DON’T TAP!' : 'NAMASTE 🙏'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
