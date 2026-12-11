import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Volume2,
  VolumeX,
  BookOpen,
  Play,
  RotateCcw,
  Share2,
  Download,
  Check,
  Sparkles,
  Award,
  X,
} from 'lucide-react';
import { sfx } from '../../audio/sfx';
import { LIFE_CHAPTERS } from './chapters';
import {
  LIFE_ENDINGS,
  STAGE_THEMES,
  STAT_META,
  checkCollapseEnding,
  getLifeEndingById,
  resolveFinalPassingEnding,
} from './endings';
import {
  EndingGroup,
  LifeChoice,
  LifeEnding,
  LifeStats,
  MiniGameOutcome,
  StatKey,
  TimelineEntry,
} from './types';
import { EmbeddedLifeMiniGame } from './MiniGames';
import { downloadLifeBioCard } from './shareCard';

export interface IndianLifeSimProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

type ScreenMode = 'title' | 'chapter' | 'response' | 'ending';

interface ActiveResponse {
  emoji: string;
  headline: string;
  body: string;
  delta: Partial<LifeStats>;
  newTrait?: string;
  pendingEnding: LifeEnding | null;
  ageAtEvent: number;
}

const INITIAL_STATS: LifeStats = {
  health: 65,
  wealth: 45,
  family: 60,
  joy: 65,
};

const STAT_KEYS: StatKey[] = ['health', 'wealth', 'family', 'joy'];

const GROUP_LABELS: Record<'all' | EndingGroup, string> = {
  all: 'All (24)',
  youth: 'Youth (4)',
  career: 'Career & Fame (10)',
  collapse: 'Stat Collapse (4)',
  moksha: 'Passing / Moksha (6)',
};

