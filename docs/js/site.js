import { initDownload } from './download.js';

// ---------------------------------------------------------------------------
// Modal state & accessible focus trapping
// ---------------------------------------------------------------------------
let activeModal = null;
let previousFocus = null;
let savedOverflow = '';
let savedHtmlOverflow = '';

const FOCUSABLE_SEL =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusable(container) {
  return Array.from(container.querySelectorAll(FOCUSABLE_SEL)).filter((el) => {
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && el.getClientRects().length > 0;
  });
}

export function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  if (!activeModal) {
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    savedOverflow = document.body.style.overflow;
    savedHtmlOverflow = document.documentElement.style.overflow;
  } else {
    activeModal.classList.remove('open');
  }
  activeModal = modal;
  modal.classList.add('open');
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';

  const closeBtn = modal.querySelector('[data-close-modal]');
  const focusables = getFocusable(modal);
  const target = closeBtn || focusables[0];
  if (target) target.focus();
}

export function closeModal() {
  if (!activeModal) {
    document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
    return;
  }
  activeModal.classList.remove('open');
  activeModal = null;
  document.documentElement.style.overflow = savedHtmlOverflow;
  document.body.style.overflow = savedOverflow;
  if (previousFocus && typeof previousFocus.focus === 'function') {
    previousFocus.focus();
  }
  previousFocus = null;
}

