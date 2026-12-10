import * as THREE from 'three';
import { HOUSE_LERP, HOUSE_DECAY } from '@/lib/motion';
import { titleCase } from '@/lib/titleCase';
import { coverBounds } from '@/lib/coverBounds';
import { cardSubtitle } from '@/lib/cardSubtitle';

const VERT = `
uniform float cropX;
uniform float cropY;
uniform float offX;
uniform float offY;
uniform float bulge;
varying vec2 vUv;
varying vec2 vRaw;
varying float vEdge;
void main() {
  // Show the slice of artwork that matches the card's proportions (cover-fit),
  // anchored on the cover's measured content box rather than the image centre
  vUv = vec2(offX + uv.x * cropX, offY + uv.y * cropY);
  vRaw = uv;
  // Every card keeps exactly the same height, so adjacent top and bottom edges
  // meet flush; only plain perspective narrows the strip towards the sides.
  // Wrap the card onto the barrel's own cylinder, so neighbouring top and
  // bottom edges join into one continuous smooth curve
  vec3 pos = position;
  if (bulge > 0.0) {
    float th = position.x / bulge;
    pos.x = bulge * sin(th);
    pos.z = bulge * (cos(th) - 1.0);
  }
  vec4 p = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  vEdge = clamp(abs(p.x / p.w), 0.0, 1.0);
  gl_Position = p;
}
`;

const FRAG = `
uniform sampler2D map;
uniform float blurAmount;
uniform float dim;
uniform float paper;
varying vec2 vUv;
varying vec2 vRaw;
varying float vEdge;
void main() {
  vec4 c = vec4(0.0);
  float total = 0.0;
  for (int i = -4; i <= 4; i++) {
    float o = float(i) / 4.0 * blurAmount;
    float w = 1.0 - abs(float(i)) / 5.0;
    c += texture2D(map, vec2(clamp(vUv.x + o, 0.0, 1.0), vUv.y)) * w;
    total += w;
  }
  c /= total;
  // Full colour across the main strip; only the outermost edges dim lightly
  float falloff = mix(1.0, 0.85, smoothstep(0.85, 1.0, vEdge));
  vec3 rgb = c.rgb;
  gl_FragColor = vec4(rgb * falloff * dim, 1.0);
  // Re-encode to sRGB so covers show their true colour, as in the grid
  #include <colorspace_fragment>
}
`;

const LABEL_VERT = `
varying vec2 vUv;
varying float vEdge;
void main() {
  vUv = uv;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vEdge = clamp(abs(p.x / p.w), 0.0, 1.0);
  gl_Position = p;
}
`;

const LABEL_FRAG = `
uniform sampler2D map;
varying vec2 vUv;
varying float vEdge;
void main() {
  vec4 c = texture2D(map, vUv);
  float falloff = mix(1.0, 0.85, smoothstep(0.6, 1.0, vEdge));
  gl_FragColor = vec4(c.rgb, c.a * falloff);
  #include <colorspace_fragment>
}
`;

const LABEL_FONT_PX = 14;
const LABEL_LINE_PX = 17;
const LABEL_BLOCK_PX = 38;
const LABEL_GAP_PX = 10;

function clip(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1);
  return `${t}…`;
}

// Two-line caption (title / artist) drawn at 13px relative to the front card size
function makeLabelTexture(item, cardPxW, dpr, dark = false) {
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(cardPxW * dpr));
  c.height = Math.round(LABEL_BLOCK_PX * dpr);
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  const mid = cardPxW / 2;
  ctx.font = `400 ${LABEL_FONT_PX}px "Stack Sans Notch", ui-sans-serif, system-ui, sans-serif`;
  // The caption takes the ink of whichever room the page is in
  ctx.fillStyle = dark ? '#101013' : '#ffffff';
  ctx.fillText(clip(ctx, titleCase(item.title), cardPxW - 4), mid, 0);
  ctx.font = `italic 400 ${LABEL_FONT_PX}px ui-sans-serif, system-ui, sans-serif`;
  ctx.fillStyle = dark ? '#3b3b42' : '#d4d4d8';
  ctx.fillText(clip(ctx, cardSubtitle(item), cardPxW - 4), mid, LABEL_LINE_PX);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * A still that is slow, refused or missing must never leave a hole in the reel:
 * this paints the film's own title over a dark gradient so every card reads as
 * a poster from the first frame. The real artwork replaces it when it lands.
 */
