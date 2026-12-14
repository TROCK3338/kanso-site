import { qrSvg } from './qr.js';

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------
const FEATURES = [
  {
    key: 'shield', name: 'Reels Shield', sub: 'Reels out. DMs in.', bg: '#0A2E1C', accent: '#4ADE80',
    desc: 'Instagram Reels, YouTube Shorts, TikTok, Snapchat Spotlight and Facebook Reels get a full-screen shield the moment they open. Messages, search and profiles keep working.',
    stats: [['<50 ms', 'To catch a Reel'], ['5', 'Short-video apps'], ['3', 'Off · 1st clip · All']],
  },
  {
    key: 'study', name: 'Study Mode', sub: 'Lectures, not rabbit holes.', bg: '#17153F', accent: '#818CF8',
    desc: 'YouTube without the algorithm. The home feed and the Shorts shelf disappear; search, subscriptions and the lecture channels you allow stay right where they are.',
    stats: [['Search', 'Still works'], ['Subs', 'Still works'], ['Shorts', 'Gone']],
  },
  {
    key: 'strict', name: 'Strict Mode', sub: 'Locked until the timer says so.', bg: '#33200A', accent: '#FBBF24',
    desc: 'Start a Pomodoro or a countdown and distracting apps lock on their own. Settings and app-info shortcuts are guarded. When the timer hits zero, everything opens again.',
    stats: [['Auto', 'Locks on start'], ['Timer', 'Or phrase lock'], ['Instant', 'Unlock at the end']],
  },
  {
    key: 'sound', name: 'Focus Sounds', sub: 'Made live, on your phone.', bg: '#062B2A', accent: '#2DD4BF',
    desc: 'White, pink and brown noise, gentle rain, a lo-fi drone and 40 Hz binaural beats — generated in real time, so there is nothing to download.',
    stats: [['7', 'Sounds'], ['0 MB', 'To download'], ['40 Hz', 'Binaural beats']],
    extra: '<button type="button" class="btn ghost" data-audio><span data-audio-icon>&#9654;</span> Hear pink noise, live</button>',
  },
  {
    key: 'tablet', name: 'Desk Mode', sub: 'Your study desk, any screen.', bg: '#121731', accent: '#93C5FD',
    desc: 'Built for phones and 8"–11" student tablets: a side navigation rail, a two-pane landscape layout and a pure-black, full-screen study clock.',
    stats: [['8"–11"', 'Tablets'], ['2-pane', 'Landscape'], ['AMOLED', 'Pure black']],
  },
];

const STEPS = [
  ['Download', 'Scan the QR code or tap Download. 2.1 MB, straight from the official release.', '#4ADE80'],
  ['Allow Accessibility', 'This lets Kanso see which app is on screen — on your phone, nowhere else. On Android 13+, allow restricted settings first.', '#818CF8'],
  ['Pick what to block', 'Turn on Reels Shield, choose apps and websites, set daily limits or schedules.', '#F87171'],
  ['Start a focus session', 'Pomodoro or countdown. Distracting apps lock while it runs.', '#FBBF24'],
  ['Done. It unlocks.', 'When the timer ends, everything opens again. No waiting, no begging.', '#2DD4BF'],
];

const APPS = [
  ['Instagram', 'Reels', 'DMs'],
  ['YouTube', 'Shorts', 'Lectures'],
  ['TikTok', 'For You feed', 'DMs'],
  ['Snapchat', 'Spotlight', 'Chats'],
  ['Facebook', 'Reels', 'Profiles'],
  ['Browsers', 'Distraction sites', 'Study sites'],
];

