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
  Play,
} from 'lucide-react';
import { sfx } from '../../audio/sfx';
import { DELIVERIES, DeliveryType, getGullyRank } from './data';
import { downloadGullyScorecard } from './shareCard';

export interface GullyCricketProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

type GameState = 'ready' | 'windup' | 'bowling' | 'shot-feedback' | 'gameover';

type TargetId = 'nala' | 'car' | 'gate' | 'window' | 'terrace' | 'scooter' | 'chintu' | 'stumps';

interface ShotFeedback {
  title: string;
  timing: string;
  sub: string;
  color: string;
}

interface ShotResult {
  target: TargetId;
  runs: number;
  isOut: boolean;
  logSymbol: string;
  endX: number; // % in full gully field (0..100)
  endY: number; // % in full gully field (0..100)
  feedback: ShotFeedback;
}

// Timing bands along pitch travel (ballProgress: 0..100 inside full gully pitch 16%..88%)
// Early swings pull LEFT -> Straight hits WINDOW -> Late swings drive RIGHT!
function evaluateDirectionalShot(p: number): ShotResult {
  // Too early before ball even reaches hitting range
  if (p < 44) {
    return {
      target: 'stumps',
      runs: 0,
      isOut: true,
      logSymbol: 'W',
      endX: 50,
      endY: 91,
      feedback: {
        title: '🎯 CLEAN BOWLED!',
        timing: 'WAY TOO EARLY (SWUNG AT AIR)',
        sub: 'Ball went straight under the bat and rattled the chalk stumps!',
        color: '#DC2626',
      },
    };
  }

  // 44–53: Very Early Hook -> FAR LEFT OPEN NALA (OUT!)
  if (p < 53) {
    const t = (p - 44) / 9;
    return {
      target: 'nala',
      runs: 0,
      isOut: true,
      logSymbol: '🕳️',
      endX: 8 + t * 5,
      endY: 56 - t * 10,
      feedback: {
        title: '🕳️ SPLASH! BALL IN NALA!',
        timing: 'TOO EARLY — HOOKED FAR LEFT',
        sub: 'OUT! Ball fell straight into the open drainage! Go wash it!',
        color: '#DC2626',
      },
    };
  }

  // 53–61: Early Pull -> LEFT MARUTI 800 (FOUR!)
  if (p < 61) {
    const t = (p - 53) / 8;
    return {
      target: 'car',
      runs: 4,
      isOut: false,
      logSymbol: '4',
      endX: 11 + t * 6,
      endY: 36 - t * 12,
      feedback: {
        title: '🚗 LEG-SIDE FOUR!! +4',
        timing: 'EARLY PULL → MARUTI 800',
        sub: 'Cracked one-bounce straight off Uncle’s parked Maruti 800!',
        color: '#2563EB',
      },
    };
  }

  // 61–71: Early-Sweet Loft -> TOP-LEFT COLONY GATE (SIX!)
  if (p < 71) {
    const t = (p - 61) / 10;
    return {
      target: 'gate',
      runs: 6,
      isOut: false,
      logSymbol: '6',
      endX: 15 + t * 18,
      endY: 14 - t * 6,
      feedback: {
        title: '🌳 MASSIVE LEG-SIDE SIX!! +6',
        timing: 'SWEET EARLY PULL → COLONY GATE',
        sub: 'Launched clean over the mango tree and colony gate!',
        color: '#059669',
      },
    };
  }

  // 71–76: Straight Loft (0 deg) -> TOP-CENTER SHARMA UNCLE'S WINDOW (OUT!)
  if (p < 76) {
    const t = (p - 71) / 5;
    return {
      target: 'window',
      runs: 0,
      isOut: true,
      logSymbol: '🪟',
      endX: 46 + t * 8,
      endY: 9,
      feedback: {
        title: '🪟💥 SHARMA UNCLE’S WINDOW!',
        timing: 'DEAD STRAIGHT → GLASS SHATTERED!',
        sub: 'OUT! "Jo marega wohi laayega!" Run before Uncle comes out!',
        color: '#DC2626',
      },
    };
  }

  // 76–86: Late-Sweet Drive -> TOP-RIGHT TERRACE (SIX!)
  if (p < 86) {
    const t = (p - 76) / 10;
    return {
      target: 'terrace',
      runs: 6,
      isOut: false,
      logSymbol: '6',
      endX: 67 + t * 19,
      endY: 8 + t * 6,
      feedback: {
        title: '🏠 MASSIVE OFF-SIDE SIX!! +6',
        timing: 'SWEET LATE LOFT → ROOF TERRACE',
        sub: 'Clean lofted cover drive straight onto Auntie’s terrace!',
        color: '#059669',
      },
    };
  }

  // 86–92: Late Cut -> RIGHT CHETAK SCOOTER (FOUR!)
  if (p < 92) {
    const t = (p - 86) / 6;
    return {
      target: 'scooter',
      runs: 4,
      isOut: false,
      logSymbol: '4',
      endX: 84 + t * 6,
      endY: 25 + t * 11,
      feedback: {
        title: '🛵 OFF-SIDE FOUR!! +4',
        timing: 'LATE CUT → PARKED SCOOTER',
        sub: 'Rattled past the Chetak scooter to the gully boundary!',
        color: '#2563EB',
      },
    };
  }

  // 92–97: Very Late Edge -> FAR RIGHT CHINTU (ONE TIP ONE HAND OUT!)
  if (p < 97) {
    const t = (p - 92) / 5;
    return {
      target: 'chintu',
      runs: 0,
      isOut: true,
      logSymbol: '🤚',
      endX: 86 + t * 5,
      endY: 48 + t * 10,
      feedback: {
        title: '🤚 ONE TIP ONE HAND OUT!',
        timing: 'TOO LATE — EDGED TO RIGHT WALL',
        sub: 'Chintu grabbed it one-handed off the wall! Out hai bhai!',
        color: '#DC2626',
      },
    };
  }

  // Missed completely
  return {
    target: 'stumps',
    runs: 0,
    isOut: true,
    logSymbol: 'W',
    endX: 50,
    endY: 92,
    feedback: {
      title: '🎯 CLEAN BOWLED!',
      timing: 'TOO LATE!',
      sub: 'Ball crashed straight into the chalk stumps on the wall!',
      color: '#DC2626',
    },
  };
}

