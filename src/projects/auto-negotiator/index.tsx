import React, { useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  RotateCcw,
  Share2,
  Download,
  Check,
  Handshake,
} from 'lucide-react';
import { sfx } from '../../audio/sfx';
import { BATTLE_MOVES, CITIES, getFareGrade } from './data';
import { BattleLogEntry, BattleMove, CityConfig } from './types';
import { downloadAutoReceiptCard } from './shareCard';

export interface AutoNegotiatorProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

export const AutoNegotiatorApp: React.FC<AutoNegotiatorProps> = ({
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [city, setCity] = useState<CityConfig>(CITIES[1]); // Bangalore default — peak comedy!
  const [fare, setFare] = useState<number>(CITIES[1].startFare);
  const [patience, setPatience] = useState<number>(100);
  const [usesLeft, setUsesLeft] = useState<Record<string, number>>(() =>
    Object.fromEntries(BATTLE_MOVES.map((m) => [m.id, m.maxUses]))
  );
  const [turns, setTurns] = useState(0);
  const [bossQuote, setBossQuote] = useState<string>(CITIES[1].introQuote);
  const [floatingDelta, setFloatingDelta] = useState<string | null>(null);
  const [status, setStatus] = useState<'fighting' | 'won' | 'lost'>('fighting');
  const [log, setLog] = useState<BattleLogEntry[]>([
    { id: 1, actor: 'system', text: 'Rain started! Convince Auto Bhaiya to drop the fare before he zooms off!' },
  ]);
  const [copied, setCopied] = useState(false);

  const startCity = (nextCity: CityConfig) => {
    sfx.playHorn();
    setCity(nextCity);
    setFare(nextCity.startFare);
    setPatience(100);
    setUsesLeft(Object.fromEntries(BATTLE_MOVES.map((m) => [m.id, m.maxUses])));
    setTurns(0);
    setBossQuote(nextCity.introQuote);
    setFloatingDelta(null);
    setStatus('fighting');
    setCopied(false);
    setLog([
      {
        id: Date.now(),
        actor: 'system',
        text: `${nextCity.emoji} ${nextCity.name}: ${nextCity.route} (Fair Meter: ₹${nextCity.fairMeter})`,
      },
    ]);
  };

  const handleMove = (move: BattleMove) => {
    if (status !== 'fighting') return;
    const remainingUses = usesLeft[move.id] ?? 0;
    if (remainingUses <= 0) return;

    const drop =
      move.fareMin + Math.floor(Math.random() * (move.fareMax - move.fareMin + 1));
    const nextFare = Math.max(city.fairMeter, fare - drop);
    const actualDrop = fare - nextFare;

    // Extra risk if using Fake Walk Away when patience is already low
    const extraPenalty = move.id === 'walk-away' && patience < 30 ? -15 : 0;
    const nextPatience = Math.max(0, Math.min(100, patience + move.patienceDelta + extraPenalty));
    const nextTurns = turns + 1;

    setUsesLeft((prev) => ({ ...prev, [move.id]: Math.max(0, (prev[move.id] || 0) - 1) }));
    setTurns(nextTurns);

    if (nextPatience <= 0) {
      sfx.playHorn();
      sfx.playFail();
      setPatience(0);
      setBossQuote('“NAHI JAUNGA!! Paidal jao saar! *VROOOOM* 💨”');
      setFloatingDelta('PATIENCE 0% 💥');
      setStatus('lost');
      setLog((prev) => [
        { id: Date.now(), actor: 'bhaiya', text: 'Bhaiya revved the engine and vanished into traffic!' },
        ...prev,
      ]);
      return;
    }

    const quote = move.quotes[Math.floor(Math.random() * move.quotes.length)];
    setFare(nextFare);
    setPatience(nextPatience);
    setBossQuote(quote);

    const deltaText =
      move.patienceDelta > 0
        ? `-₹${actualDrop} • +${move.patienceDelta}% Patience`
        : `-₹${actualDrop} • ${move.patienceDelta + extraPenalty}% Patience`;
    setFloatingDelta(deltaText);

    if (nextFare <= city.targetFare) {
      sfx.playWin();
      setStatus('won');
      setBossQuote(`“THEEK HAI SAAR! ₹${nextFare} done! Jaldi baitho, police khadi hai!”`);
      setLog((prev) => [
        { id: Date.now(), actor: 'system', text: `VICTORY! Locked ₹${nextFare} (Saved ₹${city.startFare - nextFare})!` },
        ...prev,
      ]);
      return;
    }

    if (move.patienceDelta > 0) {
      sfx.playPop(760);
    } else {
      sfx.playPop(540);
    }

    setLog((prev) => [
      { id: Date.now() + 1, actor: 'bhaiya', text: `${quote} (Now ₹${nextFare})` },
      { id: Date.now(), actor: 'you', text: `${move.emoji} Used ${move.name} (-₹${actualDrop})` },
      ...prev.slice(0, 6),
    ]);
  };

  const handleAcceptFare = () => {
    if (status !== 'fighting') return;
    sfx.playWin();
    setStatus('won');
    setBossQuote(`“Done saar! ₹${fare} fix. Chalo chalo baitho!”`);
  };

  const handleCopyShare = async () => {
    const grade = getFareGrade(fare, city.targetFare);
    const saved = Math.max(0, city.startFare - fare);
    const text =
      status === 'won'
        ? [
            `🛺 desi.fun — Auto-Wala Boss Fight (${city.name})`,
            `Grade: ${grade.emoji} ${grade.grade} — ${grade.title}`,
            `Negotiated ₹${city.startFare} → ₹${fare} (Saved ₹${saved} in ${turns} moves!)`,
            `Can you beat Auto Bhaiya? Play at desi.fun`,
          ].join('\n')
        : [
            `🛺 desi.fun — Auto-Wala Boss Fight (${city.name})`,
            `💨 Bhaiya yelled "NAHI JAUNGA!" and drove off after ${turns} moves!`,
            `Can you survive Indian auto bargaining? Play at desi.fun`,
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

  const grade = getFareGrade(fare, city.targetFare);

  return (
    <div className="bg-dots" style={{ minHeight: '100vh', paddingBottom: 48 }}>
      {/* Navbar */}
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
            <span>🛺</span>
            <span>Auto-Wala Boss Fight</span>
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
        {/* City Difficulty Selector */}
        <div
          style={{
            maxWidth: 540,
            margin: '0 auto 14px',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
          }}
        >
          {CITIES.map((c) => {
            const active = c.id === city.id;
            return (
              <button
                key={c.id}
                className="toy-btn"
                onClick={() => startCity(c)}
                style={{
                  padding: '9px 6px',
                  fontSize: '0.8rem',
                  borderRadius: 12,
                  background: active ? '#18181B' : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#18181B',
                  boxShadow: active ? '0 2px 0 #18181B' : '0 4px 0 #18181B',
                }}
              >
                {c.emoji} {c.name}
              </button>
            );
          })}
        </div>

        {/* Main Boss Battle Stage */}
        <div className="stage-frame" style={{ maxWidth: 540, padding: '18px 16px 20px' }}>
          {/* Route Info Pill */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 6,
              marginBottom: 12,
              fontSize: '0.78rem',
              fontWeight: 800,
            }}
          >
            <span
              style={{
                background: '#ECFDF5',
                border: '2px solid #18181B',
                borderRadius: 999,
                padding: '3px 10px',
              }}
            >
              📍 {city.route}
            </span>
            <span style={{ color: '#059669' }}>🎯 Goal: ≤ ₹{city.targetFare}</span>
          </div>

          {/* Boss Arena Card */}
          <div
            className={status === 'lost' ? 'animate-shake' : ''}
            style={{
              background: 'linear-gradient(180deg, #FEF9C3 0%, #D1FAE5 100%)',
              border: '2.5px solid #18181B',
              borderRadius: 18,
              padding: '16px 14px',
              marginBottom: 14,
              position: 'relative',
            }}
          >
            {/* Boss Stats Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem' }}>
                  {city.driverName}
                </div>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#52525B' }}>
                  Fair Meter: ₹{city.fairMeter} • Difficulty: {city.difficulty}
                </div>
              </div>
              <div
                style={{
                  background: '#18181B',
                  color: '#FFB703',
                  borderRadius: 12,
                  padding: '6px 12px',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  fontSize: '1.3rem',
                }}
              >
                ₹{fare}
              </div>
            </div>

            {/* Patience Bar */}
            <div style={{ marginBottom: 12 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  marginBottom: 4,
                }}
              >
                <span>😤 Bhaiya’s Patience</span>
                <span style={{ color: patience <= 30 ? '#DC2626' : '#18181B' }}>{patience}%</span>
              </div>
              <div
                style={{
                  height: 14,
                  background: '#FFFFFF',
                  border: '2px solid #18181B',
                  borderRadius: 999,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${patience}%`,
                    height: '100%',
                    background: patience <= 30 ? '#EF4444' : patience <= 60 ? '#F59E0B' : '#10B981',
                    transition: 'width 0.22s ease',
                  }}
                />
              </div>
            </div>

            {/* Auto Visual + Speech Bubble */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                className={status === 'fighting' ? 'animate-float' : ''}
                style={{
                  fontSize: '3.2rem',
                  lineHeight: 1,
                  flexShrink: 0,
                  transform: status === 'lost' ? 'translateX(40px) scale(0.7)' : 'none',
                  opacity: status === 'lost' ? 0.35 : 1,
                  transition: 'transform 0.4s, opacity 0.4s',
                }}
              >
                🛺
              </div>
              <div
                key={bossQuote}
                className="animate-pop"
                style={{
                  flex: 1,
                  background: '#FFFFFF',
                  border: '2.5px solid #18181B',
                  borderRadius: 14,
                  padding: '9px 12px',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  lineHeight: 1.35,
                  boxShadow: '0 3px 0 #18181B',
                }}
              >
                {bossQuote}
              </div>
            </div>

            {/* Floating Delta Badge */}
            {floatingDelta && (
              <div
                key={`${turns}-${floatingDelta}`}
                className="animate-pop"
                style={{
                  marginTop: 10,
                  textAlign: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#18181B',
                  background: 'rgba(255,255,255,0.85)',
                  border: '1.8px solid #18181B',
                  borderRadius: 999,
                  padding: '3px 10px',
                  display: 'inline-block',
                }}
              >
                ⚡ {floatingDelta}
              </div>
            )}
          </div>

          {/* ACTIVE BATTLE MOVES OR OUTCOME */}
          {status === 'fighting' ? (
            <>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 9,
                  marginBottom: 10,
                }}
              >
                {BATTLE_MOVES.map((move) => {
                  const left = usesLeft[move.id] ?? 0;
                  return (
                    <button
                      key={move.id}
                      className="toy-card"
                      disabled={left <= 0}
                      onClick={() => handleMove(move)}
                      style={{
                        padding: '10px 11px',
                        borderRadius: 14,
                        background: left > 0 ? move.bg : '#F4F4F5',
                        opacity: left > 0 ? 1 : 0.48,
                        textAlign: 'left',
                        boxShadow: left > 0 ? '0 4px 0 #18181B' : '0 1px 0 #18181B',
                        cursor: left > 0 ? 'pointer' : 'not-allowed',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 3,
                        }}
                      >
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.88rem' }}>
                          {move.emoji} {move.name}
                        </span>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.68rem',
                            background: '#FFFFFF',
                            border: '1.5px solid #18181B',
                            borderRadius: 6,
                            padding: '1px 5px',
                          }}
                        >
                          {left}/{move.maxUses}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.73rem', fontWeight: 600, color: '#3F3F46', lineHeight: 1.25 }}>
                        {move.desc}
                      </div>
                    </button>
                  );
                })}

                {/* Accept Current Fare Button */}
                <button
                  className="toy-card"
                  onClick={handleAcceptFare}
                  style={{
                    padding: '10px 11px',
                    borderRadius: 14,
                    background: '#18181B',
                    color: '#FFFFFF',
                    textAlign: 'left',
                    boxShadow: '0 4px 0 #000000',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '0.9rem',
                      color: '#FFB703',
                      marginBottom: 3,
                    }}
                  >
                    <Handshake size={16} />
                    Accept ₹{fare}
                  </div>
                  <div style={{ fontSize: '0.73rem', fontWeight: 600, color: '#D4D4D8', lineHeight: 1.25 }}>
                    Stop bargaining &amp; hop in right now!
                  </div>
                </button>
              </div>

              {/* Compact Battle Log */}
              <div
                style={{
                  background: '#FAF8F3',
                  border: '2px solid #18181B',
                  borderRadius: 12,
                  padding: '8px 11px',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  color: '#52525B',
                  maxHeight: 82,
                  overflowY: 'auto',
                }}
              >
                {log.map((entry) => (
                  <div key={entry.id} style={{ marginBottom: 3 }}>
                    {entry.actor === 'you' ? '🧑🏽 ' : entry.actor === 'bhaiya' ? '🛺 ' : '📢 '}
                    {entry.text}
                  </div>
                ))}
              </div>
            </>
          ) : (
            /* RESULT CARD */
            <div className="animate-pop" style={{ textAlign: 'center', paddingTop: 4 }}>
              <div style={{ fontSize: '3.4rem', lineHeight: 1, marginBottom: 6 }}>
                {status === 'won' ? grade.emoji : '🌧️😭'}
              </div>
              <h2
                style={{
                  margin: '0 0 6px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '1.65rem',
                  color: status === 'won' ? grade.color : '#EF4444',
                }}
              >
                {status === 'won' ? `${grade.grade} • ${grade.title}` : 'REJECTED! WALK HOME!'}
              </h2>
              <p
                style={{
                  margin: '0 auto 14px',
                  maxWidth: 380,
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  color: '#3F3F46',
                }}
              >
                {status === 'won'
                  ? `You negotiated ₹${city.startFare} down to ₹${fare} (Saved ₹${city.startFare - fare}!). ${grade.roast}`
                  : 'Bhaiya lost his patience and zoomed off! Enjoy booking a ₹340 surge cab.'}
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
                    downloadAutoReceiptCard(city, status === 'won', fare, turns);
                  }}
                  style={{ padding: '12px 10px', fontSize: '0.88rem', background: '#D1FAE5' }}
                >
                  <Download size={17} />
                  Insta Story PNG
                </button>
              </div>

              <button
                className="toy-btn toy-btn-primary"
                onClick={() => startCity(city)}
                style={{ width: '100%', padding: '14px', fontSize: '1.05rem' }}
              >
                <RotateCcw size={18} />
                HAGGLE ANOTHER AUTO
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AutoNegotiatorApp;
