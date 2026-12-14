// Pure-JS Offline QR Generator (EC Level M)
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(function initTables() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    EXP[i + 255] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
})();

function gfMul(a, b) {
  return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
}

function rsGen(len) {
  let p = [1];
  for (let i = 0; i < len; i++) {
    const n = new Array(p.length + 1).fill(0);
    const r = EXP[i];
    for (let j = 0; j < p.length; j++) {
      n[j] ^= p[j];
      n[j + 1] ^= gfMul(p[j], r);
    }
    p = n;
  }
  return p;
}

function rsRem(data, len) {
  const g = rsGen(len);
  const rem = new Uint8Array(data.length + len);
  for (let i = 0; i < data.length; i++) rem[i] = data[i];
  for (let i = 0; i < data.length; i++) {
    const f = rem[i];
    if (f !== 0) {
      for (let j = 0; j < g.length; j++) rem[i + j] ^= gfMul(g[j], f);
    }
  }
  return rem.slice(data.length);
}

const VM = [
  null,
  [1, 26, 10, 1, 16, 0, 0],
  [2, 44, 16, 1, 28, 0, 0],
  [3, 70, 26, 1, 44, 0, 0],
  [4, 100, 18, 2, 32, 0, 0],
  [5, 134, 24, 2, 43, 0, 0],
  [6, 172, 16, 4, 27, 0, 0],
  [7, 196, 18, 4, 31, 0, 0],
  [8, 242, 22, 2, 38, 2, 39],
  [9, 292, 22, 3, 36, 2, 37],
  [10, 346, 26, 4, 43, 1, 44],
  [11, 404, 30, 1, 50, 4, 51],
  [12, 466, 22, 6, 36, 2, 37]
];

const AP = [
  null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
  [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58]
];

