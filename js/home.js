/* index — координатное поле: сетка точек, реагирующая на курсор */

const canvas = document.getElementById('field');
const ctx = canvas.getContext('2d');
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let W, H, dpr, pts = [], cols = 0, rows = 0;
const GAP = 44;
const mouse = { x: -9999, y: -9999 };
const RADIUS = 180;

function build() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = canvas.offsetWidth; H = canvas.offsetHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cols = Math.ceil(W / GAP) + 1;
  rows = Math.ceil(H / GAP) + 1;
  pts = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      pts.push({ hx: c * GAP, hy: r * GAP, x: c * GAP, y: r * GAP, phase: (c * 7 + r * 13) % 100 });
}

function frame(t) {
  ctx.clearRect(0, 0, W, H);
  const time = t / 1000;

  for (const p of pts) {
    // idle drift
    let ox = Math.sin(time * 0.6 + p.phase) * 3;
    let oy = Math.cos(time * 0.5 + p.phase * 1.3) * 3;
    // cursor repulsion
    const dx = p.hx - mouse.x, dy = p.hy - mouse.y;
    const d = Math.hypot(dx, dy);
    if (d < RADIUS && d > 0.01) {
      const f = (1 - d / RADIUS) * 26;
      ox += (dx / d) * f;
      oy += (dy / d) * f;
    }
    p.x = p.hx + ox;
    p.y = p.hy + oy;
    p.near = d < RADIUS;
  }

  // lines between grid neighbors near cursor
  ctx.lineWidth = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p = pts[r * cols + c];
      if (!p.near) continue;
      const right = c < cols - 1 ? pts[r * cols + c + 1] : null;
      const down = r < rows - 1 ? pts[(r + 1) * cols + c] : null;
      const a = (1 - Math.hypot(p.hx - mouse.x, p.hy - mouse.y) / RADIUS) * 0.5;
      ctx.strokeStyle = `rgba(198, 255, 61, ${a})`;
      if (right) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(right.x, right.y); ctx.stroke(); }
      if (down) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(down.x, down.y); ctx.stroke(); }
    }
  }

  // dots
  for (const p of pts) {
    ctx.fillStyle = p.near ? 'rgba(198, 255, 61, 0.9)' : 'rgba(154, 164, 172, 0.28)';
    ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
  }

  if (!rm) requestAnimationFrame(frame);
}

build();
addEventListener('resize', build);
canvas.parentElement.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = e.clientX - r.left;
  mouse.y = e.clientY - r.top;
});
canvas.parentElement.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });

if (rm) frame(0); // ponytail: один статичный кадр при reduced-motion
else requestAnimationFrame(frame);
