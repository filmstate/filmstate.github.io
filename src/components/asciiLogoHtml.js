const asciiLogoHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
@font-face {
  font-family: "GoogleSansFlex";
  src: url("https://base44.app/api/apps/69cbcd44d3da2a5cef013f5e/files/mp/public/69cbcd44d3da2a5cef013f5e/a1313b85a_fontFamily_font_mt1aai5g.ttf") format("truetype");
  font-weight: 400; font-style: normal; font-display: swap;
}
@font-face {
  font-family: "Stack Sans Notch";
  src: url("https://fonts.gstatic.com/s/stacksansnotch/v5/TwMV-JcVXlQd3ooGEx9EbUzgioTrzhoRZQ.woff2") format("woff2");
  font-weight: 200 700; font-style: normal; font-display: swap;
}
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 100%; height: 100%; background: transparent; overflow: hidden; }
.tool-canvas-area { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; background: transparent; }
canvas { display: block; background: transparent; cursor: none; }
</style>
</head>
<body>
<div class="tool-canvas-area"><canvas id="canvas"></canvas></div>
<script>
var canvas = document.getElementById('canvas');
var ctx = canvas.getContext('2d');
var area = canvas.parentElement;
var maxDim = (window.innerWidth <= 768) ? 960 : 4096;

function resizeCanvas() {
  canvas.width = Math.min(maxDim, area.clientWidth);
  canvas.height = Math.min(maxDim, area.clientHeight);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

var CFG = {
  text: 'filmstate',
  fontFamily: { family: 'Stack Sans Notch', weight: 400, style: 'normal' },
  textScale: 2.5,
  density: 7,
  lineHeight: 1.45,
  magnifyRadius: 28,
  magnifyPower: 1.3,
  idleRadiusMin: 26,
  idleRadiusMax: 32,
  idleSweepSeconds: 14,
  idlePower: 1.2,
  speed: 1,
  textColor: '#A2A2A2',
  bgColor: '#000000'
};

var CHAR_SET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%&*<>[]{}!?+-=/\\\\|~:;01';
var particles = [];
var lastW = 0, lastH = 0, needsRebuild = true;
// Horizontal extent + vertical centre of the drawn text, for the idle sweep
var textMinX = 0, textMaxX = 0, textMinY = 0, textMaxY = 0;
var idlePath = [];
var mouse = { x: -9999, y: -9999, targetX: -9999, targetY: -9999, active: false, lastMoved: 0 };

function getMousePos(e) {
  var rect = canvas.getBoundingClientRect();
  var scaleX = canvas.width / rect.width;
  var scaleY = canvas.height / rect.height;
  return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
}

canvas.addEventListener('pointermove', function(e) {
  var pos = getMousePos(e);
  mouse.targetX = pos.x; mouse.targetY = pos.y; mouse.active = true; mouse.lastMoved = performance.now();
});
canvas.addEventListener('pointerleave', function() { mouse.active = false; });
canvas.addEventListener('pointerenter', function(e) {
  var pos = getMousePos(e);
  mouse.targetX = mouse.x = pos.x; mouse.targetY = mouse.y = pos.y; mouse.active = true;
});

// The parent page owns the pointer (the iframe is pointer-events: none there),
// so it forwards normalised coordinates for us to magnify by.
window.addEventListener('message', function(e) {
  var d = e.data;
  if (!d || d.type !== 'logo-pointer') return;
  if (!d.inside) { mouse.active = false; return; }
  var x = d.nx * canvas.width, y = d.ny * canvas.height;
  if (!mouse.active) { mouse.x = x; mouse.y = y; }
  mouse.targetX = x; mouse.targetY = y; mouse.active = true; mouse.lastMoved = performance.now();
});

function getRandomChar() { return CHAR_SET[Math.floor(Math.random() * CHAR_SET.length)]; }

function buildParticleGrid() {
  var w = canvas.width, h = canvas.height;
  if (w <= 0 || h <= 0) return;
  var lines = String(CFG.text).split('\\n');
  var f = CFG.fontFamily;

  ctx.save();
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  var testFontSize = 120;
  ctx.font = f.style + ' ' + f.weight + ' ' + testFontSize + 'px "' + f.family + '", sans-serif';
  var maxLineWidth = 0;
  // Measure the ink, not the advance: side bearings would otherwise leave a
  // sliver of empty canvas either side of the first and last glyph
  lines.forEach(function(l) {
    var m = ctx.measureText(l);
    var ink = (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || 0) || m.width;
    if (ink > maxLineWidth) maxLineWidth = ink;
  });

  // The word spans the full canvas width edge to edge; the box height is
  // chosen by the host to fit the glyphs at that size
  var scaleByWidth = w / (maxLineWidth || 1);
  var finalFontSize = Math.max(16, Math.min(500, Math.floor(testFontSize * scaleByWidth)));

  ctx.font = f.style + ' ' + f.weight + ' ' + finalFontSize + 'px "' + f.family + '", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';

  // Anchor the last line's baseline near the canvas bottom, so the host can
  // sit the wordmark on the same baseline as neighbouring text
  var textLineHeight = finalFontSize * 1.15;
  var BASELINE_PAD = 5;
  var startY = h - BASELINE_PAD - (lines.length - 1) * textLineHeight;
  lines.forEach(function(line, idx) { ctx.fillText(line, w / 2, startY + idx * textLineHeight); });

  var imgData = ctx.getImageData(0, 0, w, h).data;
  ctx.restore();

  particles = [];
  var stepX = CFG.density;
  var stepY = Math.max(3, CFG.density * CFG.lineHeight);
  var cols = Math.floor(w / stepX), rows = Math.floor(h / stepY);
  var offsetX = (w - cols * stepX) / 2, offsetY = (h - rows * stepY) / 2;

  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      var px = Math.floor(offsetX + c * stepX + stepX / 2);
      var py = Math.floor(offsetY + r * stepY + stepY / 2);
      var idx = (py * w + px) * 4;
      var red = imgData[idx] || 0;
      if (red > 45) {
        particles.push({
          baseX: px, baseY: py, x: px, y: py,
          char: getRandomChar(), alpha: 0.55 + (red / 255) * 0.2,
          scale: 1, targetScale: 1, velScale: 0, lastGlitch: Math.random() * 100
        });
      }
    }
  }
  textMinX = w / 2; textMaxX = w / 2; textMinY = h / 2; textMaxY = h / 2;
  if (particles.length) {
    textMinX = Infinity; textMaxX = -Infinity; textMinY = Infinity; textMaxY = -Infinity;
    particles.forEach(function(p) {
      if (p.baseX < textMinX) textMinX = p.baseX;
      if (p.baseX > textMaxX) textMaxX = p.baseX;
      if (p.baseY < textMinY) textMinY = p.baseY;
      if (p.baseY > textMaxY) textMaxY = p.baseY;
    });
  }

  buildIdlePath();

  needsRebuild = false; lastW = w; lastH = h;
}

