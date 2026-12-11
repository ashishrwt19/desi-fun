import { EndingInfo, Meters } from './types';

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

export function downloadLogKyaCard(
  decisions: number,
  ending: EndingInfo,
  meters: Meters,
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

  // Polka dots
  ctx.fillStyle = 'rgba(24, 24, 27, 0.08)';
  for (let x = 36; x < 1080; x += 48) {
    for (let y = 36; y < 1920; y += 48) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top Pink Banner
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(0, 0, 1080, 140);
  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 136, 1080, 8);

  ctx.font = '800 54px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText('👀 desi.fun — LOG KYA KAHENGE?', 540, 90);

  // Card shadow + container
  ctx.fillStyle = '#18181B';
  drawRoundRect(ctx, 88, 224, 920, 1440, 48);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 10;
  drawRoundRect(ctx, 72, 208, 920, 1440, 48);
  ctx.fill();
  ctx.stroke();

  // Ending Pill
  ctx.fillStyle = '#FCE7F3';
  drawRoundRect(ctx, 260, 268, 544, 72, 36);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = '#18181B';
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`ENDING UNLOCKED (${unlockedCount}/${totalEndings})`, 532, 315);

  // Big Emoji
  ctx.font = '130px system-ui, sans-serif';
  ctx.fillText(ending.emoji, 532, 515);

  // Ending Title
  ctx.fillStyle = ending.color;
  ctx.font = '800 58px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(ending.title, 532, 625);

  // Wrapped Description
  ctx.fillStyle = '#3F3F46';
  ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
  const words = ending.description.split(' ');
  let line = '';
  let y = 700;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 780) {
      ctx.fillText(line, 532, y);
      line = word;
      y += 46;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 532, y);

  // Survived Stat Box
  ctx.fillStyle = '#FFF3C4';
  drawRoundRect(ctx, 180, 910, 704, 175, 28);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#18181B';
  ctx.stroke();

  ctx.fillStyle = '#18181B';
  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('FAMILY DILEMMAS SURVIVED', 532, 965);
  ctx.font = '800 78px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(`${decisions} Cards`, 532, 1052);

  // Final 4 Meters
  const meterRows = [
    { label: '🙏 Sanskaar', val: meters.sanskaar, color: '#F59E0B' },
    { label: '👩🏽 Mummy’s Mood', val: meters.mummy, color: '#EC4899' },
    { label: '👀 Society Image', val: meters.society, color: '#3B82F6' },
    { label: '🧘 Mental Peace', val: meters.peace, color: '#10B981' },
  ];

  meterRows.forEach((m, idx) => {
    const my = 1165 + idx * 105;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#18181B';
    ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(m.label, 160, my);
    ctx.textAlign = 'right';
    ctx.fillText(`${m.val}%`, 904, my);

    // Track
    ctx.fillStyle = '#E4E4E7';
    drawRoundRect(ctx, 160, my + 16, 744, 30, 15);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.stroke();

    // Fill
    if (m.val > 0) {
      ctx.fillStyle = m.color;
      drawRoundRect(ctx, 160, my + 16, Math.max(24, (744 * m.val) / 100), 30, 15);
      ctx.fill();
    }
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#18181B';
  ctx.font = '800 40px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('How long can YOU survive Indian society?', 532, 1755);
  ctx.fillStyle = '#EC4899';
  ctx.font = '800 48px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Play at desi.fun 👀', 532, 1825);

  const link = document.createElement('a');
  link.download = `desi-fun-log-kya-kahenge-${decisions}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
