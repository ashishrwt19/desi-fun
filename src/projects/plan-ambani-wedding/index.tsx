import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Receipt,
  RotateCcw,
  Share2,
  Download,
  Check,
  Sparkles,
} from 'lucide-react';
import { sfx } from '../../audio/sfx';
import {
  CATEGORIES,
  TOTAL_BUDGET_LAKHS,
  WEDDING_ITEMS,
  formatFullRupees,
  formatLakhs,
  getWeddingTier,
} from './data';
import { WeddingCategory, WeddingItem } from './types';
import { downloadWeddingReceiptCard } from './shareCard';

export interface PlanAmbaniWeddingProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
}

export const PlanAmbaniWeddingApp: React.FC<PlanAmbaniWeddingProps> = ({
  muted,
  onToggleMute,
  onBackHome,
}) => {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [category, setCategory] = useState<WeddingCategory>('all');
  const [newsFlash, setNewsFlash] = useState<string>(
    'You have ₹5,000 Crore to plan the ultimate Indian billionaire wedding. Start splurging!'
  );
  const [copied, setCopied] = useState(false);

  const spentLakhs = useMemo(() => {
    return WEDDING_ITEMS.reduce((sum, item) => sum + (cart[item.id] || 0) * item.priceLakhs, 0);
  }, [cart]);

  const remainingLakhs = TOTAL_BUDGET_LAKHS - spentLakhs;
  const spentPct = Math.min(100, (spentLakhs / TOTAL_BUDGET_LAKHS) * 100);
  const tier = getWeddingTier(spentPct);

  const boughtItems = useMemo(
    () => WEDDING_ITEMS.filter((item) => (cart[item.id] || 0) > 0),
    [cart]
  );

  const visibleItems = useMemo(() => {
    if (category === 'all') return WEDDING_ITEMS;
    return WEDDING_ITEMS.filter((item) => item.category === category);
  }, [category]);

  // Bua ji satisfaction hilariously caps at 99% no matter how many thousands of crores you spend
  const buaSatisfaction = spentLakhs === 0 ? 12 : Math.min(99, Math.round(18 + spentPct * 0.92));

  const updateItemQty = (item: WeddingItem, nextQtyRaw: number) => {
    const currentQty = cart[item.id] || 0;
    const clampedMin = Math.max(0, Math.floor(nextQtyRaw || 0));
    const maxAffordable = currentQty + Math.floor(remainingLakhs / item.priceLakhs);
    const finalQty = Math.min(clampedMin, maxAffordable);

    if (finalQty === currentQty) return;

    if (finalQty > currentQty) {
      sfx.playPop(560 + Math.min(360, spentPct * 3.5));
      setNewsFlash(`${item.emoji} ${item.reaction}`);
    } else {
      sfx.playClick();
      setNewsFlash(`Cancelled ${item.name} — Papa is proud of your budget discipline.`);
    }

    setCart((prev) => {
      const next = { ...prev };
      if (finalQty <= 0) {
        delete next[item.id];
      } else {
        next[item.id] = finalQty;
      }
      return next;
    });
  };

  const handleAutoSplurge = () => {
    sfx.playSpeedUp();
    const nextCart: Record<string, number> = { ...cart };
    let budgetLeft = remainingLakhs;
    const shuffled = [...WEDDING_ITEMS].sort(() => Math.random() - 0.5);
    let boughtAny: WeddingItem | null = null;

    for (const item of shuffled) {
      if (item.priceLakhs <= budgetLeft) {
        nextCart[item.id] = (nextCart[item.id] || 0) + 1;
        budgetLeft -= item.priceLakhs;
        boughtAny = item;
        if (budgetLeft < 50000) break;
      }
    }

    if (boughtAny) {
      setCart(nextCart);
      setNewsFlash(`🎲 Auto-Splurge! ${boughtAny.emoji} ${boughtAny.reaction}`);
    }
  };

  const handleReset = () => {
    sfx.playClick();
    setCart({});
    setCopied(false);
    setNewsFlash('Fresh ₹5,000 Crore loaded! Try spending every single rupee this time.');
  };

  const handleCopyReceipt = async () => {
    const topLines = [...boughtItems]
      .sort((a, b) => (cart[b.id] || 0) * b.priceLakhs - (cart[a.id] || 0) * a.priceLakhs)
      .slice(0, 6)
      .map((item) => `• ${item.emoji} ${item.name} ×${cart[item.id]} — ${formatLakhs(cart[item.id] * item.priceLakhs)}`);

    const text = [
      `💎 desi.fun — Plan The Ambani Wedding`,
      `Spent: ${formatLakhs(spentLakhs)} / ₹5,000 Cr (${spentPct.toFixed(1)}%)`,
      `Tier: ${tier.emoji} ${tier.title}`,
      ...topLines,
      `👵🏽 Bua Ji Satisfaction: ${buaSatisfaction}% ("Paneer was slightly cold")`,
      `Can you spend ₹5,000 Crore? Play at desi.fun`,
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

  const regularWeddingsEq = Math.floor(spentLakhs / 20); // ₹20 Lakh regular Indian wedding
  const paniPuriCrores = ((spentLakhs * 100_000) / 30 / 10_000_000).toFixed(1);

  return (
    <div className="bg-dots" style={{ minHeight: '100vh', paddingBottom: 64 }}>
      {/* Top Navbar */}
      <header
        style={{
          background: '#FAF8F3',
          borderBottom: '2.5px solid #18181B',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 60,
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
            <span>💎</span>
            <span>Plan The Ambani Wedding</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <a
              href="#wedding-receipt"
              className="toy-btn"
              style={{
                padding: '7px 11px',
                fontSize: '0.8rem',
                borderRadius: 11,
                textDecoration: 'none',
                background: '#EDE9FE',
              }}
            >
              <Receipt size={15} />
              Bill ({boughtItems.length})
            </a>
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

        {/* Sticky Live Budget Bar (Neal.fun style!) */}
        <div
          style={{
            background: 'linear-gradient(90deg, #18181B 0%, #312E81 50%, #18181B 100%)',
            color: '#FFFFFF',
            borderTop: '2px solid #18181B',
            padding: '10px 0',
          }}
        >
          <div
            className="container"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 'clamp(1.35rem, 4vw, 2rem)',
                  lineHeight: 1.05,
                  color: remainingLakhs === 0 ? '#34D399' : '#FFB703',
                }}
              >
                {remainingLakhs === 0
                  ? '🎉 ₹0 LEFT — BUDGET CONQUERED!'
                  : `${formatLakhs(remainingLakhs)} left`}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: '#D4D4D8',
                  marginTop: 2,
                }}
              >
                {formatFullRupees(remainingLakhs)} remaining • {spentPct.toFixed(1)}% spent
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span
                style={{
                  background: 'rgba(255,255,255,0.14)',
                  border: '1.5px solid rgba(255,255,255,0.35)',
                  borderRadius: 999,
                  padding: '5px 12px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                }}
              >
                {tier.emoji} {tier.title}
              </span>
              <span
                style={{
                  background: '#FEF3C7',
                  color: '#18181B',
                  borderRadius: 999,
                  padding: '5px 11px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.78rem',
                }}
              >
                👵🏽 Bua Ji: {buaSatisfaction}%
              </span>
            </div>
          </div>

          {/* Sleek Spent Progress Bar */}
          <div className="container" style={{ marginTop: 8 }}>
            <div
              style={{
                height: 7,
                background: 'rgba(255,255,255,0.2)',
                borderRadius: 999,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${spentPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #FFB703, #EC4899, #10B981)',
                  transition: 'width 0.22s ease',
                }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: 22 }}>
        {/* Live Breaking News Banner */}
        <div
          key={newsFlash}
          className="toy-card animate-pop"
          style={{
            padding: '12px 16px',
            marginBottom: 18,
            background: '#FFFBEB',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 280px' }}>
            <span
              style={{
                background: '#EF4444',
                color: '#FFFFFF',
                border: '2px solid #18181B',
                borderRadius: 8,
                padding: '2px 8px',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '0.72rem',
                whiteSpace: 'nowrap',
              }}
            >
              BREAKING
            </span>
            <span style={{ fontWeight: 700, fontSize: '0.92rem', color: '#18181B' }}>
              {newsFlash}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="toy-btn toy-btn-primary"
              onClick={handleAutoSplurge}
              disabled={remainingLakhs < 50}
              style={{ padding: '7px 12px', fontSize: '0.8rem', borderRadius: 10 }}
            >
              <Sparkles size={14} />
              Auto-Splurge
            </button>
            {spentLakhs > 0 && (
              <button
                className="toy-btn"
                onClick={handleReset}
                style={{ padding: '7px 12px', fontSize: '0.8rem', borderRadius: 10 }}
              >
                <RotateCcw size={14} />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            marginBottom: 20,
          }}
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                className="toy-btn"
                onClick={() => {
                  sfx.playClick();
                  setCategory(cat.id);
                }}
                style={{
                  padding: '8px 14px',
                  fontSize: '0.84rem',
                  borderRadius: 999,
                  background: active ? '#18181B' : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#18181B',
                  boxShadow: active ? '0 2px 0 #18181B' : '0 4px 0 #18181B',
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Items Catalog Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(275px, 1fr))',
            gap: 16,
            marginBottom: 42,
          }}
        >
          {visibleItems.map((item) => {
            const qty = cart[item.id] || 0;
            const canBuy = remainingLakhs >= item.priceLakhs;
            const canSell = qty > 0;

            return (
              <div
                key={item.id}
                className="toy-card"
                style={{
                  padding: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  background: qty > 0 ? '#FEFEFF' : '#FFFFFF',
                  borderColor: qty > 0 ? '#7C3AED' : '#18181B',
                }}
              >
                <div>
                  <div
                    style={{
                      height: 92,
                      borderRadius: 14,
                      background: item.bg,
                      border: '2px solid #18181B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '3.1rem',
                      marginBottom: 12,
                      position: 'relative',
                    }}
                  >
                    <span>{item.emoji}</span>
                    {qty > 0 && (
                      <span
                        className="animate-pop"
                        style={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          background: '#8B5CF6',
                          color: '#FFFFFF',
                          border: '2px solid #18181B',
                          borderRadius: 999,
                          padding: '2px 9px',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                        }}
                      >
                        ×{qty}
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 8,
                      marginBottom: 6,
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '1.08rem',
                        lineHeight: 1.2,
                      }}
                    >
                      {item.name}
                    </h3>
                  </div>

                  <div
                    style={{
                      display: 'inline-block',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      color: '#059669',
                      background: '#ECFDF5',
                      border: '1.8px solid #18181B',
                      borderRadius: 8,
                      padding: '2px 9px',
                      marginBottom: 8,
                    }}
                  >
                    {formatLakhs(item.priceLakhs)}
                  </div>

                  <p
                    style={{
                      margin: '0 0 14px',
                      fontSize: '0.84rem',
                      color: '#52525B',
                      fontWeight: 600,
                      lineHeight: 1.4,
                    }}
                  >
                    {item.tagline}
                  </p>
                </div>

                {/* Neal.fun-style Sell / Qty / Buy Controls */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 70px 1fr', gap: 8 }}>
                  <button
                    className="toy-btn toy-btn-danger"
                    disabled={!canSell}
                    onClick={() => updateItemQty(item, qty - 1)}
                    style={{ padding: '9px 6px', fontSize: '0.88rem', borderRadius: 11 }}
                  >
                    Sell
                  </button>
                  <input
                    type="number"
                    min={0}
                    value={qty}
                    aria-label={`Quantity of ${item.name}`}
                    onChange={(e) => updateItemQty(item, parseInt(e.target.value, 10))}
                    style={{
                      width: '100%',
                      textAlign: 'center',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      border: '2.5px solid #18181B',
                      borderRadius: 11,
                      background: '#FAF8F3',
                      outline: 'none',
                    }}
                  />
                  <button
                    className="toy-btn toy-btn-success"
                    disabled={!canBuy}
                    onClick={() => updateItemQty(item, qty + 1)}
                    style={{ padding: '9px 6px', fontSize: '0.88rem', borderRadius: 11 }}
                  >
                    Buy
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ICONIC ITEMIZED WEDDING RECEIPT */}
        <section
          id="wedding-receipt"
          className="toy-card"
          style={{
            maxWidth: 620,
            margin: '0 auto',
            padding: '26px 22px',
            background: '#FFFFFF',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <div
              style={{
                display: 'inline-block',
                background: '#EDE9FE',
                border: '2px solid #18181B',
                borderRadius: 999,
                padding: '4px 14px',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '0.78rem',
                marginBottom: 8,
              }}
            >
              🧾 OFFICIAL SHAADI BILL
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '1.7rem',
              }}
            >
              Your Wedding Receipt
            </h2>
          </div>

          {boughtItems.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '28px 16px',
                background: '#FAF8F3',
                border: '2px dashed #D4D4D8',
                borderRadius: 16,
                color: '#71717A',
                fontWeight: 700,
              }}
            >
              Nothing bought yet! Start with a ₹50 Lakh Gold-Leaf Pani Puri stall or Rihanna 💃
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {boughtItems.map((item) => {
                  const qty = cart[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        paddingBottom: 8,
                        borderBottom: '1.5px dashed #E4E4E7',
                        fontSize: '0.92rem',
                      }}
                    >
                      <span style={{ fontWeight: 700 }}>
                        {item.emoji} {item.name}{' '}
                        <span style={{ fontFamily: 'var(--font-mono)', color: '#71717A' }}>×{qty}</span>
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          color: '#059669',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formatLakhs(qty * item.priceLakhs)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Grand Total */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 14px',
                  background: '#FAF8F3',
                  border: '2.5px solid #18181B',
                  borderRadius: 14,
                  marginBottom: 14,
                }}
              >
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem' }}>
                  TOTAL SPENT
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: '1.35rem',
                    color: '#6D28D9',
                  }}
                >
                  {formatLakhs(spentLakhs)}
                </span>
              </div>

              {/* Fun Perspective Stats */}
              <div
                style={{
                  background: '#FFF3C4',
                  border: '2px solid #18181B',
                  borderRadius: 14,
                  padding: '12px 14px',
                  marginBottom: 16,
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  lineHeight: 1.5,
                }}
              >
                <div>💍 Equivalent to <strong>{regularWeddingsEq.toLocaleString('en-IN')}</strong> regular Indian weddings!</div>
                <div>🥟 Or <strong>{paniPuriCrores} Crore</strong> plates of street Pani Puri!</div>
                <div style={{ color: '#DC2626', marginTop: 4 }}>
                  👵🏽 Bua Ji Satisfaction: <strong>{buaSatisfaction}%</strong> — “Sab theek tha par paneer thoda thanda tha.”
                </div>
              </div>

              {/* Share Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  className="toy-btn toy-btn-blue"
                  onClick={handleCopyReceipt}
                  style={{ padding: '12px 10px', fontSize: '0.9rem' }}
                >
                  {copied ? <Check size={17} /> : <Share2 size={17} />}
                  {copied ? 'Receipt Copied!' : 'Copy Receipt'}
                </button>
                <button
                  className="toy-btn"
                  onClick={() => {
                    sfx.playPop(760);
                    downloadWeddingReceiptCard(cart, WEDDING_ITEMS, spentLakhs);
                  }}
                  style={{ padding: '12px 10px', fontSize: '0.9rem', background: '#EDE9FE' }}
                >
                  <Download size={17} />
                  Insta Story Bill
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default PlanAmbaniWeddingApp;
