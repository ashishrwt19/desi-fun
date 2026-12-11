import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  RotateCcw,
  Share2,
  Check,
  Trophy,
} from 'lucide-react';
import { sfx } from '../../audio/sfx';

export interface BangaloreTrafficProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

interface RoadObject {
  uid: number;
  lane: number; // 0, 1, 2
  y: number; // -10 .. 110
  kind: 'obstacle' | 'boost';
  emoji: string;
  label: string;
}

const OBSTACLES = [
  { emoji: '🏍️', label: 'Wrong-Side Bike' },
  { emoji: '🕳️', label: 'Mega Pothole' },
  { emoji: '🚌', label: 'Stopped BMTC' },
  { emoji: '🐄', label: 'Unbothered Cow' },
];

const CRASH_TOASTS = [
  '💥 Wrong-side delivery bike brushed your mirror!',
  '💥 Splashed into a 4-foot Outer Ring Road crater!',
  '💥 Metro pillar construction blocked 2 lanes!',
  '💥 Auto guy asked "Cash or Online saar?" mid-turn!',
];

const START_KM = 1.8;

export const BangaloreTrafficApp: React.FC<BangaloreTrafficProps> = ({
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const [playerLane, setPlayerLane] = useState(1);
  const [distanceKm, setDistanceKm] = useState(START_KM);
  const [shields, setShields] = useState(3);
  const [etaMins, setEtaMins] = useState(42);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [objects, setObjects] = useState<RoadObject[]>([]);
  const [toast, setToast] = useState('Steer around Silk Board chaos! Grab ☕ for shortcuts!');
  const [bestSec, setBestSec] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('desi-fun-best-silkboard') || '0');
    } catch {
      return 0;
    }
  });
  const [copied, setCopied] = useState(false);

  const phaseRef = useRef<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const laneRef = useRef(1);
  const distRef = useRef(START_KM);
  const shieldsRef = useRef(3);
  const objectsRef = useRef<RoadObject[]>([]);
  const uidRef = useRef(1);
  const bestRef = useRef(bestSec);
  bestRef.current = bestSec;

  const moveLane = (next: number) => {
    if (phaseRef.current !== 'playing') return;
    const clamped = Math.max(0, Math.min(2, next));
    if (clamped !== laneRef.current) {
      sfx.playClick();
    }
    laneRef.current = clamped;
    setPlayerLane(clamped);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveLane(laneRef.current - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveLane(laneRef.current + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const startDrive = () => {
    sfx.playHorn();
    phaseRef.current = 'playing';
    laneRef.current = 1;
    distRef.current = START_KM;
    shieldsRef.current = 3;
    objectsRef.current = [];

    setPlayerLane(1);
    setDistanceKm(START_KM);
    setShields(3);
    setEtaMins(42);
    setElapsedSec(0);
    setObjects([]);
    setCopied(false);
    setToast('🌧️ Rain started! Reach 0.00 km to escape Silk Board!');
    setPhase('playing');
  };

  // Main 60fps traffic simulation loop
  useEffect(() => {
    if (phase !== 'playing') return;
    const startAt = performance.now();
    let lastFrame = startAt;
    let lastSpawn = startAt;
    let rafId = 0;

    const tick = (now: number) => {
      if (phaseRef.current !== 'playing') return;
      const dt = Math.min(50, now - lastFrame) / 1000;
      lastFrame = now;

      const sec = (now - startAt) / 1000;
      setElapsedSec(sec);

      // Advance smoothly toward home (~0.085 km/sec -> ~21s natural run, faster with ☕ boosts!)
      distRef.current = Math.max(0, distRef.current - dt * 0.088);
      setDistanceKm(distRef.current);

      if (distRef.current <= 0) {
        phaseRef.current = 'won';
        setPhase('won');
        sfx.playWin();
        const finalTime = Number(sec.toFixed(1));
        if (bestRef.current === 0 || finalTime < bestRef.current) {
          bestRef.current = finalTime;
          setBestSec(finalTime);
          try {
            localStorage.setItem('desi-fun-best-silkboard', String(finalTime));
          } catch {
            // ignore
          }
        }
        return;
      }

      // Spawn obstacles every ~720ms (always leaving at least 1 safe lane!)
      if (now - lastSpawn >= 720) {
        lastSpawn = now;
        const allLanes = [0, 1, 2];
        for (let i = allLanes.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [allLanes[i], allLanes[j]] = [allLanes[j], allLanes[i]];
        }

        const obs1 = OBSTACLES[Math.floor(Math.random() * OBSTACLES.length)];
        objectsRef.current.push({
          uid: uidRef.current++,
          lane: allLanes[0],
          y: -8,
          kind: 'obstacle',
          emoji: obs1.emoji,
          label: obs1.label,
        });

        if (Math.random() < 0.45) {
          const obs2 = OBSTACLES[Math.floor(Math.random() * OBSTACLES.length)];
          objectsRef.current.push({
            uid: uidRef.current++,
            lane: allLanes[1],
            y: -8,
            kind: 'obstacle',
            emoji: obs2.emoji,
            label: obs2.label,
          });
        } else if (Math.random() < 0.4) {
          objectsRef.current.push({
            uid: uidRef.current++,
            lane: allLanes[1],
            y: -8,
            kind: 'boost',
            emoji: '☕',
            label: 'Gulli Shortcut',
          });
        }
      }

      // Move all objects & check collisions at player row (y: 74..90)
      const surviving: RoadObject[] = [];
      for (const obj of objectsRef.current) {
        const nextY = obj.y + dt * 56;
        if (nextY >= 74 && nextY <= 90 && obj.lane === laneRef.current) {
          if (obj.kind === 'boost') {
            sfx.playPop(900);
            distRef.current = Math.max(0, distRef.current - 0.22);
            setDistanceKm(distRef.current);
            setEtaMins((e) => Math.max(4, e - 8));
            setToast('☕ CHAI SHORTCUT! Skipped 220m of Silk Board jam!');
          } else {
            sfx.playHorn();
            sfx.playSlap();
            shieldsRef.current = Math.max(0, shieldsRef.current - 1);
            setShields(shieldsRef.current);
            setEtaMins((e) => e + 17);
            setToast(CRASH_TOASTS[Math.floor(Math.random() * CRASH_TOASTS.length)]);
            if (shieldsRef.current <= 0) {
              phaseRef.current = 'lost';
              setPhase('lost');
              sfx.playFail();
              return;
            }
          }
          continue; // consume collided object
        }

        if (nextY < 108) {
          surviving.push({ ...obj, y: nextY });
        }
      }

      objectsRef.current = surviving;
      setObjects(surviving);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  const handleCopy = async () => {
    const text =
      phase === 'won'
        ? `🚦 desi.fun — Silk Board Traffic Simulator\n🏆 MIRACLE! Escaped 1.8 km of Bangalore rain traffic in ${elapsedSec.toFixed(1)}s!\nShields Left: ${shields}/3 | Beat my commute at desi.fun`
        : `🚦 desi.fun — Silk Board Traffic Simulator\n🌧️ Stuck with ${distanceKm.toFixed(2)} km left! Maps ETA jumped to ${etaMins} mins!\nOrdered Swiggy straight to the auto. Try at desi.fun`;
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

  return (
    <div className="bg-dots" style={{ minHeight: '100vh', paddingBottom: 48 }}>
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
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 62 }}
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

          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem' }}>
            🚦 Silk Board Traffic Sim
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
        <div className="stage-frame" style={{ maxWidth: 520 }}>
          {/* GPS HUD */}
          <div
            style={{
              background: '#18181B',
              color: '#FFFFFF',
              padding: '11px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '0.88rem',
            }}
          >
            <span style={{ color: '#34D399' }}>📍 {distanceKm.toFixed(2)} km left</span>
            <span style={{ color: '#FFB703', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
              ETA: {etaMins}m
            </span>
            <div>
              {[0, 1, 2].map((s) => (
                <span key={`sh-${s}`} style={{ opacity: s < shields ? 1 : 0.22 }}>
                  🛡️
                </span>
              ))}
            </div>
          </div>

          <div style={{ padding: '14px 16px 18px', background: '#ECFDF5' }}>
            {phase === 'ready' && (
              <div style={{ textAlign: 'center', padding: '18px 8px' }}>
                <div style={{ fontSize: '3.8rem', lineHeight: 1, marginBottom: 10 }} className="animate-float">
                  🚦🛺🌧️
                </div>
                <h1 style={{ margin: '0 0 10px', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.85rem' }}>
                  Escape 1.8 km Of Silk Board!
                </h1>
                <p style={{ margin: '0 auto 18px', maxWidth: 380, fontWeight: 600, color: '#52525B', fontSize: '0.94rem' }}>
                  Dodge wrong-side bikes, mega potholes, stopped BMTC buses &amp; unbothered cows! Grab <strong>☕ Chai Shortcuts</strong> to teleport 220m ahead!
                </p>
                {bestSec > 0 && (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      background: '#DCFCE7',
                      border: '2px solid #18181B',
                      borderRadius: 999,
                      padding: '5px 14px',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      marginBottom: 16,
                    }}
                  >
                    <Trophy size={15} color="#059669" />
                    Fastest Escape: {bestSec}s
                  </div>
                )}
                <div>
                  <button
                    className="toy-btn toy-btn-primary"
                    onClick={startDrive}
                    style={{ width: '100%', maxWidth: 320, padding: '16px', fontSize: '1.12rem' }}
                  >
                    🛺 HIT OUTER RING ROAD!
                  </button>
                </div>
              </div>
            )}

            {phase === 'playing' && (
              <>
                <div
                  style={{
                    background: '#FFFFFF',
                    border: '2px solid #18181B',
                    borderRadius: 12,
                    padding: '7px 12px',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    textAlign: 'center',
                    marginBottom: 10,
                  }}
                >
                  {toast}
                </div>

                {/* 3-Lane Road Arena */}
                <div
                  style={{
                    position: 'relative',
                    height: 310,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 6,
                    background: '#334155',
                    border: '3px solid #18181B',
                    borderRadius: 18,
                    padding: 8,
                    overflow: 'hidden',
                    marginBottom: 12,
                  }}
                >
                  {[0, 1, 2].map((lane) => {
                    const laneItems = objects.filter((o) => o.lane === lane);
                    const isPlayer = playerLane === lane;
                    return (
                      <div
                        key={`lane-${lane}`}
                        onClick={() => moveLane(lane)}
                        style={{
                          position: 'relative',
                          borderRadius: 10,
                          background: isPlayer ? 'rgba(255, 183, 3, 0.14)' : 'rgba(255,255,255,0.06)',
                          borderLeft: lane > 0 ? '2px dashed rgba(255,255,255,0.35)' : 'none',
                          cursor: 'pointer',
                        }}
                      >
                        {laneItems.map((obj) => (
                          <div
                            key={`road-${obj.uid}`}
                            style={{
                              position: 'absolute',
                              top: `${obj.y}%`,
                              left: '50%',
                              transform: 'translate(-50%, -50%)',
                              fontSize: '1.95rem',
                              pointerEvents: 'none',
                              background: obj.kind === 'boost' ? '#FEF08A' : 'transparent',
                              borderRadius: '50%',
                              padding: obj.kind === 'boost' ? 3 : 0,
                            }}
                          >
                            {obj.emoji}
                          </div>
                        ))}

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
                            <div style={{ fontSize: '2.2rem', lineHeight: 1 }}>🛺</div>
                            <div
                              style={{
                                fontSize: '0.62rem',
                                fontWeight: 800,
                                background: '#FFB703',
                                border: '1.5px solid #18181B',
                                borderRadius: 6,
                                padding: '1px 6px',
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

                {/* Controls */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button
                    className="toy-btn toy-btn-blue"
                    onClick={() => moveLane(laneRef.current - 1)}
                    style={{ padding: '13px' }}
                  >
                    ⬅️ LEFT LANE
                  </button>
                  <button
                    className="toy-btn toy-btn-blue"
                    onClick={() => moveLane(laneRef.current + 1)}
                    style={{ padding: '13px' }}
                  >
                    RIGHT LANE ➡️
                  </button>
                </div>
              </>
            )}

            {(phase === 'won' || phase === 'lost') && (
              <div className="animate-pop" style={{ textAlign: 'center', padding: '12px 6px' }}>
                <div style={{ fontSize: '3.8rem', lineHeight: 1, marginBottom: 8 }}>
                  {phase === 'won' ? '🏆🏠' : '🌧️🛺'}
                </div>
                <h2
                  style={{
                    margin: '0 0 8px',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: '1.8rem',
                    color: phase === 'won' ? '#059669' : '#DC2626',
                  }}
                >
                  {phase === 'won'
                    ? `MIRACLE!! ESCAPED IN ${elapsedSec.toFixed(1)}s!`
                    : 'STUCK FOREVER AT SILK BOARD!'}
                </h2>
                <p style={{ margin: '0 auto 16px', maxWidth: 380, fontWeight: 600, color: '#52525B' }}>
                  {phase === 'won'
                    ? `You conquered 1.8 km of Bangalore rain traffic with ${shields}/3 shields intact! Google Maps is stunned.`
                    : `Auto broke down with ${distanceKm.toFixed(2)} km still left. Maps ETA jumped to ${etaMins} mins — ordered Swiggy directly to the auto!`}
                </p>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="toy-btn toy-btn-blue" onClick={handleCopy}>
                    {copied ? <Check size={17} /> : <Share2 size={17} />}
                    {copied ? 'Commute Copied!' : 'Copy Commute Flex'}
                  </button>
                  <button className="toy-btn toy-btn-primary" onClick={startDrive}>
                    <RotateCcw size={17} />
                    Drive Again
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default BangaloreTrafficApp;
