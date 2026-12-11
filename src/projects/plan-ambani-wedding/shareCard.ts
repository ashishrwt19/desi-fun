import { WeddingItem } from './types';
import { TOTAL_BUDGET_LAKHS, formatLakhs, getWeddingTier } from './data';

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function downloadWeddingReceiptCard(
  cart: Record<string, number>,
  items: WeddingItem[],
  spentLakhs: number
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const remaining = TOTAL_BUDGET_LAKHS - spentLakhs;
  const spentPct = (spentLakhs / TOTAL_BUDGET_LAKHS) * 100;
  const tier = getWeddingTier(spentPct);
  const bought = items.filter((item) => (cart[item.id] || 0) > 0);

  ctx.fillStyle = '#FAF8F3';
  ctx.fillRect(0, 0, 1080, 1920);

  // Purple-Gold Header
  ctx.fillStyle = '#8B5CF6';
  ctx.fillRect(0, 0, 1080, 145);
  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 140, 1080, 8);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 50px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('💎 desi.fun — AMBANI WEDDING BILL', 540, 92);

  // Receipt Paper Shadow + Card
  ctx.fillStyle = '#18181B';
  drawRoundRect(ctx, 84, 212, 928, 1480, 42);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 10;
  drawRoundRect(ctx, 68, 196, 928, 1480, 42);
  ctx.fill();
  ctx.stroke();

  // Tier Badge
  ctx.fillStyle = '#EDE9FE';
  drawRoundRect(ctx, 180, 248, 704, 72, 36);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#18181B';
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${tier.emoji} ${tier.title.toUpperCase()}`, 532, 295);

  // Big Spent Amount
  ctx.fillStyle = '#52525B';
  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('TOTAL WEDDING EXPENDITURE', 532, 385);

  ctx.fillStyle = '#18181B';
  ctx.font = '800 84px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(formatLakhs(spentLakhs), 532, 478);

  ctx.fillStyle = '#059669';
  ctx.font = '700 30px "Space Mono", monospace';
  ctx.fillText(`Remaining: ${formatLakhs(remaining)} (${(100 - spentPct).toFixed(1)}%)`, 532, 530);

  // Divider
  ctx.strokeStyle = '#D4D4D8';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(120, 575);
  ctx.lineTo(944, 575);
  ctx.stroke();
  ctx.setLineDash([]);

  // Itemized List (top 11 items by subtotal)
  const sorted = [...bought]
    .sort((a, b) => (cart[b.id] || 0) * b.priceLakhs - (cart[a.id] || 0) * a.priceLakhs)
    .slice(0, 11);

  let y = 640;
  sorted.forEach((item) => {
    const qty = cart[item.id] || 0;
    const sub = qty * item.priceLakhs;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#18181B';
    ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
    const shortName = item.name.length > 27 ? `${item.name.slice(0, 26)}…` : item.name;
    ctx.fillText(`${item.emoji} ${shortName} ×${qty}`, 120, y);

    ctx.textAlign = 'right';
    ctx.font = '700 30px "Space Mono", monospace';
    ctx.fillStyle = '#6D28D9';
    ctx.fillText(formatLakhs(sub), 944, y);
    y += 66;
  });

  if (bought.length > 11) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#71717A';
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`+ ${bought.length - 11} more ridiculous items...`, 532, y + 10);
  }

  // Bua Ji Footnote Box
  ctx.fillStyle = '#FFF3C4';
  drawRoundRect(ctx, 120, 1465, 824, 150, 24);
  ctx.fill();
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 6;
  ctx.stroke();

  const normalWeddings = Math.floor(spentLakhs / 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#18181B';
  ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`= ${normalWeddings.toLocaleString('en-IN')} regular Indian weddings!`, 532, 1525);
  ctx.fillStyle = '#DC2626';
  ctx.font = '700 27px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('👵🏽 Bua Ji Rating: 99% ("Paneer was slightly cold")', 532, 1578);

  // Footer CTA
  ctx.fillStyle = '#18181B';
  ctx.font = '800 40px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Can YOU spend ₹5,000 Crore?', 532, 1770);
  ctx.fillStyle = '#8B5CF6';
  ctx.font = '800 48px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Play at desi.fun 💎', 532, 1840);

  const link = document.createElement('a');
  link.download = `desi-fun-ambani-wedding-${Math.round(spentLakhs / 100)}cr.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
