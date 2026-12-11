import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Share2,
  Download,
  Check,
  Zap,
  Trophy,
  Grid,
} from 'lucide-react';
import { MICRO_GAMES, WIN_QUIPS, buildShareText, getRankForScore, pickRandom } from '../data/ranks';
import { MicroGameId, MicroGameMeta, RoundRecord } from '../types';
import { sfx } from '../audio/sfx';
import { downloadInstaStoryCard } from '../utils/shareCard';

import { BoilingMilkGame } from '../games/BoilingMilkGame';
import { PapaComingGame } from '../games/PapaComingGame';
import { WaterMotorGame } from '../games/WaterMotorGame';
import { ChappalDodgeGame } from '../games/ChappalDodgeGame';
import { FreeDhaniyaGame } from '../games/FreeDhaniyaGame';
import { TvSignalGame } from '../games/TvSignalGame';
import { AcThermostatGame } from '../games/AcThermostatGame';
import { RishtedaarDodgeGame } from '../games/RishtedaarDodgeGame';

interface SurviveHomeGameProps {
  bestScore: number;
  onUpdateBestScore: (score: number) => void;
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

type Phase = 'title' | 'intro' | 'playing' | 'result' | 'speedup' | 'gameover';

const TIMEOUT_ROASTS: Record<MicroGameId, string> = {
  'boiling-milk': 'Too slow! The milk boiled over onto the whole gas stove!',
  'papa-coming': 'Papa opened the door and saw everything!',
  'water-motor': 'Time up! The entire terrace is now a swimming pool!',
  'chappal-dodge': 'Took too long — Mummy’s aim locked on!',
  'free-dhaniya': 'Sabziwala packed up and left. Zero free dhaniya for you!',
  'tv-signal': 'Missed the last ball! Colony already burst crackers!',
  'ac-thermostat': 'Too slow! Papa saw the AC remote & started a 45-min Bijli Bill lecture!',
  'rishtedaar-dodge': 'Cornered by Sharma Uncle for 2 hours about UPSC!',
};

export const SurviveHomeGame: React.FC<SurviveHomeGameProps> = ({
  bestScore,
  onUpdateBestScore,
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [phase, setPhase] = useState<Phase>('title');
  const [showPractice, setShowPractice] = useState(false);
  const [practiceSingleId, setPracticeSingleId] = useState<MicroGameId | null>(null);

  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [roundNum, setRoundNum] = useState(0);
  const [history, setHistory] = useState<RoundRecord[]>([]);

  const [currentGame, setCurrentGame] = useState<MicroGameMeta>(MICRO_GAMES[0]);
  const [lastOutcome, setLastOutcome] = useState<{ won: boolean; message: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Refs for stable state & zero 60fps parent re-renders
  const fuseBarRef = useRef<HTMLDivElement | null>(null);
  const queueRef = useRef<MicroGameMeta[]>([]);
  const roundResolvedRef = useRef(false);
  const livesRef = useRef(3);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const bestStreakRef = useRef(0);
  const speedRef = useRef(1);
  const practiceRef = useRef<MicroGameId | null>(null);
  const bestScoreRef = useRef(bestScore);
  bestScoreRef.current = bestScore;
  const currentGameRef = useRef(currentGame);
  currentGameRef.current = currentGame;

  // Fisher-Yates shuffled bag so players experience all 8 chores before repeats
  const pullNextGame = useCallback((avoidId?: MicroGameId): MicroGameMeta => {
    if (practiceRef.current) {
      return MICRO_GAMES.find((g) => g.id === practiceRef.current) || MICRO_GAMES[0];
    }
    if (queueRef.current.length === 0) {
      const bag = [...MICRO_GAMES];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (avoidId && bag[0].id === avoidId && bag.length > 1) {
        [bag[0], bag[1]] = [bag[1], bag[0]];
      }
      queueRef.current = bag;
    }
    return queueRef.current.shift()!;
  }, []);

  const launchNextRound = useCallback(
    (avoidId?: MicroGameId) => {
      const next = pullNextGame(avoidId);
      currentGameRef.current = next;
      setCurrentGame(next);
      setRoundNum((n) => n + 1);
      roundResolvedRef.current = false;
      if (fuseBarRef.current) {
        fuseBarRef.current.style.width = '100%';
        fuseBarRef.current.style.backgroundColor = '#10B981';
      }
      setPhase('intro');
      sfx.playBeep(620, 0.06);
    },
    [pullNextGame]
  );

  const startGauntlet = (singleGameId: MicroGameId | null = null) => {
    sfx.playClick();
    practiceRef.current = singleGameId;
    setPracticeSingleId(singleGameId);
    queueRef.current = [];
    livesRef.current = 3;
    scoreRef.current = 0;
    streakRef.current = 0;
    bestStreakRef.current = 0;
    speedRef.current = 1;
    setLives(3);
    setScore(0);
    setBestStreak(0);
    setSpeedMultiplier(1);
    setRoundNum(0);
    setHistory([]);
    setLastOutcome(null);
    setCopied(false);
    launchNextRound();
  };

  // Intro bumper -> active playing
  useEffect(() => {
    if (phase !== 'intro') return;
    const delay = Math.max(820, Math.round(1200 / speedRef.current));
    const timer = setTimeout(() => {
      setPhase('playing');
    }, delay);
    return () => clearTimeout(timer);
  }, [phase, roundNum]);

  const finishRound = useCallback(
    (won: boolean, customMessage?: string) => {
      if (roundResolvedRef.current) return;
      roundResolvedRef.current = true;

      const game = currentGameRef.current;
      const msg = customMessage || (won ? pickRandom(WIN_QUIPS) : TIMEOUT_ROASTS[game.id]);
      setLastOutcome({ won, message: msg });
      setHistory((prev) => [
        ...prev,
        {
          gameId: game.id,
          emoji: game.emoji,
          title: game.title,
          won,
          message: msg,
        },
      ]);

      if (won) {
        sfx.playWin();
        scoreRef.current += 1;
        setScore(scoreRef.current);
        streakRef.current += 1;
        if (streakRef.current > bestStreakRef.current) {
          bestStreakRef.current = streakRef.current;
          setBestStreak(bestStreakRef.current);
        }
        if (!practiceRef.current && scoreRef.current > bestScoreRef.current) {
          onUpdateBestScore(scoreRef.current);
        }
      } else {
        sfx.playFail();
        livesRef.current = Math.max(0, livesRef.current - 1);
        setLives(livesRef.current);
        streakRef.current = 0;
      }

      setPhase('result');
    },
    [onUpdateBestScore]
  );

  // Permanently stable callbacks so micro-game useEffects NEVER restart mid-round
  const finishRoundRef = useRef(finishRound);
  finishRoundRef.current = finishRound;

  const handleMicroWin = useCallback((msg?: string) => {
    finishRoundRef.current(true, msg);
  }, []);

  const handleMicroFail = useCallback((msg?: string) => {
    finishRoundRef.current(false, msg);
  }, []);

  // Effective round duration scaled by speed
  const effectiveDurationMs = useMemo(
    () => Math.max(3000, Math.round(currentGame.durationMs / speedMultiplier)),
    [currentGame.durationMs, speedMultiplier]
  );

  // Direct DOM 60fps fuse bar countdown — ZERO parent React re-renders during gameplay!
  useEffect(() => {
    if (phase !== 'playing') return;
    const start = performance.now();
    let lastSecTick = -1;
    let rafId = 0;

    const tick = (now: number) => {
      if (roundResolvedRef.current) return;
      const elapsed = now - start;
      const remaining = Math.max(0, effectiveDurationMs - elapsed);
      const pct = (remaining / effectiveDurationMs) * 100;

      if (fuseBarRef.current) {
        fuseBarRef.current.style.width = `${pct}%`;
        fuseBarRef.current.style.backgroundColor =
          pct < 30 ? '#EF4444' : pct < 60 ? '#F59E0B' : '#10B981';
      }

      const secBucket = Math.ceil(remaining / 1000);
      if (remaining < 2200 && secBucket !== lastSecTick && remaining > 0) {
        lastSecTick = secBucket;
        sfx.playTick(remaining < 1200);
      }

      if (remaining <= 0) {
        finishRoundRef.current(false, TIMEOUT_ROASTS[currentGameRef.current.id]);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, effectiveDurationMs, roundNum]);

  // Result bumper -> SpeedUp / Next Round / Game Over
  useEffect(() => {
    if (phase !== 'result') return;
    const timer = setTimeout(() => {
      if (practiceRef.current) {
        if (livesRef.current <= 0) {
          setPhase('gameover');
        } else {
          launchNextRound(currentGameRef.current.id);
        }
        return;
      }

      if (livesRef.current <= 0) {
        setPhase('gameover');
        return;
      }

      // Speed up every 4 wins!
      if (lastOutcome?.won && scoreRef.current > 0 && scoreRef.current % 4 === 0) {
        const nextSpeed = Math.min(1.65, Number((speedRef.current + 0.12).toFixed(2)));
        speedRef.current = nextSpeed;
        setSpeedMultiplier(nextSpeed);
        setPhase('speedup');
        sfx.playSpeedUp();
        return;
      }

      launchNextRound(currentGameRef.current.id);
    }, 1150);
    return () => clearTimeout(timer);
  }, [phase, lastOutcome, launchNextRound]);

  // SpeedUp hype card -> Next Round
  useEffect(() => {
    if (phase !== 'speedup') return;
    const timer = setTimeout(() => {
      launchNextRound(currentGameRef.current.id);
    }, 1250);
    return () => clearTimeout(timer);
  }, [phase, launchNextRound]);

  const handleCopyShare = async () => {
    const text = buildShareText(score, bestStreak, history);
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

  const renderActiveMicroGame = () => {
    const props = {
      speedMultiplier,
      durationMs: effectiveDurationMs,
      onWin: handleMicroWin,
      onFail: handleMicroFail,
    };

    switch (currentGame.id) {
      case 'boiling-milk':
        return <BoilingMilkGame key={roundNum} {...props} />;
      case 'papa-coming':
        return <PapaComingGame key={roundNum} {...props} />;
      case 'water-motor':
        return <WaterMotorGame key={roundNum} {...props} />;
      case 'chappal-dodge':
        return <ChappalDodgeGame key={roundNum} {...props} />;
      case 'free-dhaniya':
        return <FreeDhaniyaGame key={roundNum} {...props} />;
      case 'tv-signal':
        return <TvSignalGame key={roundNum} {...props} />;
      case 'ac-thermostat':
        return <AcThermostatGame key={roundNum} {...props} />;
      case 'rishtedaar-dodge':
        return <RishtedaarDodgeGame key={roundNum} {...props} />;
    }
  };

  const rank = getRankForScore(score);
  const failedChores = history.filter((h) => !h.won);
  const nemesis = failedChores.length > 0 ? failedChores[failedChores.length - 1] : null;

  return (
    <div className="bg-dots" style={{ minHeight: '100vh', paddingBottom: 42 }}>
      {/* Top Bar */}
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
            <span>🩴</span>
            <span>Survive Indian Home</span>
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

      <main className="container" style={{ paddingTop: 22 }}>
        {/* TITLE SCREEN */}
        {phase === 'title' && (
          <div className="stage-frame animate-pop" style={{ padding: '26px 22px', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: '#FFF3C4',
                border: '2px solid #18181B',
                borderRadius: 999,
                padding: '5px 14px',
                fontSize: '0.78rem',
                fontWeight: 800,
                marginBottom: 14,
              }}
            >
              <span>🩴 3 CHAPPALS</span>
              <span>•</span>
              <span>⚡ 8 CHAOTIC CHORES</span>
            </div>

            <div style={{ fontSize: '3.6rem', lineHeight: 1, marginBottom: 8 }} className="animate-float">
              🏠🔥
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 'clamp(1.85rem, 6vw, 2.45rem)',
                lineHeight: 1.05,
                margin: '0 0 10px',
                letterSpacing: '-0.03em',
              }}
            >
              Survive Indian Home
            </h1>

            <p
              style={{
                color: '#52525B',
                fontWeight: 600,
                fontSize: '0.96rem',
                margin: '0 auto 20px',
                maxWidth: 380,
                lineHeight: 1.45,
              }}
            >
              5-second rapid-fire Indian survival challenges. Stop boiling milk, hide GTA from Papa, demand free dhaniya &amp; dodge Mummy’s aim!
            </p>

            {bestScore > 0 && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: '#ECFDF5',
                  border: '2px solid #18181B',
                  borderRadius: 12,
                  padding: '6px 14px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                  marginBottom: 18,
                }}
              >
                <Trophy size={16} color="#059669" />
                Personal Best: {bestScore} chores ({getRankForScore(bestScore).badge} {getRankForScore(bestScore).title})
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 340, margin: '0 auto' }}>
              <button
                className="toy-btn toy-btn-primary"
                onClick={() => startGauntlet(null)}
                style={{ padding: '16px 24px', fontSize: '1.18rem', width: '100%' }}
              >
                <Play size={22} fill="#18181B" />
                START CHAOS GAUNTLET
              </button>

              <button
                className="toy-btn"
                onClick={() => {
                  sfx.playClick();
                  setShowPractice((s) => !s);
                }}
                style={{ padding: '11px 18px', fontSize: '0.92rem', width: '100%', background: '#FAF8F3' }}
              >
                <Grid size={17} />
                {showPractice ? 'Hide Single Chore Picker' : 'Practice Any Single Chore (8)'}
              </button>
            </div>

            {showPractice && (
              <div
                className="animate-pop"
                style={{
                  marginTop: 18,
                  paddingTop: 16,
                  borderTop: '2px dashed #E4E4E7',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 8,
                }}
              >
                {MICRO_GAMES.map((g) => (
                  <button
                    key={g.id}
                    className="toy-btn"
                    onClick={() => startGauntlet(g.id)}
                    style={{
                      padding: '10px 10px',
                      fontSize: '0.82rem',
                      background: g.bgTint,
                      justifyContent: 'flex-start',
                      boxShadow: '0 3px 0 #18181B',
                    }}
                  >
                    <span style={{ fontSize: '1.2rem' }}>{g.emoji}</span>
                    <span style={{ textAlign: 'left', lineHeight: 1.15 }}>{g.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ACTIVE ARCADE STAGE */}
        {(phase === 'intro' || phase === 'playing' || phase === 'result' || phase === 'speedup') && (
          <div
            className={`stage-frame ${phase === 'result' && lastOutcome && !lastOutcome.won ? 'animate-shake' : ''}`}
          >
            {/* Arcade HUD Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '11px 16px',
                background: '#18181B',
                color: '#FFFFFF',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '0.9rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ color: '#FFB703' }}>SCORE {score}</span>
                {speedMultiplier > 1 && (
                  <span
                    style={{
                      background: '#EF4444',
                      borderRadius: 999,
                      padding: '2px 8px',
                      fontSize: '0.72rem',
                    }}
                  >
                    ⚡ {speedMultiplier}x
                  </span>
                )}
              </div>

              {/* 3 Chappal Lives */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '1.15rem' }}>
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    style={{
                      opacity: idx < lives ? 1 : 0.22,
                      filter: idx < lives ? 'none' : 'grayscale(1)',
                      transition: 'opacity 0.2s, transform 0.2s',
                    }}
                  >
                    🩴
                  </span>
                ))}
              </div>
            </div>

            {/* Countdown Fuse Bar (updated via direct ref for zero lag!) */}
            <div style={{ height: 10, background: '#E4E4E7', borderBottom: '2.5px solid #18181B' }}>
              <div
                ref={fuseBarRef}
                style={{
                  width: '100%',
                  height: '100%',
                  backgroundColor: '#10B981',
                }}
              />
            </div>

            {/* Stage Body */}
            <div style={{ height: 420, position: 'relative' }}>
              {phase === 'intro' && (
                <div
                  className="animate-pop"
                  style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 24,
                    textAlign: 'center',
                    background: currentGame.bgTint,
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-mono)',
                      background: '#FFFFFF',
                      border: '2px solid #18181B',
                      borderRadius: 999,
                      padding: '4px 12px',
                      marginBottom: 14,
                    }}
                  >
                    {practiceSingleId ? 'PRACTICE MODE' : `CHORE #${roundNum}`}
                  </div>
                  <div style={{ fontSize: '4.4rem', lineHeight: 1, marginBottom: 12 }}>
                    {currentGame.emoji}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '2rem',
                      lineHeight: 1.05,
                      color: currentGame.accent,
                      textShadow: '0 2px 0 rgba(24,24,27,0.12)',
                      marginBottom: 10,
                    }}
                  >
                    {currentGame.command}
                  </div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#3F3F46', maxWidth: 320 }}>
                    {currentGame.hint}
                  </div>
                </div>
              )}

              {phase === 'playing' && renderActiveMicroGame()}

              {phase === 'result' && lastOutcome && (
                <div
                  className="animate-pop"
                  style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 26,
                    textAlign: 'center',
                    background: lastOutcome.won ? '#ECFDF5' : '#FEF2F2',
                  }}
                >
                  <div style={{ fontSize: '4.4rem', lineHeight: 1, marginBottom: 10 }}>
                    {lastOutcome.won ? '🎉' : '🩴💥'}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '2.1rem',
                      color: lastOutcome.won ? '#059669' : '#DC2626',
                      marginBottom: 10,
                    }}
                  >
                    {lastOutcome.won ? 'SURVIVED!' : 'CHAPPAL RECEIVED!'}
                  </div>
                  <p
                    style={{
                      margin: 0,
                      maxWidth: 340,
                      fontSize: '1.05rem',
                      fontWeight: 700,
                      color: '#18181B',
                      background: '#FFFFFF',
                      border: '2.5px solid #18181B',
                      borderRadius: 14,
                      padding: '10px 16px',
                      boxShadow: '0 4px 0 #18181B',
                    }}
                  >
                    {lastOutcome.message}
                  </p>
                </div>
              )}

              {phase === 'speedup' && (
                <div
                  className="animate-pop"
                  style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 26,
                    textAlign: 'center',
                    background: '#FFB703',
                  }}
                >
                  <Zap size={68} fill="#18181B" color="#18181B" className="animate-pulse-fast" />
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '2.2rem',
                      marginTop: 10,
                    }}
                  >
                    SPEED UP! {speedMultiplier}x
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: 6 }}>
                    ☕ Cutting Chai Just Kicked In!
                  </div>
                </div>
              )}
            </div>

            {/* Practice Quick Exit Bar */}
            {practiceSingleId && (
              <div
                style={{
                  borderTop: '2px solid #18181B',
                  padding: '8px 14px',
                  background: '#FAF8F3',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                }}
              >
                <span>Practicing: {currentGame.title}</span>
                <button
                  onClick={() => {
                    sfx.playClick();
                    roundResolvedRef.current = true;
                    setPhase('title');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    textDecoration: 'underline',
                    fontWeight: 800,
                    color: '#EF4444',
                  }}
                >
                  Switch Chore
                </button>
              </div>
            )}
          </div>
        )}

        {/* GAME OVER — VIRAL DESI SURVIVAL REPORT CARD */}
        {phase === 'gameover' && (
          <div className="stage-frame animate-pop" style={{ padding: '24px 20px', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-block',
                background: '#FFF3C4',
                border: '2px solid #18181B',
                borderRadius: 999,
                padding: '4px 14px',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '0.78rem',
                marginBottom: 12,
              }}
            >
              📋 DESI SURVIVAL REPORT CARD
            </div>

            <div style={{ fontSize: '3.6rem', lineHeight: 1, marginBottom: 6 }}>{rank.badge}</div>

            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '1.85rem',
                margin: '0 0 6px',
                color: rank.color,
              }}
            >
              {rank.title}
            </h2>

            <p style={{ margin: '0 auto 18px', color: '#52525B', fontWeight: 600, fontSize: '0.94rem', maxWidth: 360 }}>
              {rank.roast}
            </p>

            {/* Score & Streak Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <div
                style={{
                  background: '#DBEAFE',
                  border: '2.5px solid #18181B',
                  borderRadius: 16,
                  padding: '12px 10px',
                }}
              >
                <div style={{ fontSize: '0.72rem', fontWeight: 800 }}>CHORES SURVIVED</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2.1rem' }}>
                  {score}
                </div>
              </div>
              <div
                style={{
                  background: '#D1FAE5',
                  border: '2.5px solid #18181B',
                  borderRadius: 16,
                  padding: '12px 10px',
                }}
              >
                <div style={{ fontSize: '0.72rem', fontWeight: 800 }}>BEST STREAK</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2.1rem' }}>
                  {bestStreak} 🔥
                </div>
              </div>
            </div>

            {/* Wordle-Style Emoji Run Grid */}
            <div
              style={{
                background: '#FAF8F3',
                border: '2px solid #18181B',
                borderRadius: 14,
                padding: '12px 14px',
                marginBottom: 14,
              }}
            >
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#52525B', marginBottom: 8 }}>
                YOUR HOUSEHOLD RUN
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', fontSize: '1.15rem' }}>
                {history.map((item, idx) => (
                  <span
                    key={idx}
                    title={`${item.title}: ${item.message}`}
                    style={{
                      background: item.won ? '#DCFCE7' : '#FEE2E2',
                      border: '1.8px solid #18181B',
                      borderRadius: 9,
                      padding: '3px 7px',
                    }}
                  >
                    {item.emoji}
                    {item.won ? '✅' : '❌'}
                  </span>
                ))}
              </div>
              {nemesis && (
                <div style={{ marginTop: 10, fontSize: '0.8rem', fontWeight: 700, color: '#DC2626' }}>
                  💀 Final Blow: {nemesis.emoji} {nemesis.title} — “{nemesis.message}”
                </div>
              )}
            </div>

            {/* Viral Share Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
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
                  downloadInstaStoryCard(score, bestStreak, history);
                }}
                style={{
                  padding: '12px 10px',
                  fontSize: '0.88rem',
                  background: '#FCE7F3',
                }}
              >
                <Download size={17} />
                Insta Story PNG
              </button>
            </div>

            {/* Play Again */}
            <button
              className="toy-btn toy-btn-primary"
              onClick={() => startGauntlet(practiceSingleId)}
              style={{ width: '100%', padding: '15px', fontSize: '1.1rem', marginBottom: 10 }}
            >
              <RotateCcw size={20} />
              PLAY AGAIN
            </button>

            <button
              onClick={() => {
                sfx.playClick();
                setPhase('title');
              }}
              style={{
                background: 'none',
                border: 'none',
                fontWeight: 800,
                fontSize: '0.86rem',
                color: '#52525B',
                textDecoration: 'underline',
              }}
            >
              Back to Chore Menu
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