// Compute live aim direction angle (-68° left -> 0° center -> +68° right) from ball progress
function getAimAngleDeg(p: number): number {
  const clamped = Math.max(44, Math.min(97, p));
  // Map 44..97 -> -68..+68 (passing 0° right at 73.5 inside Window band!)
  if (clamped <= 73.5) {
    return -68 + ((clamped - 44) / (73.5 - 44)) * 68;
  }
  return ((clamped - 73.5) / (97 - 73.5)) * 68;
}

function getLiveZoneHint(p: number): { label: string; color: string } {
  if (p < 44) return { label: 'WAIT FOR BALL...', color: '#52525B' };
  if (p < 53) return { label: '🕳️ AIMING: NALA (DANGER!)', color: '#DC2626' };
  if (p < 61) return { label: '🚗 AIMING: LEFT FOUR!', color: '#2563EB' };
  if (p < 71) return { label: '🌳 AIMING: LEFT SIX!!', color: '#059669' };
  if (p < 76) return { label: '🪟 AIMING: WINDOW (DANGER!)', color: '#DC2626' };
  if (p < 86) return { label: '🏠 AIMING: RIGHT SIX!!', color: '#059669' };
  if (p < 92) return { label: '🛵 AIMING: RIGHT FOUR!', color: '#2563EB' };
  return { label: '🤚 AIMING: CHINTU (OUT!)', color: '#DC2626' };
}