// Split the particles into letters (columns with no ink separate them) and,
// per letter, walk its silhouette so the idle pulse traces the letter's own
// shape. The paths are concatenated left to right: letter after letter.
function buildIdlePath() {
  idlePath = [];
  if (!particles.length) return;

  var byX = {};
  particles.forEach(function(p) { (byX[p.baseX] = byX[p.baseX] || []).push(p); });
  var xs = Object.keys(byX).map(Number).sort(function(a, b) { return a - b; });

  var groups = [], current = [byX[xs[0]]];
  for (var i = 1; i < xs.length; i++) {
    if (xs[i] - xs[i - 1] > CFG.density * 2.5) { groups.push(current); current = []; }
    current.push(byX[xs[i]]);
  }
  groups.push(current);

  var STEPS = 56;
  groups.forEach(function(cols) {
    var pts = [];
    cols.forEach(function(col) { col.forEach(function(p) { pts.push(p); }); });
    if (pts.length < 6) return;
    var cx = 0, cy = 0;
    pts.forEach(function(p) { cx += p.baseX; cy += p.baseY; });
    cx /= pts.length; cy /= pts.length;

    // Farthest point per angular slice = the letter's silhouette
    var buckets = new Array(STEPS);
    pts.forEach(function(p) {
      var dx = p.baseX - cx, dy = p.baseY - cy;
      var a = Math.atan2(dy, dx);
      var b = Math.floor(((a + Math.PI) / (Math.PI * 2)) * STEPS) % STEPS;
      var d = dx * dx + dy * dy;
      if (!buckets[b] || d > buckets[b].d) buckets[b] = { x: p.baseX, y: p.baseY, d: d };
    });
    for (var s = 0; s < STEPS; s++) if (buckets[s]) idlePath.push({ x: buckets[s].x, y: buckets[s].y });
  });
}