export const IndianLifeSimApp: React.FC<IndianLifeSimProps> = ({
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [screen, setScreen] = useState<ScreenMode>('title');
  const [chapterIdx, setChapterIdx] = useState(0);
  const [stats, setStats] = useState<LifeStats>(INITIAL_STATS);
  const [traits, setTraits] = useState<string[]>([]);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [activeResponse, setActiveResponse] = useState<ActiveResponse | null>(null);
  const [finalEnding, setFinalEnding] = useState<LifeEnding | null>(null);
  const [finalAge, setFinalAge] = useState(0);

  const [unlockedEndings, setUnlockedEndings] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('desi-fun-endings-indian-life');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showBook, setShowBook] = useState(false);
  const [bookFilter, setBookFilter] = useState<'all' | EndingGroup>('all');
  const [copied, setCopied] = useState(false);

  const unlockEnding = useCallback((id: string) => {
    setUnlockedEndings((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem('desi-fun-endings-indian-life', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const currentChapter = LIFE_CHAPTERS[Math.min(chapterIdx, LIFE_CHAPTERS.length - 1)];
  const stageTheme =
    screen === 'title'
      ? STAGE_THEMES.baby
      : screen === 'ending'
      ? STAGE_THEMES.golden
      : STAGE_THEMES[currentChapter.stage];

  const startNewLife = () => {
    sfx.playWin();
    setChapterIdx(0);
    setStats(INITIAL_STATS);
    setTraits([]);
    setTimeline([]);
    setActiveResponse(null);
    setFinalEnding(null);
    setFinalAge(0);
    setCopied(false);
    setScreen('chapter');
  };

  const applyOutcomeAndShowResponse = useCallback(
    (payload: {
      emoji: string;
      headline: string;
      body: string;
      delta: Partial<LifeStats>;
      addTrait?: string;
      endingId?: string;
    }) => {
      const nextStats: LifeStats = { ...stats };
      for (const k of STAT_KEYS) {
        const d = payload.delta[k] || 0;
        nextStats[k] = Math.max(0, Math.min(100, nextStats[k] + d));
      }

      const nextTraits =
        payload.addTrait && !traits.includes(payload.addTrait)
          ? [...traits, payload.addTrait]
          : traits;

      // Determine whether this step ends the run (special ending, stat collapse, or final chapter age 85)
      let triggeredEnding: LifeEnding | null = null;
      if (payload.endingId) {
        triggeredEnding = getLifeEndingById(payload.endingId);
      } else {
        const collapse = checkCollapseEnding(nextStats);
        if (collapse) {
          triggeredEnding = collapse;
        } else if (chapterIdx >= LIFE_CHAPTERS.length - 1) {
          triggeredEnding = resolveFinalPassingEnding(nextStats, nextTraits);
        }
      }

      setStats(nextStats);
      setTraits(nextTraits);
      setTimeline((prev) => [
        ...prev,
        { age: currentChapter.age, emoji: payload.emoji, summary: payload.headline },
      ]);
      setActiveResponse({
        emoji: payload.emoji,
        headline: payload.headline,
        body: payload.body,
        delta: payload.delta,
        newTrait: payload.addTrait,
        pendingEnding: triggeredEnding,
        ageAtEvent: currentChapter.age,
      });
      setScreen('response');
    },
    [chapterIdx, currentChapter.age, stats, traits]
  );

  const handleChoice = (choice: LifeChoice) => {
    if (choice.endingId) {
      sfx.playSpeedUp();
    } else {
      sfx.playPop(680);
    }
    applyOutcomeAndShowResponse({
      emoji: choice.emoji,
      headline: choice.headline,
      body: choice.response,
      delta: choice.delta,
      addTrait: choice.addTrait,
      endingId: choice.endingId,
    });
  };

  const handleMiniGameComplete = useCallback(
    (outcome: MiniGameOutcome) => {
      applyOutcomeAndShowResponse({
        emoji: outcome.emoji,
        headline: outcome.headline,
        body: outcome.response,
        delta: outcome.delta,
        addTrait: outcome.addTrait,
        endingId: outcome.endingId,
      });
    },
    [applyOutcomeAndShowResponse]
  );

  const handleContinueFromResponse = useCallback(() => {
    if (!activeResponse) return;
    sfx.playClick();

    if (activeResponse.pendingEnding) {
      const end = activeResponse.pendingEnding;
      const reachedAge =
        end.group === 'moksha' ? 85 + Math.floor(Math.random() * 10) : activeResponse.ageAtEvent;
      setFinalEnding(end);
      setFinalAge(reachedAge);
      unlockEnding(end.id);
      if (end.group === 'collapse') {
        sfx.playFail();
      } else {
        sfx.playWin();
      }
      setScreen('ending');
      return;
    }

    setChapterIdx((idx) => Math.min(LIFE_CHAPTERS.length - 1, idx + 1));
    setActiveResponse(null);
    setScreen('chapter');
  }, [activeResponse, unlockEnding]);

  // Allow Space/Enter to advance cleanly from the dedicated Response Screen
  useEffect(() => {
    if (screen !== 'response' || showBook) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        handleContinueFromResponse();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, showBook, handleContinueFromResponse]);

  const handleCopyBio = async () => {
    if (!finalEnding) return;
    const text = [
      `👶 desi.fun — Janam To Moksha (Indian Life Simulator)`,
      `Reached Age ${finalAge} | Ending: ${finalEnding.emoji} ${finalEnding.title}`,
      `Unlocked: ${unlockedEndings.length}/${LIFE_ENDINGS.length} endings`,
      `❤️ ${stats.health}% | 💰 ${stats.wealth}% | 👨‍👩‍👧 ${stats.family}% | 😄 ${stats.joy}%`,
      traits.length ? `Traits: ${traits.join(', ')}` : '',
      `Live your Indian life from baby to Moksha at desi.fun`,
    ]
      .filter(Boolean)
      .join('\n');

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

  const progressPct = Math.round((chapterIdx / (LIFE_CHAPTERS.length - 1)) * 100);
  const nextChapter = LIFE_CHAPTERS[chapterIdx + 1];
  const filteredEndings =
    bookFilter === 'all' ? LIFE_ENDINGS : LIFE_ENDINGS.filter((e) => e.group === bookFilter);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: stageTheme.bg,
        transition: 'background 0.45s ease',
      }}
    >
      {/* FULL-WIDTH STICKY TOP BAR */}
      <header
        style={{
          background: 'rgba(250, 248, 243, 0.94)',
          backdropFilter: 'blur(8px)',
          borderBottom: '2.5px solid #18181B',
          position: 'sticky',
          top: 0,
          zIndex: 35,
          width: '100%',
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: '0 auto',
            padding: '0 20px',
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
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
              fontSize: 'clamp(0.95rem, 2.6vw, 1.15rem)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              textAlign: 'center',
            }}
          >
            <span>👶➡️🕉️</span>
            <span>Janam To Moksha</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              className="toy-btn"
              onClick={() => {
                sfx.playClick();
                setShowBook(true);
              }}
              style={{
                padding: '7px 12px',
                fontSize: '0.82rem',
                borderRadius: 11,
                background: '#FEF3C7',
              }}
            >
              <BookOpen size={15} />
              {unlockedEndings.length}/{LIFE_ENDINGS.length}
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

        {/* Full-Width Age Timeline & 4-Stat HUD during active run */}
        {(screen === 'chapter' || screen === 'response') && (
          <div
            style={{
              background: '#18181B',
              color: '#FFFFFF',
              borderTop: '2px solid #18181B',
              padding: '10px 20px',
            }}
          >
            <div style={{ maxWidth: 1080, margin: '0 auto' }}>
              {/* Age & Stage Progress */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 8,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                }}
              >
                <span style={{ color: '#FFB703' }}>
                  AGE {currentChapter.age} • {stageTheme.label.toUpperCase()}
                </span>
                <div
                  style={{
                    flex: 1,
                    maxWidth: 380,
                    height: 9,
                    background: 'rgba(255,255,255,0.18)',
                    borderRadius: 999,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${progressPct}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #FFB703, #EC4899, #10B981)',
                      transition: 'width 0.35s ease',
                    }}
                  />
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: '#D4D4D8' }}>
                  Chapter {chapterIdx + 1}/{LIFE_CHAPTERS.length}
                </span>
              </div>

              {/* 4 Live Life Stats */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 10,
                }}
              >
                {STAT_KEYS.map((k) => {
                  const meta = STAT_META[k];
                  const val = stats[k];
                  const low = val <= 20;
                  return (
                    <div key={k}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.74rem',
                          fontWeight: 800,
                          marginBottom: 3,
                          color: low ? '#FCA5A5' : '#FFFFFF',
                        }}
                      >
                        <span>
                          {meta.emoji} {meta.label}
                        </span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>{val}%</span>
                      </div>
                      <div
                        style={{
                          height: 8,
                          background: 'rgba(255,255,255,0.2)',
                          borderRadius: 999,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${val}%`,
                            height: '100%',
                            background: meta.color,
                            transition: 'width 0.3s ease',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* FULL-SCREEN MAIN STAGE */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          maxWidth: 960,
          margin: '0 auto',
          padding: '28px 20px 44px',
        }}
      >
        {/* ==================== 1. FULL-SCREEN TITLE SCREEN ==================== */}
        {screen === 'title' && (
          <div className="toy-card animate-pop" style={{ padding: 'clamp(28px, 5vw, 48px)', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: '#FEF3C7',
                border: '2px solid #18181B',
                borderRadius: 999,
                padding: '6px 16px',
                fontSize: '0.8rem',
                fontWeight: 800,
                marginBottom: 16,
              }}
            >
              <Sparkles size={14} color="#D97706" />
              FULL-SCREEN INDIAN LIFE SIMULATOR • 5 MINI-GAMES • 24 ENDINGS
            </div>

            <div style={{ fontSize: '4.4rem', lineHeight: 1, marginBottom: 12 }} className="animate-float">
              👶🏽 ➔ 🎓 ➔ 💍 ➔ 🕉️
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 'clamp(2.2rem, 6vw, 3.6rem)',
                lineHeight: 1.04,
                margin: '0 0 14px',
                letterSpacing: '-0.03em',
              }}
            >
              Janam To Moksha
            </h1>

            <p
              style={{
                margin: '0 auto 26px',
                maxWidth: 600,
                fontSize: '1.08rem',
                fontWeight: 600,
                color: '#3F3F46',
                lineHeight: 1.5,
              }}
            >
              Live a complete satirical Indian life from <strong>Age 0 in the maternity ward</strong> through Boards, Kota, Campus Placements, Joota Chupai, Sensex booms &amp; Morning Walk Club — all the way to <strong>Passing / Moksha</strong> (or 24 wild alternate endings!).
            </p>

            {/* Feature Pills */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 10,
                marginBottom: 28,
              }}
            >
              {[
                '🍼 1st Bday Destiny Grab',
                '📝 10th Board Quiz',
                '👔 HR Interview Traps',
                '💍 Joota Chupai Haggle',
                '📈 Sensex Peak Timing',
              ].map((pill) => (
                <span
                  key={pill}
                  style={{
                    background: '#FAF8F3',
                    border: '2px solid #18181B',
                    borderRadius: 12,
                    padding: '6px 12px',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                  }}
                >
                  {pill}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                className="toy-btn toy-btn-primary"
                onClick={startNewLife}
                style={{ padding: '18px 38px', fontSize: '1.22rem' }}
              >
                <Play size={22} fill="#18181B" />
                START NEW LIFE (AGE 0)
              </button>
              <button
                className="toy-btn"
                onClick={() => {
                  sfx.playClick();
                  setShowBook(true);
                }}
                style={{ padding: '18px 24px', fontSize: '1.05rem', background: '#FAF8F3' }}
              >
                <BookOpen size={20} />
                Endings Book ({unlockedEndings.length}/{LIFE_ENDINGS.length})
              </button>
            </div>
          </div>
        )}

        {/* ==================== 2. FULL-SCREEN CHAPTER / MINI-GAME SCREEN ==================== */}
        {screen === 'chapter' && (
          <div key={currentChapter.id} className="toy-card animate-pop" style={{ padding: 'clamp(22px, 4vw, 38px)' }}>
            {/* Top Age & Traits Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
                marginBottom: 18,
              }}
            >
              <span
                style={{
                  background: stageTheme.accent,
                  color: '#FFFFFF',
                  border: '2px solid #18181B',
                  borderRadius: 999,
                  padding: '5px 14px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                }}
              >
                {currentChapter.miniGame ? '🎮 MILESTONE MINI-GAME' : `📅 AGE ${currentChapter.age}`}
              </span>

              {traits.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {traits.slice(-3).map((t) => (
                    <span
                      key={t}
                      style={{
                        background: '#FAF8F3',
                        border: '1.8px solid #18181B',
                        borderRadius: 999,
                        padding: '3px 10px',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                      }}
                    >
                      🏅 {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Chapter Hero Prompt */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: '3.8rem', lineHeight: 1, marginBottom: 10 }}>
                {currentChapter.avatar}
              </div>
              <h2
                style={{
                  margin: '0 0 10px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 'clamp(1.6rem, 4.2vw, 2.35rem)',
                  lineHeight: 1.1,
                }}
              >
                {currentChapter.title}
              </h2>
              <p
                style={{
                  margin: '0 auto',
                  maxWidth: 680,
                  fontSize: 'clamp(1rem, 2.3vw, 1.15rem)',
                  fontWeight: 600,
                  color: '#27272A',
                  lineHeight: 1.5,
                  background: '#FAF8F3',
                  border: '2px solid #18181B',
                  borderRadius: 16,
                  padding: '14px 18px',
                }}
              >
                {currentChapter.prompt}
              </p>
            </div>

            {/* Either Embedded Mini-Game OR Large Readable Choice Cards */}
            {currentChapter.miniGame ? (
              <EmbeddedLifeMiniGame
                key={currentChapter.id}
                type={currentChapter.miniGame}
                onComplete={handleMiniGameComplete}
              />
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 14,
                }}
              >
                {currentChapter.choices?.map((choice) => {
                  const isWild = !!choice.endingId;
                  return (
                    <button
                      key={choice.id}
                      className="toy-card toy-card-interactive"
                      onClick={() => handleChoice(choice)}
                      style={{
                        padding: '18px 16px',
                        textAlign: 'left',
                        background: isWild ? '#FFFBEB' : '#FFFFFF',
                        borderColor: isWild ? '#D97706' : '#18181B',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 8,
                          }}
                        >
                          <span style={{ fontSize: '2.1rem', lineHeight: 1 }}>{choice.emoji}</span>
                          {choice.tag && (
                            <span
                              style={{
                                background: '#EF4444',
                                color: '#FFFFFF',
                                border: '1.8px solid #18181B',
                                borderRadius: 999,
                                padding: '2px 9px',
                                fontFamily: 'var(--font-display)',
                                fontWeight: 800,
                                fontSize: '0.68rem',
                              }}
                            >
                              {choice.tag}
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontWeight: 800,
                            fontSize: '1.08rem',
                            lineHeight: 1.25,
                            marginBottom: 4,
                            color: '#18181B',
                          }}
                        >
                          {choice.label}
                        </div>
                        {choice.sublabel && (
                          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#52525B' }}>
                            {choice.sublabel}
                          </div>
                        )}
                      </div>

                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 800,
                          fontSize: '0.82rem',
                          color: isWild ? '#B45309' : '#2563EB',
                        }}
                      >
                        Choose this path →
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== 3. DEDICATED FULL-SCREEN RESPONSE SCREEN ==================== */}
        {screen === 'response' && activeResponse && (
          <div
            className="toy-card animate-pop"
            style={{
              padding: 'clamp(28px, 5vw, 48px)',
              textAlign: 'center',
              background: '#FFFFFF',
              maxWidth: 740,
              width: '100%',
              margin: '0 auto',
            }}
          >
            <div
              style={{
                display: 'inline-block',
                background: '#18181B',
                color: '#FFB703',
                borderRadius: 999,
                padding: '5px 16px',
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                fontSize: '0.8rem',
                marginBottom: 16,
              }}
            >
              AGE {activeResponse.ageAtEvent} OUTCOME
            </div>

            <div style={{ fontSize: '5rem', lineHeight: 1, marginBottom: 14 }}>
              {activeResponse.emoji}
            </div>

            <h2
              style={{
                margin: '0 0 16px',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 'clamp(1.7rem, 4.5vw, 2.5rem)',
                lineHeight: 1.1,
                color: '#18181B',
              }}
            >
              {activeResponse.headline}
            </h2>

            {/* Huge Clear Story Consequence Box */}
            <p
              style={{
                margin: '0 auto 22px',
                maxWidth: 600,
                fontSize: 'clamp(1.06rem, 2.4vw, 1.24rem)',
                fontWeight: 600,
                lineHeight: 1.55,
                color: '#27272A',
                background: '#FAF8F3',
                border: '2.5px solid #18181B',
                borderRadius: 18,
                padding: '18px 22px',
                boxShadow: '0 4px 0 #18181B',
              }}
            >
              {activeResponse.body}
            </p>

            {/* Big Readable Stat Delta Pills */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 10,
                marginBottom: 20,
              }}
            >
              {STAT_KEYS.map((k) => {
                const d = activeResponse.delta[k];
                if (!d) return null;
                const meta = STAT_META[k];
                const pos = d > 0;
                return (
                  <span
                    key={k}
                    style={{
                      background: pos ? '#DCFCE7' : '#FEE2E2',
                      color: pos ? '#065F46' : '#991B1B',
                      border: '2px solid #18181B',
                      borderRadius: 12,
                      padding: '7px 14px',
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                    }}
                  >
                    {meta.emoji} {meta.label} {pos ? `+${d}` : d}
                  </span>
                );
              })}

              {activeResponse.newTrait && (
                <span
                  style={{
                    background: '#FEF3C7',
                    color: '#92400E',
                    border: '2px solid #18181B',
                    borderRadius: 12,
                    padding: '7px 14px',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Award size={16} />
                  Trait Unlocked: {activeResponse.newTrait}
                </span>
              )}
            </div>

            <button
              className="toy-btn toy-btn-primary"
              onClick={handleContinueFromResponse}
              style={{
                padding: '18px 36px',
                fontSize: '1.18rem',
                width: '100%',
                maxWidth: 400,
              }}
            >
              {activeResponse.pendingEnding
                ? 'REVEAL YOUR FINAL ENDING'
                : nextChapter
                ? `CONTINUE TO AGE ${nextChapter.age}`
                : 'CONTINUE'}
              <ArrowRight size={20} />
            </button>
          </div>
        )}

        {/* ==================== 4. FULL-SCREEN ENDING & BIOGRAPHY SCREEN ==================== */}
        {screen === 'ending' && finalEnding && (
          <div className="toy-card animate-pop" style={{ padding: 'clamp(24px, 4.5vw, 40px)', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: finalEnding.bg,
                border: '2px solid #18181B',
                borderRadius: 999,
                padding: '6px 16px',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '0.84rem',
                marginBottom: 14,
              }}
            >
              <Sparkles size={15} />
              AGE {finalAge} • ENDING UNLOCKED ({unlockedEndings.length}/{LIFE_ENDINGS.length})
            </div>

            <div style={{ fontSize: '4.8rem', lineHeight: 1, marginBottom: 10 }}>
              {finalEnding.emoji}
            </div>

            <h2
              style={{
                margin: '0 0 6px',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 'clamp(1.85rem, 4.8vw, 2.75rem)',
                color: finalEnding.color,
                lineHeight: 1.08,
              }}
            >
              {finalEnding.title}
            </h2>

            <div style={{ fontWeight: 800, fontSize: '1rem', color: '#52525B', marginBottom: 16 }}>
              {finalEnding.subtitle}
            </div>

            <p
              style={{
                margin: '0 auto 22px',
                maxWidth: 640,
                fontSize: '1.1rem',
                fontWeight: 600,
                lineHeight: 1.55,
                color: '#18181B',
                background: '#FAF8F3',
                border: '2.5px solid #18181B',
                borderRadius: 18,
                padding: '18px 20px',
              }}
            >
              {finalEnding.epilogue}
            </p>

            {/* Final 4 Stats Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: 10,
                maxWidth: 640,
                margin: '0 auto 18px',
              }}
            >
              {STAT_KEYS.map((k) => {
                const meta = STAT_META[k];
                return (
                  <div
                    key={k}
                    style={{
                      background: meta.bg,
                      border: '2px solid #18181B',
                      borderRadius: 14,
                      padding: '10px 8px',
                    }}
                  >
                    <div style={{ fontSize: '0.76rem', fontWeight: 800 }}>
                      {meta.emoji} {meta.label}
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.65rem' }}>
                      {stats[k]}%
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Life Timeline Recap */}
            {timeline.length > 0 && (
              <div
                style={{
                  maxWidth: 640,
                  margin: '0 auto 22px',
                  textAlign: 'left',
                  background: '#FAF8F3',
                  border: '2px solid #18181B',
                  borderRadius: 16,
                  padding: '14px 16px',
                  maxHeight: 170,
                  overflowY: 'auto',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#52525B', marginBottom: 8 }}>
                  📜 YOUR LIFE BIOGRAPHY TIMELINE
                </div>
                {timeline.map((item, idx) => (
                  <div
                    key={`tl-${idx}`}
                    style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: 5, color: '#27272A' }}
                  >
                    <span style={{ fontFamily: 'var(--font-mono)', color: '#71717A' }}>
                      Age {String(item.age).padStart(2, '0')}
                    </span>{' '}
                    — {item.emoji} {item.summary}
                  </div>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 10,
                justifyContent: 'center',
                maxWidth: 640,
                margin: '0 auto',
              }}
            >
              <button className="toy-btn toy-btn-primary" onClick={startNewLife} style={{ padding: '14px 26px' }}>
                <RotateCcw size={18} />
                LIVE ANOTHER LIFE
              </button>
              <button className="toy-btn toy-btn-blue" onClick={handleCopyBio} style={{ padding: '14px 20px' }}>
                {copied ? <Check size={17} /> : <Share2 size={17} />}
                {copied ? 'Bio Copied!' : 'Copy Bio'}
              </button>
              <button
                className="toy-btn"
                onClick={() => {
                  sfx.playPop(760);
                  downloadLifeBioCard(
                    finalEnding,
                    finalAge,
                    stats,
                    traits,
                    unlockedEndings.length,
                    LIFE_ENDINGS.length
                  );
                }}
                style={{ padding: '14px 20px', background: '#FEF3C7' }}
              >
                <Download size={17} />
                Insta Story Bio PNG
              </button>
              <button
                className="toy-btn"
                onClick={() => {
                  sfx.playClick();
                  setShowBook(true);
                }}
                style={{ padding: '14px 20px', background: '#EDE9FE' }}
              >
                <BookOpen size={17} />
                All {LIFE_ENDINGS.length} Endings
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ==================== FULL-SCREEN 24-ENDING ENCYCLOPEDIA MODAL ==================== */}
      {showBook && (
        <div
          onClick={() => setShowBook(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(24, 24, 27, 0.62)',
            backdropFilter: 'blur(4px)',
            zIndex: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            className="toy-card animate-pop"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 780,
              maxHeight: '86vh',
              overflowY: 'auto',
              padding: '22px 20px',
              background: '#FFFFFF',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.35rem' }}>
                📖 Life Endings Collection ({unlockedEndings.length}/{LIFE_ENDINGS.length})
              </h3>
              <button
                className="toy-btn"
                onClick={() => setShowBook(false)}
                aria-label="Close endings book"
                style={{ padding: '6px 10px', borderRadius: 10 }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                height: 12,
                background: '#E4E4E7',
                border: '2px solid #18181B',
                borderRadius: 999,
                overflow: 'hidden',
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  width: `${(unlockedEndings.length / LIFE_ENDINGS.length) * 100}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #F59E0B, #EC4899, #10B981)',
                }}
              />
            </div>

            {/* Category Filters */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 14 }}>
              {(['all', 'youth', 'career', 'collapse', 'moksha'] as const).map((g) => {
                const active = bookFilter === g;
                return (
                  <button
                    key={g}
                    onClick={() => {
                      sfx.playClick();
                      setBookFilter(g);
                    }}
                    style={{
                      border: '2px solid #18181B',
                      borderRadius: 999,
                      padding: '5px 12px',
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-display)',
                      background: active ? '#18181B' : '#FAF8F3',
                      color: active ? '#FFFFFF' : '#18181B',
                    }}
                  >
                    {GROUP_LABELS[g]}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: 10,
              }}
            >
              {filteredEndings.map((e) => {
                const isUnlocked = unlockedEndings.includes(e.id);
                return (
                  <div
                    key={e.id}
                    style={{
                      border: '2px solid #18181B',
                      borderRadius: 14,
                      padding: 12,
                      background: isUnlocked ? e.bg : '#F4F4F5',
                      opacity: isUnlocked ? 1 : 0.72,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontSize: '1.5rem' }}>{isUnlocked ? e.emoji : '🔒'}</span>
                      <span
                        style={{
                          fontSize: '0.62rem',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          background: '#FFFFFF',
                          border: '1.5px solid #18181B',
                          borderRadius: 999,
                          padding: '1px 7px',
                        }}
                      >
                        {e.group}
                      </span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.92rem' }}>
                      {isUnlocked ? e.title : 'Locked Life Ending'}
                    </div>
                    <div style={{ fontSize: '0.74rem', fontWeight: 600, color: '#52525B', marginTop: 3 }}>
                      {isUnlocked ? e.subtitle : `Hint: ${e.hint}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IndianLifeSimApp;