const SHORT_DOWNLOAD_URL = 'https://kanso.amansinghal.life/download/';
const NS = 'http://www.w3.org/2000/svg';
const $ = (s) => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------------------------------------------------------------------------
// Hero: an endless feed of red "distractions" gathers into a calm focus ring
// ---------------------------------------------------------------------------
function initHero(motion) {
  const cv = $('#heroCanvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let W = 0, H = 0;
  const N = innerWidth < 860 ? 260 : 600;
  const chaos = [[248, 113, 113], [251, 146, 60], [244, 63, 94], [251, 191, 36], [232, 121, 249]];
  const calm = [[74, 222, 128], [52, 211, 153], [134, 239, 172]];
  const parts = [];
  for (let i = 0; i < N; i++) {
    parts.push({
      sx: Math.random(), sy: Math.random(), sp: rand(0.5, 1.5), ph: rand(0, 6.28),
      rot: rand(-0.6, 0.6), vr: rand(-0.004, 0.004),
      dot: i % 4 === 0, s: rand(0.75, 1.35),
      a: (i / N) * Math.PI * 2 + rand(-0.01, 0.01), row: i % 3,
      c0: pick(chaos), c1: pick(calm),
    });
  }
  const state = { p: 0 };

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener('resize', size);

  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    const p = state.p;
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const m = Math.min(W, H);
    const R = m * (W < 860 ? 0.44 : 0.4);
    const cx = W / 2, cy = H * 0.54;
    const spin = t * 0.00004 * e;
    for (const g of parts) {
      // chaos: an endless feed drifting upward
      const fy = (((g.sy - t * 0.000018 * g.sp) % 1) + 1) % 1 * (H + 40) - 20 + Math.cos(t * 0.0005 + g.ph) * 10;
      const fx = g.sx * W + Math.sin(t * 0.0006 + g.ph) * 16;
      const rr = R + (g.row - 1) * 15;
      const ang = g.a + spin;
      const tx = cx + Math.cos(ang) * rr, ty = cy + Math.sin(ang) * rr;
      const x = fx + (tx - fx) * e, y = fy + (ty - fy) * e;
      g.rot += g.vr * (1 - e);
      const rot = g.rot * (1 - e) + (ang + Math.PI / 2) * e;
      const ce = e * e; // stay red longer, turn green as the ring closes
      const c = [0, 1, 2].map((k) => Math.round(g.c0[k] + (g.c1[k] - g.c0[k]) * ce));
      // keep the headline readable: dim chaos near the centre
      const d = Math.hypot(fx - cx, fy - H * 0.5) / (m * 0.5);
      const alpha = (0.5 * (0.3 + 0.7 * Math.min(1, d))) * (1 - e) + 0.85 * e;
      ctx.save();
      ctx.translate(x, y); ctx.rotate(rot); ctx.scale(g.s, g.s);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
      ctx.beginPath();
      if (g.dot) ctx.arc(0, 0, 2.6, 0, 6.283);
      else if (ctx.roundRect) ctx.roundRect(-3.2, -5.6, 6.4, 11.2, 2);
      else ctx.rect(-3.2, -5.6, 6.4, 11.2);
      ctx.fill();
      ctx.restore();
    }
  }

  if (!motion) { frame(0); return; }

  let running = true;
  const loop = (t) => { if (running) frame(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  new IntersectionObserver(([en]) => { running = en.isIntersecting; }).observe($('#hero'));

  const tl = gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=160%', scrub: 1, pin: true } });
  tl.to(state, { p: 1, ease: 'none', duration: 1 }, 0)
    .to('.hero-1', { autoAlpha: 0, y: -60, duration: 0.26 }, 0.06)
    .to('.scroll-cue', { autoAlpha: 0, duration: 0.1 }, 0)
    .to('.hero-2', { autoAlpha: 1, duration: 0.22 }, 0.5)
    .fromTo('.hero-2 h1', { scale: 0.9 }, { scale: 1, duration: 0.4 }, 0.5);
}

// ---------------------------------------------------------------------------
// Statement: word-by-word reveal
// ---------------------------------------------------------------------------
function initStatement(motion) {
  const el = $('#statement');
  if (!el) return;
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w, i) => `<span${i >= words.length - 2 ? ' class="em"' : ''}>${w}</span>`).join(' ');
  const spans = el.querySelectorAll('span');
  if (!motion) { spans.forEach((s) => { s.style.opacity = 1; }); return; }
  ScrollTrigger.create({
    trigger: el, start: 'top 75%', end: 'bottom 45%', scrub: true,
    onUpdate: (s) => {
      const k = Math.floor(s.progress * spans.length);
      spans.forEach((sp, i) => { sp.style.opacity = i <= k ? 1 : 0.14; });
    },
  });
}

