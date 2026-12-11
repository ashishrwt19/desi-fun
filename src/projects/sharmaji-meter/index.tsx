import React, { useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Sparkles,
  Share2,
  Download,
  Check,
  MessageSquareWarning,
  RotateCcw,
} from 'lucide-react';
import { sfx } from '../../audio/sfx';
import {
  ComparisonResult,
  PRESET_ACHIEVEMENTS,
  generateSharmajiComparison,
} from './engine';
import { downloadSharmajiCertificate } from './shareCard';

export interface SharmajiMeterProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

export const SharmajiMeterApp: React.FC<SharmajiMeterProps> = ({
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [defenseStep, setDefenseStep] = useState(0);
  const [activeCounter, setActiveCounter] = useState<string | null>(null);
  const [roastCount, setRoastCount] = useState(0);
  const [copied, setCopied] = useState(false);

  const runComparison = (textToTest: string) => {
    const clean = textToTest.trim();
    if (!clean) return;
    sfx.playSlap();
    sfx.playHorn();
    const res = generateSharmajiComparison(clean);
    setInput(clean);
    setResult(res);
    setDefenseStep(0);
    setActiveCounter(null);
    setCopied(false);
    setRoastCount((c) => c + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runComparison(input || PRESET_ACHIEVEMENTS[0]);
  };

  const handleDefend = () => {
    if (!result || defenseStep >= result.defenses.length) return;
    sfx.playPop(540);
    setActiveCounter(result.defenses[defenseStep].counter);
    setDefenseStep((s) => s + 1);
  };

  const handleCopyShare = async () => {
    if (!result) return;
    const text = [
      `📊 desi.fun — The Sharmaji Comparison`,
      `My Achievement: ${result.categoryEmoji} “${result.achievement}” (${result.yourScore}%)`,
      `🔥 Sharmaji Ka Beta: ${result.sharmajiScore}% — ${result.sharmajiFlex}`,
      `👴🏽 Uncle: ${result.uncleQuote}`,
      `Test your achievement at desi.fun`,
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

  return (
    <div className="bg-dots" style={{ minHeight: '100vh', paddingBottom: 56 }}>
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
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span>📊</span>
            <span>The Sharmaji Comparison</span>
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
        {/* Input Toy Card */}
        <div className="stage-frame" style={{ maxWidth: 600, padding: '24px 20px', marginBottom: 20 }}>
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <div style={{ fontSize: '3rem', lineHeight: 1, marginBottom: 8 }}>👴🏽📊</div>
            <h1
              style={{
                margin: '0 0 8px',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 'clamp(1.65rem, 5vw, 2.2rem)',
                lineHeight: 1.08,
              }}
            >
              Type Your Biggest Life Achievement
            </h1>
            <p style={{ margin: 0, color: '#52525B', fontWeight: 600, fontSize: '0.94rem' }}>
              Sharma Uncle will instantly explain how his son did it 3x better before breakfast.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g., Got 98.4% in Boards, Bought an iPhone, Ran 10K..."
              maxLength={90}
              style={{
                flex: '1 1 260px',
                padding: '13px 16px',
                borderRadius: 14,
                border: '2.5px solid #18181B',
                fontFamily: 'var(--font-body)',
                fontWeight: 700,
                fontSize: '0.96rem',
                background: '#FAF8F3',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              className="toy-btn toy-btn-primary"
              style={{ padding: '13px 20px', fontSize: '0.98rem', flex: '0 0 auto' }}
            >
              <Sparkles size={17} />
              Compare!
            </button>
          </form>

          {/* Quick Preset Chips */}
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#71717A', marginBottom: 8 }}>
              OR TRY A CLASSIC ACHIEVEMENT:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {PRESET_ACHIEVEMENTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => runComparison(preset)}
                  style={{
                    background: '#FFFFFF',
                    border: '2px solid #18181B',
                    borderRadius: 999,
                    padding: '5px 12px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    boxShadow: '0 2px 0 #18181B',
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* COMPARISON RESULT REPORT */}
        {result && (
          <div
            key={roastCount}
            className="stage-frame animate-pop"
            style={{ maxWidth: 600, padding: '24px 20px', background: '#FFFFFF' }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                marginBottom: 16,
              }}
            >
              <span
                style={{
                  background: '#FFEDD5',
                  border: '2px solid #18181B',
                  borderRadius: 999,
                  padding: '4px 12px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.78rem',
                }}
              >
                📋 OFFICIAL COLONY BENCHMARK #{roastCount}
              </span>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#DC2626' }}>
                👩🏽 Mummy’s Sigh: {result.mummySigh}
              </span>
            </div>

            {/* Visual Overflowing Comparison Bars */}
            <div
              style={{
                background: '#FAF8F3',
                border: '2.5px solid #18181B',
                borderRadius: 16,
                padding: '16px 14px',
                marginBottom: 16,
              }}
            >
              {/* Your Bar */}
              <div style={{ marginBottom: 14 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    marginBottom: 5,
                  }}
                >
                  <span>😅 You ({result.categoryEmoji} {result.achievement})</span>
                  <span>{result.yourScore}%</span>
                </div>
                <div
                  style={{
                    height: 22,
                    background: '#E4E4E7',
                    border: '2px solid #18181B',
                    borderRadius: 999,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${result.yourScore}%`,
                      height: '100%',
                      background: '#3B82F6',
                      transition: 'width 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                </div>
              </div>

              {/* Sharmaji Bar (Visually Breaks Beyond 100%!) */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    color: '#DC2626',
                    marginBottom: 5,
                  }}
                >
                  <span>🔥 Sharmaji Ka Beta</span>
                  <span>{result.sharmajiScore}% (CHART BROKEN!)</span>
                </div>
                <div
                  style={{
                    height: 24,
                    background: 'linear-gradient(90deg, #F59E0B, #EF4444, #DC2626)',
                    border: '2.5px solid #18181B',
                    borderRadius: 999,
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    paddingRight: 10,
                    color: '#FFFFFF',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    boxShadow: '0 0 0 3px rgba(239,68,68,0.22)',
                  }}
                >
                  OVERFLOW 🚀
                </div>
              </div>
            </div>

            {/* Uncle Verdict + Sharmaji Flex */}
            <div
              style={{
                background: '#FFFBEB',
                border: '2.5px solid #18181B',
                borderRadius: 16,
                padding: '14px 16px',
                marginBottom: 12,
              }}
            >
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#B45309', marginBottom: 4 }}>
                👴🏽 SHARMA UNCLE SAYS:
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.08rem', lineHeight: 1.35 }}>
                {result.uncleQuote}
              </div>
            </div>

            <div
              style={{
                background: '#FEF2F2',
                border: '2.5px solid #18181B',
                borderRadius: 16,
                padding: '14px 16px',
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#B91C1C', marginBottom: 4 }}>
                🏆 MEANWHILE, SHARMAJI KA BETA:
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', lineHeight: 1.4, color: '#18181B' }}>
                {result.sharmajiFlex}
              </div>
            </div>

            {/* Interactive Defend Yourself Escalator */}
            {activeCounter && (
              <div
                key={defenseStep}
                className="animate-pop"
                style={{
                  background: '#18181B',
                  color: '#FFFFFF',
                  borderRadius: 14,
                  padding: '12px 14px',
                  marginBottom: 14,
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  lineHeight: 1.4,
                }}
              >
                👴🏽 <span style={{ color: '#FFB703' }}>Uncle Countered:</span> {activeCounter}
              </div>
            )}

            {defenseStep < result.defenses.length && (
              <button
                className="toy-btn"
                onClick={handleDefend}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  marginBottom: 14,
                  background: '#FCE7F3',
                  fontSize: '0.94rem',
                }}
              >
                <MessageSquareWarning size={17} />
                {result.defenses[defenseStep].button}
              </button>
            )}

            {/* Share Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
              <button
                className="toy-btn toy-btn-blue"
                onClick={handleCopyShare}
                style={{ padding: '12px 10px', fontSize: '0.88rem' }}
              >
                {copied ? <Check size={17} /> : <Share2 size={17} />}
                {copied ? 'Copied Roast!' : 'Copy Roast'}
              </button>
              <button
                className="toy-btn"
                onClick={() => {
                  sfx.playPop(760);
                  downloadSharmajiCertificate(result);
                }}
                style={{ padding: '12px 10px', fontSize: '0.88rem', background: '#FFEDD5' }}
              >
                <Download size={17} />
                Insta Story PNG
              </button>
            </div>

            <button
              className="toy-btn"
              onClick={() => {
                sfx.playClick();
                setInput('');
                setResult(null);
              }}
              style={{ width: '100%', padding: '11px', fontSize: '0.9rem', background: '#FAF8F3' }}
            >
              <RotateCcw size={16} />
              Try Another Achievement
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default SharmajiMeterApp;
