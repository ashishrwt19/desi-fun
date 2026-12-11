import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  RotateCcw,
  Share2,
  Check,
  Trophy,
  AlertTriangle,
  X,
} from 'lucide-react';
import { sfx } from '../../audio/sfx';

export interface TatkalSpeedrunProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

type Stage = 'ready' | 'countdown' | 'book-btn' | 'passenger' | 'captcha' | 'payment' | 'won' | 'lost';

const CAPTCHAS = ['CH41', 'R4J9', 'D3S1', 'T4TK', 'S3AT', 'B423'];

export const TatkalSpeedrunApp: React.FC<TatkalSpeedrunProps> = ({
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [stage, setStage] = useState<Stage>('ready');
  const [clockText, setClockText] = useState('09:59:58.0');
  const [seats, setSeats] = useState(18);
  const [elapsedMs, setElapsedMs] = useState(0);

  // Step 2: Passenger autofill + annoying IRCTC ad popup
  const [filledFields, setFilledFields] = useState<boolean[]>([false, false, false]);
  const [adBlocking, setAdBlocking] = useState(true);

  // Step 3: Captcha
  const [captchaCode, setCaptchaCode] = useState('CH41');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState<string | null>(null);

  // Step 4: Payment
  const [upiSpinning, setUpiSpinning] = useState(false);
  const [upiReadyApprove, setUpiReadyApprove] = useState(false);

  const [bestTimeSec, setBestTimeSec] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('desi-fun-best-tatkal') || '0');
    } catch {
      return 0;
    }
  });
  const [copied, setCopied] = useState(false);

  const stageRef = useRef<Stage>('ready');
  const seatsRef = useRef(18);
  const openAtRef = useRef(0);
  const bestRef = useRef(bestTimeSec);
  bestRef.current = bestTimeSec;
  const rafRef = useRef<number>(0);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const startRun = () => {
    sfx.playClick();
    cancelAnimationFrame(rafRef.current);
    const chosenCaptcha = CAPTCHAS[Math.floor(Math.random() * CAPTCHAS.length)];
    setCaptchaCode(chosenCaptcha);
    setCaptchaInput('');
    setCaptchaError(null);
    setFilledFields([false, false, false]);
    setAdBlocking(true);
    setUpiSpinning(false);
    setUpiReadyApprove(false);
    setSeats(18);
    seatsRef.current = 18;
    setElapsedMs(0);
    setCopied(false);

    stageRef.current = 'countdown';
    setStage('countdown');

    const start = performance.now();
    const waitToTenMs = 1800; // 09:59:58.2 -> 10:00:00.0!
    let lastSeatDropAt = 0;

    const tick = (now: number) => {
      const s = stageRef.current;
      if (s === 'won' || s === 'lost' || s === 'ready') return;

      const sinceStart = now - start;
      if (sinceStart < waitToTenMs) {
        const remSec = (waitToTenMs - sinceStart) / 1000;
        const secVal = (60 - remSec).toFixed(1);
        setClockText(`09:59:${secVal.padStart(4, '0')}`);
      } else {
        if (stageRef.current === 'countdown') {
          stageRef.current = 'book-btn';
          setStage('book-btn');
          openAtRef.current = now;
          lastSeatDropAt = now;
          sfx.playBeep(960, 0.09);
        }

        const runMs = now - openAtRef.current;
        setElapsedMs(runMs);
        const secStr = (runMs / 1000).toFixed(1).padStart(4, '0');
        setClockText(`10:00:${secStr}`);

        // Seats evaporate every ~1.25s — realistic Tatkal panic!
        if (now - lastSeatDropAt >= 1250) {
          lastSeatDropAt = now;
          const nextSeats = Math.max(0, seatsRef.current - 1);
          seatsRef.current = nextSeats;
          setSeats(nextSeats);
          if (nextSeats <= 5 && nextSeats > 0) {
            sfx.playTick(true);
          }
          if (nextSeats <= 0) {
            stageRef.current = 'lost';
            setStage('lost');
            sfx.playFail();
            return;
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleBookNow = () => {
    if (stageRef.current !== 'book-btn') return;
    sfx.playPop(720);
    stageRef.current = 'passenger';
    setStage('passenger');
  };

  const fillField = (idx: number) => {
    if (adBlocking) {
      sfx.playSlap();
      return;
    }
    sfx.playPop(680 + idx * 90);
    setFilledFields((prev) => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });
  };

  const proceedToCaptcha = () => {
    if (!filledFields.every(Boolean)) return;
    sfx.playClick();
    stageRef.current = 'captcha';
    setStage('captcha');
  };

  const submitCaptcha = (e: React.FormEvent) => {
    e.preventDefault();
    if (stageRef.current !== 'captcha') return;
    if (captchaInput.trim().toUpperCase() === captchaCode) {
      sfx.playPop(860);
      setCaptchaError(null);
      stageRef.current = 'payment';
      setStage('payment');
    } else {
      sfx.playSlap();
      setCaptchaError('Invalid Captcha! Server glared at you. Try again fast!');
    }
  };

  const startUpiPay = () => {
    if (upiSpinning || upiReadyApprove) return;
    sfx.playClick();
    setUpiSpinning(true);
    window.setTimeout(() => {
      if (stageRef.current !== 'payment') return;
      setUpiSpinning(false);
      setUpiReadyApprove(true);
      sfx.playBeep(880, 0.08);
    }, 950);
  };

  const approveUpi = () => {
    if (stageRef.current !== 'payment') return;
    cancelAnimationFrame(rafRef.current);
    stageRef.current = 'won';
    setStage('won');
    sfx.playWin();

    const finalSec = Number((elapsedMs / 1000).toFixed(2));
    if (bestRef.current === 0 || finalSec < bestRef.current) {
      bestRef.current = finalSec;
      setBestTimeSec(finalSec);
      try {
        localStorage.setItem('desi-fun-best-tatkal', String(finalSec));
      } catch {
        // ignore
      }
    }
  };

  const handleCopy = async () => {
    const sec = (elapsedMs / 1000).toFixed(2);
    const text =
      stage === 'won'
        ? `🚆 desi.fun — 10:00 AM Tatkal Speedrun\nStatus: ✅ CNF / B4 / 23 (SIDE LOWER!!)\nTime: ${sec}s (${seats} seats left!)\nCan you beat IRCTC at 10 AM? Play at desi.fun`
        : `🚆 desi.fun — 10:00 AM Tatkal Speedrun\nStatus: 😭 WL 248 / REGRET!\nIRCTC server humbled me again. Try at desi.fun`;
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

  const allFieldsDone = filledFields.every(Boolean);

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
            🚆 10:00 AM Tatkal Speedrun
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

      <main className="container" style={{ paddingTop: 20 }}>
        <div className="stage-frame" style={{ maxWidth: 560 }}>
          {/* IRCTC Classic Blue Status Header */}
          <div
            style={{
              background: '#1E3A8A',
              color: '#FFFFFF',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
              borderBottom: '2.5px solid #18181B',
            }}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1.15rem', color: '#FEF08A' }}>
                🕒 {clockText} AM
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, opacity: 0.85 }}>
                12951 MUMBAI RAJDHANI • 3AC TATKAL
              </div>
            </div>

            <div
              style={{
                background: seats <= 5 ? '#EF4444' : seats <= 10 ? '#F59E0B' : '#10B981',
                color: '#FFFFFF',
                border: '2px solid #FFFFFF',
                borderRadius: 10,
                padding: '5px 12px',
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                fontSize: '0.88rem',
              }}
            >
              {seats > 0 ? `AVL ${seats}` : 'REGRET / WL 248'}
            </div>
          </div>

          <div style={{ padding: '22px 18px', background: '#FFFFFF', minHeight: 380 }}>
            {/* READY */}
            {stage === 'ready' && (
              <div style={{ textAlign: 'center', paddingTop: 12 }}>
                <div style={{ fontSize: '3.6rem', lineHeight: 1, marginBottom: 10 }} className="animate-float">
                  🚆⏱️
                </div>
                <h1 style={{ margin: '0 0 10px', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.9rem' }}>
                  Beat The 10:00 AM Tatkal Rush
                </h1>
                <p style={{ margin: '0 auto 18px', maxWidth: 400, fontWeight: 600, color: '#52525B', fontSize: '0.94rem' }}>
                  18 seats disappear in ~22 seconds! Close pop-up ads, autofill passenger details, crack the IRCTC captcha &amp; approve UPI before <strong>REGRET</strong> hits!
                </p>
                {bestTimeSec > 0 && (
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
                    Fastest Booking: {bestTimeSec}s
                  </div>
                )}
                <div>
                  <button
                    className="toy-btn toy-btn-primary"
                    onClick={startRun}
                    style={{ padding: '16px 32px', fontSize: '1.12rem', width: '100%', maxWidth: 340 }}
                  >
                    🚀 OPEN IRCTC AT 09:59:58 AM
                  </button>
                </div>
              </div>
            )}

            {/* STEP 1: COUNTDOWN & BOOK NOW */}
            {(stage === 'countdown' || stage === 'book-btn') && (
              <div style={{ textAlign: 'center', paddingTop: 24 }}>
                <div
                  style={{
                    background: '#EFF6FF',
                    border: '2.5px solid #18181B',
                    borderRadius: 16,
                    padding: 18,
                    marginBottom: 20,
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.15rem', marginBottom: 4 }}>
                    12951 Mumbai Rajdhani (NDLS → MMCT)
                  </div>
                  <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#52525B' }}>
                    AC 3 Tier (3A) • ₹2,145 • Quota: TATKAL
                  </div>
                </div>

                {stage === 'countdown' ? (
                  <div
                    className="animate-pulse-fast"
                    style={{
                      background: '#FEF3C7',
                      border: '2.5px solid #18181B',
                      borderRadius: 14,
                      padding: '16px',
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '1.1rem',
                    }}
                  >
                    ⏳ WAIT FOR 10:00:00 AM SHARP... FINGERS READY!
                  </div>
                ) : (
                  <button
                    className="toy-btn toy-btn-success animate-pop"
                    onClick={handleBookNow}
                    style={{ width: '100%', padding: '20px', fontSize: '1.28rem' }}
                  >
                    ⚡ BOOK NOW (3AC TATKAL)!!
                  </button>
                )}
              </div>
            )}

            {/* STEP 2: PASSENGER AUTOFILL + POPUP AD */}
            {stage === 'passenger' && (
              <div style={{ position: 'relative' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem', marginBottom: 12 }}>
                  Step 2/4: Tap All 3 Passenger Details Fast!
                </div>

                {adBlocking && (
                  <div
                    className="toy-card animate-pop"
                    style={{
                      background: '#FEF3C7',
                      borderColor: '#DC2626',
                      padding: '14px 16px',
                      marginBottom: 14,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#991B1B' }}>
                      📢 AD BLOCKING FORM: “Get 0% EMI Credit Card Now!!”
                    </div>
                    <button
                      className="toy-btn toy-btn-danger"
                      onClick={() => {
                        sfx.playSlap();
                        setAdBlocking(false);
                      }}
                      style={{ padding: '6px 10px', fontSize: '0.78rem', borderRadius: 10 }}
                    >
                      <X size={15} /> Close Ad
                    </button>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                  {[
                    { label: 'Passenger Name: Rahul Sharma', icon: '🧑🏽' },
                    { label: 'Age: 24 • Gender: M', icon: '🎂' },
                    { label: 'Preference: SIDE LOWER 😍', icon: '🛏️' },
                  ].map((f, idx) => (
                    <button
                      key={f.label}
                      className="toy-btn"
                      disabled={adBlocking || filledFields[idx]}
                      onClick={() => fillField(idx)}
                      style={{
                        width: '100%',
                        justifyContent: 'space-between',
                        background: filledFields[idx] ? '#DCFCE7' : '#FAF8F3',
                        padding: '13px 16px',
                      }}
                    >
                      <span>
                        {f.icon} {f.label}
                      </span>
                      <span>{filledFields[idx] ? '✅ FILLED' : 'TAP TO FILL'}</span>
                    </button>
                  ))}
                </div>

                <button
                  className="toy-btn toy-btn-primary"
                  disabled={!allFieldsDone}
                  onClick={proceedToCaptcha}
                  style={{ width: '100%', padding: '14px', fontSize: '1.05rem' }}
                >
                  PROCEED TO CAPTCHA →
                </button>
              </div>
            )}

            {/* STEP 3: IRCTC CAPTCHA */}
            {stage === 'captcha' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.08rem', marginBottom: 12 }}>
                  Step 3/4: Crack The Legendary IRCTC Captcha!
                </div>

                <div
                  style={{
                    background: 'repeating-linear-gradient(45deg, #1E293B, #1E293B 10px, #334155 10px, #334155 20px)',
                    color: '#FEF08A',
                    border: '3px solid #18181B',
                    borderRadius: 16,
                    padding: '22px 16px',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    fontSize: '2.5rem',
                    letterSpacing: '0.38em',
                    fontStyle: 'italic',
                    userSelect: 'none',
                    marginBottom: 14,
                    textShadow: '2px 2px 0 #EF4444',
                  }}
                >
                  {captchaCode}
                </div>

                {captchaError && (
                  <div style={{ color: '#DC2626', fontWeight: 800, fontSize: '0.84rem', marginBottom: 10 }}>
                    <AlertTriangle size={14} style={{ verticalAlign: 'middle' }} /> {captchaError}
                  </div>
                )}

                <form onSubmit={submitCaptcha} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <input
                    type="text"
                    autoFocus
                    maxLength={4}
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                    placeholder="Type 4-character captcha..."
                    style={{
                      width: '100%',
                      textAlign: 'center',
                      padding: '14px',
                      fontSize: '1.35rem',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                      letterSpacing: '0.2em',
                      border: '2.5px solid #18181B',
                      borderRadius: 14,
                      background: '#FAF8F3',
                      outline: 'none',
                    }}
                  />
                  <button type="submit" className="toy-btn toy-btn-primary" style={{ padding: '14px', fontSize: '1.08rem' }}>
                    VERIFY CAPTCHA →
                  </button>
                </form>
              </div>
            )}

            {/* STEP 4: UPI PAYMENT */}
            {stage === 'payment' && (
              <div style={{ textAlign: 'center', paddingTop: 10 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', marginBottom: 14 }}>
                  Step 4/4: Final UPI Payment (₹2,145)
                </div>

                {!upiSpinning && !upiReadyApprove && (
                  <button
                    className="toy-btn toy-btn-blue"
                    onClick={startUpiPay}
                    style={{ width: '100%', padding: '18px', fontSize: '1.16rem' }}
                  >
                    📱 SEND UPI REQUEST (₹2,145)
                  </button>
                )}

                {upiSpinning && (
                  <div
                    className="animate-pulse-fast"
                    style={{
                      background: '#FEF3C7',
                      border: '2.5px solid #18181B',
                      borderRadius: 16,
                      padding: '22px',
                      fontWeight: 800,
                    }}
                  >
                    🔄 Contacting Bank Server... DO NOT PRESS BACK OR REFRESH!!
                  </div>
                )}

                {upiReadyApprove && (
                  <button
                    className="toy-btn toy-btn-success animate-pop"
                    onClick={approveUpi}
                    style={{ width: '100%', padding: '20px', fontSize: '1.22rem' }}
                  >
                    ✅ ENTER UPI PIN &amp; CONFIRM TICKET!!
                  </button>
                )}
              </div>
            )}

            {/* WON TICKET */}
            {stage === 'won' && (
              <div className="animate-pop" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3.8rem', lineHeight: 1, marginBottom: 8 }}>🎟️🎉</div>
                <h2 style={{ margin: '0 0 6px', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', color: '#059669' }}>
                  CONFIRMED!! SIDE LOWER!!
                </h2>
                <div
                  style={{
                    background: '#DCFCE7',
                    border: '2.5px solid #18181B',
                    borderRadius: 16,
                    padding: '14px',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    marginBottom: 16,
                  }}
                >
                  <div>PNR: 482-9910420 • STATUS: CNF / B4 / 23 (SL)</div>
                  <div style={{ marginTop: 4, color: '#047857' }}>
                    Booked in {(elapsedMs / 1000).toFixed(2)}s with {seats} seats left!
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="toy-btn toy-btn-blue" onClick={handleCopy}>
                    {copied ? <Check size={17} /> : <Share2 size={17} />}
                    {copied ? 'PNR Copied!' : 'Copy PNR Flex'}
                  </button>
                  <button className="toy-btn toy-btn-primary" onClick={startRun}>
                    <RotateCcw size={17} />
                    Beat Your Time
                  </button>
                </div>
              </div>
            )}

            {/* LOST / REGRET */}
            {stage === 'lost' && (
              <div className="animate-pop" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3.8rem', lineHeight: 1, marginBottom: 8 }}>😭🚆</div>
                <h2 style={{ margin: '0 0 8px', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.85rem', color: '#DC2626' }}>
                  WL 248 / REGRET!!
                </h2>
                <p style={{ margin: '0 auto 18px', maxWidth: 380, fontWeight: 600, color: '#52525B' }}>
                  All 18 Tatkal seats vanished before your payment cleared! Enjoy 18 hours standing near the General Compartment door.
                </p>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="toy-btn toy-btn-blue" onClick={handleCopy}>
                    {copied ? <Check size={17} /> : <Share2 size={17} />}
                    {copied ? 'Copied!' : 'Copy Tragedy'}
                  </button>
                  <button className="toy-btn toy-btn-primary" onClick={startRun}>
                    <RotateCcw size={17} />
                    Try Tomorrow 10 AM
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

export default TatkalSpeedrunApp;
