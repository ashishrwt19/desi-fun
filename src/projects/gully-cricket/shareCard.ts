import { getGullyRank } from './data';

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

export function downloadGullyScorecard(
  runs: number,
  balls: number,
  sixes: number,
  fours: number,
  ballLog: string[]
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rank = getGullyRank(runs);
  const sr = balls > 0 ? Math.round((runs / balls) * 100) : 0;

  ctx.fillStyle = '#FAF8F3';
  ctx.fillRect(0, 0, 1080, 1920);

  // Blue Gully Header
  ctx.fillStyle = '#3B82F6';
  ctx.fillRect(0, 0, 1080, 145);
  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 140, 1080, 8);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 50px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('🏏 desi.fun — ONE TIP ONE HAND', 540, 92);

  // Card
  ctx.fillStyle = '#18181B';
  drawRoundRect(ctx, 84, 218, 928, 1440, 44);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 10;
  drawRoundRect(ctx, 68, 202, 928, 1440, 44);
  ctx.fill();
  ctx.stroke();

  // Badge
  ctx.fillStyle = '#DBEAFE';
  drawRoundRect(ctx, 220, 260, 624, 70, 35);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#18181B';
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('OFFICIAL GULLY CRICKET SCORECARD', 532, 307);

  ctx.font = '130px system-ui, sans-serif';
  ctx.fillText(rank.emoji, 532, 495);

  ctx.fillStyle = rank.color;
  ctx.font = '800 56px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(rank.title, 532, 600);

  // Big Score Box
  ctx.fillStyle = '#FEF3C7';
  drawRoundRect(ctx, 136, 665, 792, 235, 30);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#18181B';
  ctx.stroke();

  ctx.fillStyle = '#18181B';
  ctx.font = '800 108px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(`${runs} (${balls})`, 532, 795);
  ctx.fillStyle = '#52525B';
  ctx.font = '700 30px "Space Mono", monospace';
  ctx.fillText(`6s: ${sixes}  •  4s: ${fours}  •  SR: ${sr}`, 532, 862);

  // Ball-by-ball Box
  ctx.fillStyle = '#FAF8F3';
  drawRoundRect(ctx, 136, 955, 792, 270, 26);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#52525B';
  ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('INNINGS TIMELINE', 532, 1012);

  ctx.fillStyle = '#18181B';
  ctx.font = '700 34px "Space Mono", monospace';
  const recent = ballLog.slice(-16).join('  ');
  ctx.fillText(recent || '—', 532, 1110);

  // Roast
  ctx.fillStyle = '#3F3F46';
  ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
  const words = rank.roast.split(' ');
  let line = '';
  let y = 1320;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 760) {
      ctx.fillText(line, 532, y);
      line = w;
      y += 46;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 532, y);

  // Footer CTA
  ctx.fillStyle = '#18181B';
  ctx.font = '800 40px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Don’t break Sharma Uncle’s window!', 532, 1755);
  ctx.fillStyle = '#3B82F6';
  ctx.font = '800 48px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Play at desi.fun 🏏', 532, 1825);

  const link = document.createElement('a');
  link.download = `desi-fun-gully-cricket-${runs}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