function makeFallbackTexture(item, cardW, cardH) {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = Math.max(2, Math.round((320 * cardH) / cardW));
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, c.width, c.height);
  g.addColorStop(0, '#20202a');
  g.addColorStop(0.55, '#2e2e3a');
  g.addColorStop(1, '#0f0f14');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const maxW = c.width - 40;
  const clipTo = (text, size, weight, family) => {
    ctx.font = `${weight} ${size}px ${family}`;
    let t = text;
    while (t.length > 1 && ctx.measureText(t).width > maxW) t = t.slice(0, -1);
    return t.length < text.length ? `${t}…` : t;
  };
  ctx.fillStyle = '#ffffff';
  ctx.fillText(
    clipTo(titleCase(item.title), 26, '400', '"Stack Sans Notch", ui-sans-serif, system-ui, sans-serif'),
    c.width / 2,
    c.height / 2 - 8
  );
  ctx.fillStyle = '#b4b4bd';
  ctx.fillText(clipTo(cardSubtitle(item), 16, 'italic 400', 'ui-sans-serif, system-ui, sans-serif'), c.width / 2, c.height / 2 + 22);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Wide horizontal field of view: cards recede hard towards the left and right
// edges, so edge cards read about half the size of the centre one
const H_FOV = 104;
// Seamless panorama: cards butt against each other so the barrel reads as one
// continuous cylindrical strip
// Cards sit flush against each other
const BASE_GAP_FRAC = 0;
// Front (centre) card HEIGHT as a fraction of the canvas width: identical across
// categories, so a 16:9 movie card is as tall as a 1:1 music card, only wider
const CARD_FRAC = 0.175;
const DEFAULT_IDLE_SPIN = -0.0003456;
const MARGIN = 20;

/**
 * Interactive 3D barrel carousel locked to a horizontal plane.
 * Flat cards sit on a cylinder; wheel/drag spin it with inertia.
 * Camera is framed so the front 7 cards fill the canvas width; the
 * height needed for the front card (+20px top/bottom) is reported via onHeight.
 */
