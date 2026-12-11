import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  RotateCcw,
  Share2,
  Download,
  Check,
  Trophy,
  Sparkles,
  BookOpen,
  Zap,
} from 'lucide-react';
import { sfx } from '../../audio/sfx';
import {
  DILEMMA_CARDS,
  ENDINGS,
  METER_META,
  getEndingById,
  resolveMeterEnding,
} from './data';
import { DilemmaCard, EndingCategory, EndingInfo, MeterKey, Meters } from './types';
import { downloadLogKyaCard } from './shareCard';

export interface LogKyaKahengeProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

const INITIAL_METERS: Meters = {
  sanskaar: 50,
  mummy: 50,
  society: 50,
  peace: 50,
};

const METER_KEYS: MeterKey[] = ['sanskaar', 'mummy', 'society', 'peace'];

const CATEGORY_LABELS: Record<'all' | EndingCategory, string> = {
  all: 'All (20)',
  meter: 'Meter (8)',
  combo: 'Combo (4)',
  wildcard: 'Wild Card (7)',
  milestone: 'Trophy (1)',
};

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Build a smartly paced deck: regular cards with Wild Cards woven in every ~4–5 turns */
function buildPacedDeck(avoidId?: string): DilemmaCard[] {
  const regular = shuffleList(DILEMMA_CARDS.filter((c) => !c.isWildCard));
  const wilds = shuffleList(DILEMMA_CARDS.filter((c) => c.isWildCard));

  if (avoidId && regular[0]?.id === avoidId && regular.length > 1) {
    [regular[0], regular[1]] = [regular[1], regular[0]];
  }

  const deck: DilemmaCard[] = [];
  let wildIdx = 0;
  for (let i = 0; i < regular.length; i++) {
    deck.push(regular[i]);
    // Insert a wild card after cards #3, #8, #13, #18, ... so players discover secret endings often!
    if ((i === 2 || (i > 2 && (i - 2) % 5 === 0)) && wildIdx < wilds.length) {
      deck.push(wilds[wildIdx++]);
    }
  }
  while (wildIdx < wilds.length) {
    deck.push(wilds[wildIdx++]);
  }
  return deck;
}

