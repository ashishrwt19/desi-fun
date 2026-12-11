import { RoundRecord } from '../types';
import { getRankForScore } from '../data/ranks';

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

export function downloadInstaStoryCard(
  score: number,
  bestStreak: number,
  history: RoundRecord[]
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rank = getRankForScore(score);

  // Cream background
  ctx.fillStyle = '#FAF8F3';
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle polka dots
  ctx.fillStyle = 'rgba(24, 24, 27, 0.08)';
  for (let x = 36; x < 1080; x += 48) {
    for (let y = 36; y < 1920; y += 48) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top marigold header ribbon
  ctx.fillStyle = '#FFB703';
  ctx.fillRect(0, 0, 1080, 140);
  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 136, 1080, 8);

  ctx.font = '800 56px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillStyle = '#18181B';
  ctx.textAlign = 'center';
  ctx.fillText('🛺 desi.fun', 540, 92);

  // Main Report Card Container (shadow + white card)
  ctx.fillStyle = '#18181B';
  drawRoundRect(ctx, 88, 224, 920, 1440, 48);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 10;
  drawRoundRect(ctx, 72, 208, 920, 1440, 48);
  ctx.fill();
  ctx.stroke();

  // Report Card Header Pill
  ctx.fillStyle = '#FFF3C4';
  drawRoundRect(ctx, 250, 266, 564, 72, 36);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#18181B';
  ctx.font = '800 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('DESI SURVIVAL REPORT CARD', 532, 314);

  // Rank Badge Circle
  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.arc(532, 480, 105, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.font = '112px system-ui, sans-serif';
  ctx.fillText(rank.badge, 532, 520);

  // Rank Title
  ctx.fillStyle = rank.color;
  ctx.font = '800 62px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(rank.title, 532, 670);

  // Roast quote
  ctx.fillStyle = '#52525B';
  ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
  const words = rank.roast.split(' ');
  let line = '';
  let y = 735;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 780) {
      ctx.fillText(line, 532, y);
      line = word;
      y += 44;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 532, y);

  // Score & Streak Boxes
  const boxes = [
    { label: 'CHORES SURVIVED', value: String(score), x: 132, bg: '#DBEAFE' },
    { label: 'BEST STREAK', value: `${bestStreak} 🔥`, x: 552, bg: '#D1FAE5' },
  ];

  boxes.forEach((b) => {
    ctx.fillStyle = b.bg;
    drawRoundRect(ctx, b.x, 860, 380, 210, 28);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#18181B';
    ctx.stroke();

    ctx.fillStyle = '#18181B';
    ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(b.label, b.x + 190, 922);

    ctx.font = '800 84px "Bricolage Grotesque", system-ui, sans-serif';
    ctx.fillText(b.value, b.x + 190, 1022);
  });

  // Emoji Timeline Box
  ctx.fillStyle = '#FAF8F3';
  drawRoundRect(ctx, 132, 1118, 800, 320, 28);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#52525B';
  ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MY CHAOTIC HOUSEHOLD RUN', 532, 1172);

  const visibleHistory = history.slice(0, 16);
  ctx.font = '46px system-ui, sans-serif';
  const perRow = 4;
  visibleHistory.forEach((rec, i) => {
    const col = i % perRow;
    const row = Math.floor(i / perRow);
    const rx = 240 + col * 195;
    const ry = 1245 + row * 62;
    ctx.fillText(`${rec.emoji}${rec.won ? '✅' : '❌'}`, rx, ry);
  });

  // Official Stamp
  ctx.save();
  ctx.translate(780, 1520);
  ctx.rotate(-0.14);
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 7;
  drawRoundRect(ctx, -150, -48, 300, 96, 16);
  ctx.stroke();
  ctx.fillStyle = '#EF4444';
  ctx.font = '800 32px "Space Mono", monospace';
  ctx.fillText('MUMMY VERIFIED', 0, 12);
  ctx.restore();

  // Footer CTA
  ctx.fillStyle = '#18181B';
  ctx.font = '800 40px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Can you beat my Sanskaar score?', 532, 1755);
  ctx.fillStyle = '#EF4444';
  ctx.font = '800 48px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Play at desi.fun 🩴', 532, 1825);

  const link = document.createElement('a');
  link.download = `desi-fun-score-${score}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
