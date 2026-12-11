import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  RotateCcw,
  Share2,
  Check,
  FilePlus,
} from 'lucide-react';
import { sfx } from '../../audio/sfx';

export interface ExamHallProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

type TeacherState = 'away' | 'turning' | 'watching';

export const ExamHallSurvivalApp: React.FC<ExamHallProps> = ({
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const [teacher, setTeacher] = useState<TeacherState>('away');
  const [copying, setCopying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [warnings, setWarnings] = useState(0);
  const [timeLeft, setTimeLeft] = useState(28);
  const [needsExtraSheet, setNeedsExtraSheet] = useState(false);
  const [extraSheetUsed, setExtraSheetUsed] = useState(false);
  const [lossReason, setLossReason] = useState('');
  const [toast, setToast] = useState('Hold COPY while Sharma Ma’am looks away!');
  const [copied, setCopied] = useState(false);

  const phaseRef = useRef<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const teacherRef = useRef<TeacherState>('away');
  const copyingRef = useRef(false);
  const progressRef = useRef(0);
  const warningsRef = useRef(0);
  const extraUsedRef = useRef(false);
  const needsExtraRef = useRef(false);
  const caughtCooldownRef = useRef(0);

  const startExam = () => {
    sfx.playClick();
    phaseRef.current = 'playing';
    teacherRef.current = 'away';
    copyingRef.current = false;
    progressRef.current = 0;
    warningsRef.current = 0;
    extraUsedRef.current = false;
    needsExtraRef.current = false;
    caughtCooldownRef.current = 0;

    setTeacher('away');
    setCopying(false);
    setProgress(0);
    setWarnings(0);
    setTimeLeft(28);
    setNeedsExtraSheet(false);
    setExtraSheetUsed(false);
    setLossReason('');
    setCopied(false);
    setToast('✍️ Hold COPY while Ma’am writes on the board!');
    setPhase('playing');
  };

  // Teacher AI state machine (Away -> Turning warning -> Watching -> Away)
  useEffect(() => {
    if (phase !== 'playing') return;
    let timerId = 0;

    const scheduleNext = () => {
      if (phaseRef.current !== 'playing') return;
      const current = teacherRef.current;
      let delay = 1800;
      let next: TeacherState = 'turning';

      if (current === 'away') {
        delay = 1400 + Math.random() * 1400;
        next = 'turning';
      } else if (current === 'turning') {
        delay = 700; // crisp fair warning window!
        next = 'watching';
      } else {
        delay = 1100 + Math.random() * 1100;
        next = 'away';
      }

      timerId = window.setTimeout(() => {
        if (phaseRef.current !== 'playing') return;
        teacherRef.current = next;
        setTeacher(next);
        if (next === 'turning') {
          sfx.playTick(true);
          setToast('⚠️ SHARMA MA’AM IS TURNING AROUND! STOP COPYING!');
        } else if (next === 'watching') {
          setToast('👁️ ACT INNOCENT! STARE AT THE CEILING FAN!');
        } else {
          setToast('🟢 Safe! Ma’am is reading WhatsApp — COPY FAST!');
        }
        scheduleNext();
      }, delay);
    };

    scheduleNext();
    return () => window.clearTimeout(timerId);
  }, [phase]);

  // 60fps progress + caught detection loop
  useEffect(() => {
    if (phase !== 'playing') return;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (phaseRef.current !== 'playing') return;
      const dt = Math.min(50, now - last) / 1000;
      last = now;

      if (copyingRef.current) {
        if (teacherRef.current === 'watching' && now > caughtCooldownRef.current) {
          caughtCooldownRef.current = now + 900;
          copyingRef.current = false;
          setCopying(false);
          sfx.playSlap();
          warningsRef.current += 1;
          setWarnings(warningsRef.current);
          setToast(`🚨 CAUGHT PEEKING! Warning ${warningsRef.current}/3!`);

          if (warningsRef.current >= 3) {
            phaseRef.current = 'lost';
            setLossReason('Sharma Ma’am confiscated your paper & called the Principal!');
            setPhase('lost');
            sfx.playFail();
            return;
          }
        } else if (!needsExtraRef.current && teacherRef.current !== 'watching') {
          const nextProg = Math.min(100, progressRef.current + dt * 13.5);
          progressRef.current = nextProg;
          setProgress(nextProg);

          // Trigger classic "MA'AM EXTRA SHEET!" stop at 50%
          if (nextProg >= 50 && !extraUsedRef.current) {
            needsExtraRef.current = true;
            copyingRef.current = false;
            setCopying(false);
            setNeedsExtraSheet(true);
            sfx.playBeep(860, 0.08);
            setToast('📄 Main sheet full! Shout “MA’AM EXTRA SHEET!” to keep writing!');
          }

          if (nextProg >= 100) {
            phaseRef.current = 'won';
            copyingRef.current = false;
            setCopying(false);
            setPhase('won');
            sfx.playWin();
            return;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (phaseRef.current === 'playing') {
            phaseRef.current = 'lost';
            setLossReason('BELL RANG!! “PENS DOWN!” You left 4 long answers blank.');
            setPhase('lost');
            sfx.playFail();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  // Keyboard hold Space support
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space' && phaseRef.current === 'playing' && !needsExtraRef.current) {
        e.preventDefault();
        copyingRef.current = true;
        setCopying(true);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        copyingRef.current = false;
        setCopying(false);
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const grabExtraSheet = () => {
    sfx.playPop(820);
    extraUsedRef.current = true;
    needsExtraRef.current = false;
    setExtraSheetUsed(true);
    setNeedsExtraSheet(false);
    setToast('🧵 Tied supplementary thread! Finish the last 50%!');
  };

  const handleCopyShare = async () => {
    const text =
      phase === 'won'
        ? `🏫 desi.fun — Indian Exam Hall Survival\nResult: ✅ PASSED 96/100 with ${timeLeft}s left (${warnings}/3 warnings!)\nCopied Rohan’s whole sheet under Sharma Ma’am’s nose! Play at desi.fun`
        : `🏫 desi.fun — Indian Exam Hall Survival\nResult: 😭 ${lossReason} (${Math.round(progress)}% written)\nCan you survive the invigilator? Play at desi.fun`;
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
            🏫 Indian Exam Hall Survival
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
        <div className="stage-frame" style={{ maxWidth: 540 }}>
          {/* Exam Hall HUD */}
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
              fontSize: '0.9rem',
            }}
          >
            <span style={{ color: '#FFB703' }}>SHEET: {Math.round(progress)}%</span>
            <span style={{ fontFamily: 'var(--font-mono)', color: timeLeft <= 7 ? '#EF4444' : '#34D399' }}>
              ⏱️ {timeLeft}s
            </span>
            <span>
              {[0, 1, 2].map((w) => (
                <span key={`warn-${w}`} style={{ opacity: w < 3 - warnings ? 1 : 0.22 }}>
                  ⚠️
                </span>
              ))}
            </span>
          </div>

          <div style={{ padding: '18px 16px', background: '#FDF2F8' }}>
            {phase === 'ready' && (
              <div style={{ textAlign: 'center', padding: '14px 6px' }}>
                <div style={{ fontSize: '3.8rem', lineHeight: 1, marginBottom: 10 }} className="animate-float">
                  👩🏽‍🏫📝👀
                </div>
                <h1 style={{ margin: '0 0 10px', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.85rem' }}>
                  Copy Rohan’s Sheet Without Getting Caught!
                </h1>
                <p style={{ margin: '0 auto 18px', maxWidth: 390, fontWeight: 600, color: '#52525B', fontSize: '0.94rem' }}>
                  Hold <strong>COPY</strong> while Invigilator Sharma Ma’am looks away. Release the instant she turns around! Don’t forget to grab your <strong>Extra Sheet</strong> at 50%!
                </p>
                <button
                  className="toy-btn toy-btn-primary"
                  onClick={startExam}
                  style={{ width: '100%', maxWidth: 320, padding: '16px', fontSize: '1.12rem' }}
                >
                  ✍️ START FINAL 28 SECONDS
                </button>
              </div>
            )}

            {phase === 'playing' && (
              <>
                {/* Invigilator Visual Stage */}
                <div
                  style={{
                    background:
                      teacher === 'watching'
                        ? '#FEE2E2'
                        : teacher === 'turning'
                        ? '#FEF3C7'
                        : '#DCFCE7',
                    border: '3px solid #18181B',
                    borderRadius: 18,
                    padding: '18px 14px',
                    textAlign: 'center',
                    marginBottom: 14,
                    transition: 'background-color 0.15s',
                  }}
                >
                  <div style={{ fontSize: '3.4rem', lineHeight: 1, marginBottom: 6 }}>
                    {teacher === 'watching' ? '👩🏽‍🏫👁️' : teacher === 'turning' ? '👩🏽‍🏫⚠️' : '👩🏽‍🏫📱'}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '1.15rem',
                      color:
                        teacher === 'watching'
                          ? '#DC2626'
                          : teacher === 'turning'
                          ? '#B45309'
                          : '#047857',
                    }}
                  >
                    {teacher === 'watching'
                      ? '🔴 STARING AT YOUR BENCH!!'
                      : teacher === 'turning'
                      ? '🟡 TURNING AROUND — RELEASE NOW!'
                      : '🟢 LOOKING AWAY — COPY FAST!'}
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#3F3F46', marginTop: 4 }}>
                    {toast}
                  </div>
                </div>

                {/* Bench & Answer Sheet Progress */}
                <div
                  style={{
                    background: '#FFFFFF',
                    border: '2.5px solid #18181B',
                    borderRadius: 16,
                    padding: '14px',
                    marginBottom: 14,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.82rem', marginBottom: 6 }}>
                    <span>
                      {copying ? '👀 Peeking at Rohan’s Sheet...' : '😇 Acting 100% Innocent'}
                    </span>
                    <span>
                      {Math.round(progress)}% {extraSheetUsed ? '(+Extra Sheet 🧵)' : ''}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 18,
                      background: '#E4E4E7',
                      border: '2px solid #18181B',
                      borderRadius: 999,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${progress}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #EC4899, #8B5CF6)',
                      }}
                    />
                  </div>
                </div>

                {/* Either Extra Sheet QTE or Hold-to-Copy Button */}
                {needsExtraSheet ? (
                  <button
                    className="toy-btn toy-btn-primary animate-pulse-fast"
                    onClick={grabExtraSheet}
                    style={{ width: '100%', padding: '18px', fontSize: '1.14rem' }}
                  >
                    <FilePlus size={20} />
                    ✋ “MA’AM EXTRA SHEET PLEASE!!” (TAP!)
                  </button>
                ) : (
                  <button
                    className={`toy-btn ${copying ? 'toy-btn-success' : 'toy-btn-dark'}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      copyingRef.current = true;
                      setCopying(true);
                    }}
                    onPointerUp={() => {
                      copyingRef.current = false;
                      setCopying(false);
                    }}
                    onPointerLeave={() => {
                      copyingRef.current = false;
                      setCopying(false);
                    }}
                    onPointerCancel={() => {
                      copyingRef.current = false;
                      setCopying(false);
                    }}
                    style={{ width: '100%', padding: '18px', fontSize: '1.16rem', touchAction: 'none' }}
                  >
                    {copying ? '✍️ COPYING FURIOUSLY!! (RELEASE TO STOP)' : '👀 HOLD TO COPY FROM ROHAN (SPACE)'}
                  </button>
                )}
              </>
            )}

            {(phase === 'won' || phase === 'lost') && (
              <div className="animate-pop" style={{ textAlign: 'center', padding: '10px 4px' }}>
                <div style={{ fontSize: '3.8rem', lineHeight: 1, marginBottom: 8 }}>
                  {phase === 'won' ? '🎓🏆' : '🚨😭'}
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
                  {phase === 'won' ? 'PASSED!! 96/100 DISTINCTION!' : 'PAPER CONFISCATED / TIME UP!'}
                </h2>
                <p style={{ margin: '0 auto 16px', maxWidth: 380, fontWeight: 600, color: '#52525B' }}>
                  {phase === 'won'
                    ? `You copied Rohan’s entire sheet with ${timeLeft}s to spare and only ${warnings} warning(s)! Legendary exam hall stealth.`
                    : lossReason}
                </p>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="toy-btn toy-btn-blue" onClick={handleCopyShare}>
                    {copied ? <Check size={17} /> : <Share2 size={17} />}
                    {copied ? 'Result Copied!' : 'Copy Marksheet'}
                  </button>
                  <button className="toy-btn toy-btn-primary" onClick={startExam}>
                    <RotateCcw size={17} />
                    Retake Backlog Exam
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

export default ExamHallSurvivalApp;