// ---------------------------------------------------------------------------
// Feature wheel visuals: one small animated product scene per feature
// ---------------------------------------------------------------------------
let uid = 0;
const FONT = 'font-family="Plus Jakarta Sans, sans-serif"';
function svgG(html) {
  const el = document.createElementNS(NS, 'g');
  el.innerHTML = html;
  return el;
}
const MASCOT_SVG = (s = 1) => `<g transform="scale(${s})">
  <circle r="40" fill="#4ADE80" fill-opacity=".08" stroke="#4ADE80" stroke-opacity=".35" stroke-width="1.5"/>
  <path d="M0 -26V-36" stroke="#4ADE80" stroke-width="3" stroke-linecap="round"/>
  <path d="M0 -33C2 -45 15 -44 13 -35C9 -29 4 -30 0 -33Z" fill="#4ADE80"/>
  <rect x="-27" y="-24" width="54" height="46" rx="22" fill="#18202C" stroke="#334155" stroke-width="2"/>
  <path d="M-16 -2Q-11 -8 -6 -2M6 -2Q11 -8 16 -2" stroke="#4ADE80" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path d="M-5 8Q0 11 5 8" stroke="#94A0B8" stroke-width="2" stroke-linecap="round" fill="none"/></g>`;
const chip = (x, y, w, text, color) => `<g transform="translate(${x},${y})">
  <rect x="0" y="-16" width="${w}" height="32" rx="16" fill="#000" fill-opacity=".35" stroke="${color}" stroke-width="1.5"/>
  <text x="${w / 2}" y="5" text-anchor="middle" fill="${color}" font-size="14" font-weight="700" ${FONT}>${text}</text></g>`;

function visShield() {
  const id = `cp${++uid}`;
  const reel = (y, c) => `<g transform="translate(0,${y})">
    <rect x="-77" y="-162" width="154" height="324" fill="${c}"/>
    <circle r="24" fill="#fff" fill-opacity=".14"/><polygon points="-7,-11 12,0 -7,11" fill="#fff"/>
    <circle cx="55" cy="40" r="9" fill="#fff" fill-opacity=".25"/><circle cx="55" cy="68" r="9" fill="#fff" fill-opacity=".25"/><circle cx="55" cy="96" r="9" fill="#fff" fill-opacity=".25"/>
    <rect x="-62" y="118" width="88" height="8" rx="4" fill="#fff" fill-opacity=".32"/><rect x="-62" y="133" width="54" height="8" rx="4" fill="#fff" fill-opacity=".2"/></g>`;
  const g = svgG(`
    <defs><clipPath id="${id}"><rect x="-77" y="-162" width="154" height="324" rx="20"/></clipPath></defs>
    <rect x="-86" y="-171" width="172" height="342" rx="28" fill="#0B1210" stroke="#2C3A33" stroke-width="3"/>
    <g clip-path="url(#${id})">
      <g class="v-feed">${reel(0, '#3B0F1E')}${reel(324, '#2A0F3A')}${reel(648, '#3A1A06')}</g>
      <g class="v-shield">
        <rect x="-77" y="-162" width="154" height="324" fill="#03140B"/>
        <g transform="translate(0,-40)">${MASCOT_SVG(1.1)}</g>
        <text y="40" text-anchor="middle" fill="#F5F7FA" font-size="19" font-weight="800" ${FONT}>Reels blocked</text>
        <rect x="-50" y="54" width="100" height="22" rx="11" fill="#12151C" stroke="#252B38"/>
        <text y="69" text-anchor="middle" fill="#CBD5E1" font-size="10" font-weight="600" ${FONT}>Saved your flow</text>
        <rect x="-62" y="96" width="124" height="32" rx="16" fill="#4ADE80"/>
        <text y="117" text-anchor="middle" fill="#04210F" font-size="12" font-weight="700" ${FONT}>Back to focus</text>
      </g>
    </g>
    <g class="v-c1">${chip(-200, -70, 96, 'Reels ✕', '#F87171')}</g>
    <g class="v-c2">${chip(104, 60, 96, 'DMs ✓', '#4ADE80')}</g>`);
  const q = (s) => g.querySelector(s);
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.3 });
  tl.set(q('.v-feed'), { y: 0 }).set(q('.v-shield'), { y: 340 }).set([q('.v-c1'), q('.v-c2')], { opacity: 0.25 })
    .to(q('.v-feed'), { y: -324, duration: 0.5, ease: 'power3.inOut' }, 0.9)
    .to(q('.v-shield'), { y: 0, duration: 0.5, ease: 'power3.out' }, 1.8)
    .to(q('.v-c1'), { opacity: 1, duration: 0.3 }, 1.9)
    .to(q('.v-c2'), { opacity: 1, duration: 0.3 }, 2.4)
    .to(q('.v-shield'), { y: 340, duration: 0.4, ease: 'power2.in' }, 5.2);
  return { g, tl };
}

