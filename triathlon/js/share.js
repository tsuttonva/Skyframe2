import { clock } from './time.js';

const icons = { default: '🔹', grid: '🔲', lineup: '📅', whodunit: '🔍', crossword: '✏️' };

export function shareText(config, result, url, testing) {
  return [
    `🐾 ${config.name} ${testing ? 'practice ' : ''}#${result.day}`,
    `🏁 ${clock(result.totalMs)}`,
    ...result.legs.map(l => `${icons[l.id] || icons.default} ${l.name} ${clock(l.ms)} ${l.penaltyMs ? '❌' : '✅'}`),
    'Can you beat me?', url,
  ].filter(Boolean).join('\n');
}

export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* older browsers */ }
  const t = document.createElement('textarea');
  t.value = text; t.style.cssText = 'position:fixed;opacity:0';
  document.body.append(t); t.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* no clipboard */ }
  t.remove();
  return ok;
}

// 'shared' | 'cancelled' | 'copied' | 'failed'
export async function shareResult(text) {
  if (navigator.share) {
    try { await navigator.share({ text }); return 'shared'; }
    catch (e) { if (e.name === 'AbortError') return 'cancelled'; }
  }
  return (await copy(text)) ? 'copied' : 'failed';
}

// 1080x1920 card, sized for Stories.
export function drawCard(config, result, colors) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = 1080; c.height = 1920;
  const font = (w, s) => { x.font = `${w} ${s}px Rubik, system-ui, sans-serif`; };
  x.fillStyle = '#ffc629'; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = '#1c1a17'; x.textAlign = 'center';
  font(800, 92); x.fillText(config.name, 540, 330, 960);
  font(500, 52); x.fillText(`Puzzle ${result.day}`, 540, 420);
  font(800, 300); x.fillText(clock(result.totalMs), 540, 760, 960);
  const h = 210;
  result.legs.forEach((l, i) => {
    const y = 900 + i * h;
    x.fillStyle = colors[l.id]; x.fillRect(0, y, 1080, h);
    x.fillStyle = '#fff'; x.textAlign = 'left'; font(700, 68); x.fillText(l.name, 100, y + 128);
    x.textAlign = 'right'; font(800, 84); x.fillText(clock(l.ms), 980, y + 132);
  });
  x.fillStyle = '#1c1a17'; x.textAlign = 'center'; font(700, 64); x.fillText('Can you beat me?', 540, 1690);
  return c;
}
export async function sharePicture(canvas) {
  const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
  const file = blob && new File([blob], 'my-time.png', { type: 'image/png' });
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; }
    catch (e) { if (e.name === 'AbortError') return true; }
  }
  return false; // caller shows the picture to press and hold
}
