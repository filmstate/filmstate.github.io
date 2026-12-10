// Draws the favicon from the brand display face: an "F" in the theme's grey on a black circle
export async function drawFavicon() {
  const font = '400 40px "Stack Sans Notch", ui-sans-serif, system-ui, sans-serif';
  try { await document.fonts.load(font, 'F'); } catch (e) { /* fall back to the system face */ }
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = font;
  ctx.fillStyle = '#c9c9d2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText('F');
  const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  ctx.fillText('F', size / 2, size / 2 + inkH / 2 - m.actualBoundingBoxDescent);
  const url = canvas.toDataURL('image/png');
  document.querySelectorAll('link[rel="icon"]').forEach((l) => { l.type = 'image/png'; l.href = url; });
}