export function createBarrel({ canvas, items, aspect, onSelect, onHeight, showLabels = true, labelGapPx = LABEL_GAP_PX, gapPx = 0, scale = 1, aspectFor = null, bleed = 0, paper = false, idleSpin = DEFAULT_IDLE_SPIN, curved = false, ink = 'light' }) {
  let inkDark = ink === 'dark';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const group = new THREE.Group();
  scene.add(group);

  // Every card keeps ONE width; the height varies per item (when aspectFor is
  // given) and all cards are aligned on a shared bottom line.
  const cardW = aspect;
  const ratioAt = (item, i) => (aspectFor ? aspectFor(item, i) : aspect);
  let maxH = 0;
  items.forEach((item, i) => {
    maxH = Math.max(maxH, cardW / ratioAt(item, i));
  });
  const halfFov = (H_FOV / 2) * (Math.PI / 180);
  const tanHalfH = Math.tan(halfFov);
  // Camera distance so the tallest card's height equals CARD_FRAC of the canvas width
  const frontDist = maxH / (2 * CARD_FRAC * scale * tanHalfH);
  // Requested breathing room between cards, in world units
  const pxPerWorldInit = (canvas.clientWidth || 1200) / (2 * frontDist * tanHalfH);
  const gapWorld = gapPx > 0 ? gapPx / pxPerWorldInit : cardW * BASE_GAP_FRAC;
  const labelGap = showLabels ? labelGapPx : 0;
  const labelBlock = showLabels ? LABEL_BLOCK_PX : 0;
  // Cylinder radius so the camera's tangent to the barrel (cards seen edge-on)
  // lands exactly on the canvas edge: the strip fills the width and the sides
  // narrow all the way down like a cover flow
  const sinH = Math.sin(halfFov);
  const idealRadius = (frontDist * sinH) / (1 - sinH);
  const idealCirc = idealRadius * Math.PI * 2;
  // Each slot keeps the height but may carry its own width, so the strip is
  // laid out by accumulating widths rather than by one fixed angular step.
  const slots = [];
  const heights = [];
  let span = 0;
  while ((slots.length < items.length || span < idealCirc) && slots.length < 400) {
    const item = items[slots.length % items.length];
    slots.push(item);
    heights.push(cardW / ratioAt(item, slots.length - 1));
    span += cardW + gapWorld;
  }
  // Round up to whole repetitions, so each item's copies sit evenly spaced
  // around the barrel (360°/repeats apart) instead of right next to each other
  const maxSlots = Math.floor(400 / items.length) * items.length;
  while (slots.length % items.length !== 0 && slots.length < maxSlots) {
    const item = items[slots.length % items.length];
    slots.push(item);
    heights.push(cardW / ratioAt(item, slots.length - 1));
    span += cardW + gapWorld;
  }
  const angles = slots.map((_, i) => (((i + 0.5) * (cardW + gapWorld)) / span) * Math.PI * 2);
  const radius = span / (Math.PI * 2);
  const camDist = radius + frontDist;
  camera.position.set(0, 0, camDist);
  camera.lookAt(0, 0, 0);

  // One still, as a texture. A crossOrigin <img> is the plainest path there is:
  // TMDB's image host answers every request with a wildcard CORS header, so the
  // pixels stay readable for WebGL. If the browser refuses a URL it has already
  // cached from a plain <img> elsewhere on the page (that cached copy carries no
  // CORS permission), the same still is asked for once more under a fresh key.
  const loadImage = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`still ${url}`));
      img.src = url;
    });

  const toTexture = (img) => {
    const tex = new THREE.Texture(img);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const loadStill = (url) =>
    loadImage(url)
      .catch(() => loadImage(`${url}?retry=1`))
      // Last chance: read the bytes and hand them to a same-origin blob URL, so
      // no cache entry and no connection rule can stand between the reel and
      // the artwork. The blob is released only once the pixels are decoded.
      .catch(() =>
        fetch(url, { mode: 'cors', credentials: 'omit', cache: 'no-store' })
          .then((res) => {
            if (!res.ok) throw new Error(`still ${res.status}`);
            return res.blob();
          })
          .then(
            (blob) =>
              new Promise((resolve, reject) => {
                const objectUrl = URL.createObjectURL(blob);
                const img = new Image();
                const release = () => URL.revokeObjectURL(objectUrl);
                img.onload = () => {
                  const settle = () => {
                    release();
                    resolve(img);
                  };
                  if (img.decode) img.decode().then(settle, settle);
                  else settle();
                };
                img.onerror = () => {
                  release();
                  reject(new Error('still decode'));
                };
                img.src = objectUrl;
              })
          )
      )
      .then(toTexture);

  // Every film repeats around the ring, so each still is fetched and decoded
  // once and the copies share it — otherwise the same poster is requested
  // dozens of times and most cards stay on the stand-in
  const texCache = new Map();
  const loadTexture = (url) => {
    if (!texCache.has(url)) {
      const pending = loadStill(url).catch((err) => {
        texCache.delete(url);
        throw err;
      });
      texCache.set(url, pending);
    }
    return texCache.get(url);
  };

  // A torn-down reel must not keep a still that arrives later
  let disposed = false;
  const geoCache = new Map();
  const geoFor = (h) => {
    const key = h.toFixed(4);
    if (!geoCache.has(key)) geoCache.set(key, new THREE.PlaneGeometry(cardW, h, 24, 24));
    return geoCache.get(key);
  };
  const meshes = slots.map((item, i) => {
    const uniforms = {
      map: { value: null },
      cropX: { value: 1 },
      cropY: { value: 1 },
      offX: { value: 0 },
      offY: { value: 0 },
      blurAmount: { value: 0 },
      dim: { value: 1 },
      paper: { value: paper ? 1 : 0 },
      bulge: { value: curved ? radius : 0 },
    };
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG });
    const h = heights[i];
    const mesh = new THREE.Mesh(geoFor(h), mat);
    const a = angles[i];
    // Shared bottom line: taller cards reach higher, bottoms stay flush
    mesh.position.set(Math.sin(a) * radius, -maxH / 2 + h / 2, Math.cos(a) * radius);
    mesh.rotation.y = a;
    mesh.userData = { item, index: i, angle: a, height: h };
    group.add(mesh);
    // The painted stand-in is on screen from the first frame, so the reel is
    // never a row of empty frames while the stills stream in
    const fallback = makeFallbackTexture(item, cardW, h);
    uniforms.map.value = fallback;
    let current = fallback;
    const show = (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      // Crop to the cover's own artwork box, so baked-in pale margins are
      // trimmed however wide they happen to be
      const box = paper ? coverBounds(tex.image) : { x: 0, y: 0, w: 1, h: 1 };
      // Cover-fit: crop whichever axis of that box overflows the card shape
      const ta = (tex.image.width * box.w) / (tex.image.height * box.h);
      const ca = cardW / h;
      const zoom = 1 - bleed;
      const cx = (ta > ca ? box.w * (ca / ta) : box.w) * zoom;
      const cy = (ta < ca ? box.h * (ta / ca) : box.h) * zoom;
      uniforms.cropX.value = cx;
      uniforms.cropY.value = cy;
      uniforms.offX.value = box.x + box.w / 2 - cx / 2;
      // Texture space is bottom-up, the measured box is top-down
      uniforms.offY.value = 1 - (box.y + box.h / 2) - cy / 2;
      uniforms.map.value = tex;
      // Only the stand-in belongs to this card; stills are shared by the copies
      if (current === fallback) fallback.dispose();
      current = tex;
    };

    // The light still lands first so every card fills straight away, then the
    // wide one takes over at full sharpness
    const still = item.cover_art_url || item.poster_url;
    const spare = item.poster_url && item.poster_url !== still ? item.poster_url : null;
    const quick = item.thumb_url && item.thumb_url !== still ? item.thumb_url : null;
    let sharp = false;
    if (quick) {
      loadTexture(quick)
        // A light still that arrives late never replaces the sharp one
        .then((tex) => {
          if (!sharp) show(tex);
        })
        .catch(() => {
          /* the painted stand-in stays */
        });
    }
    if (still) {
      loadTexture(still)
        // A wide still that will not come still leaves the film's own poster
        .catch(() => (spare ? loadTexture(spare) : Promise.reject(new Error('no still'))))
        .then((tex) => {
          sharp = true;
          show(tex);
        })
        .catch(() => {
          /* the painted stand-in stays */
        });
    }
    return mesh;
  });

  // Captions ride along as children of each card, so they move and shrink with it
  const labelGeo = new THREE.PlaneGeometry(1, 1, 16, 4);
  const labels = (showLabels ? meshes : []).map((m) => {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: null },
      },
      vertexShader: LABEL_VERT,
      fragmentShader: LABEL_FRAG,
      transparent: true,
      depthWrite: false,
    });
    const label = new THREE.Mesh(labelGeo, mat);
    m.add(label);
    return label;
  });

  // The ring opens on a different film every visit, not always the same one
  const state = { yaw: Math.random() * Math.PI * 2, yawVel: 0, speed: 0, frozen: false, onScreen: true };

  let dragging = false;
  let lastX = 0;
  let downX = 0;
  let downY = 0;

  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();

  const onDown = (e) => {
    if (state.frozen) return;
    dragging = true;
    lastX = downX = e.clientX;
    downY = e.clientY;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (err) {
      /* capture unavailable */
    }
  };

  const onMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    state.yawVel = dx * 0.0022;
    state.yaw += state.yawVel;
  };

  const onUp = (e) => {
    if (!dragging) return;
    dragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch (err) {
      /* capture unavailable */
    }
    const travel = Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
    if (travel < 6) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(meshes, false)[0];
      if (hit) {
        state.yawVel = 0;
        onSelect?.(hit.object.userData.item);
      }
    }
  };

  // Only sideways wheel/trackpad input spins the barrel; vertical scrolling passes through to the page
  const onWheel = (e) => {
    if (state.frozen) return;
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    state.yawVel = THREE.MathUtils.clamp(state.yawVel - e.deltaX * 0.000072, -0.021, 0.021);
  };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

  let raf = 0;
  let running = true;

  const tick = () => {
    if (!dragging) {
      // Idle spin rests while the carousel is scrolled out of view
      if (!state.frozen && state.onScreen) state.yaw += idleSpin;
      state.yaw += state.yawVel;
      state.yawVel *= HOUSE_DECAY;
      if (Math.abs(state.yawVel) < 0.00002) state.yawVel = 0;
    }

    group.rotation.y = state.yaw;

    const target = Math.min(Math.abs(state.yawVel) * 22, 1);
    state.speed += (target - state.speed) * HOUSE_LERP;

    meshes.forEach((m) => {
      m.material.uniforms.blurAmount.value = state.speed * 0.025;
    });

    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(tick);
  };

  const onVisibility = () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
    } else if (!running) {
      running = true;
      raf = requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  raf = requestAnimationFrame(tick);

  let lastCardPxW = 0;
  const applySize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the horizontal field of view fixed so width framing is independent of height
    camera.fov = (2 * Math.atan(tanHalfH / camera.aspect) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    const pxPerWorld = w / (2 * frontDist * tanHalfH);
    const frontCardPx = maxH * pxPerWorld;
    const cardPxW = cardW * pxPerWorld;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (Math.round(cardPxW) !== lastCardPxW) {
      lastCardPxW = Math.round(cardPxW);
      const cache = new Map();
      labels.forEach((l, i) => {
        const item = slots[i];
        if (!cache.has(item)) cache.set(item, makeLabelTexture(item, cardPxW, dpr, inkDark));
        l.material.uniforms.map.value?.dispose();
        l.material.uniforms.map.value = cache.get(item);
        l.scale.set(cardW, LABEL_BLOCK_PX / pxPerWorld, 1);
        l.position.set(0, -heights[i] / 2 - (labelGap + LABEL_BLOCK_PX / 2) / pxPerWorld, 0.001);
      });
    }
    // Recentre the view on card+caption block
    const shift = (labelGap + labelBlock) / 2 / pxPerWorld;
    camera.position.y = -shift;
    camera.lookAt(0, -shift, 0);
    onHeight?.(Math.round(frontCardPx + labelGap + labelBlock + MARGIN * 2));
  };
  applySize();
  const ro = new ResizeObserver(applySize);
  ro.observe(canvas);

  const io = new IntersectionObserver(([entry]) => {
    state.onScreen = entry.isIntersecting;
  });
  io.observe(canvas);

  return {
    setFrozen(v) {
      state.frozen = v;
      if (v) {
        dragging = false;
        state.yawVel = 0;
      }
    },
    // Repaint the captions when the page switches rooms
    setInk(v) {
      const dark = v === 'dark';
      if (dark === inkDark) return;
      inkDark = dark;
      lastCardPxW = 0;
      applySize();
    },
    dispose() {
      disposed = true;
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('visibilitychange', onVisibility);
      meshes.forEach((m) => {
        m.material.uniforms.map.value?.dispose();
        m.material.dispose();
      });
      labels.forEach((l) => {
        l.material.uniforms.map.value?.dispose();
        l.material.dispose();
      });
      labelGeo.dispose();
      geoCache.forEach((g) => g.dispose());
      texCache.forEach((p) => p.then((t) => t.dispose()).catch(() => {}));
      texCache.clear();
      renderer.dispose();
    },
  };
}