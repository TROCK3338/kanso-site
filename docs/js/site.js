import { initDownload } from './download.js';
import { initStory } from './story.js';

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
  if (window.__lenis) window.__lenis.stop();

  const closeBtn = modal.querySelector('[data-close-modal]');
  const target = closeBtn || getFocusable(modal)[0];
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
  if (window.__lenis) window.__lenis.start();
  if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus({ preventScroll: true });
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
    if (focusables.length === 0) { e.preventDefault(); return; }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!activeModal.contains(document.activeElement)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
      return;
    }
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

// ---------------------------------------------------------------------------
// Pink noise preview (generated live, clickless fade in/out)
// ---------------------------------------------------------------------------
let audioCtx = null;
let audioNode = null;
let audioGain = null;
let isPlaying = false;

function syncAudioUi() {
  document.querySelectorAll('[data-audio]').forEach((btn) => {
    btn.classList.toggle('playing', isPlaying);
    btn.setAttribute('aria-pressed', String(isPlaying));
    const icon = btn.querySelector('[data-audio-icon]');
    if (icon) icon.innerHTML = isPlaying ? '&#10074;&#10074;' : '&#9654;';
  });
}

function toggleAudio() {
  if (isPlaying) {
    if (audioCtx && audioGain && audioNode) {
      try {
        const now = audioCtx.currentTime;
        audioGain.gain.cancelScheduledValues(now);
        audioGain.gain.setValueAtTime(Math.max(audioGain.gain.value, 0.0001), now);
        audioGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        audioNode.stop(now + 0.26);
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

// Delegated so buttons created later (feature wheel) work too.
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-audio]');
  if (btn) toggleAudio();
});

// ---------------------------------------------------------------------------
// FAQ as a chat: question on the right, Kanso answers on the left
// ---------------------------------------------------------------------------
const MASCOT = '<svg width="30" height="30" viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="#121C16" stroke="#4ADE80" stroke-opacity="0.45"/><path d="M18 11C18 7.5 22 6 24 7.5C24.8 9.2 21.8 11.4 18 11Z" fill="#4ADE80"/><path d="M10.5 20.5C10.2 15 13.8 11.5 18.2 11.5C22.6 11.5 25.8 15 25.4 20.5C25 25 21.8 26.8 18 26.8C14 26.8 10.8 24.8 10.5 20.5Z" fill="#1E293B" stroke="#4ADE80" stroke-width="1.4"/><path d="M14 18.2Q15.2 16.8 16.4 18.2M19.8 18.2Q21 16.8 22.2 18.2" stroke="#4ADE80" stroke-width="1.7" stroke-linecap="round"/></svg>';
(function initFaqChat() {
  const qs = Array.from(document.querySelectorAll('.faq-q'));
  const ans = Array.from(document.querySelectorAll('.faq-ans'));
  const pane = document.getElementById('faqPane');
  if (!pane || !qs.length) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = null;
  function show(i, instant) {
    qs.forEach((q, k) => q.setAttribute('aria-selected', String(k === i)));
    clearTimeout(timer);
    const question = qs[i].textContent;
    pane.innerHTML = `<h4>Answer</h4><div class="bub me"></div>`;
    pane.querySelector('.bub.me').textContent = question;
    const answer = () => `<div class="bub-row">${MASCOT}<div class="bub kanso">${ans[i].innerHTML}</div></div>`;
    if (instant || calm) { pane.insertAdjacentHTML('beforeend', answer()); return; }
    pane.insertAdjacentHTML('beforeend', `<div class="bub-row">${MASCOT}<div class="typing"><i></i><i></i><i></i></div></div>`);
    timer = setTimeout(() => { pane.lastElementChild.remove(); pane.insertAdjacentHTML('beforeend', answer()); }, 550);
  }
  qs.forEach((q, i) => q.addEventListener('click', () => show(i)));
  show(0, true);
})();

// Collapse the announcement bar once the page is scrolled
const header = document.getElementById('siteHeader');
const onScrollHeader = () => { if (header) header.classList.toggle('scrolled', window.scrollY > 40); };
window.addEventListener('scroll', onScrollHeader, { passive: true });
onScrollHeader();

// ---------------------------------------------------------------------------
// Modals, download, scroll story
// ---------------------------------------------------------------------------
initDownload();

document.querySelectorAll('[data-open-privacy]').forEach((b) => b.addEventListener('click', () => openModal('privacy-modal')));
document.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
document.querySelectorAll('.modal-backdrop').forEach((m) => {
  m.addEventListener('click', (e) => { if (e.target === m) closeModal(); });
});
if (window.location.hash === '#privacy') openModal('privacy-modal');

initStory();
