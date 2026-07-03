/* НУЛЕВОЙ МЕРИДИАН — лаборатория: генеративный паттерн */

const labReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- core renderer ----------
   Draws a grid of short line segments whose angle/offset comes from
   two layered sine/cosine octaves (pseudo-noise flow field). */
function renderPattern(ctx, width, height, params, time) {
  const { freq, dens, dist } = params;

  ctx.clearRect(0, 0, width, height);

  // subtle backdrop
  ctx.fillStyle = 'rgba(11, 13, 15, 0)';
  ctx.fillRect(0, 0, width, height);

  const cols = Math.round(dens);
  const rows = Math.round(dens * (height / width));
  const cellW = width / cols;
  const cellH = height / rows;
  const len = Math.min(cellW, cellH) * 0.55;

  const lowColor = getCssVar('--text-low') || '#5B646C';
  const accent2 = getCssVar('--accent-2') || '#3D7DFF';

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const px = (x + 0.5) * cellW;
      const py = (y + 0.5) * cellH;

      const nx = x / cols;
      const ny = y / rows;

      // layered octaves — pseudo-Perlin via sin/cos
      const t = time * 0.00025;
      const octave1 = Math.sin(nx * freq + t) * Math.cos(ny * freq - t);
      const octave2 = Math.sin((nx + ny) * freq * 1.7 + t * 1.3) * 0.5;
      const octave3 = Math.cos(nx * freq * 0.6 - ny * freq * 0.6 + t * 0.7) * 0.35;

      const field = octave1 + octave2 + octave3;
      const angle = field * Math.PI * dist + t * 0.5;

      const dx = Math.cos(angle) * len * 0.5;
      const dy = Math.sin(angle) * len * 0.5;

      // highlight intensity from field magnitude
      const intensity = Math.abs(Math.sin(field * 2 + t));
      const isHighlight = intensity > 1 - dist * 0.55;

      ctx.strokeStyle = isHighlight
        ? withAlpha(accent2, 0.35 + intensity * 0.45)
        : withAlpha(lowColor, 0.28 + intensity * 0.2);
      ctx.lineWidth = isHighlight ? 1.6 : 1;

      ctx.beginPath();
      ctx.moveTo(px - dx, py - dy);
      ctx.lineTo(px + dx, py + dy);
      ctx.stroke();
    }
  }
}

function getCssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function withAlpha(hex, alpha) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/* ---------- main interactive canvas ---------- */
(function setupMainCanvas() {
  const canvas = document.getElementById('labCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const freqRange = document.getElementById('freqRange');
  const densRange = document.getElementById('densRange');
  const distRange = document.getElementById('distRange');
  const freqVal = document.getElementById('freqVal');
  const densVal = document.getElementById('densVal');
  const distVal = document.getElementById('distVal');
  const saveBtn = document.getElementById('saveFrame');
  const randomBtn = document.getElementById('randomize');

  let dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  let cssWidth = 0, cssHeight = 0;
  let rafId = null;

  function getParams() {
    return {
      freq: parseFloat(freqRange.value),
      dens: parseFloat(densRange.value),
      dist: parseFloat(distRange.value),
    };
  }

  function updateLabels() {
    freqVal.textContent = parseFloat(freqRange.value).toFixed(1);
    densVal.textContent = Math.round(densRange.value);
    distVal.textContent = parseFloat(distRange.value).toFixed(2);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    cssWidth = rect.width;
    cssHeight = rect.height;
    dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFrame(lastTime);
  }

  let lastTime = 0;

  function drawFrame(time) {
    lastTime = time;
    renderPattern(ctx, cssWidth, cssHeight, getParams(), time);
  }

  function loop(time) {
    drawFrame(time);
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    if (labReducedMotion) {
      drawFrame(0);
    } else {
      rafId = requestAnimationFrame(loop);
    }
  }

  function onSliderInput() {
    updateLabels();
    if (labReducedMotion) drawFrame(lastTime);
  }

  [freqRange, densRange, distRange].forEach((el) => {
    el.addEventListener('input', onSliderInput);
  });

  randomBtn.addEventListener('click', () => {
    freqRange.value = (1 + Math.random() * 9).toFixed(1);
    densRange.value = Math.round(8 + Math.random() * 40);
    distRange.value = Math.random().toFixed(2);
    updateLabels();
    if (labReducedMotion) drawFrame(lastTime);
  });

  saveBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'meridian-lab.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  updateLabels();
  window.addEventListener('resize', resize, { passive: true });
  resize();
  startLoop();
})();

/* ---------- experiment thumbnails (static, single-frame) ---------- */
(function setupThumbnails() {
  const thumbs = document.querySelectorAll('.exp-thumb');
  thumbs.forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));

    function draw() {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width || canvas.clientWidth || 300;
      const height = rect.height || canvas.clientHeight || 188;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const params = {
        freq: parseFloat(canvas.dataset.freq),
        dens: parseFloat(canvas.dataset.dens),
        dist: parseFloat(canvas.dataset.dist),
      };
      renderPattern(ctx, width, height, params, 0);
    }

    draw();
    window.addEventListener('resize', draw, { passive: true });
  });
})();