function draw(timestamp) {
  var w = canvas.width, h = canvas.height;
  if (w !== lastW || h !== lastH || needsRebuild || particles.length === 0) buildParticleGrid();

  var speed = CFG.speed;
  var baseFontSize = Math.max(8, Math.round(CFG.density * 1.15));

  // Cleared, not filled: the logo floats transparently over the page
  ctx.clearRect(0, 0, w, h);

  var mouseLerp = Math.min(1, 0.22 * speed);
  if (mouse.active) {
    mouse.x += (mouse.targetX - mouse.x) * mouseLerp;
    mouse.y += (mouse.targetY - mouse.y) * mouseLerp;
  }
  // Idle: a virtual pointer drifts across the wordmark, magnifying with the
  // same round falloff the real cursor uses
  var sweep = (timestamp * 0.001 / CFG.idleSweepSeconds) % 1;
  var idleX = (textMinX + textMaxX) / 2, idleY = (textMinY + textMaxY) / 2;
  if (idlePath.length > 1) {
    var t = sweep * idlePath.length;
    var i0 = Math.floor(t) % idlePath.length;
    var i1 = (i0 + 1) % idlePath.length;
    var f = t - Math.floor(t);
    idleX = idlePath[i0].x + (idlePath[i1].x - idlePath[i0].x) * f;
    idleY = idlePath[i0].y + (idlePath[i1].y - idlePath[i0].y) * f;
  }

  // Breathing radius while idle, fixed compact radius while hovering
  var breathe = (Math.sin(timestamp * 0.0006) + 1) / 2;
  var radius = mouse.active
    ? CFG.magnifyRadius
    : CFG.idleRadiusMin + (CFG.idleRadiusMax - CFG.idleRadiusMin) * breathe;
  var power = mouse.active ? CFG.magnifyPower : CFG.idlePower;
  var glowAlpha = mouse.active ? 1.0 : 0.85;

  var stiffness = Math.min(0.5, 0.192 * speed);
  var damping = Math.max(0.4, Math.min(0.92, 0.86 / Math.sqrt(speed)));
  var posEase = Math.min(0.8, 0.264 * speed);

  ctx.font = '700 ' + baseFontSize + 'px ui-monospace, Menlo, Monaco, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  var radiusSq = radius * radius;
  var now = performance.now();
  var magnified = [];

  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  for (var i = 0; i < particles.length; i++) {
    var p = particles[i];
    var cx = mouse.active ? mouse.x : idleX, cy = mouse.active ? mouse.y : idleY;
    var dx = p.baseX - cx, dy = p.baseY - cy;
    var distSq = dx * dx + dy * dy;
    var targetX = p.baseX, targetY = p.baseY;

    if (distSq < radiusSq) {
      var dist = Math.sqrt(distSq);
      var bulge = Math.pow(Math.sin((1 - dist / radius) * Math.PI * 0.5), 1.4);
      p.targetScale = 1 + (power - 1) * bulge;
      var push = bulge * (power * 4.5);
      if (dist > 0.1) { targetX = p.baseX + (dx / dist) * push; targetY = p.baseY + (dy / dist) * push; }
      if (now - p.lastGlitch > (80 / speed) && Math.random() < 0.08 * bulge) { p.char = getRandomChar(); p.lastGlitch = now; }
    } else {
      p.targetScale = 1;
      if (Math.random() < 0.0003) p.char = getRandomChar();
    }

    p.velScale = (p.velScale + (p.targetScale - p.scale) * stiffness) * damping;
    p.scale += p.velScale;
    p.x += (targetX - p.x) * posEase;
    p.y += (targetY - p.y) * posEase;

    if (p.scale > 1.08) { magnified.push(p); continue; }

    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = CFG.textColor;
    ctx.fillText(p.char, p.x, p.y);
  }

  if (magnified.length) {
    magnified.sort(function(a, b) { return a.scale - b.scale; });
    for (var k = 0; k < magnified.length; k++) {
      var mp = magnified[k];
      ctx.save();
      ctx.translate(mp.x, mp.y);
      ctx.scale(mp.scale, mp.scale);
      // Same rainbow the cursor dot and dividers cycle through: the hue now
      // tints the glyph itself, not just its glow, so the pulse reads vivid
      var hue = (timestamp * 0.06 + (mp.baseX + mp.baseY) * 0.35) % 360;
      ctx.shadowColor = 'hsl(' + hue + ', 55%, 62%)';
      ctx.shadowBlur = 5;
      ctx.globalAlpha = Math.min(1, mp.alpha + (mp.scale - 1) * glowAlpha);
      ctx.fillStyle = CFG.textColor;
      ctx.fillText(mp.char, 0, 0);
      ctx.restore();
    }
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  if (running) requestAnimationFrame(draw);
}

// Rebuild the particle grid once the display face has actually loaded,
// otherwise the first pass would rasterise the fallback font
if (document.fonts && document.fonts.load) {
  document.fonts.load('400 120px "Stack Sans Notch"').then(function() { needsRebuild = true; });
}

var running = true;
document.addEventListener('visibilitychange', function() {
  if (document.hidden) {
    running = false;
  } else if (!running) {
    running = true;
    requestAnimationFrame(draw);
  }
});

requestAnimationFrame(draw);
</script>
</body>
</html>`;

export default asciiLogoHtml;