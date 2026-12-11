import React, { useState } from 'react';
import { Play, Flame, Volume2, VolumeX, Sparkles, Trophy, X } from 'lucide-react';
import { HUB_GAMES } from '../data/hubGames';
import { HubGameCard } from '../types';
import { sfx } from '../audio/sfx';

interface HomeHubProps {
  bestScore: number;
  muted: boolean;
  onToggleMute: () => void;
  onLaunchGame: (gameId: string) => void;
}

const TICKER_ITEMS = [
  '👶 NEW! JANAM TO MOKSHA — FULL-SCREEN INDIAN LIFE SIM (24 ENDINGS!)',
  '🥛 DOODH UBAL GAYA!!',
  '👀 LOG KYA KAHENGE? (45 CARDS • 20 ENDINGS)',
  '💎 SPEND ₹5,000 CRORE ON AMBANI WEDDING',
  '🛺 METER SE NAHI JAUNGA SAAR!',
  '🏏 ONE TIP ONE HAND — DIRECTIONAL GULLY CRICKET',
  '📊 SHARMAJI KA BETA SCORED 102.5%',
];

export const HomeHub: React.FC<HomeHubProps> = ({
  bestScore,
  muted,
  onToggleMute,
  onLaunchGame,
}) => {
  const [votes, setVotes] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('desi-fun-votes');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [soonModal, setSoonModal] = useState<HubGameCard | null>(null);

  const liveGames = HUB_GAMES.filter((g) => g.status === 'live');
  const featured = liveGames[0];
  const arcadeGames = liveGames.slice(1);
  const upcoming = HUB_GAMES.filter((g) => g.status === 'soon');

  const handleVote = (e: React.MouseEvent, gameId: string) => {
    e.stopPropagation();
    sfx.playPop(votes[gameId] ? 420 : 720);
    setVotes((prev) => {
      const next = { ...prev, [gameId]: !prev[gameId] };
      try {
        localStorage.setItem('desi-fun-votes', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div className="bg-dots" style={{ minHeight: '100vh', paddingBottom: 64 }}>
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
            height: 68,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                background: '#FFB703',
                border: '2.5px solid #18181B',
                boxShadow: '0 3px 0 #18181B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
              }}
            >
              🛺
            </div>
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '1.45rem',
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
                }}
              >
                desi<span style={{ color: '#EF4444' }}>.fun</span>
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#52525B' }}>
                tiny Indian internet games
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#D1FAE5',
                border: '2px solid #18181B',
                borderRadius: 999,
                padding: '5px 12px',
                fontSize: '0.78rem',
                fontWeight: 800,
                fontFamily: 'var(--font-display)',
              }}
            >
              ● {liveGames.length} Games Live
            </div>
            {bestScore > 0 && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: '#FFF3C4',
                  border: '2px solid #18181B',
                  borderRadius: 999,
                  padding: '5px 12px',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-display)',
                }}
              >
                <Trophy size={15} />
                Best: {bestScore}
              </div>
            )}
            <button
              className="toy-btn"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
              style={{ padding: '8px 12px', borderRadius: 12 }}
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Nostalgic Marquee Ticker */}
      <div className="ticker-wrap">
        <div className="ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 28 }}>
              <span>{item}</span>
              <span style={{ opacity: 0.4 }}>★</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="container" style={{ paddingTop: 34 }}>
        {/* Hero Intro */}
        <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto 30px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#FFFFFF',
              border: '2px solid #18181B',
              borderRadius: 999,
              padding: '5px 14px',
              fontSize: '0.78rem',
              fontWeight: 800,
              marginBottom: 14,
              boxShadow: '0 2px 0 #18181B',
            }}
          >
            <Sparkles size={14} color="#FB8500" />
            100% CERTIFIED INDIAN INTERNET NOSTALGIA
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 'clamp(2.1rem, 5.5vw, 3.4rem)',
              lineHeight: 1.05,
              margin: '0 0 12px',
              letterSpacing: '-0.035em',
            }}
          >
            Absurd Indian mini-games for{' '}
            <span
              style={{
                background: '#FFB703',
                padding: '0 10px',
                borderRadius: 12,
                border: '2.5px solid #18181B',
                display: 'inline-block',
                transform: 'rotate(-1deg)',
              }}
            >
              procrastinating
            </span>
          </h1>
          <p
            style={{
              margin: 0,
              color: '#52525B',
              fontSize: '1.05rem',
              fontWeight: 600,
              lineHeight: 1.5,
            }}
          >
            {liveGames.length} playable satirical Indian web games — from Baby-to-Moksha life choices &amp; gully cricket to ₹5,000 Cr weddings.
          </p>
        </div>

        {/* Featured Spotlight: NEW Game #07 (Janam To Moksha) */}
        <section style={{ marginBottom: 22 }}>
          <div
            className="toy-card toy-card-interactive"
            onClick={() => {
              sfx.playClick();
              onLaunchGame(featured.id);
            }}
            style={{
              background: 'linear-gradient(135deg, #FFF7D6 0%, #FDE68A 100%)',
              padding: 'clamp(22px, 4vw, 32px)',
              cursor: 'pointer',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 24,
              }}
            >
              <div style={{ flex: '1 1 320px', zIndex: 2 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <span
                    style={{
                      background: '#EF4444',
                      color: '#FFFFFF',
                      border: '2px solid #18181B',
                      borderRadius: 999,
                      padding: '4px 12px',
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '0.75rem',
                      letterSpacing: '0.04em',
                    }}
                  >
                    ● {featured.badge}
                  </span>
                  <span
                    style={{
                      background: '#FFFFFF',
                      border: '2px solid #18181B',
                      borderRadius: 999,
                      padding: '4px 10px',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                    }}
                  >
                    Full Screen • 24 Endings
                  </span>
                </div>

                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: 'clamp(1.85rem, 4.2vw, 2.6rem)',
                    margin: '0 0 10px',
                    lineHeight: 1.05,
                    letterSpacing: '-0.03em',
                  }}
                >
                  {featured.title} 👶➡️🕉️
                </h2>

                <p
                  style={{
                    margin: '0 0 18px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: '#27272A',
                    maxWidth: 520,
                    lineHeight: 1.45,
                  }}
                >
                  {featured.subtitle}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                  {[
                    '🍼 1st Bday Grab',
                    '📝 10th Boards Quiz',
                    '👔 HR Interview',
                    '💍 Joota Chupai',
                    '📈 Sensex Timing',
                    '🕉️ 24 Life Endings',
                  ].map((pill) => (
                    <span
                      key={pill}
                      style={{
                        background: 'rgba(255,255,255,0.88)',
                        border: '1.8px solid #18181B',
                        borderRadius: 10,
                        padding: '4px 9px',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                      }}
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                <button
                  className="toy-btn toy-btn-dark"
                  style={{ padding: '13px 26px', fontSize: '1.05rem' }}
                >
                  <Play size={19} fill="#FFB703" color="#FFB703" />
                  Live Your Indian Life
                </button>
              </div>

              <div
                style={{
                  flex: '0 1 220px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 12,
                  margin: '0 auto',
                }}
              >
                {[
                  { emoji: '👶', label: 'AGE 0', bg: '#FFFBEB', rot: '-3deg' },
                  { emoji: '📐', label: 'BOARDS 16', bg: '#FCE7F3', rot: '4deg' },
                  { emoji: '💍', label: 'SHAADI 28', bg: '#D1FAE5', rot: '2deg' },
                  { emoji: '🕉️', label: 'MOKSHA 85+', bg: '#EDE9FE', rot: '-4deg' },
                ].map((tile) => (
                  <div
                    key={tile.label}
                    className="animate-float"
                    style={{
                      background: tile.bg,
                      border: '2.5px solid #18181B',
                      borderRadius: 16,
                      boxShadow: '0 4px 0 #18181B',
                      padding: '14px 10px',
                      textAlign: 'center',
                      transform: `rotate(${tile.rot})`,
                    }}
                  >
                    <div style={{ fontSize: '2.2rem', lineHeight: 1 }}>{tile.emoji}</div>
                    <div
                      style={{
                        marginTop: 6,
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '0.72rem',
                      }}
                    >
                      {tile.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ALL OTHER LIVE GAMES */}
        <section style={{ marginBottom: 42 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
              gap: 18,
            }}
          >
            {arcadeGames.map((game) => (
              <div
                key={game.id}
                className="toy-card toy-card-interactive"
                onClick={() => {
                  sfx.playClick();
                  onLaunchGame(game.id);
                }}
                style={{
                  padding: 22,
                  background: `linear-gradient(145deg, #FFFFFF 0%, ${game.bg} 100%)`,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 16,
                        background: '#FFFFFF',
                        border: '2.5px solid #18181B',
                        boxShadow: '0 4px 0 #18181B',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.95rem',
                      }}
                    >
                      {game.emoji}
                    </div>
                    <span
                      style={{
                        background: game.accent,
                        color: '#FFFFFF',
                        border: '2px solid #18181B',
                        borderRadius: 999,
                        padding: '4px 11px',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '0.7rem',
                        letterSpacing: '0.04em',
                      }}
                    >
                      ● {game.badge}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '1.42rem',
                      margin: '0 0 8px',
                      lineHeight: 1.1,
                    }}
                  >
                    {game.title}
                  </h3>

                  <p
                    style={{
                      margin: '0 0 18px',
                      fontSize: '0.91rem',
                      fontWeight: 600,
                      color: '#3F3F46',
                      lineHeight: 1.45,
                    }}
                  >
                    {game.subtitle}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    paddingTop: 12,
                    borderTop: '2px dashed rgba(24,24,27,0.14)',
                  }}
                >
                  <button
                    className="toy-btn toy-btn-dark"
                    style={{ padding: '10px 18px', fontSize: '0.92rem' }}
                  >
                    <Play size={16} fill="#FFB703" color="#FFB703" />
                    Play Now
                  </button>
                  <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#52525B' }}>
                    {game.teaserQuote}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* UPCOMING WAVE 2 GAMES (Only rendered if any 'soon' games exist) */}
        {upcoming.length > 0 && (
        <section>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              marginBottom: 16,
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '1.35rem',
                margin: 0,
              }}
            >
              Wave 2 cooking in the desi.fun kitchen 🍳
            </h3>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#52525B' }}>
              Vote which of these 4 we build next!
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 16,
            }}
          >
            {upcoming.map((game) => {
              const hasVoted = !!votes[game.id];
              const voteCount = game.initialVotes + (hasVoted ? 1 : 0);
              return (
                <div
                  key={game.id}
                  className="toy-card toy-card-interactive"
                  onClick={() => {
                    sfx.playClick();
                    setSoonModal(game);
                  }}
                  style={{
                    padding: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    background: '#FFFFFF',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 12,
                      }}
                    >
                      <div
                        style={{
                          width: 50,
                          height: 50,
                          borderRadius: 14,
                          background: game.bg,
                          border: '2.5px solid #18181B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.75rem',
                        }}
                      >
                        {game.emoji}
                      </div>
                      <span
                        style={{
                          background: game.bg,
                          border: '2px solid #18181B',
                          borderRadius: 999,
                          padding: '3px 10px',
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          fontFamily: 'var(--font-display)',
                        }}
                      >
                        {game.badge}
                      </span>
                    </div>

                    <h4
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '1.2rem',
                        margin: '0 0 6px',
                      }}
                    >
                      {game.title}
                    </h4>
                    <p
                      style={{
                        margin: '0 0 14px',
                        fontSize: '0.88rem',
                        color: '#52525B',
                        fontWeight: 600,
                        lineHeight: 1.45,
                      }}
                    >
                      {game.subtitle}
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 10,
                      borderTop: '2px dashed #E4E4E7',
                    }}
                  >
                    <button
                      className="toy-btn"
                      onClick={(e) => handleVote(e, game.id)}
                      style={{
                        padding: '6px 11px',
                        fontSize: '0.8rem',
                        borderRadius: 10,
                        background: hasVoted ? '#FFB703' : '#FAF8F3',
                        boxShadow: '0 3px 0 #18181B',
                      }}
                    >
                      <Flame
                        size={14}
                        fill={hasVoted ? '#EF4444' : 'none'}
                        color={hasVoted ? '#EF4444' : '#18181B'}
                      />
                      {hasVoted ? 'Voted!' : 'Want Next'} • {voteCount.toLocaleString()}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        )}

        {/* Footer */}
        <footer
          style={{
            marginTop: 56,
            textAlign: 'center',
            color: '#71717A',
            fontSize: '0.86rem',
            fontWeight: 600,
          }}
        >
          Made with cutting chai ☕, Paragon chappals 🩴 &amp; zero parental approval •{' '}
          <strong style={{ color: '#18181B' }}>desi.fun</strong>
        </footer>
      </main>

      {/* Coming Soon Preview Modal */}
      {soonModal && (
        <div
          onClick={() => setSoonModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(24, 24, 27, 0.55)',
            backdropFilter: 'blur(4px)',
            zIndex: 50,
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
              maxWidth: 420,
              width: '100%',
              padding: 26,
              background: '#FFFFFF',
              position: 'relative',
              textAlign: 'center',
            }}
          >
            <button
              onClick={() => setSoonModal(null)}
              aria-label="Close"
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                width: 34,
                height: 34,
                borderRadius: 10,
                border: '2px solid #18181B',
                background: '#FAF8F3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} />
            </button>

            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                background: soonModal.bg,
                border: '2.5px solid #18181B',
                boxShadow: '0 4px 0 #18181B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.4rem',
                margin: '0 auto 14px',
              }}
            >
              {soonModal.emoji}
            </div>

            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', margin: '0 0 8px' }}>
              {soonModal.title}
            </h3>

            <p
              style={{
                background: '#FAF8F3',
                border: '2px solid #18181B',
                borderRadius: 12,
                padding: '10px 14px',
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: '0.92rem',
                margin: '0 0 14px',
              }}
            >
              {soonModal.teaserQuote}
            </p>

            <p style={{ color: '#52525B', fontWeight: 600, fontSize: '0.92rem', margin: '0 0 20px' }}>
              Coming right up in Wave 2! Meanwhile, try our brand-new full-screen Indian Life Simulator!
            </p>

            <button
              className="toy-btn toy-btn-primary"
              onClick={() => {
                setSoonModal(null);
                onLaunchGame('indian-life-sim');
              }}
            >
              <Play size={17} fill="#18181B" />
              Play Janam To Moksha 👶
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