export const GullyCricketApp: React.FC<GullyCricketProps> = ({
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [gameState, setGameState] = useState<GameState>('ready');
  const [runs, setRuns] = useState(0);
  const [wicketsLeft, setWicketsLeft] = useState(3);
  const [ballsFaced, setBallsFaced] = useState(0);
  const [sixes, setSixes] = useState(0);
  const [fours, setFours] = useState(0);
  const [ballLog, setBallLog] = useState<string[]>([]);
  const [delivery, setDelivery] = useState<DeliveryType>(DELIVERIES[0]);

  // Ball position in FULL gully field coordinates (0..100%)
  const [ballProgress, setBallProgress] = useState(0); // 0..100 pitch travel
  const [ballX, setBallX] = useState(50);
  const [ballY, setBallY] = useState(19);
  const [shotTrail, setShotTrail] = useState<{ fromX: number; fromY: number; toX: number; toY: number; color: string } | null>(null);
  const [hitTarget, setHitTarget] = useState<TargetId | null>(null);
  const [feedback, setFeedback] = useState<ShotFeedback | null>(null);
  const [batSwinging, setBatSwinging] = useState(false);

  const [bestRuns, setBestRuns] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('desi-fun-best-gully-cricket') || '0');
    } catch {
      return 0;
    }
  });
  const [copied, setCopied] = useState(false);

  // Refs for smooth 60fps loop & zero stale closures
  const stateRef = useRef<GameState>('ready');
  const progressRef = useRef(0);
  const runsRef = useRef(0);
  const wicketsRef = useRef(3);
  const ballsRef = useRef(0);
  const trialUsedRef = useRef(false);
  const bestRunsRef = useRef(bestRuns);
  bestRunsRef.current = bestRuns;
  const rafRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const applyShotRef = useRef<(shot: ShotResult, swingY: number) => void>(() => {});

  const bowlNextBall = useCallback(() => {
    clearTimers();
    const chosen = DELIVERIES[Math.floor(Math.random() * DELIVERIES.length)];
    const speedBoost = 1 + Math.min(0.26, runsRef.current * 0.0045);
    const dur = Math.round(chosen.durationMs / speedBoost);

    setDelivery(chosen);
    setBallProgress(0);
    progressRef.current = 0;
    setBallX(50);
    setBallY(20);
    setShotTrail(null);
    setHitTarget(null);
    setBatSwinging(false);
    setFeedback(null);

    stateRef.current = 'windup';
    setGameState('windup');

    timerRef.current = window.setTimeout(() => {
      if (stateRef.current !== 'windup') return;
      stateRef.current = 'bowling';
      setGameState('bowling');
      sfx.playWhoosh();

      const start = performance.now();
      const tick = (now: number) => {
        if (stateRef.current !== 'bowling') return;
        const p = ((now - start) / dur) * 100;
        progressRef.current = p;
        setBallProgress(p);
        // Pitch runs vertically from y = 20% (bowler) down to y = 88% (batter/stumps)
        const fieldY = 20 + (p / 100) * 68;
        setBallY(fieldY);

        if (p >= 98) {
          applyShotRef.current(evaluateDirectionalShot(100), 87);
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    }, 480);
  }, [clearTimers]);

  const applyShot = useCallback(
    (shot: ShotResult, swingFieldY: number) => {
      if (stateRef.current !== 'bowling') return;
      clearTimers();
      stateRef.current = 'shot-feedback';
      setGameState('shot-feedback');
      setHitTarget(shot.target);

      // Animate ball flying from contact point to exact landmark!
      setShotTrail({
        fromX: 50,
        fromY: swingFieldY,
        toX: shot.endX,
        toY: shot.endY,
        color: shot.feedback.color,
      });
      setBallX(shot.endX);
      setBallY(shot.endY);

      // Authentic Gully Cricket Rule: Ball #1 is ALWAYS Trial Ball if you get out!
      if (shot.isOut && ballsRef.current === 0 && !trialUsedRef.current) {
        trialUsedRef.current = true;
        sfx.playHorn();
        setFeedback({
          title: '📢 TRIAL BALL THA BHAI!',
          timing: `${shot.feedback.timing} — SAVED!`,
          sub: 'First ball doesn’t count in gully cricket! Keep batting!',
          color: '#D97706',
        });
        timerRef.current = window.setTimeout(() => bowlNextBall(), 1350);
        return;
      }

      ballsRef.current += 1;
      setBallsFaced(ballsRef.current);

      if (shot.isOut) {
        if (shot.target === 'window') sfx.playSlap();
        sfx.playFail();
        wicketsRef.current = Math.max(0, wicketsRef.current - 1);
        setWicketsLeft(wicketsRef.current);
      } else {
        if (shot.runs === 6) {
          setSixes((s) => s + 1);
          sfx.playWin();
        } else {
          setFours((f) => f + 1);
          sfx.playPop(800);
        }
        runsRef.current += shot.runs;
        setRuns(runsRef.current);
        if (runsRef.current > bestRunsRef.current) {
          bestRunsRef.current = runsRef.current;
          setBestRuns(runsRef.current);
          try {
            localStorage.setItem('desi-fun-best-gully-cricket', String(runsRef.current));
          } catch {
            // ignore
          }
        }
      }

      setFeedback(shot.feedback);
      setBallLog((prev) => [...prev, shot.logSymbol]);

      if (wicketsRef.current <= 0) {
        timerRef.current = window.setTimeout(() => {
          stateRef.current = 'gameover';
          setGameState('gameover');
        }, 1400);
      } else {
        timerRef.current = window.setTimeout(() => {
          bowlNextBall();
        }, 1280);
      }
    },
    [bowlNextBall, clearTimers]
  );

  applyShotRef.current = applyShot;

  const handleSwing = useCallback(() => {
    if (stateRef.current !== 'bowling') return;
    setBatSwinging(true);
    const p = progressRef.current;
    const contactFieldY = 20 + (p / 100) * 68;
    const shot = evaluateDirectionalShot(p);
    applyShotRef.current(shot, contactFieldY);
  }, []);

  const startInnings = useCallback(() => {
    sfx.playClick();
    clearTimers();
    runsRef.current = 0;
    wicketsRef.current = 3;
    ballsRef.current = 0;
    trialUsedRef.current = false;
    setRuns(0);
    setWicketsLeft(3);
    setBallsFaced(0);
    setSixes(0);
    setFours(0);
    setBallLog([]);
    setCopied(false);
    bowlNextBall();
  }, [bowlNextBall, clearTimers]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        if (stateRef.current === 'ready' || stateRef.current === 'gameover') {
          startInnings();
        } else if (stateRef.current === 'bowling') {
          handleSwing();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSwing, startInnings]);

  const handleCopyShare = async () => {
    const rank = getGullyRank(runs);
    const text = [
      `🏏 desi.fun — One Tip One Hand (Gully Cricket)`,
      `Score: ${runs} (${ballsFaced} balls) | 6s: ${sixes} | 4s: ${fours}`,
      `Rank: ${rank.emoji} ${rank.title}`,
      `Balls: ${ballLog.slice(-12).join(' ')}`,
      `Steer around Sharma Uncle's window! Play at desi.fun`,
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

  const rank = getGullyRank(runs);
  const oversStr = `${Math.floor(ballsFaced / 6)}.${ballsFaced % 6} ov`;
  const liveHint = getLiveZoneHint(ballProgress);
  const isSixTiming =
    gameState === 'bowling' &&
    ((ballProgress >= 61 && ballProgress < 71) || (ballProgress >= 76 && ballProgress < 86));
  const isDangerTiming =
    gameState === 'bowling' &&
    ((ballProgress >= 44 && ballProgress < 53) ||
      (ballProgress >= 71 && ballProgress < 76) ||
      ballProgress >= 92);

  // Aim arrow endpoint from batter (50, 82) sweeping -68° -> +68°
  const aimAngleRad = ((getAimAngleDeg(ballProgress) - 90) * Math.PI) / 180;
  const aimEndX = 50 + Math.cos(aimAngleRad) * 32;
  const aimEndY = 82 + Math.sin(aimAngleRad) * 32;
  const ballScale = 0.8 + Math.max(0, Math.min(1, ballProgress / 100)) * 0.42;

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
            <span>🏏</span>
            <span>One Tip One Hand</span>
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

      <main className="container" style={{ paddingTop: 18 }}>
        <div
          className={`stage-frame ${hitTarget === 'window' ? 'animate-shake' : ''}`}
          style={{ maxWidth: 540, background: '#FFFFFF' }}
        >
          {/* Scoreboard HUD */}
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
              fontSize: '0.92rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: '#FFB703', fontSize: '1.1rem' }}>
                {runs}/{3 - wicketsLeft}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: '#D4D4D8' }}>
                ({oversStr})
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {bestRuns > 0 && (
                <span
                  style={{
                    fontSize: '0.78rem',
                    color: '#34D399',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Trophy size={13} /> {bestRuns}
                </span>
              )}
              <div style={{ display: 'flex', gap: 3, fontSize: '1rem' }}>
                {[0, 1, 2].map((w) => (
                  <span key={`w-${w}`} style={{ opacity: w < wicketsLeft ? 1 : 0.22 }}>
                    🏏
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* READY SCREEN */}
          {gameState === 'ready' && (
            <div style={{ padding: '24px 20px', textAlign: 'center' }}>
              <div
                style={{
                  display: 'inline-block',
                  background: '#DBEAFE',
                  border: '2px solid #18181B',
                  borderRadius: 999,
                  padding: '4px 14px',
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  marginBottom: 12,
                }}
              >
                🎯 DIRECTIONAL TIMING • TRIAL BALL INCLUDED
              </div>
              <div style={{ fontSize: '3.5rem', lineHeight: 1, marginBottom: 10 }} className="animate-float">
                🏏🪟
              </div>
              <h1
                style={{
                  margin: '0 0 10px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '1.95rem',
                }}
              >
                One Tip One Hand
              </h1>
              <p
                style={{
                  margin: '0 auto 16px',
                  maxWidth: 380,
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  color: '#52525B',
                  lineHeight: 1.45,
                }}
              >
                Your <strong>swing timing controls shot direction</strong>! Early hits pull LEFT (🕳️ Nala / 🚗 4 / 🌳 6), straight hits smash <strong>🪟 Sharma Uncle’s Window</strong>, and late hits drive RIGHT (🏠 6 / 🛵 4 / 🤚 Chintu)!
              </p>

              <button
                className="toy-btn toy-btn-primary"
                onClick={startInnings}
                style={{ width: '100%', maxWidth: 320, padding: '16px 24px', fontSize: '1.12rem' }}
              >
                <Play size={20} fill="#18181B" />
                START BATTING
              </button>
            </div>
          )}

          {/* LIVE 2D DIRECTIONAL GULLY ARENA */}
          {(gameState === 'windup' || gameState === 'bowling' || gameState === 'shot-feedback') && (
            <div style={{ padding: '12px 14px 16px', background: '#EFF6FF' }}>
              {/* Top Delivery & Live Aim Readout */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  gap: 6,
                }}
              >
                <span>
                  {delivery.emoji} {delivery.name}
                </span>
                <span
                  style={{
                    background: gameState === 'windup' ? '#FFB703' : '#FFFFFF',
                    color: gameState === 'bowling' ? liveHint.color : '#18181B',
                    border: '2px solid #18181B',
                    borderRadius: 999,
                    padding: '2px 10px',
                    fontSize: '0.72rem',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {gameState === 'windup'
                    ? '🏃🏽‍♂️ BOWLING...'
                    : gameState === 'bowling'
                    ? liveHint.label
                    : ballsFaced === 0 && !trialUsedRef.current
                    ? '📢 TRIAL BALL'
                    : delivery.tag}
                </span>
              </div>

              {/* Full 2D Gully Field Stage */}
              <div
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleSwing();
                }}
                style={{
                  position: 'relative',
                  height: 350,
                  borderRadius: 18,
                  border: '3px solid #18181B',
                  background: 'radial-gradient(circle at 50% 85%, #E2E8F0 0%, #CBD5E1 100%)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  marginBottom: 12,
                  userSelect: 'none',
                  touchAction: 'manipulation',
                }}
              >
                {/* SVG Layer: Live Aim Sweeper Arrow + Actual Shot Trajectory Trail */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                    zIndex: 4,
                  }}
                >
                  {/* Sweeping Aim Vector while bowling */}
                  {gameState === 'bowling' && ballProgress >= 42 && (
                    <line
                      x1="50"
                      y1="82"
                      x2={aimEndX}
                      y2={aimEndY}
                      stroke={liveHint.color}
                      strokeWidth="1.2"
                      strokeDasharray="2.2 1.8"
                      opacity="0.85"
                    />
                  )}
                  {/* Shot Flight Trail after hitting */}
                  {shotTrail && (
                    <line
                      x1={shotTrail.fromX}
                      y1={shotTrail.fromY}
                      x2={shotTrail.toX}
                      y2={shotTrail.toY}
                      stroke={shotTrail.color}
                      strokeWidth="1.6"
                      strokeDasharray="2.5 1.5"
                    />
                  )}
                </svg>

                {/* --- 7 PHYSICAL GULLY LANDMARKS AROUND THE SEMICIRCLE --- */}

                {/* Top Boundary Row: Gate (6) • Window (OUT) • Terrace (6) */}
                <div
                  style={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    right: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 4,
                    zIndex: 2,
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    style={{
                      background: hitTarget === 'gate' ? '#10B981' : '#DCFCE7',
                      color: hitTarget === 'gate' ? '#FFFFFF' : '#065F46',
                      border: '2px solid #18181B',
                      borderRadius: 10,
                      padding: '3px 7px',
                      fontSize: '0.64rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-display)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    🌳 Gate • 6
                  </div>

                  <div
                    style={{
                      background: hitTarget === 'window' ? '#EF4444' : '#FEE2E2',
                      color: hitTarget === 'window' ? '#FFFFFF' : '#991B1B',
                      border: '2px solid #18181B',
                      borderRadius: 10,
                      padding: '3px 8px',
                      fontSize: '0.64rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-display)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {hitTarget === 'window' ? '💥 SMASHED!' : '🪟 Window (OUT)'}
                  </div>

                  <div
                    style={{
                      background: hitTarget === 'terrace' ? '#10B981' : '#DCFCE7',
                      color: hitTarget === 'terrace' ? '#FFFFFF' : '#065F46',
                      border: '2px solid #18181B',
                      borderRadius: 10,
                      padding: '3px 7px',
                      fontSize: '0.64rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-display)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    🏠 Terrace • 6
                  </div>
                </div>

                {/* Mid-Left: Maruti 800 (4) */}
                <div
                  style={{
                    position: 'absolute',
                    top: '27%',
                    left: 8,
                    background: hitTarget === 'car' ? '#3B82F6' : '#DBEAFE',
                    color: hitTarget === 'car' ? '#FFFFFF' : '#1E40AF',
                    border: '2px solid #18181B',
                    borderRadius: 10,
                    padding: '3px 7px',
                    fontSize: '0.66rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-display)',
                    textAlign: 'center',
                    zIndex: 2,
                  }}
                >
                  🚗 Maruti<br />+4
                </div>

                {/* Mid-Right: Scooter (4) */}
                <div
                  style={{
                    position: 'absolute',
                    top: '27%',
                    right: 8,
                    background: hitTarget === 'scooter' ? '#3B82F6' : '#DBEAFE',
                    color: hitTarget === 'scooter' ? '#FFFFFF' : '#1E40AF',
                    border: '2px solid #18181B',
                    borderRadius: 10,
                    padding: '3px 7px',
                    fontSize: '0.66rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-display)',
                    textAlign: 'center',
                    zIndex: 2,
                  }}
                >
                  🛵 Scooter<br />+4
                </div>

                {/* Far-Left: Open Nala (OUT!) */}
                <div
                  style={{
                    position: 'absolute',
                    top: '51%',
                    left: 8,
                    background: hitTarget === 'nala' ? '#EF4444' : '#FEF2F2',
                    color: hitTarget === 'nala' ? '#FFFFFF' : '#991B1B',
                    border: '2px solid #18181B',
                    borderRadius: 10,
                    padding: '3px 7px',
                    fontSize: '0.66rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-display)',
                    textAlign: 'center',
                    zIndex: 2,
                  }}
                >
                  🕳️ Nala<br />OUT
                </div>

                {/* Far-Right: Chintu Fielder (One Tip One Hand OUT!) */}
                <div
                  style={{
                    position: 'absolute',
                    top: '51%',
                    right: 8,
                    background: hitTarget === 'chintu' ? '#EF4444' : '#FEF2F2',
                    color: hitTarget === 'chintu' ? '#FFFFFF' : '#991B1B',
                    border: '2px solid #18181B',
                    borderRadius: 10,
                    padding: '3px 7px',
                    fontSize: '0.66rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-display)',
                    textAlign: 'center',
                    zIndex: 2,
                  }}
                >
                  🤚 Chintu<br />1-Tip
                </div>

                {/* Center Concrete Pitch Strip (y = 20% to y = 88% in full gully coordinates!) */}
                <div
                  style={{
                    position: 'absolute',
                    top: '20%',
                    height: '68%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 112,
                    background: '#FEF3C7',
                    border: '2.5px solid #92400E',
                    borderRadius: 10,
                    zIndex: 1,
                    overflow: 'hidden',
                  }}
                >
                  {/* Visual Directional Timing Bands matching evaluateDirectionalShot EXACTLY */}
                  {/* Left 4 (53–61%) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '53%',
                      height: '8%',
                      left: 0,
                      right: 0,
                      background: 'rgba(59, 130, 246, 0.22)',
                    }}
                  />
                  {/* Left 6 (61–71%) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '61%',
                      height: '10%',
                      left: 0,
                      right: 0,
                      background: 'rgba(16, 185, 129, 0.36)',
                      borderTop: '1.5px solid #059669',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.56rem',
                      fontWeight: 800,
                      color: '#065F46',
                    }}
                  >
                    ⬅️ 6 (GATE)
                  </div>
                  {/* Center Window Hazard (71–76%) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '71%',
                      height: '5%',
                      left: 0,
                      right: 0,
                      background: 'rgba(239, 68, 68, 0.42)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.52rem',
                      fontWeight: 800,
                      color: '#7F1D1D',
                    }}
                  >
                    🪟
                  </div>
                  {/* Right 6 (76–86%) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '76%',
                      height: '10%',
                      left: 0,
                      right: 0,
                      background: 'rgba(16, 185, 129, 0.36)',
                      borderBottom: '1.5px solid #059669',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.56rem',
                      fontWeight: 800,
                      color: '#065F46',
                    }}
                  >
                    6 (TERRACE) ➡️
                  </div>
                  {/* Right 4 (86–92%) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '86%',
                      height: '6%',
                      left: 0,
                      right: 0,
                      background: 'rgba(59, 130, 246, 0.22)',
                    }}
                  />
                </div>

                {/* Bowler at Top of Pitch */}
                <div
                  className={gameState === 'windup' ? 'animate-wiggle' : ''}
                  style={{
                    position: 'absolute',
                    top: '18%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: '1.5rem',
                    zIndex: 3,
                    pointerEvents: 'none',
                  }}
                >
                  🏃🏽‍♂️
                </div>

                {/* Cosco Tennis Ball (flies anywhere across full 2D gully!) */}
                <div
                  style={{
                    position: 'absolute',
                    top: `${ballY}%`,
                    left: `${ballX}%`,
                    transform: `translate(-50%, -50%) scale(${ballScale})`,
                    fontSize: '1.5rem',
                    lineHeight: 1,
                    zIndex: 6,
                    opacity: gameState === 'windup' ? 0.5 : 1,
                    filter: 'drop-shadow(0 3px 2px rgba(24,24,27,0.35))',
                    transition:
                      gameState === 'shot-feedback'
                        ? 'top 0.28s cubic-bezier(0.22, 1, 0.36, 1), left 0.28s cubic-bezier(0.22, 1, 0.36, 1)'
                        : 'none',
                    pointerEvents: 'none',
                  }}
                >
                  🎾
                </div>

                {/* Batter & Chalk Stumps */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 6,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    zIndex: 5,
                    pointerEvents: 'none',
                  }}
                >
                  <span
                    style={{
                      fontSize: '1.85rem',
                      display: 'inline-block',
                      transform: batSwinging ? 'rotate(-65deg) scale(1.18)' : 'rotate(14deg)',
                      transition: 'transform 0.08s ease',
                    }}
                  >
                    🏏
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                      fontSize: '0.76rem',
                      background: '#FFFFFF',
                      border: '2px solid #18181B',
                      borderRadius: 6,
                      padding: '1px 6px',
                    }}
                  >
                    |||
                  </span>
                </div>

                {/* Dead-Center Feedback Overlay */}
                {feedback && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 16,
                      background: 'rgba(24, 24, 27, 0.14)',
                      zIndex: 10,
                      pointerEvents: 'none',
                    }}
                  >
                    <div
                      className="animate-pop"
                      style={{
                        width: '100%',
                        maxWidth: 340,
                        background: '#FFFFFF',
                        border: `3px solid ${feedback.color}`,
                        borderRadius: 16,
                        padding: '12px 14px',
                        textAlign: 'center',
                        boxShadow: '0 6px 0 #18181B',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          fontFamily: 'var(--font-mono)',
                          color: '#52525B',
                          marginBottom: 3,
                        }}
                      >
                        {feedback.timing}
                      </div>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 800,
                          fontSize: '1.22rem',
                          color: feedback.color,
                          lineHeight: 1.15,
                        }}
                      >
                        {feedback.title}
                      </div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#3F3F46', marginTop: 4 }}>
                        {feedback.sub}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Giant SWING Button */}
              <button
                className={`toy-btn ${
                  isSixTiming ? 'toy-btn-success' : isDangerTiming ? 'toy-btn-danger' : 'toy-btn-primary'
                }`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleSwing();
                }}
                disabled={gameState !== 'bowling'}
                style={{ width: '100%', padding: '16px', fontSize: '1.12rem', marginBottom: 10 }}
              >
                {gameState === 'windup'
                  ? '⏳ BOWLER RUNNING IN...'
                  : isSixTiming
                  ? '🔥 SIX ZONE! SWING NOW!! (SPACE)'
                  : '🏏 SWING BAT! (SPACE)'}
              </button>

              {/* Recent Ball-by-Ball Pills */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', minHeight: 26 }}>
                {ballLog.slice(-10).map((sym, idx) => (
                  <span
                    key={`ball-${idx}`}
                    style={{
                      background:
                        sym === '6'
                          ? '#10B981'
                          : sym === '4'
                          ? '#3B82F6'
                          : sym === 'W' || sym === '🪟' || sym === '🕳️' || sym === '🤚'
                          ? '#EF4444'
                          : '#FFFFFF',
                      color:
                        sym === '6' ||
                        sym === '4' ||
                        sym === 'W' ||
                        sym === '🪟' ||
                        sym === '🕳️' ||
                        sym === '🤚'
                          ? '#FFFFFF'
                          : '#18181B',
                      border: '1.8px solid #18181B',
                      borderRadius: 8,
                      padding: '2px 8px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                    }}
                  >
                    {sym}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* GAME OVER SCORECARD */}
          {gameState === 'gameover' && (
            <div className="animate-pop" style={{ padding: '24px 20px', textAlign: 'center' }}>
              <div
                style={{
                  display: 'inline-block',
                  background: '#DBEAFE',
                  border: '2px solid #18181B',
                  borderRadius: 999,
                  padding: '4px 14px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.76rem',
                  marginBottom: 10,
                }}
              >
                🏏 INNINGS OVER — GULLY SCORECARD
              </div>

              <div style={{ fontSize: '3.6rem', lineHeight: 1, marginBottom: 6 }}>{rank.emoji}</div>
              <h2
                style={{
                  margin: '0 0 6px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '1.75rem',
                  color: rank.color,
                }}
              >
                {rank.title}
              </h2>
              <p
                style={{
                  margin: '0 auto 16px',
                  maxWidth: 360,
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  color: '#52525B',
                }}
              >
                {rank.roast}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
                <div style={{ background: '#FEF3C7', border: '2px solid #18181B', borderRadius: 14, padding: 10 }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800 }}>RUNS</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem' }}>{runs}</div>
                </div>
                <div style={{ background: '#D1FAE5', border: '2px solid #18181B', borderRadius: 14, padding: 10 }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800 }}>SIXES</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem' }}>{sixes}</div>
                </div>
                <div style={{ background: '#DBEAFE', border: '2px solid #18181B', borderRadius: 14, padding: 10 }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800 }}>FOURS</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem' }}>{fours}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                <button
                  className="toy-btn toy-btn-blue"
                  onClick={handleCopyShare}
                  style={{ padding: '12px 10px', fontSize: '0.88rem' }}
                >
                  {copied ? <Check size={17} /> : <Share2 size={17} />}
                  {copied ? 'Copied!' : 'Copy Score'}
                </button>
                <button
                  className="toy-btn"
                  onClick={() => {
                    sfx.playPop(760);
                    downloadGullyScorecard(runs, ballsFaced, sixes, fours, ballLog);
                  }}
                  style={{ padding: '12px 10px', fontSize: '0.88rem', background: '#DBEAFE' }}
                >
                  <Download size={17} />
                  Insta Story PNG
                </button>
              </div>

              <button
                className="toy-btn toy-btn-primary"
                onClick={startInnings}
                style={{ width: '100%', padding: '15px', fontSize: '1.08rem' }}
              >
                <RotateCcw size={18} />
                BAT AGAIN
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default GullyCricketApp;
