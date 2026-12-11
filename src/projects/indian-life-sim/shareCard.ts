import { LifeEnding, LifeStats } from './types';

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

export function downloadLifeBioCard(
  ending: LifeEnding,
  finalAge: number,
  stats: LifeStats,
  traits: string[],
  unlockedCount: number,
  totalEndings: number
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FAF8F3';
  ctx.fillRect(0, 0, 1080, 1920);

  // Header Ribbon
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(0, 0, 1080, 145);
  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 140, 1080, 8);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#18181B';
  ctx.font = '800 48px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('👶 desi.fun — JANAM TO MOKSHA', 540, 92);

  // Main Card
  ctx.fillStyle = '#18181B';
  drawRoundRect(ctx, 84, 212, 928, 1470, 44);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 10;
  drawRoundRect(ctx, 68, 196, 928, 1470, 44);
  ctx.fill();
  ctx.stroke();

  // Ending Pill
  ctx.fillStyle = ending.bg;
  drawRoundRect(ctx, 210, 250, 644, 70, 35);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#18181B';
  ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `AGE ${finalAge} • ENDING ${unlockedCount}/${totalEndings}`,
    532,
    296
  );

  // Big Emoji
  ctx.font = '136px system-ui, sans-serif';
  ctx.fillText(ending.emoji, 532, 488);

  // Title
  ctx.fillStyle = ending.color;
  ctx.font = '800 54px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(ending.title, 532, 590);

  // Epilogue
  ctx.fillStyle = '#3F3F46';
  ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
  const words = ending.epilogue.split(' ');
  let line = '';
  let y = 668;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 770) {
      ctx.fillText(line, 532, y);
      line = w;
      y += 46;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 532, y);

  // Traits Box
  ctx.fillStyle = '#FAF8F3';
  drawRoundRect(ctx, 136, 935, 792, 160, 26);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#52525B';
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('LIFE TRAITS EARNED', 532, 985);
  ctx.fillStyle = '#18181B';
  ctx.font = '800 30px "Bricolage Grotesque", system-ui, sans-serif';
  const traitStr = traits.length > 0 ? traits.slice(0, 4).join('  •  ') : 'Pure Middle-Class Chaos';
  ctx.fillText(traitStr, 532, 1052);

  // Final 4 Stats
  const statList = [
    { label: '❤️ Health', val: stats.health, color: '#EF4444' },
    { label: '💰 Wealth', val: stats.wealth, color: '#10B981' },
    { label: '👨‍👩‍👧 Family', val: stats.family, color: '#F59E0B' },
    { label: '😄 Joy', val: stats.joy, color: '#3B82F6' },
  ];

  statList.forEach((s, idx) => {
    const sy = 1175 + idx * 104;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#18181B';
    ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(s.label, 156, sy);
    ctx.textAlign = 'right';
    ctx.fillText(`${s.val}%`, 908, sy);

    ctx.fillStyle = '#E4E4E7';
    drawRoundRect(ctx, 156, sy + 14, 752, 28, 14);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.stroke();

    if (s.val > 0) {
      ctx.fillStyle = s.color;
      drawRoundRect(ctx, 156, sy + 14, Math.max(24, (752 * s.val) / 100), 28, 14);
      ctx.fill();
    }
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#18181B';
  ctx.font = '800 40px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Live from Baby to Moksha — 24 Endings!', 532, 1765);
  ctx.fillStyle = '#D97706';
  ctx.font = '800 48px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Play at desi.fun 👶', 532, 1835);

  const link = document.createElement('a');
  link.download = `desi-fun-indian-life-age-${finalAge}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