function visStudy() {
  const thumb = (x) => `<g transform="translate(${x},0)">
    <rect x="0" y="0" width="96" height="58" rx="8" fill="#4F46E5"/>
    <polygon points="40,19 60,29 40,39" fill="#fff"/>
    <rect x="0" y="66" width="80" height="7" rx="3.5" fill="#E0E7FF" fill-opacity=".7"/>
    <rect x="0" y="78" width="52" height="7" rx="3.5" fill="#E0E7FF" fill-opacity=".35"/>
    <g class="v-check" transform="translate(84,6)"><circle r="12" fill="#4ADE80"/><path d="M-5 0l3.5 3.5L5 -4" stroke="#04210F" stroke-width="2.6" fill="none" stroke-linecap="round"/></g></g>`;
  const short = (x) => `<rect x="${x}" y="-46" width="34" height="58" rx="7" fill="#F87171" fill-opacity=".75"/>`;
  const g = svgG(`
    <rect x="-186" y="-150" width="372" height="300" rx="22" fill="#0E0D24" stroke="#2E2A63" stroke-width="2"/>
    <rect x="-160" y="-126" width="320" height="34" rx="17" fill="#1C1A40"/>
    <circle cx="-138" cy="-109" r="7" fill="none" stroke="#A5B4FC" stroke-width="2"/><path d="M-133 -104l5 5" stroke="#A5B4FC" stroke-width="2" stroke-linecap="round"/>
    <text x="-120" y="-104" fill="#C7D2FE" font-size="13" ${FONT}>organic chemistry lecture</text>
    <g class="v-shorts">
      <text x="-160" y="-58" fill="#FCA5A5" font-size="12" font-weight="700" letter-spacing="1.5" ${FONT}>SHORTS</text>
      ${[-160, -118, -76, -34, 8, 50].map(short).join('')}
      <rect class="v-strike" x="-166" y="-19" width="262" height="4" rx="2" fill="#F87171"/>
    </g>
    <text class="v-hidden" x="112" y="-12" fill="#F87171" font-size="13" font-weight="700" ${FONT}>Hidden</text>
    <text x="-160" y="38" fill="#C7D2FE" font-size="12" font-weight="700" letter-spacing="1.5" ${FONT}>YOUR LECTURES</text>
    <g transform="translate(-160,50)">${thumb(0)}${thumb(110)}${thumb(220)}</g>`);
  const q = (s) => g.querySelector(s);
  const checks = g.querySelectorAll('.v-check');
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.3 });
  tl.set(q('.v-shorts'), { opacity: 1 }).set(q('.v-strike'), { scaleX: 0, transformOrigin: '0% 50%' })
    .set(q('.v-hidden'), { opacity: 0 }).set(checks, { scale: 0, transformOrigin: '50% 50%' })
    .to(q('.v-strike'), { scaleX: 1, duration: 0.45, ease: 'power2.inOut' }, 0.8)
    .to(q('.v-shorts'), { opacity: 0.18, duration: 0.4 }, 1.3)
    .to(q('.v-hidden'), { opacity: 1, duration: 0.3 }, 1.4)
    .to(checks, { scale: 1, duration: 0.35, ease: 'back.out(2)', stagger: 0.18 }, 1.8)
    .to({}, { duration: 2.4 });
  return { g, tl };
}