export function qrSvg(text) {
  const bytes = Array.from(new TextEncoder().encode(text));
  let ver = -1;
  for (let v = 1; v < VM.length; v++) {
    const dcw = VM[v][3] * VM[v][4] + VM[v][5] * VM[v][6];
    if (bytes.length <= Math.floor((dcw * 8 - (v <= 9 ? 12 : 20)) / 8)) {
      ver = v;
      break;
    }
  }
  if (ver < 0) return '';
  const sp = VM[ver];
  const ec = sp[2], g1B = sp[3], g1D = sp[4], g2B = sp[5], g2D = sp[6];
  const dcw = g1B * g1D + g2B * g2D;
  const bits = [];
  function pb(val, l) {
    for (let i = l - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  }
  pb(4, 4);
  pb(bytes.length, ver <= 9 ? 8 : 16);
  for (let i = 0; i < bytes.length; i++) pb(bytes[i], 8);
  pb(0, Math.min(4, dcw * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const db = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let k = 0; k < 8; k++) b = (b << 1) | bits[i + k];
    db.push(b);
  }
  const pad = [0xec, 0x11];
  let pi = 0;
  while (db.length < dcw) {
    db.push(pad[pi & 1]);
    pi++;
  }
  const dBlks = [], eBlks = [];
  let off = 0;
  for (let i = 0; i < g1B; i++) {
    const bl = db.slice(off, off + g1D);
    off += g1D;
    dBlks.push(bl);
    eBlks.push(rsRem(bl, ec));
  }
  for (let i = 0; i < g2B; i++) {
    const b2 = db.slice(off, off + g2D);
    off += g2D;
    dBlks.push(b2);
    eBlks.push(rsRem(b2, ec));
  }
  const cw = [];
  const maxD = Math.max(g1D, g2D);
  for (let c = 0; c < maxD; c++) {
    for (let r = 0; r < dBlks.length; r++) {
      if (c < dBlks[r].length) cw.push(dBlks[r][c]);
    }
  }
  for (let c = 0; c < ec; c++) {
    for (let r = 0; r < eBlks.length; r++) cw.push(eBlks[r][c]);
  }
  const sz = ver * 4 + 17;
  const grid = new Int8Array(sz * sz);
  const res = new Uint8Array(sz * sz);
  function sf(r, c, d) {
    grid[r * sz + c] = d ? 1 : 0;
    res[r * sz + c] = 1;
  }
  function pf(r0, c0) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || r >= sz || c < 0 || c >= sz) continue;
        sf(
          r,
          c,
          !(dr === -1 || dr === 7 || dc === -1 || dc === 7) &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4))
        );
      }
    }
  }
  pf(0, 0);
  pf(0, sz - 7);
  pf(sz - 7, 0);
  const pos = AP[ver];
  for (let i = 0; i < pos.length; i++) {
    for (let j = 0; j < pos.length; j++) {
      const ar = pos[i], ac = pos[j];
      if (res[ar * sz + ac]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          sf(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }
  for (let k = 8; k < sz - 8; k++) {
    if (!res[6 * sz + k]) sf(6, k, k % 2 === 0);
    if (!res[k * sz + 6]) sf(k, 6, k % 2 === 0);
  }
  sf(sz - 8, 8, true);
  for (let k = 0; k <= 8; k++) {
    if (k !== 6) {
      res[8 * sz + k] = 1;
      res[k * sz + 8] = 1;
    }
  }
  for (let k = 1; k <= 7; k++) res[(sz - k) * sz + 8] = 1;
  for (let k = 1; k <= 8; k++) res[8 * sz + (sz - k)] = 1;
  if (ver >= 7) {
    let rem = ver << 12;
    for (let i = 17; i >= 12; i--) if ((rem >>> i) & 1) rem ^= (0x1f25 << (i - 12));
    const vb = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bt = (vb >>> i) & 1;
      const a = sz - 11 + (i % 3);
      const b = Math.floor(i / 3);
      sf(a, b, bt === 1);
      sf(b, a, bt === 1);
    }
  }
  let bi = 0;
  const tb = cw.length * 8;
  let up = true;
  for (let col = sz - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let st = 0; st < sz; st++) {
      const r = up ? (sz - 1 - st) : st;
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx, idx = r * sz + c;
        if (!res[idx]) {
          grid[idx] = bi < tb ? ((cw[bi >>> 3] >>> (7 - (bi & 7))) & 1) : 0;
          bi++;
        }
      }
    }
    up = !up;
  }
  let best = null, bestS = Infinity;
  for (let m = 0; m < 8; m++) {
    const g = new Int8Array(grid);
    for (let r = 0; r < sz; r++) {
      for (let c = 0; c < sz; c++) {
        const id = r * sz + c;
        if (!res[id]) {
          const fl = m === 0 ? ((r + c) & 1) === 0
            : m === 1 ? (r & 1) === 0
            : m === 2 ? (c % 3) === 0
            : m === 3 ? ((r + c) % 3) === 0
            : m === 4 ? (((r >> 1) + Math.floor(c / 3)) & 1) === 0
            : m === 5 ? ((r * c) % 2) + ((r * c) % 3) === 0
            : m === 6 ? ((((r * c) % 2) + ((r * c) % 3)) & 1) === 0
            : ((((r + c) & 1) + ((r * c) % 3)) & 1) === 0;
          if (fl) g[id] ^= 1;
        }
      }
    }
    let rm = (m & 7) << 10;
    for (let i = 14; i >= 10; i--) if ((rm >>> i) & 1) rm ^= (0x537 << (i - 10));
    const fmt = (((m & 7) << 10) | rm) ^ 0x5412;
    const tc = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
    for (let i = 0; i < 15; i++) {
      const bt = (fmt >>> (14 - i)) & 1, p = tc[i];
      g[p[0] * sz + p[1]] = bt;
      if (i < 7) g[(sz - 1 - i) * sz + 8] = bt;
      else g[8 * sz + (sz - 15 + i)] = bt;
    }
    let sc = 0;
    for (let r = 0; r < sz - 1; r++) {
      for (let c = 0; c < sz - 1; c++) {
        const v = g[r * sz + c];
        if (v === g[r * sz + c + 1] && v === g[(r + 1) * sz + c] && v === g[(r + 1) * sz + c + 1]) sc += 3;
      }
    }
    if (sc < bestS) {
      bestS = sc;
      best = g;
    }
  }
  const mg = 4, dm = sz + mg * 2, pts = [];
  for (let r = 0; r < sz; r++) {
    for (let c = 0; c < sz; c++) {
      if (best[r * sz + c]) pts.push('M' + (c + mg) + ',' + (r + mg) + 'h1v1h-1z');
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + dm + ' ' + dm + '"><rect width="' + dm + '" height="' + dm + '" fill="#FFFFFF"/><path d="' + pts.join('') + '" fill="#0A0C10"/></svg>';
}
