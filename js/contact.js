/* НУЛЕВОЙ МЕРИДИАН — контакты: letter-magnetic email, lime aura, form */
/* reducedMotion / finePointer are declared globally by main.js, loaded first */

const canAnimate = finePointer && !reducedMotion;

/* ---------- letter-split magnetic email ---------- */
const emailLink = document.getElementById('email-link');
if (emailLink) {
  const text = emailLink.textContent;
  if (canAnimate) {
    emailLink.textContent = '';
    const letters = [...text].map((ch) => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = ch === ' ' ? ' ' : ch;
      span.style.transform = 'translate(0px, 0px)';
      emailLink.appendChild(span);
      return { el: span, tx: 0, ty: 0, cx: 0, cy: 0 };
    });

    let mouseX = -9999, mouseY = -9999;
    const radius = 140;
    const strength = 0.4;

    addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function measure() {
      letters.forEach((l) => {
        const r = l.el.getBoundingClientRect();
        l.cx = r.left + r.width / 2;
        l.cy = r.top + r.height / 2;
      });
    }
    measure();
    addEventListener('resize', measure);
    addEventListener('scroll', measure, { passive: true });

    (function loop() {
      letters.forEach((l) => {
        const dx = mouseX - l.cx;
        const dy = mouseY - l.cy;
        const dist = Math.hypot(dx, dy);
        let targetX = 0, targetY = 0;
        if (dist < radius) {
          const pull = (1 - dist / radius) * strength;
          targetX = dx * pull;
          targetY = dy * pull;
        }
        l.tx += (targetX - l.tx) * 0.15;
        l.ty += (targetY - l.ty) * 0.15;
        l.el.style.transform = `translate(${l.tx.toFixed(2)}px, ${l.ty.toFixed(2)}px)`;
      });
      requestAnimationFrame(loop);
    })();
  }
  /* touch / reduced-motion: leave as plain link with original text */
}

/* ---------- lime aura ---------- */
const aura = document.querySelector('.aura');
if (aura) {
  if (canAnimate) {
    let ax = innerWidth / 2, ay = innerHeight * 0.3;
    let mx = ax, my = ay;
    addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
    (function loop() {
      ax += (mx - ax) * 0.05;
      ay += (my - ay) * 0.05;
      aura.style.transform = `translate(${ax}px, ${ay}px)`;
      requestAnimationFrame(loop);
    })();
  } else {
    aura.classList.add('aura--static');
  }
}

/* ---------- floating labels ---------- */
document.querySelectorAll('.field input, .field select, .field textarea').forEach((el) => {
  const sync = () => el.classList.toggle('filled', el.value.trim() !== '');
  sync();
  el.addEventListener('input', sync);
  el.addEventListener('change', sync);
  el.addEventListener('blur', () => validateField(el));
});

/* ---------- validation ---------- */
const messages = {
  name: { required: 'Укажите имя.' },
  email: { required: 'Укажите email.', pattern: 'Введите корректный email.' },
  budget: { required: 'Выберите бюджет.' },
  message: { required: 'Расскажите коротко о проекте.' },
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(el) {
  const field = el.closest('.field');
  const errorEl = document.getElementById(`cf-${el.name}-error`);
  let message = '';

  if (el.hasAttribute('required') && el.value.trim() === '') {
    message = messages[el.name]?.required || 'Обязательное поле.';
  } else if (el.type === 'email' && el.value.trim() !== '' && !emailRe.test(el.value.trim())) {
    message = messages[el.name]?.pattern || 'Некорректный формат.';
  }

  field.classList.toggle('has-error', Boolean(message));
  if (errorEl) errorEl.textContent = message;
  return message === '';
}

const form = document.getElementById('contact-form');
const successEl = document.getElementById('form-success');

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('input, select, textarea')];
    let valid = true;
    fields.forEach((el) => {
      if (!validateField(el)) valid = false;
    });

    if (!valid) {
      const firstInvalid = form.querySelector('.has-error input, .has-error select, .has-error textarea');
      firstInvalid?.focus();
      return;
    }

    form.hidden = true;
    successEl.hidden = false;
  });
}