document.addEventListener('keydown', (e) => {
  if (!activeModal) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeModal();
    return;
  }
  if (e.key === 'Tab') {
    const focusables = getFocusable(activeModal);
    if (focusables.length === 0) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!activeModal.contains(document.activeElement)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
      return;
    }
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// ---------------------------------------------------------------------------
// 1. Live Ticking Tablet Desk Timer
// ---------------------------------------------------------------------------
let secsLeft = 24 * 60 + 58;
const tabletTimerEl = document.getElementById('tablet-live-timer');
setInterval(() => {
  secsLeft = secsLeft > 1 ? secsLeft - 1 : 25 * 60;
  const m = String(Math.floor(secsLeft / 60)).padStart(2, '0');
  const s = String(secsLeft % 60).padStart(2, '0');
  if (tabletTimerEl) tabletTimerEl.textContent = `${m}:${s}`;
}, 1000);

// ---------------------------------------------------------------------------
// 2. Ambient Canvas (Particles -> Flowing Calm Sine Waves across Acts)
// ---------------------------------------------------------------------------
let cinemaProgress = 0;
const canvas = document.getElementById('cinema-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
const particles = [];
for (let p = 0; p < 36; p++) {
  particles.push({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00045,
    vy: (Math.random() - 0.5) * 0.00045,
    r: 1 + Math.random() * 1.8
  });
}

function resizeCanvas() {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let phase = 0;
function drawBackdrop() {
  if (ctx && canvas) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    const noiseAlpha = Math.max(0.06, 0.34 - cinemaProgress * 0.25);
    const isCalm = cinemaProgress > 0.22;
    ctx.fillStyle = isCalm ? `rgba(74, 222, 128, ${noiseAlpha})` : `rgba(248, 113, 113, ${noiseAlpha})`;
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      pt.x = (pt.x + pt.vx + 1) % 1;
      pt.y = (pt.y + pt.vy + 1) % 1;
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (cinemaProgress > 0.55) {
      const waveAlpha = Math.min(0.28, (cinemaProgress - 0.55) * 0.7);
      for (let wave = 0; wave < 3; wave++) {
        ctx.beginPath();
        ctx.strokeStyle = wave === 0
          ? `rgba(74, 222, 128, ${waveAlpha})`
          : (wave === 1 ? `rgba(129, 140, 248, ${waveAlpha * 0.85})` : `rgba(45, 212, 191, ${waveAlpha * 0.7})`);
        ctx.lineWidth = 1.5;
        for (let x = 0; x <= w; x += 14) {
          const yOff = Math.sin(x * 0.006 + phase + wave * 1.4) * (24 + wave * 12) +
            Math.cos(x * 0.011 - phase * 0.7) * 10;
          const py = h * 0.62 + yOff;
          if (x === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.stroke();
      }
    }
    phase += 0.018;
  }
  requestAnimationFrame(drawBackdrop);
}
requestAnimationFrame(drawBackdrop);

// ---------------------------------------------------------------------------
// 3. Real-Time Web Audio Pink Noise Preview (clickless 0.25s fade-out)
// ---------------------------------------------------------------------------
let audioCtx = null;
let audioNode = null;
let audioGain = null;
let isPlaying = false;

function syncAudioUi() {
  const navBtn = document.getElementById('nav-audio-btn');
  const navDot = document.getElementById('nav-audio-dot');
  const cinBtn = document.getElementById('cinema-audio-btn');
  if (navBtn) navBtn.classList.toggle('playing', isPlaying);
  if (navDot) navDot.innerHTML = isPlaying ? '&#10074;&#10074;' : '&#9654;';
  if (cinBtn) cinBtn.innerHTML = isPlaying ? '&#10074;&#10074; Pause Pink Noise' : '&#9654; Preview Pink Noise';
}

function toggleAudio() {
  if (isPlaying) {
    if (audioCtx && audioGain && audioNode) {
      try {
        const stopNode = audioNode;
        const now = audioCtx.currentTime;
        audioGain.gain.cancelScheduledValues(now);
        audioGain.gain.setValueAtTime(Math.max(audioGain.gain.value, 0.0001), now);
        audioGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        stopNode.stop(now + 0.26);
      } catch (_) {}
      audioNode = null;
    }
    isPlaying = false;
    syncAudioUi();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const len = 2 * audioCtx.sampleRate;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const out = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.045;
      b6 = w * 0.115926;
    }
    audioNode = audioCtx.createBufferSource();
    audioNode.buffer = buf;
    audioNode.loop = true;
    audioGain = audioCtx.createGain();
    audioGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    audioGain.gain.exponentialRampToValueAtTime(0.6, audioCtx.currentTime + 0.45);
    audioNode.connect(audioGain);
    audioGain.connect(audioCtx.destination);
    audioNode.start();
    isPlaying = true;
    syncAudioUi();
  } catch (_) {}
}

const navAudioBtn = document.getElementById('nav-audio-btn');
const cinAudioBtn = document.getElementById('cinema-audio-btn');
if (navAudioBtn) navAudioBtn.addEventListener('click', toggleAudio);
if (cinAudioBtn) cinAudioBtn.addEventListener('click', toggleAudio);

// ---------------------------------------------------------------------------
// 4. GSAP ScrollTrigger 5-Act Continuous Cinema (native scroll)
// ---------------------------------------------------------------------------
const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const actDots = Array.from(document.querySelectorAll('.act-dot-btn'));

function updateActRail(progress) {
  const idx = Math.min(4, Math.max(0, Math.floor(progress * 5)));
  actDots.forEach((dot, i) => dot.classList.toggle('active', i === idx));
}

if (window.gsap && window.ScrollTrigger && !prefersReduced) {
  window.gsap.registerPlugin(window.ScrollTrigger);

  const isCompact = window.innerWidth < 680;
  const tabletW = isCompact ? Math.min(344, window.innerWidth - 28) : 500;
  const tabletH = isCompact ? 236 : 318;
  const z1 = isCompact ? 28 : 48;
  const z2 = isCompact ? 56 : 98;
  const z3 = isCompact ? 86 : 150;

  const tl = window.gsap.timeline({
    scrollTrigger: {
      trigger: '#cinema-stage',
      start: 'top top',
      end: '+=4600',
      pin: true,
      scrub: 0.85,
      onUpdate(self) {
        cinemaProgress = self.progress;
        updateActRail(self.progress);
        const act5El = document.getElementById('act5-cta');
        if (act5El) act5El.classList.toggle('interactive', self.progress > 0.82);
      },
      onLeave() {
        const rail = document.getElementById('act-rail');
        if (rail) rail.classList.remove('visible');
      },
      onEnterBack() {
        const rail = document.getElementById('act-rail');
        if (rail) rail.classList.add('visible');
      }
    }
  });

  tl.to('#scroll-cue', { opacity: 0, y: 12, duration: 0.4 }, 0)
    .to('#title-1', { opacity: 0, y: -24, duration: 0.6 }, 0.6)
    .to('#title-2', { opacity: 1, y: 0, duration: 0.7 }, 1.0)
    .to('#cinema-aura', { background: 'radial-gradient(circle, rgba(74, 222, 128, 0.24) 0%, rgba(0, 0, 0, 0) 68%)', duration: 1.0 }, 0.8)
    .to('#chaos-1', { x: -460, y: -260, rotation: -32, scale: 0.6, opacity: 0, duration: 1.3 }, 0.4)
    .to('#chaos-2', { x: 460, y: -240, rotation: 28, scale: 0.6, opacity: 0, duration: 1.3 }, 0.4)
    .to('#chaos-3', { x: -520, y: 20, rotation: 22, scale: 0.55, opacity: 0, duration: 1.3 }, 0.45)
    .to('#chaos-4', { x: 520, y: 40, rotation: -24, scale: 0.55, opacity: 0, duration: 1.3 }, 0.45)
    .to('#chaos-5', { x: -420, y: 280, rotation: -25, scale: 0.6, opacity: 0, duration: 1.3 }, 0.5)
    .to('#chaos-6', { x: 430, y: 270, rotation: 30, scale: 0.6, opacity: 0, duration: 1.3 }, 0.5)
    .to('#ring-1', { scale: 2.3, opacity: 0.85, duration: 0.7 }, 0.7)
    .to('#ring-1', { scale: 3.6, opacity: 0, duration: 0.8 }, 1.4)
    .to('#ring-2', { scale: 2.0, opacity: 0.7, duration: 0.7 }, 0.9)
    .to('#ring-2', { scale: 3.1, opacity: 0, duration: 0.8 }, 1.6)
    .to('#ring-3', { scale: 1.7, opacity: 0.6, duration: 0.7 }, 1.1)
    .to('#ring-3', { scale: 2.6, opacity: 0, duration: 0.8 }, 1.8)
    .to('#screen-shield', { clipPath: 'circle(125% at 50% 50%)', duration: 1.2, ease: 'power2.inOut' }, 0.85);

  tl.to('#title-2', { opacity: 0, y: -24, duration: 0.5 }, 2.3)
    .to('#title-3', { opacity: 1, y: 0, duration: 0.6 }, 2.65)
    .to('#cinema-aura', { background: 'radial-gradient(circle, rgba(45, 212, 191, 0.22) 0%, rgba(0, 0, 0, 0) 68%)', duration: 0.8 }, 2.5)
    .to('#hero-device', {
      rotateY: isCompact ? -18 : -28,
      rotateX: 15,
      rotateZ: -4,
      x: isCompact ? -10 : -110,
      scale: 0.92,
      duration: 1.1,
      ease: 'power2.inOut'
    }, 2.4)
    .to('#layer-stack', { opacity: 1, duration: 0.35 }, 2.75)
    .to('#layer-1', { z: z1, duration: 1.0, ease: 'power2.out' }, 2.8)
    .to('#layer-2', { z: z2, duration: 1.0, ease: 'power2.out' }, 2.95)
    .to('#layer-3', { z: z3, duration: 1.0, ease: 'power2.out' }, 3.1)
    .to('#callout-1', { opacity: 1, x: -12, duration: 0.55 }, 3.15)
    .to('#callout-2', { opacity: 1, x: -12, duration: 0.55 }, 3.35)
    .to('#callout-3', { opacity: 1, x: -12, duration: 0.55 }, 3.55);

  tl.to(['#callout-1', '#callout-2', '#callout-3'], { opacity: 0, x: 14, duration: 0.45 }, 4.75)
    .to(['#layer-1', '#layer-2', '#layer-3'], { z: 0, duration: 0.65 }, 4.8)
    .to('#layer-stack', { opacity: 0, duration: 0.4 }, 5.05)
    .to('#title-3', { opacity: 0, y: -24, duration: 0.5 }, 4.9)
    .to('#title-4', { opacity: 1, y: 0, duration: 0.65 }, 5.3)
    .to('#cinema-aura', { background: 'radial-gradient(circle, rgba(129, 140, 248, 0.24) 0%, rgba(0, 0, 0, 0) 68%)', duration: 1.0 }, 5.2)
    .to('#hero-device', {
      rotateY: 0,
      rotateX: 0,
      rotateZ: 0,
      x: 0,
      scale: 1,
      width: tabletW,
      height: tabletH,
      borderRadius: 28,
      duration: 1.3,
      ease: 'power3.inOut'
    }, 5.1)
    .to('#device-inner', { borderRadius: 22, duration: 1.3 }, 5.1)
    .to('#dynamic-island', { opacity: 0, duration: 0.4 }, 5.1)
    .to('#screen-tablet', { opacity: 1, duration: 0.85 }, 5.6);

  tl.to('#title-4', { opacity: 0, y: -24, duration: 0.5 }, 7.3)
    .to('#title-5', { opacity: 1, y: 0, duration: 0.7 }, 7.65)
    .to('#cinema-aura', { background: 'radial-gradient(circle, rgba(74, 222, 128, 0.26) 0%, rgba(129, 140, 248, 0.1) 50%, rgba(0, 0, 0, 0) 72%)', duration: 0.9 }, 7.6)
    .to('#hero-device', { scale: 0.94, y: -12, duration: 0.9 }, 7.6)
    .to('#act5-cta', { opacity: 1, y: 0, duration: 0.7 }, 7.85);

  const st = tl.scrollTrigger;
  const actTargets = [0.02, 0.26, 0.48, 0.70, 0.94];
  actDots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      if (!st) return;
      const y = st.start + (st.end - st.start) * actTargets[idx];
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  window.gsap.utils.toArray('.reveal-up').forEach((el) => {
    window.gsap.from(el, {
      y: 28,
      opacity: 0,
      duration: 0.7,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    });
  });
}

// ---------------------------------------------------------------------------
// 5. FAQ Accordion (with aria-expanded sync)
// ---------------------------------------------------------------------------
document.querySelectorAll('.faq-item').forEach((item) => {
  const btn = item.querySelector('.faq-q');
  const body = item.querySelector('.faq-a');
  if (!btn || !body) return;
  btn.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach((o) => {
      o.classList.remove('open');
      const oBtn = o.querySelector('.faq-q');
      const oBody = o.querySelector('.faq-a');
      if (oBtn) oBtn.setAttribute('aria-expanded', 'false');
      if (oBody) oBody.style.maxHeight = null;
    });
    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      body.style.maxHeight = `${body.scrollHeight}px`;
    }
  });
});

// ---------------------------------------------------------------------------
// 6. Modals & Device-Aware Download Initialization
// ---------------------------------------------------------------------------
initDownload();

const privBtn = document.getElementById('open-privacy-btn');
if (privBtn) privBtn.addEventListener('click', () => openModal('privacy-modal'));
document.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', closeModal);
});
document.querySelectorAll('.modal-backdrop').forEach((m) => {
  m.addEventListener('click', (e) => {
    if (e.target === m) closeModal();
  });
});
if (window.location.hash === '#privacy') openModal('privacy-modal');