export const LogKyaKahengeApp: React.FC<LogKyaKahengeProps> = ({
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [meters, setMeters] = useState<Meters>(INITIAL_METERS);
  const [decisions, setDecisions] = useState(0);
  const [bestDecisions, setBestDecisions] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('desi-fun-best-log-kya') || '0');
    } catch {
      return 0;
    }
  });
  const [unlockedEndings, setUnlockedEndings] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('desi-fun-endings-log-kya');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const deckRef = useRef<DilemmaCard[]>(buildPacedDeck());
  const [card, setCard] = useState<DilemmaCard>(() => deckRef.current.shift()!);
  const [reaction, setReaction] = useState<string | null>(null);
  const [ending, setEnding] = useState<EndingInfo | null>(null);
  const [hoverSide, setHoverSide] = useState<'left' | 'right' | null>(null);
  const [showEndingsBook, setShowEndingsBook] = useState(false);
  const [bookFilter, setBookFilter] = useState<'all' | EndingCategory>('all');
  const [copied, setCopied] = useState(false);

  // Drag physics state
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exitDir, setExitDir] = useState<'left' | 'right' | null>(null);
  const dragStartXRef = useRef<number | null>(null);

  const previewSide: 'left' | 'right' | null =
    dragX < -28 ? 'left' : dragX > 28 ? 'right' : hoverSide;

  const unlockEndingId = useCallback((id: string) => {
    setUnlockedEndings((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem('desi-fun-endings-log-kya', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const pullNextCard = useCallback((lastId: string): DilemmaCard => {
    if (deckRef.current.length === 0) {
      deckRef.current = buildPacedDeck(lastId);
    }
    return deckRef.current.shift()!;
  }, []);

  const choose = useCallback(
    (side: 'left' | 'right') => {
      if (ending || exitDir) return;
      const effect = side === 'left' ? card.left : card.right;
      sfx.playPop(side === 'left' ? 520 : 680);
      setExitDir(side);
      setHoverSide(null);

      const nextMeters: Meters = { ...meters };
      for (const key of METER_KEYS) {
        const delta = effect.delta[key] || 0;
        nextMeters[key] = Math.max(0, Math.min(100, nextMeters[key] + delta));
      }

      // Check Wild Card Secret Ending first, then Combo/Meter Endings
      let triggeredEnding: EndingInfo | null = null;
      if (effect.secretEndingId) {
        triggeredEnding = getEndingById(effect.secretEndingId);
      } else {
        triggeredEnding = resolveMeterEnding(nextMeters);
      }

      const nextDecisions = decisions + 1;
      setMeters(nextMeters);
      setDecisions(nextDecisions);

      // Unlock the 25-dilemma Survival Milestone Trophy automatically!
      if (nextDecisions === 25 && !triggeredEnding) {
        unlockEndingId('milestone-legend');
        sfx.playWin();
        setReaction('🏆 TROPHY UNLOCKED: Immortal Indian Adult (25+ survived)!');
      } else {
        setReaction(effect.reaction);
      }

      if (nextDecisions > bestDecisions) {
        setBestDecisions(nextDecisions);
        try {
          localStorage.setItem('desi-fun-best-log-kya', String(nextDecisions));
        } catch {
          // ignore
        }
      }

      setTimeout(() => {
        setDragX(0);
        setIsDragging(false);
        setExitDir(null);

        if (triggeredEnding) {
          if (triggeredEnding.category === 'wildcard' || triggeredEnding.category === 'combo') {
            sfx.playSpeedUp();
          } else {
            sfx.playFail();
          }
          setEnding(triggeredEnding);
          unlockEndingId(triggeredEnding.id);
        } else {
          setCard(pullNextCard(card.id));
        }
      }, 210);
    },
    [card, decisions, bestDecisions, ending, exitDir, meters, pullNextCard, unlockEndingId]
  );

  // Keyboard ArrowLeft / ArrowRight support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ending || showEndingsBook) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        choose('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        choose('right');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choose, ending, showEndingsBook]);

  const handleRestart = () => {
    sfx.playClick();
    deckRef.current = buildPacedDeck();
    setCard(deckRef.current.shift()!);
    setMeters(INITIAL_METERS);
    setDecisions(0);
    setReaction(null);
    setEnding(null);
    setDragX(0);
    setExitDir(null);
    setCopied(false);
  };

  const handleClaimMilestoneEnding = () => {
    const legend = getEndingById('milestone-legend');
    sfx.playWin();
    unlockEndingId(legend.id);
    setEnding(legend);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (ending || exitDir) return;
    dragStartXRef.current = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartXRef.current === null) return;
    setDragX(e.clientX - dragStartXRef.current);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartXRef.current = null;
    if (dragX < -72) {
      choose('left');
    } else if (dragX > 72) {
      choose('right');
    } else {
      setDragX(0);
    }
  };

  const handleCopyShare = async () => {
    if (!ending) return;
    const text = [
      `👀 desi.fun — Log Kya Kahenge?`,
      `Survived ${decisions} Indian family dilemmas!`,
      `Ending: ${ending.emoji} ${ending.title} (${unlockedEndings.length}/${ENDINGS.length} unlocked)`,
      `🙏 ${meters.sanskaar}% | 👩🏽 ${meters.mummy}% | 👀 ${meters.society}% | 🧘 ${meters.peace}%`,
      `Can you unlock all ${ENDINGS.length} endings? Play on desi.fun`,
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

  const activePreviewDelta =
    previewSide === 'left'
      ? card.left.delta
      : previewSide === 'right'
      ? card.right.delta
      : null;

  const isPreviewWildSecret =
    (previewSide === 'left' && !!card.left.secretEndingId) ||
    (previewSide === 'right' && !!card.right.secretEndingId);

  const cardTransform = exitDir
    ? `translateX(${exitDir === 'left' ? -360 : 360}px) rotate(${exitDir === 'left' ? -18 : 18}deg)`
    : `translateX(${dragX}px) rotate(${dragX * 0.055}deg)`;

  const filteredEndings =
    bookFilter === 'all' ? ENDINGS : ENDINGS.filter((e) => e.category === bookFilter);

  return (
    <div className="bg-dots" style={{ minHeight: '100vh', paddingBottom: 48 }}>
      {/* Top Navbar */}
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
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 62,
          }}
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

          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '1.02rem',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span>👀</span>
            <span>Log Kya Kahenge?</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              className="toy-btn"
              onClick={() => {
                sfx.playClick();
                setShowEndingsBook((s) => !s);
              }}
              title="Endings Collection"
              style={{
                padding: '7px 10px',
                fontSize: '0.8rem',
                borderRadius: 11,
                background: '#FCE7F3',
              }}
            >
              <BookOpen size={15} />
              {unlockedEndings.length}/{ENDINGS.length}
            </button>
            <button
              className="toy-btn"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              style={{ padding: '7px 11px', borderRadius: 11 }}
            >
              {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: 18 }}>
        <div className="stage-frame" style={{ padding: '18px 16px 20px', background: '#FFFFFF' }}>
          {/* Top Stats Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '0.84rem',
              flexWrap: 'wrap',
              gap: 6,
            }}
          >
            <span
              style={{
                background: '#FFF3C4',
                border: '2px solid #18181B',
                borderRadius: 999,
                padding: '3px 11px',
              }}
            >
              Dilemmas Survived: {decisions}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {decisions >= 25 && !ending && (
                <button
                  onClick={handleClaimMilestoneEnding}
                  style={{
                    background: '#FFB703',
                    border: '2px solid #18181B',
                    borderRadius: 999,
                    padding: '3px 10px',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  🏆 Retire As Legend
                </button>
              )}
              <span style={{ color: '#52525B', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Trophy size={14} color="#F59E0B" />
                Best: {bestDecisions}
              </span>
            </div>
          </div>

          {/* 4 Survival Meters */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 8,
              padding: '12px 10px',
              background: '#FAF8F3',
              border: '2.5px solid #18181B',
              borderRadius: 18,
              marginBottom: 14,
            }}
          >
            {METER_KEYS.map((key) => {
              const meta = METER_META[key];
              const val = meters[key];
              const danger = val <= 20 || val >= 80;
              const impact = activePreviewDelta?.[key] || 0;
              const absImpact = Math.abs(impact);

              return (
                <div key={key} style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      height: 14,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 3,
                    }}
                  >
                    {absImpact > 0 && !ending && (
                      <div
                        className="animate-pop"
                        style={{
                          width: absImpact >= 15 ? 11 : 7,
                          height: absImpact >= 15 ? 11 : 7,
                          borderRadius: '50%',
                          background: '#18181B',
                        }}
                      />
                    )}
                  </div>

                  <div
                    style={{
                      position: 'relative',
                      width: 44,
                      height: 62,
                      margin: '0 auto 5px',
                      borderRadius: 12,
                      border: `2.5px solid ${danger ? '#EF4444' : '#18181B'}`,
                      background: '#E4E4E7',
                      overflow: 'hidden',
                      boxShadow: danger ? '0 0 0 2px rgba(239,68,68,0.28)' : 'none',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: `${val}%`,
                        background: meta.color,
                        transition: 'height 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                    <div
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.35rem',
                        filter: 'drop-shadow(0 1px 1px rgba(255,255,255,0.85))',
                      }}
                    >
                      {meta.emoji}
                    </div>
                  </div>

                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '0.7rem',
                      lineHeight: 1.1,
                    }}
                  >
                    {meta.shortLabel}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      color: danger ? '#EF4444' : '#52525B',
                    }}
                  >
                    {val}%
                  </div>
                </div>
              );
            })}
          </div>

          {/* ACTIVE SWIPE CARD OR GAME OVER */}
          {!ending ? (
            <>
              <div
                style={{
                  textAlign: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: card.isWildCard ? '#DC2626' : '#71717A',
                  marginBottom: 8,
                }}
              >
                {card.isWildCard
                  ? '⚡ WILD CARD! Choose chaos for a Secret Ending or play safe to keep your streak!'
                  : 'Keep meters between 1%–99% • 45 scenarios • 20 unlockable endings'}
              </div>

              {/* Reaction Toast */}
              <div
                style={{
                  minHeight: 34,
                  marginBottom: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {reaction && (
                  <div
                    key={decisions}
                    className="animate-pop"
                    style={{
                      background: '#18181B',
                      color: '#FFFFFF',
                      borderRadius: 999,
                      padding: '5px 14px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      textAlign: 'center',
                    }}
                  >
                    💬 {reaction}
                  </div>
                )}
              </div>

              {/* Draggable Dilemma Card */}
              <div
                style={{
                  position: 'relative',
                  minHeight: 262,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                  userSelect: 'none',
                  touchAction: 'pan-y',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: '8px 10px 0 10px',
                    borderRadius: 22,
                    border: '2.5px solid #18181B',
                    background: '#F4F4F5',
                    transform: 'rotate(-1.8deg)',
                  }}
                />

                <div
                  key={card.id}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{
                    position: 'relative',
                    width: '100%',
                    minHeight: 254,
                    borderRadius: 22,
                    border: card.isWildCard ? '3.5px solid #DC2626' : '3px solid #18181B',
                    background: card.bgTint,
                    boxShadow: card.isWildCard ? '0 6px 0 #991B1B' : '0 6px 0 #18181B',
                    padding: '20px 18px',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    transform: cardTransform,
                    opacity: exitDir ? 0 : 1,
                    transition: isDragging
                      ? 'none'
                      : 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                  }}
                >
                  {/* Wild Card Pill */}
                  {card.isWildCard && !previewSide && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 10,
                        right: 12,
                        background: '#EF4444',
                        color: '#FFFFFF',
                        border: '2px solid #18181B',
                        borderRadius: 999,
                        padding: '2px 9px',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '0.68rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Zap size={11} fill="#FFB703" color="#FFB703" />
                      WILD CARD
                    </div>
                  )}

                  {/* Floating Swipe Stamp */}
                  {previewSide && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 12,
                        left: previewSide === 'left' ? 12 : 'auto',
                        right: previewSide === 'right' ? 12 : 'auto',
                        background: isPreviewWildSecret
                          ? '#7C3AED'
                          : previewSide === 'left'
                          ? '#EF4444'
                          : '#10B981',
                        color: '#FFFFFF',
                        border: '2px solid #18181B',
                        borderRadius: 10,
                        padding: '4px 10px',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '0.74rem',
                        transform: previewSide === 'left' ? 'rotate(-4deg)' : 'rotate(4deg)',
                      }}
                    >
                      {previewSide === 'left' ? `👈 ${card.left.label}` : `${card.right.label} 👉`}
                    </div>
                  )}

                  <div
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 20,
                      background: '#FFFFFF',
                      border: '2.5px solid #18181B',
                      boxShadow: '0 4px 0 #18181B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '2.4rem',
                      marginBottom: 10,
                    }}
                  >
                    {card.avatar}
                  </div>

                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '1.1rem',
                      marginBottom: 2,
                    }}
                  >
                    {card.character}
                  </div>
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: card.isWildCard ? '#DC2626' : '#52525B',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      marginBottom: 12,
                    }}
                  >
                    {card.role}
                  </div>

                  <p
                    style={{
                      margin: 0,
                      fontSize: '1.03rem',
                      fontWeight: 700,
                      lineHeight: 1.4,
                      color: '#18181B',
                      background: 'rgba(255,255,255,0.88)',
                      border: '2px solid #18181B',
                      borderRadius: 14,
                      padding: '12px 14px',
                      width: '100%',
                    }}
                  >
                    {card.prompt}
                  </p>
                </div>
              </div>

              {/* Left / Right Choice Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  className="toy-btn"
                  onMouseEnter={() => setHoverSide('left')}
                  onMouseLeave={() => setHoverSide(null)}
                  onClick={() => choose('left')}
                  style={{
                    padding: '13px 10px',
                    fontSize: '0.86rem',
                    lineHeight: 1.2,
                    background: card.left.secretEndingId ? '#FEF3C7' : '#FFF1F2',
                    borderColor: card.left.secretEndingId ? '#D97706' : '#18181B',
                  }}
                >
                  👈 {card.left.label}
                </button>
                <button
                  className="toy-btn"
                  onMouseEnter={() => setHoverSide('right')}
                  onMouseLeave={() => setHoverSide(null)}
                  onClick={() => choose('right')}
                  style={{
                    padding: '13px 10px',
                    fontSize: '0.86rem',
                    lineHeight: 1.2,
                    background: '#ECFDF5',
                  }}
                >
                  {card.right.label} 👉
                </button>
              </div>
            </>
          ) : (
            /* ENDING / GAME OVER SCREEN */
            <div className="animate-pop" style={{ textAlign: 'center', padding: '10px 4px 4px' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background:
                    ending.category === 'wildcard'
                      ? '#FEF3C7'
                      : ending.category === 'combo'
                      ? '#EDE9FE'
                      : '#FCE7F3',
                  border: '2px solid #18181B',
                  borderRadius: 999,
                  padding: '4px 14px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.78rem',
                  marginBottom: 10,
                }}
              >
                <Sparkles size={14} color="#EC4899" />
                {ending.category === 'wildcard'
                  ? '⚡ WILD SECRET ENDING'
                  : ending.category === 'combo'
                  ? '🌟 RARE COMBO ENDING'
                  : ending.category === 'milestone'
                  ? '🏆 LEGEND MILESTONE'
                  : 'ENDING UNLOCKED'}{' '}
                ({unlockedEndings.length}/{ENDINGS.length})
              </div>

              <div style={{ fontSize: '4rem', lineHeight: 1, marginBottom: 8 }}>{ending.emoji}</div>

              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '1.72rem',
                  margin: '0 0 8px',
                  color: ending.color,
                  lineHeight: 1.1,
                }}
              >
                {ending.title}
              </h2>

              <p
                style={{
                  margin: '0 auto 16px',
                  fontSize: '0.96rem',
                  fontWeight: 600,
                  color: '#3F3F46',
                  maxWidth: 380,
                  lineHeight: 1.45,
                  background: '#FAF8F3',
                  border: '2px solid #18181B',
                  borderRadius: 14,
                  padding: '12px 14px',
                }}
              >
                {ending.description}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                <button
                  className="toy-btn toy-btn-blue"
                  onClick={handleCopyShare}
                  style={{ padding: '12px 10px', fontSize: '0.88rem' }}
                >
                  {copied ? <Check size={17} /> : <Share2 size={17} />}
                  {copied ? 'Copied!' : 'Copy Result'}
                </button>
                <button
                  className="toy-btn"
                  onClick={() => {
                    sfx.playPop(760);
                    downloadLogKyaCard(
                      decisions,
                      ending,
                      meters,
                      unlockedEndings.length,
                      ENDINGS.length
                    );
                  }}
                  style={{ padding: '12px 10px', fontSize: '0.88rem', background: '#FCE7F3' }}
                >
                  <Download size={17} />
                  Insta Story PNG
                </button>
              </div>

              <button
                className="toy-btn toy-btn-primary"
                onClick={handleRestart}
                style={{ width: '100%', padding: '15px', fontSize: '1.08rem' }}
              >
                <RotateCcw size={19} />
                TRY ANOTHER LIFE
              </button>
            </div>
          )}
        </div>

        {/* Collectible 20-Ending Book Drawer */}
        {showEndingsBook && (
          <div
            className="stage-frame animate-pop"
            style={{ marginTop: 16, padding: '18px 16px', background: '#FFFFFF' }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '1.15rem',
                }}
              >
                📖 Society Endings ({unlockedEndings.length}/{ENDINGS.length})
              </h3>
              <button
                onClick={() => setShowEndingsBook(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontWeight: 800,
                  textDecoration: 'underline',
                  color: '#52525B',
                }}
              >
                Close
              </button>
            </div>

            {/* Progress bar */}
            <div
              style={{
                height: 10,
                background: '#E4E4E7',
                border: '2px solid #18181B',
                borderRadius: 999,
                overflow: 'hidden',
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  width: `${(unlockedEndings.length / ENDINGS.length) * 100}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #EC4899, #FFB703)',
                  transition: 'width 0.25s ease',
                }}
              />
            </div>

            {/* Category Filter Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {(['all', 'meter', 'combo', 'wildcard', 'milestone'] as const).map((cat) => {
                const active = bookFilter === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      sfx.playClick();
                      setBookFilter(cat);
                    }}
                    style={{
                      border: '2px solid #18181B',
                      borderRadius: 999,
                      padding: '4px 10px',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-display)',
                      background: active ? '#18181B' : '#FAF8F3',
                      color: active ? '#FFFFFF' : '#18181B',
                    }}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              {filteredEndings.map((e) => {
                const isUnlocked = unlockedEndings.includes(e.id);
                return (
                  <div
                    key={e.id}
                    style={{
                      border: '2px solid #18181B',
                      borderRadius: 12,
                      padding: '10px',
                      background: isUnlocked ? '#FAF8F3' : '#F4F4F5',
                      opacity: isUnlocked ? 1 : 0.72,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 3,
                      }}
                    >
                      <span style={{ fontSize: '1.35rem' }}>{isUnlocked ? e.emoji : '🔒'}</span>
                      <span
                        style={{
                          fontSize: '0.6rem',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          background:
                            e.category === 'wildcard'
                              ? '#FEF3C7'
                              : e.category === 'combo'
                              ? '#EDE9FE'
                              : e.category === 'milestone'
                              ? '#DCFCE7'
                              : '#E4E4E7',
                          border: '1.5px solid #18181B',
                          borderRadius: 999,
                          padding: '1px 6px',
                        }}
                      >
                        {e.category}
                      </span>
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '0.82rem',
                        lineHeight: 1.15,
                      }}
                    >
                      {isUnlocked ? e.title : 'Locked Ending'}
                    </div>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#52525B', marginTop: 3 }}>
                      {e.hint}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default LogKyaKahengeApp;