function visStrict() {
  const R = 112, C = 2 * Math.PI * R;
  const apps = ['#F87171', '#818CF8', '#F472B6', '#38BDF8', '#FB923C', '#A3E635'];
  const tiles = apps.map((c, i) => {
    const a = (i / apps.length) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * 168, y = Math.sin(a) * 168;
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
      <rect class="v-tile" x="-19" y="-19" width="38" height="38" rx="10" fill="${c}" fill-opacity=".35"/>
      <g class="v-lock"><path d="M-5 -3V-7A5 5 0 0 1 5 -7V-3" stroke="#FBBF24" stroke-width="2.4" fill="none"/>
        <rect x="-8" y="-4" width="16" height="13" rx="3" fill="#FBBF24"/></g>
      <path class="v-ok" d="M-7 0l4.5 4.5L8 -5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0"/></g>`;
  }).join('');
  const g = svgG(`
    <circle r="${R}" fill="none" stroke="#FBBF24" stroke-opacity=".15" stroke-width="14"/>
    <circle class="v-arc" r="${R}" fill="none" stroke="#FBBF24" stroke-width="14" stroke-linecap="round"
      stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90)"/>
    <text class="v-time" y="12" text-anchor="middle" fill="#F5F7FA" font-size="50" font-weight="800" letter-spacing="-1.5" ${FONT}>25:00</text>
    <text class="v-state" y="44" text-anchor="middle" fill="#FBBF24" font-size="12" font-weight="700" letter-spacing="2" ${FONT}>APPS LOCKED</text>
    ${tiles}`);
  const q = (s) => g.querySelector(s);
  const time = q('.v-time'), state = q('.v-state');
  const t = { v: 1500 };
  const paint = () => { const s = Math.round(t.v); time.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.2 });
  tl.call(() => { state.textContent = 'APPS LOCKED'; state.setAttribute('fill', '#FBBF24'); })
    .set(t, { v: 1500, onComplete: paint }).set(q('.v-arc'), { attr: { 'stroke-dashoffset': 0 } })
    .set(g.querySelectorAll('.v-lock'), { opacity: 1 }).set(g.querySelectorAll('.v-ok'), { opacity: 0 })
    .set(g.querySelectorAll('.v-tile'), { attr: { 'fill-opacity': 0.35 } })
    .to(t, { v: 0, duration: 4, ease: 'none', onUpdate: paint }, 0.3)
    .to(q('.v-arc'), { attr: { 'stroke-dashoffset': C }, duration: 4, ease: 'none' }, 0.3)
    .call(() => { state.textContent = 'UNLOCKED'; state.setAttribute('fill', '#4ADE80'); })
    .to(g.querySelectorAll('.v-lock'), { opacity: 0, duration: 0.25, stagger: 0.05 })
    .to(g.querySelectorAll('.v-tile'), { attr: { 'fill-opacity': 1 }, duration: 0.3, stagger: 0.05 }, '<')
    .to(g.querySelectorAll('.v-ok'), { opacity: 1, duration: 0.25, stagger: 0.05 }, '<')
    .to({}, { duration: 1.8 });
  return { g, tl };
}

function visSound(small) {
  const n = small ? 90 : 130;
  let bars = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360, rad = (a * Math.PI) / 180;
    const len = 14 + Math.abs(Math.sin(rad * 3) * 50 + Math.sin(rad * 7 + 1) * 28 + Math.sin(rad * 13) * 12);
    bars += `<g transform="rotate(${a.toFixed(1)})"><rect class="v-bar" x="72" y="-2.2" width="${len.toFixed(1)}" height="4.4" rx="2.2" fill="${pick(['#2DD4BF', '#5EEAD4', '#14B8A6'])}"/></g>`;
  }
  const g = svgG(`${bars}
    <circle r="56" fill="none" stroke="#2DD4BF" stroke-opacity=".5" stroke-width="1.5"/>
    <text y="8" text-anchor="middle" fill="#F5F7FA" font-size="22" font-weight="800" ${FONT}>40 Hz</text>`);
  const tl = gsap.timeline();
  tl.to(g.querySelectorAll('.v-bar'), {
    scaleX: () => rand(0.45, 1.2), transformOrigin: '0% 50%', duration: 0.55, ease: 'sine.inOut',
    repeat: -1, yoyo: true, repeatRefresh: true, stagger: { each: 0.008, from: 'random' },
  });
  return { g, tl };
}

function visTablet() {
  const slider = (y, label, w, color) => `<g transform="translate(26,${y})">
    <text x="0" y="0" fill="#94A0B8" font-size="11" ${FONT}>${label}</text>
    <rect x="0" y="8" width="120" height="6" rx="3" fill="#1B202B"/>
    <rect class="v-sl" x="0" y="8" width="${w}" height="6" rx="3" fill="${color}"/></g>`;
  const g = svgG(`
    <rect x="-192" y="-128" width="384" height="256" rx="24" fill="#0B0F1E" stroke="#33406A" stroke-width="3"/>
    <rect x="-178" y="-114" width="356" height="228" rx="12" fill="#000"/>
    <text x="-160" y="-88" fill="#4ADE80" font-size="10" font-weight="700" letter-spacing="1.5" ${FONT}>KANSO DESK MODE</text>
    <text class="v-clock" x="-78" y="14" text-anchor="middle" fill="#F5F7FA" font-size="54" font-weight="800" letter-spacing="-2" ${FONT}>24:58</text>
    <text x="-84" y="40" text-anchor="middle" fill="#818CF8" font-size="10" font-weight="700" letter-spacing=".6" ${FONT}>PHYSICS · POMODORO 2/4</text>
    <g transform="translate(-99,56)"><circle cx="0" r="3.5" fill="#4ADE80"/><circle cx="14" r="3.5" fill="#4ADE80"/><circle cx="28" r="3.5" fill="#252B38"/><circle cx="42" r="3.5" fill="#252B38"/></g>
    <rect x="10" y="-80" width="152" height="164" rx="14" fill="#12151C" stroke="#1F2533"/>
    <text x="26" y="-56" fill="#F5F7FA" font-size="12" font-weight="700" ${FONT}>Focus sounds</text>
    ${slider(-30, 'Pink noise', 84, '#4ADE80')}${slider(8, '40 Hz binaural', 66, '#818CF8')}${slider(46, 'Gentle rain', 54, '#2DD4BF')}
    <text x="-160" y="100" fill="#5F6B82" font-size="10" ${FONT}>Apps blocked while the timer runs</text>`);
  const clock = g.querySelector('.v-clock');
  const t = { v: 24 * 60 + 58 };
  const tl = gsap.timeline({ repeat: -1 });
  tl.to(t, {
    v: 24 * 60 + 38, duration: 20, ease: 'none',
    onUpdate: () => { const s = Math.round(t.v); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; },
  }, 0);
  g.querySelectorAll('.v-sl').forEach((el, i) => {
    tl.to(el, { attr: { width: () => rand(40, 118) }, duration: 1.4, ease: 'sine.inOut', repeat: 13, yoyo: true, repeatRefresh: true }, i * 0.3);
  });
  return { g, tl };
}

const VISUALS = { shield: visShield, study: visStudy, strict: visStrict, sound: visSound, tablet: visTablet };

function statsHtml(f) {
  return f.stats.map(([b, s]) => `<div class="stat"><b>${b}</b><small>${s}</small></div>`).join('');
}

function initWheel(motion) {
  const sec = $('#features');
  const list = $('#featureList');
  if (!motion) {
    list.innerHTML = FEATURES.map((f, i) => `
      <article style="background:${f.bg}">
        <div class="w-index">0${i + 1} / 0${FEATURES.length}</div>
        <h3>${f.name}</h3>
        <div class="w-sub">${f.sub}</div>
        <p>${f.desc}</p>
        <div class="stats">${statsHtml(f)}</div>
      </article>`).join('');
    list.id = 'features';
    sec.removeAttribute('id');
    return;
  }

  const svg = $('#wheelSvg');
  const dots = $('#wheelDots');
  FEATURES.forEach(() => dots.appendChild(document.createElement('i')));
  const swaps = sec.querySelectorAll('.swap');
  let cur = -1, layer = null, loop = null;

  function render(i) {
    if (i === cur) return;
    const dir = i > cur ? 1 : -1;
    cur = i;
    const f = FEATURES[i];
    $('#wheelCard').style.backgroundColor = f.bg;
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));

    if (layer) {
      const old = layer, oldLoop = loop;
      gsap.to(old, {
        y: dir * 60, opacity: 0, duration: 0.35, ease: 'power2.in',
        onComplete: () => { if (oldLoop) oldLoop.kill(); old.remove(); },
      });
    }
    const v = VISUALS[f.key](innerWidth < 860);
    layer = v.g;
    loop = v.tl;
    svg.appendChild(layer);
    gsap.fromTo(layer, { y: -dir * 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.15 });

    gsap.to(swaps, {
      opacity: 0, y: -20 * dir, duration: 0.2, stagger: 0.03, overwrite: true,
      onComplete: () => {
        $('#wIdx').textContent = `0${i + 1} / 0${FEATURES.length}`;
        $('#wName').textContent = f.name;
        $('#wSub').textContent = f.sub;
        $('#wDesc').textContent = f.desc;
        f.stats.forEach(([b, s], k) => { $(`#s${k}`).textContent = b; $(`#l${k}`).textContent = s; });
        $('#wExtra').innerHTML = f.extra || '';
        const playing = document.querySelector('.audio-btn.playing');
        $('#wExtra').querySelectorAll('[data-audio]').forEach((b) => {
          b.classList.toggle('playing', !!playing);
          const ic = b.querySelector('[data-audio-icon]');
          if (ic && playing) ic.innerHTML = '&#10074;&#10074;';
        });
        gsap.fromTo(swaps, { opacity: 0, y: 24 * dir }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
      },
    });
  }

  render(0);
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: `+=${FEATURES.length * 90}%`, pin: true,
    onUpdate: (s) => render(Math.min(FEATURES.length - 1, Math.floor(s.progress * FEATURES.length))),
  });
}

