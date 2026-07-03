/* НУЛЕВОЙ МЕРИДИАН — /work.js: horizontal project lane */

(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wrapper = document.getElementById('laneWrapper');
  const sticky = wrapper?.querySelector('.lane-sticky');
  const track = document.getElementById('laneTrack');
  const progressBar = document.getElementById('laneProgressBar');

  if (!wrapper || !sticky || !track) return;

  const canDriveScroll = () =>
    !reducedMotion &&
    matchMedia('(hover: hover)').matches &&
    innerWidth > 720;

  let active = false;
  let maxTranslate = 0;

  function measure() {
    const overflow = track.scrollWidth - sticky.clientWidth;
    maxTranslate = Math.max(overflow, 0);
    // tall wrapper: one viewport height of scroll per viewport of horizontal overflow,
    // plus one viewport for the sticky section itself to sit in view.
    wrapper.style.height = active
      ? `calc(100svh + ${maxTranslate}px)`
      : '';
  }

  function onScroll() {
    if (!active) return;
    const rect = wrapper.getBoundingClientRect();
    const scrolled = -rect.top;
    const progress = Math.min(Math.max(scrolled / maxTranslate, 0), 1);
    track.style.transform = `translateX(${-progress * maxTranslate}px)`;
    if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
  }

  function enable() {
    if (active) return;
    active = true;
    document.body.classList.remove('no-lane-scroll');
    measure();
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  function disable() {
    if (!active) {
      document.body.classList.add('no-lane-scroll');
      return;
    }
    active = false;
    document.body.classList.add('no-lane-scroll');
    track.style.transform = '';
    if (progressBar) progressBar.style.transform = '';
    wrapper.style.height = '';
    removeEventListener('scroll', onScroll);
  }

  function sync() {
    if (canDriveScroll()) enable();
    else disable();
  }

  sync();
  addEventListener('resize', () => {
    if (active) measure();
    sync();
  }, { passive: true });

  if (progressBar) progressBar.style.transformOrigin = 'left';
})();
