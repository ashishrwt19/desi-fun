import { ComparisonResult } from './engine';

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

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let y = startY;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

export function downloadSharmajiCertificate(result: ComparisonResult) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FAF8F3';
  ctx.fillRect(0, 0, 1080, 1920);

  // Saffron Header
  ctx.fillStyle = '#FB8500';
  ctx.fillRect(0, 0, 1080, 145);
  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 140, 1080, 8);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 48px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('📊 desi.fun — SHARMAJI BENCHMARK', 540, 92);

  // Card
  ctx.fillStyle = '#18181B';
  drawRoundRect(ctx, 84, 212, 928, 1465, 44);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 10;
  drawRoundRect(ctx, 68, 196, 928, 1465, 44);
  ctx.fill();
  ctx.stroke();

  // Achievement Pill
  ctx.fillStyle = '#FFEDD5';
  drawRoundRect(ctx, 136, 250, 792, 130, 26);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#9A3412';
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('YOUR HUMBLE ACHIEVEMENT', 532, 294);
  ctx.fillStyle = '#18181B';
  ctx.font = '800 38px "Bricolage Grotesque", system-ui, sans-serif';
  const shortAch =
    result.achievement.length > 34
      ? `${result.achievement.slice(0, 33)}…`
      : result.achievement;
  ctx.fillText(`${result.categoryEmoji} “${shortAch}”`, 532, 348);

  // Comparison Bars
  // 1. You
  ctx.textAlign = 'left';
  ctx.fillStyle = '#18181B';
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('😅 YOU', 136, 465);
  ctx.textAlign = 'right';
  ctx.fillText(`${result.yourScore}%`, 928, 465);

  ctx.fillStyle = '#E4E4E7';
  drawRoundRect(ctx, 136, 485, 792, 46, 20);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3B82F6';
  drawRoundRect(ctx, 136, 485, (792 * result.yourScore) / 100, 46, 20);
  ctx.fill();

  // 2. Sharmaji ka Beta (OVERFLOWING BAR!)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#DC2626';
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('🔥 SHARMAJI KA BETA', 136, 610);
  ctx.textAlign = 'right';
  ctx.fillText(`${result.sharmajiScore}% (OVERFLOW!)`, 928, 610);

  ctx.fillStyle = '#EF4444';
  drawRoundRect(ctx, 136, 630, 845, 46, 20);
  ctx.fill();
  ctx.stroke();

  // Uncle Quote Box
  ctx.fillStyle = '#FFFBEB';
  drawRoundRect(ctx, 136, 735, 792, 235, 28);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#B45309';
  ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('👴🏽 SHARMA UNCLE’S IMMEDIATE VERDICT', 532, 790);

  ctx.fillStyle = '#18181B';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  drawWrappedText(ctx, result.uncleQuote, 532, 850, 720, 46);

  // Sharmaji Flex Box
  ctx.fillStyle = '#FEE2E2';
  drawRoundRect(ctx, 136, 1015, 792, 315, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#B91C1C';
  ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('🏆 MEANWHILE, SHARMAJI KA BETA:', 532, 1072);

  ctx.fillStyle = '#18181B';
  ctx.font = '700 33px "Plus Jakarta Sans", system-ui, sans-serif';
  drawWrappedText(ctx, result.sharmajiFlex, 532, 1135, 720, 46);

  // Mummy Sigh Meter
  ctx.fillStyle = '#18181B';
  drawRoundRect(ctx, 136, 1385, 792, 110, 24);
  ctx.fill();
  ctx.fillStyle = '#FFB703';
  ctx.font = '800 32px "Space Mono", monospace';
  ctx.fillText(`👩🏽 MUMMY’S SIGH: ${result.mummySigh}`, 532, 1452);

  // Official Stamp
  ctx.save();
  ctx.translate(770, 1565);
  ctx.rotate(-0.12);
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 7;
  drawRoundRect(ctx, -170, -42, 340, 84, 14);
  ctx.stroke();
  ctx.fillStyle = '#EF4444';
  ctx.font = '800 30px "Space Mono", monospace';
  ctx.fillText('NOT GOOD ENOUGH', 0, 10);
  ctx.restore();

  // Footer
  ctx.fillStyle = '#18181B';
  ctx.font = '800 40px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Test your achievement against Sharmaji!', 532, 1765);
  ctx.fillStyle = '#FB8500';
  ctx.font = '800 48px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Play at desi.fun 📊', 532, 1835);

  const link = document.createElement('a');
  link.download = `desi-fun-sharmaji-roast.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