// ---------------------------------------------------------------------------
// How it works: horizontal track
// ---------------------------------------------------------------------------
function initHow(motion) {
  const track = $('#track');
  track.innerHTML = STEPS.map((s, i) => `
    <div class="step">
      <div class="glow" style="background:${s[2]}"></div>
      <div class="num">0${i + 1}</div>
      <div><h3>${s[0]}</h3><p>${s[1]}</p></div>
    </div>`).join('');
  if (!motion) return;
  gsap.to(track, {
    x: () => -(track.scrollWidth - innerWidth), ease: 'none',
    scrollTrigger: {
      trigger: '#how', start: 'top top', end: () => `+=${track.scrollWidth - innerWidth}`,
      scrub: 1, pin: true, invalidateOnRefresh: true,
    },
  });
}

// ---------------------------------------------------------------------------
// Counters, reveals, marquee, QR band
// ---------------------------------------------------------------------------
function initExtras(motion) {
  $('#mq').innerHTML = [...APPS, ...APPS]
    .map(([app, cut, kept]) => `<span>${app} &middot; <s>${cut}</s> &middot; <b>${kept} kept</b></span>`).join('');

  const band = $('#bandQr');
  if (band) band.innerHTML = qrSvg(SHORT_DOWNLOAD_URL);
  if (/Android/i.test(navigator.userAgent)) $('#qrBand')?.classList.add('is-android');

  if (!motion) return;
  gsap.utils.toArray('.reveal').forEach((el) => gsap.to(el, {
    opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' },
  }));
  document.querySelectorAll('.count').forEach((el) => {
    const to = parseFloat(el.dataset.to || '0');
    const dec = parseInt(el.dataset.dec || '0', 10);
    const pre = el.dataset.pre || '';
    const suf = el.dataset.suf || '';
    const o = { v: 0 };
    const paint = () => { el.textContent = `${pre}${o.v.toFixed(dec)}${suf}`; };
    paint();
    gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: paint, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
}

// ---------------------------------------------------------------------------
// Live demo: the same evening without and with Kanso
// ---------------------------------------------------------------------------
const REEL_BGS = [
  'linear-gradient(160deg,#3B0F1E,#120A10 60%,#2A0E1A)', 'linear-gradient(160deg,#3A1A06,#120C08 60%,#2B1405)',
  'linear-gradient(160deg,#2A0F3A,#0E0A14 60%,#1F0C2A)', 'linear-gradient(160deg,#0F2A3A,#080D12 60%,#0C1E2B)',
  'linear-gradient(160deg,#3A0F0F,#120808 60%,#2A0C0C)', 'linear-gradient(160deg,#1E2A0F,#0B0D08 60%,#18200C)',
];
function reelHtml(i) {
  return `<div class="reel" style="background:${REEL_BGS[i % REEL_BGS.length]};top:${i * 100}%">
    <div class="play"><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><polygon points="7 4 20 12 7 20"/></svg></div>
    <div class="side"><i></i><i></i><i></i></div>
    <div class="bar" style="width:62%"></div><div class="bar" style="width:38%;opacity:.6"></div>
  </div>`;
}
const fmtLost = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`);

function initDemo(motion) {
  const feedA = $('#feedA'), feedB = $('#feedB');
  if (!feedA || !feedB) return;
  const COUNT = 8;
  feedA.innerHTML = Array.from({ length: COUNT }, (_, i) => reelHtml(i)).join('');
  feedB.innerHTML = reelHtml(2).replace('top:200%', 'top:0');
  const tags = Array.from(document.querySelectorAll('#demoTags span'));
  const lostA = $('#lostA'), lostB = $('#lostB');

  if (!motion) {
    tags.forEach((t) => t.classList.add('on'));
    lostA.textContent = '2h 47m';
    lostB.textContent = '0m';
    return;
  }

  // Left: endless swiping, time lost keeps climbing
  let minutes = 0;
  const tlA = gsap.timeline({ repeat: -1, paused: true });
  for (let i = 1; i < COUNT; i++) {
    tlA.to(feedA, { yPercent: -100 * i, duration: 0.45, ease: 'power3.inOut' }, `+=1.15`)
      .call(() => { minutes = minutes >= 167 ? 0 : minutes + 23; lostA.textContent = fmtLost(minutes); });
  }
  tlA.set(feedA, { yPercent: 0 }, '+=1.15');

  // Right: reel opens -> shield -> messages still open
  const lit = (n) => () => tags.forEach((t, k) => t.classList.toggle('on', k <= n && n >= 0));
  const tlB = gsap.timeline({ repeat: -1, paused: true });
  gsap.set('#dShield', { yPercent: 100 });
  tlB.set('#dShield', { yPercent: 100 }).set('#dDms', { opacity: 0 })
    .call(lit(-1))
    .call(lit(0), null, 0.6)
    .to('#dShield', { yPercent: 0, duration: 0.45, ease: 'power3.out' }, 1.3)
    .call(lit(1), null, 1.3)
    .to('#dDms', { opacity: 1, duration: 0.4 }, 3.8)
    .call(lit(2), null, 3.8)
    .to({}, { duration: 2.6 });
  lostB.textContent = '0m';

  ScrollTrigger.create({
    trigger: '#demo', start: 'top 80%', end: 'bottom 10%',
    onToggle: (s) => { if (s.isActive) { tlA.play(); tlB.play(); } else { tlA.pause(); tlB.pause(); } },
  });
}

// Closing ring in the footer: the calm version of the hero ring
function initClosing() {
  const svg = $('#closingRing');
  if (!svg) return;
  const n = 150, cols = ['#4ADE80', '#86EFAC', '#34D399'];
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360, row = i % 3, r = 172 + (row - 1) * 9;
    out += `<rect x="-2.6" y="-4.6" width="5.2" height="9.2" rx="1.8" fill="${cols[i % 3]}" opacity="${(0.35 + (i % 5) * 0.08).toFixed(2)}" transform="rotate(${a.toFixed(1)}) translate(${r} 0) rotate(90)"/>`;
  }
  svg.innerHTML = out;
}

// ---------------------------------------------------------------------------
// Smooth scroll + anchors (incl. deep links like /#features)
// ---------------------------------------------------------------------------
function targetY(el) {
  if (el.id === 'hero') return 0;
  const pinned = el.id === 'features' || el.id === 'how';
  return el.getBoundingClientRect().top + scrollY - (pinned ? 0 : 80);
}

function initScroll(motion) {
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const go = (el, immediate) => {
    const y = targetY(el);
    if (lenis) lenis.scrollTo(y, { immediate: !!immediate });
    else window.scrollTo({ top: y, behavior: immediate || !motion ? 'auto' : 'smooth' });
  };
  document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach((a) => a.addEventListener('click', (e) => {
    const el = document.querySelector(a.getAttribute('href'));
    if (!el) return;
    e.preventDefault();
    go(el);
    history.replaceState(null, '', a.getAttribute('href'));
  }));
  addEventListener('load', () => {
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    const h = location.hash;
    if (h && h !== '#privacy') {
      const el = document.querySelector(h);
      if (el) requestAnimationFrame(() => go(el, true));
    }
  });
}

// ---------------------------------------------------------------------------
export function initStory() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = !reduce && !!(window.gsap && window.ScrollTrigger);
  if (!motion) document.documentElement.classList.add('no-motion');
  else gsap.registerPlugin(ScrollTrigger);
  if ('scrollRestoration' in history && location.hash) history.scrollRestoration = 'manual';

  initHero(motion);
  initStatement(motion);
  initWheel(motion);
  initHow(motion);
  initExtras(motion);
  initDemo(motion);
  initClosing();
  initScroll(motion);
}
