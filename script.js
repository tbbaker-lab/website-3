(() => {
  'use strict';

  const header = document.querySelector('[data-header]');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('[data-nav]');
  const modal = document.querySelector('[data-modal]');
  const modalImage = document.querySelector('[data-modal-image]');
  const modalClose = document.querySelector('[data-modal-close]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelector('[data-year]').textContent = new Date().getFullYear();

  const setHeaderState = () => header?.classList.toggle('scrolled', window.scrollY > 20);
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  menuToggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  nav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

  document.querySelectorAll('[data-image]').forEach((button) => {
    button.addEventListener('click', () => {
      modalImage.src = button.dataset.image;
      modalImage.alt = button.dataset.alt || 'Vortex screenshot';
      modal.showModal();
    });
  });

  const closeModal = () => modal?.open && modal.close();
  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (event) => {
    const bounds = modal.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) closeModal();
  });

  const typeTarget = document.querySelector('[data-typewriter]');
  const phrases = [
    'vortex --showcase',
    'display modules --safe-mode',
    'verify scope --authorized',
    'open community --discord'
  ];

  if (typeTarget) {
    if (reducedMotion) {
      typeTarget.textContent = phrases[0];
    } else {
      let phrase = 0;
      let index = 0;
      let deleting = false;
      const tick = () => {
        const current = phrases[phrase];
        typeTarget.textContent = current.slice(0, index);
        if (!deleting) {
          index += 1;
          if (index > current.length) {
            deleting = true;
            setTimeout(tick, 1450);
            return;
          }
        } else {
          index -= 1;
          if (index < 0) {
            deleting = false;
            phrase = (phrase + 1) % phrases.length;
            index = 0;
          }
        }
        setTimeout(tick, deleting ? 34 : 67);
      };
      tick();
    }
  }

  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `rotateX(${y * -6}deg) rotateY(${x * 7}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    });
  }

  const canvas = document.getElementById('network-bg');
  const context = canvas?.getContext('2d');
  if (!canvas || !context || reducedMotion) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let animationFrame = 0;

  const makeNodes = () => {
    const count = Math.min(75, Math.max(28, Math.floor((width * height) / 25000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      r: Math.random() * 1.2 + 0.5
    }));
  };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeNodes();
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    for (const node of nodes) {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < -20) node.x = width + 20;
      if (node.x > width + 20) node.x = -20;
      if (node.y < -20) node.y = height + 20;
      if (node.y > height + 20) node.y = -20;
    }

    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 135) {
          const alpha = (1 - distance / 135) * 0.11;
          context.strokeStyle = `rgba(97, 244, 255, ${alpha})`;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }
      context.fillStyle = i % 4 === 0 ? 'rgba(255, 66, 208, .32)' : 'rgba(97, 244, 255, .28)';
      context.beginPath();
      context.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      context.fill();
    }
    animationFrame = window.requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  draw();
  window.addEventListener('pagehide', () => window.cancelAnimationFrame(animationFrame), { once: true });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(() => {}));
  }
})();
