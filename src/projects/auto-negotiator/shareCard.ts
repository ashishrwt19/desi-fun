import { CityConfig } from './types';
import { getFareGrade } from './data';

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

export function downloadAutoReceiptCard(
  city: CityConfig,
  won: boolean,
  finalFare: number,
  turns: number
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grade = getFareGrade(finalFare, city.targetFare);
  const saved = Math.max(0, city.startFare - finalFare);

  ctx.fillStyle = '#FAF8F3';
  ctx.fillRect(0, 0, 1080, 1920);

  // Auto-Green & Yellow Header
  ctx.fillStyle = '#10B981';
  ctx.fillRect(0, 0, 1080, 145);
  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 140, 1080, 8);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 50px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('🛺 desi.fun — AUTO-WALA BOSS FIGHT', 540, 92);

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

  // City Pill
  ctx.fillStyle = '#D1FAE5';
  drawRoundRect(ctx, 240, 260, 584, 70, 35);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#18181B';
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${city.emoji} ${city.name.toUpperCase()} • ${city.difficulty}`, 532, 307);

  // Result Emoji
  ctx.font = '136px system-ui, sans-serif';
  ctx.fillText(won ? grade.emoji : '💨', 532, 510);

  ctx.fillStyle = won ? grade.color : '#EF4444';
  ctx.font = '800 62px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(won ? `${grade.grade}: ${grade.title}` : 'BHAIYA DROVE OFF!', 532, 620);

  // Big Fare Display
  ctx.fillStyle = '#FFF3C4';
  drawRoundRect(ctx, 140, 690, 784, 260, 30);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#18181B';
  ctx.stroke();

  ctx.fillStyle = '#52525B';
  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(won ? 'FINAL NEGOTIATED FARE' : 'WALKED HOME IN THE RAIN', 532, 752);

  ctx.fillStyle = '#18181B';
  ctx.font = '800 94px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(won ? `₹${finalFare}` : 'REJECTED ❌', 532, 868);

  ctx.fillStyle = '#059669';
  ctx.font = '700 28px "Space Mono", monospace';
  ctx.fillText(
    won
      ? `Started at ₹${city.startFare} • Saved ₹${saved} in ${turns} moves!`
      : `Bhaiya yelled "NAHI JAUNGA!" after ${turns} moves`,
    532,
    922
  );

  // Roast Quote
  const roastText = won
    ? grade.roast
    : 'You pushed too hard! Now book a ₹340 surge-priced cab and cry.';
  ctx.fillStyle = '#3F3F46';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  const words = roastText.split(' ');
  let line = '';
  let y = 1060;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 760) {
      ctx.fillText(line, 532, y);
      line = w;
      y += 48;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 532, y);

  // Route Footer Box
  ctx.fillStyle = '#FAF8F3';
  drawRoundRect(ctx, 140, 1340, 784, 150, 24);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#18181B';
  ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Route: ${city.route}`, 532, 1402);
  ctx.fillStyle = '#52525B';
  ctx.font = '700 28px "Space Mono", monospace';
  ctx.fillText(`Boss: ${city.driverName} | Fair Meter: ₹${city.fairMeter}`, 532, 1455);

  // Footer CTA
  ctx.fillStyle = '#18181B';
  ctx.font = '800 40px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Can YOU beat Auto Bhaiya?', 532, 1755);
  ctx.fillStyle = '#10B981';
  ctx.font = '800 48px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Play at desi.fun 🛺', 532, 1825);

  const link = document.createElement('a');
  link.download = `desi-fun-auto-boss-${city.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
