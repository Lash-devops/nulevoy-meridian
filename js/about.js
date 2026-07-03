/* НУЛЕВОЙ МЕРИДИАН — about page: meridian timeline */
/* reducedMotion is declared globally by main.js, loaded first */

const track = document.querySelector('.timeline');
const progress = document.querySelector('[data-timeline-progress]');
const dots = document.querySelectorAll('[data-timeline-dot]');
const items = document.querySelectorAll('.timeline-item');

if (track && progress) {
  if (reducedMotion) {
    progress.style.transform = 'scaleY(1)';
  } else {
    const updateProgress = () => {
      const rect = track.getBoundingClientRect();
      const viewportMid = innerHeight * 0.6;
      const total = rect.height;
      const passed = viewportMid - rect.top;
      const ratio = Math.min(Math.max(passed / total, 0), 1);
      progress.style.transform = `scaleY(${ratio})`;
    };
    addEventListener('scroll', updateProgress, { passive: true });
    addEventListener('resize', updateProgress);
    updateProgress();
  }
}

/* light up dots as their milestone enters view */
if (dots.length && items.length) {
  if (reducedMotion) {
    dots.forEach((dot) => dot.classList.add('lit'));
  } else {
    const dotObserver = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const idx = [...items].indexOf(e.target);
        const dot = dots[idx];
        if (!dot) continue;
        dot.classList.toggle('lit', e.isIntersecting);
      }
    }, { threshold: 0.4, rootMargin: '0px 0px -10% 0px' });
    items.forEach((item) => dotObserver.observe(item));
  }
}
