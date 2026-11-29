const { ipcRenderer } = require('electron');
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let W = innerWidth, H = innerHeight, floorY = H - 48, talkOn = true, bubble = null;
function resize() { const d = devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', resize); resize();

const pick = a => a[Math.floor(Math.random() * a.length)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const G = 2400;
const L = { thigh: 24, shin: 24, torso: 32, ua: 18, fa: 18, hr: 12 };

// ---------- new features: goal, trashcan, gore ----------
const GOAL_W = 60, GOAL_H = 40;
const CAN_W = 28, CAN_H = 44;
const BLOOD_MAX = 200;

// ---------- skins ----------
const SKINS = [
  { id: 'default', name: 'Classic', body: '#ffffff', out: '#1c1c22', head: '#ffffff', face: '#1c1c22' },
  { id: 'paper', name: 'Paper', body: '#f5f0e1', out: '#8b7d6b', head: '#f5f0e1', face: '#4a4036' },
  { id: 'charcoal', name: 'Charcoal', body: '#3a3a4a', out: '#1a1a25', head: '#3a3a4a', face: '#1a1a25' },
  { id: 'crimson', name: 'Crimson', body: '#dc2626', out: '#7f1d1d', head: '#dc2626', face: '#450a0a' },
  { id: 'ruby', name: 'Ruby', body: '#e11d48', out: '#881337', head: '#e11d48', face: '#4c0519' },
  { id: 'coral', name: 'Coral', body: '#f97316', out: '#9a3412', head: '#f97316', face: '#431407' },
  { id: 'amber', name: 'Amber', body: '#f59e0b', out: '#92400e', head: '#f59e0b', face: '#451a03' },
  { id: 'gold', name: 'Gold', body: '#eab308', out: '#854d0e', head: '#eab308', face: '#422006' },
  { id: 'lime', name: 'Lime', body: '#84cc16', out: '#3f6212', head: '#84cc16', face: '#1f2d09' },
  { id: 'emerald', name: 'Emerald', body: '#10b981', out: '#065f46', head: '#10b981', face: '#022c22' },
  { id: 'teal', name: 'Teal', body: '#14b8a6', out: '#134e4a', head: '#14b8a6', face: '#042f2e' },
  { id: 'cyan', name: 'Cyan', body: '#06b6d4', out: '#164e63', head: '#06b6d4', face: '#083344' },
  { id: 'sky', name: 'Sky', body: '#0ea5e9', out: '#075985', head: '#0ea5e9', face: '#0c2d48' },
  { id: 'blue', name: 'Blue', body: '#3b82f6', out: '#1e3a5f', head: '#3b82f6', face: '#0f172a' },
  { id: 'indigo', name: 'Indigo', body: '#6366f1', out: '#312e81', head: '#6366f1', face: '#1e1b4b' },
  { id: 'violet', name: 'Violet', body: '#8b5cf6', out: '#4c1d95', head: '#8b5cf6', face: '#2e1065' },
  { id: 'purple', name: 'Purple', body: '#a855f7', out: '#581c87', head: '#a855f7', face: '#3b0764' },
  { id: 'fuchsia', name: 'Fuchsia', body: '#d946ef', out: '#86198f', head: '#d946ef', face: '#4a044e' },
  { id: 'pink', name: 'Pink', body: '#ec4899', out: '#9d174d', head: '#ec4899', face: '#500724' },
  { id: 'rose', name: 'Rose', body: '#f43f5e', out: '#9f1239', head: '#f43f5e', face: '#4c0519' },
  { id: 'lavender', name: 'Lavender', body: '#c7b8ff', out: '#5b52a3', head: '#c7b8ff', face: '#2a245e' },
  { id: 'mint', name: 'Mint', body: '#a7f3d0', out: '#166534', head: '#a7f3d0', face: '#052e16' },
  { id: 'peach', name: 'Peach', body: '#ffdbc7', out: '#c47a4a', head: '#ffdbc7', face: '#5c3a1a' },
  { id: 'cream', name: 'Cream', body: '#fef9c3', out: '#854d0e', head: '#fef9c3', face: '#422006' },
  { id: 'slate', name: 'Slate', body: '#64748b', out: '#1e293b', head: '#64748b', face: '#0f172a' },
  { id: 'zinc', name: 'Zinc', body: '#a1a1aa', out: '#3f3f46', head: '#a1a1aa', face: '#18181b' },
  { id: 'stone', name: 'Stone', body: '#a8a29e', out: '#44403c', head: '#a8a29e', face: '#1c1917' },
  { id: 'neon-green', name: 'Neon Green', body: '#39ff14', out: '#0a3d00', head: '#39ff14', face: '#001a00' },
  { id: 'neon-pink', name: 'Neon Pink', body: '#ff10f0', out: '#5a0056', head: '#ff10f0', face: '#1a0018' },
  { id: 'neon-orange', name: 'Neon Orange', body: '#ff6e00', out: '#5c2a00', head: '#ff6e00', face: '#1f0d00' },
  { id: 'holographic', name: 'Holographic', body: '#ffffff', out: '#ff00ff', head: '#00ffff', face: '#ffff00' },
  { id: 'shadow', name: 'Shadow', body: '#1a1a2e', out: '#0f0f1a', head: '#1a1a2e', face: '#000000' },
  { id: 'copper', name: 'Copper', body: '#b87333', out: '#6b3d1a', head: '#b87333', face: '#3d1f0d' },
  { id: 'bronze', name: 'Bronze', body: '#cd7f32', out: '#6b4423', head: '#cd7f32', face: '#3d2211' },
  { id: 'silver', name: 'Silver', body: '#c0c0c0', out: '#696969', head: '#c0c0c0', face: '#363636' },
  { id: 'obsidian', name: 'Obsidian', body: '#0d0d0d', out: '#000000', head: '#0d0d0d', face: '#ffffff' },
];

// ---------- accessories ----------
const ACC_GROUPS = {
  glasses: [
    { id: 'none', label: 'No glasses' },
    { id: 'rounded', label: 'Rounded glasses' },
    { id: 'square', label: 'Square glasses' },
    { id: 'sunglasses', label: 'Sunglasses' },
    { id: 'aviator', label: 'Aviator glasses' },
    { id: 'cat-eye', label: 'Cat-eye glasses' },
  ],
  hat: [
    { id: 'none', label: 'No hat' },
    { id: 'top-hat', label: 'Top hat' },
    { id: 'beanie', label: 'Beanie' },
    { id: 'cap', label: 'Baseball cap' },
    { id: 'crown', label: 'Crown' },
    { id: 'hoodie', label: 'Hoodie hood' },
    { id: 'wizard', label: 'Wizard hat' },
  ],  earrings: [
    { id: 'none', label: 'No earrings' },
    { id: 'studs', label: 'Stud earrings' },
    { id: 'hoops', label: 'Hoop earrings' },
    { id: 'dangle', label: 'Dangle earrings' },
  ],
};
const ACC_SINGLE = [
  { id: 'bowtie', label: 'Bow tie' },
  { id: 'mustache', label: 'Mustache' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'earbuds', label: 'Earbuds' },
  { id: 'glassesChain', label: 'Glasses chain' },
  { id: 'scarf', label: 'Scarf' },
  { id: 'necklace', label: 'Necklace' },
  { id: 'beard', label: 'Beard' },
  { id: 'freckles', label: 'Freckles' },
  { id: 'blush', label: 'Blush' },
  { id: 'faceMask', label: 'Face mask' },
];

function loadPrefs() {
  try {
    const s = localStorage.getItem('sb_skin');
    if (s && SKINS.find(k => k.id === s)) S.skin = s;
    const a = localStorage.getItem('sb_acc');
    if (a) {
      const p = JSON.parse(a);
      for (const k in p) S.acc[k] = p[k];
      // migrate the old broken "hats" key
      if (p.hats && !p.hat) S.acc.hat = p.hats;
      delete S.acc.hats;
    }
    const g = localStorage.getItem('sb_gore');
    if (g !== null) S.gore = g === 'true';
  } catch (e) {}
}
function savePrefs() {
  try {
    localStorage.setItem('sb_skin', S.skin);
    localStorage.setItem('sb_acc', JSON.stringify(S.acc));
    localStorage.setItem('sb_gore', S.gore);
  } catch (e) {}
}

const CHAT = ["psst... hello?", "what are you working on?", "drink some water!", "stretch your back!", "I live here now", "nice cursor you got there", "don't mind me ✨", "you should take a break", "you're doing great!", "so many tabs...", "*hums quietly*", "still here!", "posture check!"];
const SCARED = ["WHOA!", "AAAH!", "too fast!!", "eek!"];
const CHASE = ["come here!", "I'll get it!", "mine!", "wait for me!"];
const CAUGHT = ["Got it!", "Gotcha!", "Caught you!"];
const POKE = ["poke poke", "hehe", "boop", "what's this?"];
const BYE = ["bye cursor!", "see ya", "ok ok, I'll stop"];

// ---------- cursor ----------
const cur = { x: W / 2, y: H / 2, speed: 0, idleT: 0, vx: 0, vy: 0 };
let lastMsg = performance.now();
ipcRenderer.on('cursor', (e, p) => {
  const now = performance.now(), dt = Math.max(0.001, (now - lastMsg) / 1000); lastMsg = now;
  const dist = Math.hypot(p.x - cur.x, p.y - cur.y);
  cur.speed += (dist / dt - cur.speed) * 0.25;
  if (dist > 2) cur.idleT = 0;
  cur.vx += ((p.x - cur.x) / dt - cur.vx) * 0.3; cur.vy += ((p.y - cur.y) / dt - cur.vy) * 0.3;
  cur.x = p.x; cur.y = p.y;
});
ipcRenderer.on('config', (e, c) => { if (c.floorY != null) floorY = c.floorY; if (c.talk != null) { talkOn = c.talk; if (!talkOn) bubble = null; } });
ipcRenderer.on('welcome', () => { S.rag = null; S.x = clamp(cur.x, 60, W - 60); S.y = -80; S.vy = 0; setState('idle'); setTimeout(() => say("I'm back!", 2), 900); });


// ---------- ragdoll (used while grabbed / thrown) ----------
const NAMES = ['head', 'sh', 'hip', 'elF', 'haF', 'elB', 'haB', 'knF', 'ftF', 'knB', 'ftB'];
const IDX = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const CONS = [['head', 'sh', 17, 1], ['sh', 'hip', 32, 1], ['sh', 'elF', 18, 1], ['elF', 'haF', 18, 1], ['sh', 'elB', 18, 1], ['elB', 'haB', 18, 1],
  ['hip', 'knF', 24, 1], ['knF', 'ftF', 24, 1], ['hip', 'knB', 24, 1], ['knB', 'ftB', 24, 1], ['head', 'hip', 49, 0.25]].map(([a, b, l, k]) => [IDX[a], IDX[b], l, k]);
const SEGS = [[0, 1], [1, 2], [1, 3], [3, 4], [1, 5], [5, 6], [2, 7], [7, 8], [2, 9], [9, 10]];
const GRAB = ["put me down!", "wheee!", "hey!!", "I'm flying!", "hehe that tickles", "whoaaa"];

function distSeg(px, py, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l2, 0, 1);
  return Math.hypot(px - (a[0] + dx * t), py - (a[1] + dy * t));
}
// returns index of the body point nearest to where you clicked, or null
function hitTest(x, y) {
  const P = S.P; if (!P) return null;
  if (Math.hypot(x - P[0][0], y - P[0][1]) < L.hr + 6) return 0;
  let best = null, bd = 13;
  for (const [a, b] of SEGS) {
    const d = distSeg(x, y, P[a], P[b]);
    if (d < bd) { bd = d; best = Math.hypot(x - P[a][0], y - P[a][1]) < Math.hypot(x - P[b][0], y - P[b][1]) ? a : b; }
  }
  return best;
}
function grab(i, x, y) {
  if (!S.rag || S.rag.rec) S.rag = { p: S.P.map(q => ({ x: q[0], y: q[1], ox: q[0], oy: q[1] })), held: null, free: 0, t: 0, said: false, rec: null };
  const R = S.rag, p = R.p[i];
  R.held = i; R.off = { x: p.x - x, y: p.y - y }; R.pin = { x: p.x, y: p.y }; R.t = 0; R.said = false;
  S.vx = 0; S.cool = 4; cur.idleT = 0; say(pick(GRAB), 1.6);
}
function release() {
  const R = S.rag;
  if (R && R.held != null) {
    // cursor velocity is in px/sec, so it can be compared against real impact speeds
    R.releaseVel = { x: cur.vx, y: cur.vy };
    R.releaseT = 0;
    R.impactDone = false;
    R.smashCool = 0;
    R.held = null;
    R.free = 0;
    cur.idleT = 0;
  }
}

// gore tuning (px/sec)
const SMASH_SPEED = 2400;  // splat + blood
const LIMB_SPEED = 3600;   // tears limbs
const DRAG_SMASH = 2200;   // dragging him into an edge
const DRAG_LIMB = 3200;    // rips something off

// find a body point pressed against a screen edge, moving into it
function wallHit(R, vx, vy) {
  for (const p of R.p) {
    if (p.x <= 10 && vx < -60) return { x: p.x, y: p.y, axis: 'x' };
    if (p.x >= W - 10 && vx > 60) return { x: p.x, y: p.y, axis: 'x' };
    if (p.y <= 10 && vy < -60) return { x: p.x, y: p.y, axis: 'y' };
    if (p.y >= floorY - 1.5 && vy > 60) return { x: p.x, y: p.y, axis: 'y' };
  }
  return null;
}

// flip the ragdoll's velocity on one axis so he rebounds off the wall
function bounceRag(R, axis, k) {
  for (const p of R.p) {
    if (axis === 'x') { const v = p.x - p.ox; p.ox = p.x + v * k; }
    else { const v = p.y - p.oy; p.oy = p.y + v * k; }
  }
}

function tearLimbByName(name, R) {
  if (!name || !S.limbs[name]) return false;
  S.limbs[name] = false;
  const idx = name === 'armL' ? 4 : name === 'armR' ? 6 : name === 'legL' ? 8 : name === 'legR' ? 10 : -1;
  if (R && idx >= 0 && R.p[idx]) spawnBlood(R.p[idx].x, R.p[idx].y, 18 + Math.random() * 14);
  return true;
}

// a severed head keeps flying and rolling around
function detachHead(R) {
  if (!S.limbs.head) return;
  S.limbs.head = false;
  const hip = R.p[IDX.hip];
  const v = R.releaseVel || { x: 0, y: 0 };
  S.headFly = { x: R.p[0].x, y: R.p[0].y, vx: v.x * 0.55 + (Math.random() - 0.5) * 300, vy: v.y * 0.4 - 320, rot: 0, rotV: (Math.random() - 0.5) * 16, life: 0 };
  spawnBlood(R.p[0].x, R.p[0].y, 30);
  spawnBlood(hip.x, hip.y - 22, 20);
}

function limbName(idx) {
  if (idx === 3 || idx === 4) return 'armL';
  if (idx === 5 || idx === 6) return 'armR';
  if (idx === 7 || idx === 8) return 'legL';
  if (idx === 9 || idx === 10) return 'legR';
  return null;
}
function tearLimb(idx, mx, my) {
  const name = limbName(idx);
  if (!name || !S.limbs[name]) return;
  S.limbs[name] = false;
  setState('gore');
  const P = S.P || S.rag?.p?.map(p => [p.x, p.y]);
  if (!P) return;
  const pt = P[idx];
  if (!pt) return;
  spawnBlood(pt[0], pt[1], 25 + Math.random() * 15);
  // also tear connected joint if it's the far joint
  if (idx === 4 || idx === 6 || idx === 8 || idx === 10) {
    const parent = idx === 4 ? 3 : idx === 6 ? 5 : idx === 8 ? 7 : 9;
    const pname = limbName(parent);
    if (pname && S.limbs[pname] && Math.random() < 0.3) {
      S.limbs[pname] = false;
      const ppt = P[parent];
      if (ppt) spawnBlood(ppt[0], ppt[1], 15 + Math.random() * 10);
    }
  }
}
// dead = no head, or any leg gone. A dead stickman never gets back up.
function isDead() { return !S.limbs.head || !S.limbs.legL || !S.limbs.legR; }

function spawnBlood(x, y, count) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 80 + Math.random() * 220;
    S.blood.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 50, life: 0, r: 1.5 + Math.random() * 2, col: Math.random() < 0.7 ? '#8b0000' : '#5a0000' });
    if (S.blood.length > BLOOD_MAX) S.blood.shift();
  }
}

function stepRag(dt) {
  const R = S.rag; dt = Math.min(dt, 1 / 30); R.t += dt;
  const n = 4, h = dt / n, g = G * h * h, held = R.held;
  const tgt = held != null ? { x: cur.x + R.off.x, y: cur.y + R.off.y } : null;
  if (held != null) {
    for (const i of [4, 6, 8, 10, 7, 9]) { const p = R.p[i]; if (i !== held) p.x += Math.sin(S.time * 8 + i * 1.7) * 0.15; } // little wriggle
    if (R.t > 5 && !R.said) { R.said = true; say("ok this is kinda fun", 2.2); }

    // === CONTINUOUS WALL SMASH WHILE DRAGGING ===
    if (S.gore) {
      R.smashCool = Math.max(0, (R.smashCool || 0) - dt);
      const hit = wallHit(R, cur.vx, cur.vy);
      if (hit && cur.speed > DRAG_SMASH && R.smashCool <= 0) {
        R.smashCool = 0.2;
        const sp = cur.speed;
        spawnBlood(hit.x, hit.y, Math.min(26, 8 + Math.floor(sp / 110)));
        say(pick(["THUD!", "CRACK!", "OW!", "*squish*", "AGH!"]), 0.8);
        bounceRag(R, hit.axis, 0.25);
        if (sp > DRAG_LIMB && Math.random() < 0.3) {
          const pool = ['armL', 'armR', 'legL', 'legR'].filter(l => S.limbs[l]);
          if (pool.length) {
            const limb = pick(pool);
            tearLimbByName(limb, R);
            say(pick(["*snap*", "my " + limb.replace(/([A-Z])/, ' $1').toLowerCase() + "!", "AGH!"]), 1);
          }
        }
      }
    }
  }
  for (let s = 1; s <= n; s++) {
    for (let i = 0; i < R.p.length; i++) {
      if (i === held) continue; const p = R.p[i];
      let vx = (p.x - p.ox) * 0.992, vy = (p.y - p.oy) * 0.992; const sp = Math.hypot(vx, vy); if (sp > 50) { vx *= 50 / sp; vy *= 50 / sp; }
      p.ox = p.x; p.oy = p.y; p.x += vx; p.y += vy + g;
    }
    if (held != null) { const p = R.p[held]; p.ox = p.x; p.oy = p.y; p.x = lerp(R.pin.x, tgt.x, s / n); p.y = lerp(R.pin.y, tgt.y, s / n); }
    for (let it = 0; it < 8; it++) for (const [ia, ib, len, st] of CONS) {
      const A = R.p[ia], B = R.p[ib]; const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.0001;
      const wa = ia === held ? 0 : 1, wb = ib === held ? 0 : 1, sm = wa + wb; if (!sm) continue;
      const c = (d - len) / d * st / sm; A.x += dx * c * wa; A.y += dy * c * wa; B.x -= dx * c * wb; B.y -= dy * c * wb;
    }
    for (let i = 0; i < R.p.length; i++) {
      if (i === held) continue; const p = R.p[i];
      if (p.y > floorY) { const vy = p.y - p.oy; p.y = floorY; p.oy = p.y + vy * 0.15; p.ox = p.x - (p.x - p.ox) * 0.6; }
      if (p.x < 8) p.x = 8; if (p.x > W - 8) p.x = W - 8;
    }
  }
  if (held != null) R.pin = { x: tgt.x, y: tgt.y }; else {
    R.free += dt;

    // === FLING IMPACT: he hits an edge at speed ===
    if (S.gore && R.releaseVel && !R.impactDone) {
      R.releaseT += dt;
      const v = R.releaseVel;
      const speed = Math.hypot(v.x, v.y);
      const hit = wallHit(R, v.x, v.y);

      if (hit) {
        R.impactDone = true;
        if (speed > SMASH_SPEED) {
          const sev = clamp((speed - SMASH_SPEED) / SMASH_SPEED, 0, 1);
          spawnBlood(hit.x, hit.y, Math.min(70, 20 + Math.floor(sev * 50)));
          say(pick(["SPLAT!", "CRUNCH!", "OH NO!", "*wet impact*"]), 1.2);
          for (const limb of ['armL', 'armR', 'legL', 'legR']) {
            if (S.limbs[limb] && Math.random() < 0.2 + sev * 0.7) tearLimbByName(limb, R);
          }
          if (speed > LIMB_SPEED && Math.random() < 0.25 + sev * 0.5) {
            detachHead(R);
            say("*head pops off*", 1.5);
          }
          bounceRag(R, hit.axis, 0.35);
        } else if (speed > 1400) {
          spawnBlood(hit.x, hit.y, 7);
        }
      } else if (R.releaseT > 1.4) {
        R.releaseVel = null; // never hit anything
      }
    }

    let sp = 0; for (const p of R.p) sp += Math.hypot(p.x - p.ox, p.y - p.oy); sp /= R.p.length;
    if (!isDead() && ((R.free > 0.5 && R.p[IDX.hip].y > floorY - 30 && sp < 0.9) || R.free > 5)) {
      // get back up
      S.x = clamp(R.p[IDX.hip].x, 40, W - 40); S.y = floorY; S.vy = 0; S.vx = 0; S.grounded = true;
      for (const k in K) K[k] = 0;
      setState('idle'); S.cool = 3; S.chatT = 8; say("oof!", 1.6);
      R.rec = { t: 0, snap: R.p.map(p => [p.x, p.y]) };
    }
  }
}
addEventListener('mousedown', e => { if (settingsOpen) return; if (e.button !== 0) return; const i = hitTest(e.clientX, e.clientY); if (i != null) grab(i, e.clientX, e.clientY); });
addEventListener('mouseup', e => { if (e.button === 0) release(); });
addEventListener('contextmenu', e => {
  e.preventDefault();
  if (settingsOpen) { closeSettings(); return; }
  const i = hitTest(e.clientX, e.clientY);
  if (i != null) {
    if (S.gore && i !== 0 && i !== 1 && i !== 2) { // not head, shoulder, hip
      tearLimb(i, e.clientX, e.clientY);
    } else {
      openSettings();
    }
  } else if (isDead()) {
    openSettings(); // no head to click, so anywhere opens the menu
  }
});
addEventListener('blur', release);

// ---------- settings panel (right-click on StickBuddy) ----------
let settingsOpen = false;
const settingsEl = document.getElementById('settings');
const swatchesEl = document.getElementById('swatches');
const accsEl = document.getElementById('accs');

function renderSettings() {
  swatchesEl.innerHTML = '';
  for (const sk of SKINS) {
    const el = document.createElement('div');
    el.className = 'swatch' + (S.skin === sk.id ? ' active' : '');
    el.style.backgroundColor = sk.body;
    el.style.borderColor = sk.out;
    el.title = sk.name;
    el.onclick = () => { S.skin = sk.id; savePrefs(); renderSettings(); };
    swatchesEl.appendChild(el);
  }
  accsEl.innerHTML = '';
  for (const group of Object.keys(ACC_GROUPS)) {
    const lab = document.createElement('div');
    lab.className = 'grouplabel';
    lab.textContent = group.charAt(0).toUpperCase() + group.slice(1);
    accsEl.appendChild(lab);
    for (const ac of ACC_GROUPS[group]) {
      const btn = document.createElement('button');
      btn.className = 'accbtn' + (S.acc[group] === ac.id ? ' active' : '');
      btn.innerHTML = '<span class="kind">' + ac.label + '</span>';
      btn.onclick = () => { S.acc[group] = ac.id; savePrefs(); renderSettings(); };
      accsEl.appendChild(btn);
    }
  }
  for (const ac of ACC_SINGLE) {
    const btn = document.createElement('button');
    btn.className = 'accbtn' + (S.acc[ac.id] ? ' active' : '');
    btn.innerHTML = '<span class="kind">' + ac.label + '</span><span class="hint">' + (S.acc[ac.id] ? 'on' : 'off') + '</span>';
    btn.onclick = () => { S.acc[ac.id] = !S.acc[ac.id]; savePrefs(); renderSettings(); };
    accsEl.appendChild(btn);
  }
  // gore toggle
  const glab = document.createElement('div');
  glab.className = 'grouplabel';
  glab.textContent = 'Features';
  accsEl.appendChild(glab);
  const gbtn = document.createElement('button');
  gbtn.className = 'accbtn' + (S.gore ? ' active' : '');
  gbtn.innerHTML = '<span class="kind">Gore mode</span><span class="hint">' + (S.gore ? 'on' : 'off') + '</span>';
  gbtn.onclick = () => {
    S.gore = !S.gore;
    if (!S.gore) {
      S.limbs = { head: true, torso: true, armL: true, armR: true, legL: true, legR: true };
      S.blood = []; S.headFly = null;
    }
    savePrefs(); renderSettings();
  };
  accsEl.appendChild(gbtn);

  const gnote = document.createElement('div');
  gnote.className = 'grouplabel';
  gnote.style.textTransform = 'none';
  gnote.style.letterSpacing = '0';
  gnote.style.lineHeight = '1.5';
  gnote.style.marginTop = '2px';
  gnote.textContent = S.gore
    ? 'Right-click an arm or leg to rip it off. Grab him and fling him hard into a screen edge to smash him. Right-click his head to reopen this menu.'
    : 'Adds blood, torn limbs and wall smashes.';
  accsEl.appendChild(gnote);
}
function openSettings() {
  settingsOpen = true;
  settingsEl.classList.add('open');
  renderSettings();
  ipcRenderer.send('settings', true);
  cv.style.cursor = 'default';
}
function closeSettings() {
  settingsOpen = false;
  settingsEl.classList.remove('open');
  ipcRenderer.send('settings', false);
}
document.getElementById('closeSettings').onclick = closeSettings;
settingsEl.onclick = e => { if (e.target === settingsEl) closeSettings(); };
let hovering = false, cursorStyle = 'default';

// ---------- stickman ----------
const S = { x: W / 2, y: -100, vy: 0, vx: 0, face: 1, state: 'idle', t: 0, dur: 3, time: 0, phase: 0, tx: 0, lean: 0, crouch: 0, windup: 0, jumpV: 0, grounded: false,
  cool: 0, jumpCool: 0, chatT: 6, blinkT: 2, blinkNow: 0, tries: 0, hopped: false, sh: { x: W / 2, y: 0 }, hand: { x: 0, y: 0 }, rag: null, P: null, spin: 0, spinRate: 0, spinDir: 1, flipStarted: false, kickT: 0, kickCool: 0, kicked: false, ball: null, notes: [], asked: false, hoverT: 0, lastHoverSay: -999,
  // new features
  goal: null, goalScored: false, siuuT: 0,
  trashcan: null, paper: null, kobeT: 0,
  gore: false, blood: [], limbs: { head: true, torso: true, armL: true, armR: true, legL: true, legR: true }, headFly: null,
  skin: 'default', acc: { glasses: 'none', hat: 'none', earrings: 'none', bowtie: false, mustache: false, headphones: false, earbuds: false, glassesChain: false, scarf: false, necklace: false, beard: false, freckles: false, blush: false, faceMask: false } };
const K = { sit: 0, reach: 0, wave: 0, dance: 0, scared: 0, air: 0, sleep: 0, type: 0, read: 0, jack: 0 };
loadPrefs();
setTimeout(() => say("hi! I live here now 👋", 3), 1500);

function say(t, d = 2.4) { if (!talkOn) return; bubble = { text: t, age: 0, dur: d + t.length * 0.045 }; }
function jump(h) { if (!S.grounded || S.windup > 0) return; S.windup = 0.12; S.jumpV = -Math.sqrt(2 * G * Math.min(h, 380)); }

function setState(s) {
  if (isDead() && s !== 'gore') return;
  S.state = s; S.t = 0;
  if (s === 'idle') S.dur = 2 + Math.random() * 4;
  if (s === 'walk') S.tx = clamp(S.x + (Math.random() - 0.5) * 900, 60, W - 60);
  if (s === 'sit') S.dur = 6 + Math.random() * 6;
  if (s === 'dance') { S.dur = 4 + Math.random() * 3; say("♪ ♫ ♪", 2.5); }
  if (s === 'wave') say(pick(["hi!", "hey you!", "hello~"]), 1.8);
  if (s === 'chase') { S.tries = 0; }
  if (s === 'happy') S.hopped = false;
  if (s === 'sleep') say("zzz...", 2.5);
  if (s === 'type') { S.dur = 12; say(pick(["tap tap tap", "*typing furiously*", "just checking my emails"]), 2.2); }
  if (s === 'read') { S.dur = 10; say(pick(["shh, reading", "this book is good", "chapter 12..."]), 2.2); }
  if (s === 'jacks') { S.dur = 5; say("one! two! three!", 2.2); }
  if (s === 'flip') { S.flipStarted = false; say(pick(["watch this!", "check this out!"]), 1.4); }
  if (s === 'ball') { S.ball = { x: clamp(S.x + (Math.random() < 0.5 ? -1 : 1) * (200 + Math.random() * 300), 40, W - 40), y: -30, vx: 0, vy: 0, r: 10, life: 0, rot: 0 }; say("a ball!!", 1.6); }
  if (s === 'goal') { S.siuuT = 1.8; S.goalScored = true; S.hopped = false; S.siuuTurned = false; say("SIUUU! ⚽", 2); }
  if (s === 'kobe') {
    S.kobeT = 2.6; S.hopped = false; S.kobeThrown = false;
    if (!S.trashcan) S.trashcan = { x: clamp(S.x + (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 140), CAN_W / 2 + 24, W - CAN_W / 2 - 24) };
    say("KOBE! 🏀", 1.8);
  }
  if (s === 'kobemade') { S.kobeT = 1.8; S.hopped = false; say(pick(["SWISH!", "nothing but net!", "KOBE! 🏀"]), 1.8); }
  if (s === 'gore') { say(pick(["ow!", "that hurt!", "my leg!", "why?!"]), 1.5); }
}
function doAct(a) { if (isDead()) return; if (S.rag && !S.rag.rec) return; if (a) setState(a); }
function pickNext() {
  if (isDead()) return;
  const near = Math.hypot(cur.x - S.x, cur.y - S.y) < 400;
  const opts = [['walk', 30], [near ? 'wave' : 'walk', 10], ['dance', 10], ['sit', 10], ['idle', 8], ['jacks', 7], ['flip', 6], ['read', 6], ['type', 4]];
  if (!S.ball) opts.push(['ball', 8]);
  if (!S.paper && Math.random() < 0.35) opts.push(['kobe', 5]);
  let r = Math.random() * opts.reduce((a, o) => a + o[1], 0);
  for (const [n, w] of opts) { if ((r -= w) < 0) return setState(n); }
  setState('idle');
}

function updateExtras(dt) {
  const b = S.ball;
  if (b) {
    b.life += dt; b.vy += G * 0.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx * dt / 10;
    if (b.y > floorY - b.r) { b.y = floorY - b.r; if (b.vy > 120) b.vy *= -0.72; else b.vy = 0; b.vx *= Math.pow(0.45, dt); }
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.8; }
    if (Math.hypot(cur.x - b.x, cur.y - b.y) < b.r + 14 && cur.speed > 700) { b.vx = clamp(cur.vx * 0.7, -1400, 1400); b.vy = clamp(cur.vy * 0.7, -1400, 1400) - 100; }
    if (b.life > 40 && S.state !== 'ball') S.ball = null;

    // goal detection
    if (S.goal && !S.goalScored && !b.scored) {
      const gx = S.goal.x, gy = floorY - GOAL_H;
      if (b.x > gx - GOAL_W/2 && b.x < gx + GOAL_W/2 && b.y > gy - b.r && b.y < gy + GOAL_H) {
        b.scored = true;
        setState('goal');
      }
    }
  }

  // spawn goal when ball appears
  if (b && !S.goal && S.state === 'ball') {
    S.goal = { x: clamp(S.x + (Math.random() < 0.5 ? -1 : 1) * (250 + Math.random() * 200), GOAL_W/2 + 20, W - GOAL_W/2 - 20) };
  }
  // clear goal when ball ends
  if (!b && S.goal) S.goal = null;

  if (S.kickT > 0) {
    S.kickT -= dt;
    if (!S.kicked && S.kickT < 0.15) { S.kicked = true; if (b && Math.abs(b.x - S.x) < 70 && b.y > floorY - 90) { b.vx = S.face * (420 + Math.random() * 300); b.vy = -(350 + Math.random() * 350); } }
  }

  // paper ball physics
  if (S.paper) {
    S.paper.life += dt; S.paper.vy += G * dt; S.paper.x += S.paper.vx * dt; S.paper.y += S.paper.vy * dt;
    if (S.paper.y > floorY - S.paper.r) { S.paper.y = floorY - S.paper.r; S.paper.vy *= -0.4; S.paper.vx *= 0.6; }
    if (S.trashcan) {
      const cx = S.trashcan.x, cy = floorY - CAN_H;
      // inside the can mouth and on the way down
      if (S.paper.vy > 0 &&
          S.paper.x > cx - CAN_W / 2 + 3 && S.paper.x < cx + CAN_W / 2 - 3 &&
          S.paper.y > cy + 1 && S.paper.y < cy + CAN_H - 2) {
        setState('kobemade');
        S.paper = null;
      }
    }
    if (S.paper && S.paper.life > 8) { S.paper = null; }
  }

  if (S.state === 'dance' && Math.random() < dt * 5) S.notes.push({ x: S.x + (Math.random() - 0.5) * 30, y: S.sh.y - 30, vx: (Math.random() - 0.5) * 30, vy: -50 - Math.random() * 30, life: 0, ch: pick(['♪', '♫']) });
  for (const n of S.notes) { n.life += dt; n.x += n.vx * dt; n.y += n.vy * dt; }
  S.notes = S.notes.filter(n => n.life < 1.6);
  if (S.spinRate && !S.grounded) S.spin += S.spinRate * S.spinDir * dt;

  // siuu celebration timer
  if (S.siuuT > 0) {
    S.siuuT -= dt;
    if (S.siuuT <= 0) { S.goalScored = false; setState('idle'); }
  }

  // kobe celebration timer
  if (S.kobeT > 0) {
    S.kobeT -= dt;
    if (S.kobeT <= 0) { S.trashcan = null; setState('idle'); }
  }

  // blood particles
  for (const bp of S.blood) {
    bp.life += dt; bp.vy += G * dt; bp.x += bp.vx * dt; bp.y += bp.vy * dt;
    if (bp.y > floorY) { bp.y = floorY; bp.vy *= -0.3; bp.vx *= 0.5; }
  }
  S.blood = S.blood.filter(bp => bp.life < 3);

  // severed head keeps flying / rolling
  if (S.headFly) {
    const h = S.headFly;
    h.life += dt; h.vy += G * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.rotV * dt;
    if (h.y > floorY - L.hr) {
      h.y = floorY - L.hr;
      if (h.vy > 60) spawnBlood(h.x, floorY - 4, 6);
      h.vy *= -0.42; h.vx *= 0.72; h.rotV *= 0.7;
      if (Math.abs(h.vy) < 50) h.vy = 0;
    }
    if (h.x < L.hr) { h.x = L.hr; h.vx = Math.abs(h.vx) * 0.6; h.rotV *= 0.8; }
    if (h.x > W - L.hr) { h.x = W - L.hr; h.vx = -Math.abs(h.vx) * 0.6; h.rotV *= 0.8; }
  }
}

function update(dt) {
  S.time += dt;
  S.blinkT -= dt; if (S.blinkT <= 0) { S.blinkT = 2 + Math.random() * 3; S.blinkNow = 0.12; } S.blinkNow -= dt;
  if (bubble) { bubble.age += dt; if (bubble.age > bubble.dur) bubble = null; }
  updateExtras(dt);
  if (isDead()) {
    // stay down permanently: rebuild the ragdoll if needed and never run the walk/AI loop
    if (!S.rag) S.rag = { p: S.P.map(q => ({ x: q[0], y: q[1], ox: q[0], oy: q[1] })), held: null, free: 0, t: 0, said: true, rec: null };
    else if (S.rag.rec) { S.rag.rec = null; S.rag.free = 0; S.rag.releaseVel = null; }
    stepRag(dt);
    return;
  }
  if (S.rag && !S.rag.rec) { stepRag(dt); return; }
  if (S.rag && S.rag.rec) { S.rag.rec.t += dt; if (S.rag.rec.t >= 0.45) { S.rag = null; S.crouch = 10; } }
  S.t += dt; cur.idleT += dt;
  S.cool = Math.max(0, S.cool - dt); S.jumpCool = Math.max(0, S.jumpCool - dt); S.kickCool = Math.max(0, S.kickCool - dt);

  // jump windup + physics
  if (S.windup > 0) { S.windup -= dt; if (S.windup <= 0) { S.vy = S.jumpV; S.y -= 2; S.grounded = false; if (S.state === 'flip') { S.spinRate = 2 * Math.PI / (2 * Math.abs(S.jumpV) / G) * 1.04; S.spinDir = -S.face; S.spin = 0; } } }
  S.vy += G * dt; S.y += S.vy * dt;
  if (S.y >= floorY) { if (!S.grounded && S.spinRate) { S.spin = 0; S.spinRate = 0; say("ta-da!", 1.6); } if (!S.grounded && S.vy > 250) S.crouch = Math.min(16, S.vy / 60); S.y = floorY; S.vy = 0; S.grounded = true; } else S.grounded = false;
  S.crouch += ((S.windup > 0 ? 14 : 0) - S.crouch) * Math.min(1, dt * (S.windup > 0 ? 25 : 12));

  let v = 0, sitT = 0, reachT = 0, waveT = 0, danceT = 0, scaredT = 0, sleepT = 0, typeT = 0, readT = 0, jackT = 0, faceTo = null;
  const sh = S.sh, dToCur = Math.hypot(cur.x - sh.x, cur.y - sh.y), st = S.state;
  const calm = ['idle', 'walk', 'sit', 'dance', 'wave', 'type', 'read', 'jacks'].includes(st);

  if (st === 'sleep') {
    if (cur.idleT < 0.2 && S.t > 1.5) { setState('idle'); say("huh?! I'm awake!", 2.2); jump(24); }
  } else if (calm) {
    if (cur.idleT > 40) setState('sleep');
    else if (S.cool <= 0 && cur.speed > 2200 && dToCur < 260 && cur.idleT < 0.3) { setState('scared'); say(pick(SCARED), 1.5); S.cool = 5; }
    else if (S.cool <= 0 && cur.idleT < 0.6 && dToCur > 110 && Math.random() < dt * 0.07) { setState('chase'); say(pick(CHASE), 1.8); }
  }

  switch (S.state) {
    case 'idle': faceTo = cur; if (S.t > S.dur) pickNext(); break;
    case 'walk': v = Math.sign(S.tx - S.x) * 90; if (Math.abs(S.tx - S.x) < 8 || S.t > 12) setState('idle'); break;
    case 'sit': sitT = 1; faceTo = cur; if (S.t > S.dur) setState('idle'); break;
    case 'sleep': sitT = 1; sleepT = 1; break;
    case 'dance': danceT = 1; if (S.t > S.dur) setState('idle'); break;
    case 'wave': waveT = 1; faceTo = cur; if (S.t > 2.4) setState('idle'); break;
    case 'type': sitT = 1; typeT = 1; if (S.t > S.dur) setState('idle'); break;
    case 'read': sitT = 1; readT = 1; if (S.t > S.dur) setState('idle'); break;
    case 'jacks': jackT = 1; if (S.t > S.dur) setState('idle'); break;
    case 'flip':
      if (!S.flipStarted && S.grounded) { S.flipStarted = true; jump(120); }
      if (S.flipStarted && S.grounded && S.windup <= 0 && S.t > 0.5) setState('idle');
      break;
    case 'ball': {
      const b = S.ball; if (!b) { setState('idle'); break; }
      const dx = b.x - S.x;
      v = Math.abs(dx) < 30 ? 0 : Math.sign(dx) * Math.min(360, Math.abs(dx) * 3 + 80);
      if (Math.abs(dx) < 60) S.face = Math.sign(dx) || S.face;
      if (Math.abs(dx) < 46 && b.y > floorY - 70 && S.kickCool <= 0 && S.grounded) { S.kickT = 0.3; S.kicked = false; S.kickCool = 0.9; S.face = Math.sign(dx) || S.face; v = 0; }
      if (S.t > 25) { say("good game!", 2); b.life = 41; setState('idle'); }
      break;
    }
    case 'scared': { const dir = S.x < 100 ? 1 : S.x > W - 100 ? -1 : (Math.sign(S.x - cur.x) || 1); v = dir * 420; scaredT = 1; if (S.t > 1.3) setState('idle'); break; }
    case 'chase': {
      const dx = cur.x - S.x, hgt = floorY - cur.y; faceTo = cur;
      v = Math.abs(dx) < 14 ? 0 : Math.sign(dx) * Math.min(380, Math.abs(dx) * 4 + 60);
      reachT = dToCur < 90 ? 1 : dToCur < 150 ? 0.6 : 0;
      if (Math.abs(dx) < 80 && hgt > 115 && S.grounded && S.jumpCool <= 0) {
        if (hgt > 440) { say("too high!", 1.8); setState('idle'); S.cool = 6; }
        else { jump(Math.max(30, hgt - 104)); S.jumpCool = 1; S.tries++; if (Math.random() < 0.5) say(pick(["hup!", "hyah!", "!!"]), 1); }
      }
      if (S.state === 'chase') {
        if (Math.hypot(S.hand.x - cur.x, S.hand.y - cur.y) < 22 || dToCur < 30) { setState('happy'); say(pick(CAUGHT), 1.8); }
        else if (S.t > 9 || S.tries > 4) { say("you're too fast!", 2); setState('idle'); S.cool = 6; }
      }
      break;
    }
    case 'happy':
      faceTo = cur; reachT = dToCur < 140 ? 1 : 0;
      if (!S.hopped && S.grounded && S.t > 0.05) { S.hopped = true; jump(34); }
      if (S.t > 1.2) setState(dToCur < 130 ? 'poke' : 'idle');
      break;
    case 'poke': {
      faceTo = cur; reachT = 1; const dx = cur.x - S.x; if (Math.abs(dx) > 40) v = Math.sign(dx) * 80;
      if (Math.random() < dt * 0.35) say(pick(POKE), 1.4);
      if (cur.speed > 2200) { setState('scared'); say(pick(SCARED), 1.4); S.cool = 5; }
      else if (dToCur > 150 || S.t > 10) { say(pick(BYE), 1.8); setState('idle'); S.cool = 4; }
      break;
    }
    case 'goal': {
      v = 0; faceTo = cur;
      if (S.t > 0.25 && S.grounded && !S.hopped) { S.hopped = true; jump(55); }
      if (S.t > 0.55 && !S.siuuTurned) { S.siuuTurned = true; S.face = -S.face; }
      break;
    }
    case 'kobe': {
      v = 0;
      if (S.trashcan) S.face = Math.sign(S.trashcan.x - S.x) || S.face;
      if (S.t > 0.2 && S.grounded && !S.hopped) { S.hopped = true; jump(50); }
      if (!S.kobeThrown && S.t > 0.38) {
        S.kobeThrown = true;
        const can = S.trashcan;
        if (can) {
          const sx = S.hand.x, sy = S.hand.y;
          const tx = can.x + (Math.random() - 0.5) * 6;
          const ty = floorY - CAN_H + 8;
          const T = 0.72; // flight time in seconds
          S.paper = { x: sx, y: sy, vx: (tx - sx) / T, vy: (ty - sy - 0.5 * G * T * T) / T, r: 6, rot: 0, life: 0 };
        }
      }
      break;
    }
    case 'kobemade': {
      v = 0; faceTo = cur;
      if (S.t > 0.15 && S.grounded && !S.hopped) { S.hopped = true; jump(45); }
      break;
    }
    case 'gore': {
      v = 0; scaredT = 1;
      if (S.t > 1.5) setState('idle');
      break;
    }
  }

  // "you there?" after a while of no mouse movement
  if (cur.idleT < 1) S.asked = false;
  if (cur.idleT > 20 && !S.asked && st !== 'sleep') { S.asked = true; say(pick(["you still there?", "hello? anyone?", "*waves at the empty screen*"]), 2.4); }
  // chatter
  S.chatT -= dt;
  if (S.chatT <= 0) { S.chatT = 10 + Math.random() * 16; if (['idle', 'walk', 'sit'].includes(S.state)) say(pick(CHAT)); else if (S.state === 'sleep') say("zzz...", 2); }

  // movement
  if (S.windup > 0) v = 0;
  S.vx += (v - S.vx) * Math.min(1, dt * (S.grounded ? 10 : 2.5));
  S.x += S.vx * dt;
  if (S.x < 28) { S.x = 28; S.vx = 0; } if (S.x > W - 28) { S.x = W - 28; S.vx = 0; }
  if (Math.abs(S.vx) > 30) S.face = Math.sign(S.vx); else if (faceTo && Math.abs(cur.x - S.x) > 40) S.face = Math.sign(cur.x - S.x);
  const kmove = Math.min(1, Math.abs(S.vx) / 320), stride = 12 + 14 * kmove;
  if (S.grounded) S.phase += Math.abs(S.vx) * dt / stride;
  S.lean += (clamp(S.vx / 420, -1, 1) * 0.45 - S.lean) * Math.min(1, dt * 10);

  const ap = (k, t, sp) => { K[k] += (t - K[k]) * Math.min(1, dt * sp); };
  ap('sit', sitT, 6); ap('reach', reachT, 10); ap('wave', waveT, 10); ap('dance', danceT, 8); ap('scared', scaredT, 12); ap('sleep', sleepT, 3); ap('air', S.grounded ? 0 : 1, 14); ap('type', typeT, 6); ap('read', readT, 6); ap('jack', jackT, 10);
}

// ---------- drawing ----------
function ik(ax, ay, tx, ty, l1, l2, px, py) {
  let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || 0.001; const maxd = l1 + l2 - 0.5;
  if (d > maxd) { tx = ax + dx / d * maxd; ty = ay + dy / d * maxd; d = maxd; dx = tx - ax; dy = ty - ay; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / d, uy = dy / d, mx = ax + ux * a, my = ay + uy * a;
  const k1 = [mx - uy * h, my + ux * h], k2 = [mx + uy * h, my - ux * h];
  const s1 = (k1[0] - mx) * px + (k1[1] - my) * py, s2 = (k2[0] - mx) * px + (k2[1] - my) * py;
  return [s1 > s2 ? k1 : k2, [tx, ty]];
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  const f = S.face, t = S.time, moving = Math.abs(S.vx), kmove = Math.min(1, moving / 320), wb = Math.min(1, moving / 30);
  const stride = 12 + 14 * kmove, air = K.air, sit = K.sit, sleep = K.sleep;
  const kickA = S.kickT > 0 ? Math.sin((1 - S.kickT / 0.3) * Math.PI) : 0, sj = Math.abs(Math.sin(t * 7));

  // hip
  const hipH = lerp(44 - S.crouch, 12, sit);
  let hx = S.x + Math.sin(t * 8) * K.dance * 6;
  let hy = S.y - hipH + (1 - sit) * (1 - wb) * Math.sin(t * 2) * 1.1 + wb * Math.abs(Math.sin(S.phase)) * 2 * (1 - air) + Math.abs(Math.sin(t * 8)) * 5 * K.dance - sj * 7 * K.jack;

  // feet
  const feet = [];
  for (let i = 0; i < 2; i++) {
    const p = S.phase + i * Math.PI;
    let fx = lerp(hx + (i ? -1 : 1) * 7 * f, hx + f * Math.sin(p) * stride, wb);
    let fy = S.y - Math.max(0, Math.cos(p)) * (8 + 8 * kmove) * wb;
    fx = lerp(fx, hx + (i ? -1 : 1) * 13, K.dance); fy -= Math.max(0, Math.sin(t * 8 + i * Math.PI)) * 9 * K.dance;
    fx = lerp(fx, hx + (i ? -1 : 1) * (5 + 16 * sj), K.jack); fy -= sj * 7 * K.jack;
    if (i === 0 && kickA > 0) { fx = lerp(fx, hx + f * 32, kickA); fy = lerp(fy, S.y - 18, kickA); }
    fx = lerp(fx, hx + f * (i ? 27 : 34), sit); fy = lerp(fy, S.y - (i ? 3 : 0), sit);
    fx = lerp(fx, hx + f * (i ? -9 : 11), air); fy = lerp(fy, hy + (i ? 36 : 30), air);
    feet.push([fx, fy]);
  }
  let legs = feet.map(ft => { const [k, e] = ik(hx, hy, ft[0], ft[1], L.thigh, L.shin, f * (1 - sit), -sit - 0.001); return [[hx, hy], k, e, [e[0] + f * 7, e[1]]]; });

  // torso + head
  const lean = S.lean + Math.sin(t * 4) * 0.12 * K.dance + f * 0.12 * sit;
  let sx = hx + Math.sin(lean) * L.torso, sy = hy - Math.cos(lean) * L.torso - Math.sin(t * 2) * 0.8;
  let a = lean * 0.6 + f * 0.55 * sleep + f * 0.18 * Math.max(K.type, K.read) + clamp((cur.x - sx) / 800, -0.15, 0.15) * (1 - sleep);
  let hc = { x: sx + Math.sin(a) * (L.hr + 5), y: sy - Math.cos(a) * (L.hr + 5) + 4 * sleep };

  // arms
  let arms = [];
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, pa = S.phase + (i ? 0 : Math.PI);
    let tx = lerp(sx + s * 7 * f + Math.sin(t * 1.5 + i) * 2, sx + f * Math.sin(pa) * (8 + 16 * kmove), wb);
    let ty = sy + 31 - kmove * 8 * wb;
    tx = lerp(tx, hx + f * (i ? 18 : 26), sit); ty = lerp(ty, S.y - (i ? 20 : 26), sit);
    tx = lerp(tx, hx + f * (i ? 28 : 33), K.type); ty = lerp(ty, S.y - 20 - Math.abs(Math.sin(t * 16 + i * Math.PI)) * 4, K.type);
    tx = lerp(tx, hx + f * (i ? 22 : 28), K.read); ty = lerp(ty, S.y - (i ? 38 : 34), K.read);
    tx = lerp(tx, sx + s * (10 + 14 * sj), K.jack); ty = lerp(ty, sy + 28 - sj * 62, K.jack);
    tx = lerp(tx, sx + s * f * 22, K.dance); ty = lerp(ty, sy - 30 + Math.sin(t * 8 + i * Math.PI) * 14, K.dance);
    if (i === 0) { tx = lerp(tx, sx + f * 20 + Math.sin(t * 14) * 9, K.wave); ty = lerp(ty, sy - 34, K.wave); }
    tx = lerp(tx, sx + s * 20, air * 0.8); ty = lerp(ty, sy - 14, air * 0.8);
    tx = lerp(tx, sx + s * 17 + Math.sin(t * 30 + i) * 4, K.scared); ty = lerp(ty, sy - 36 + Math.sin(t * 28 + i * 2) * 7, K.scared);
    if (i === 0 && K.reach > 0.01) {
      const vx = cur.x - sx, vy = cur.y - sy, d = Math.hypot(vx, vy) || 1, r = Math.min(d, 35);
      let rx = sx + vx / d * r, ry = sy + vy / d * r;
      if (S.state === 'poke') { rx += Math.sin(t * 18) * 3; ry += Math.cos(t * 22) * 2; }
      tx = lerp(tx, rx, K.reach); ty = lerp(ty, ry, K.reach);
    }
    const [k, e] = ik(sx, sy, tx, ty, L.ua, L.fa, -f * 0.3, 1);
    arms.push([[sx, sy], k, e]);
  }
  let P = [[hc.x, hc.y], [sx, sy], [hx, hy], arms[0][1], arms[0][2], arms[1][1], arms[1][2], legs[0][1], legs[0][2], legs[1][1], legs[1][2]];
  if (S.rag) {
    const R = S.rag;
    if (R.rec) { const u = clamp(R.rec.t / 0.45, 0, 1), e = u * u * (3 - 2 * u); P = P.map((q, i) => [lerp(R.rec.snap[i][0], q[0], e), lerp(R.rec.snap[i][1], q[1], e)]); }
    else P = R.p.map(p => [p.x, p.y]);
    hc = { x: P[0][0], y: P[0][1] }; sx = P[1][0]; sy = P[1][1]; hx = P[2][0]; hy = P[2][1];
    const toe = (k, fo) => { const dx = fo[0] - k[0], dy = fo[1] - k[1], d = Math.hypot(dx, dy) || 1; let px = -dy / d, py = dx / d; if (px * f < 0) { px = -px; py = -py; } return [fo[0] + px * 7, fo[1] + py * 7]; };
    legs = [[[hx, hy], P[7], P[8], toe(P[7], P[8])], [[hx, hy], P[9], P[10], toe(P[9], P[10])]];
    arms = [[[sx, sy], P[3], P[4]], [[sx, sy], P[5], P[6]]];
    // filter damaged limbs in ragdoll
    if (!S.limbs.legL) legs[0] = null;
    if (!S.limbs.legR) legs[1] = null;
    if (!S.limbs.armL) arms[0] = null;
    if (!S.limbs.armR) arms[1] = null;
  }
  S.P = P; S.sh = { x: sx, y: sy };
  S.hand = arms[0] ? { x: arms[0][2][0], y: arms[0][2][1] } : { x: sx, y: sy };
  const heldNow = S.rag && S.rag.held != null;

  // shadow
  const lift = clamp((floorY - (S.rag ? hy : S.y)) / 300, 0, 1);
  ctx.fillStyle = `rgba(0,0,0,${0.2 * (1 - lift * 0.6)})`;
  ctx.beginPath(); ctx.ellipse(S.rag ? hx : S.x, floorY + 2, 24 * (1 - lift * 0.5), 5, 0, 0, 7); ctx.fill();

  ctx.save();
  if (S.spin) { const cx = hx, cy = (hy + sy) / 2; ctx.translate(cx, cy); ctx.rotate(S.spin); ctx.translate(-cx, -cy); }
  // body (white outline pass, then dark pass)
  const lines = [];
  if (S.limbs.legL) lines.push(legs[0]);
  if (S.limbs.legR) lines.push(legs[1]);
  if (S.limbs.armL) lines.push(arms[0]);
  if (S.limbs.armR) lines.push(arms[1]);
  // torso, with the neck cut short if the head is gone
  if (S.limbs.head) lines.push([[hx, hy], [sx, sy], [hc.x, hc.y]]);
  else lines.push([[hx, hy], [sx, sy], [lerp(sx, hc.x, 0.3), lerp(sy, hc.y, 0.3)]]);
  if (K.type > 0.4) { const gy = S.y; lines.push([[hx + f * 18, gy - 14], [hx + f * 42, gy - 14]], [[hx + f * 42, gy - 14], [hx + f * 47, gy - 40]]); }
  if (K.read > 0.4) { const bx0 = hx + f * 26, by0 = S.y - 36; lines.push([[bx0 - 8, by0 - 6], [bx0 + 8, by0 - 6], [bx0 + 8, by0 + 6], [bx0 - 8, by0 + 6], [bx0 - 8, by0 - 6]], [[bx0, by0 - 6], [bx0, by0 + 6]]); }
  const strokeAll = (w, c) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const l of lines) { ctx.beginPath(); ctx.moveTo(l[0][0], l[0][1]); for (let j = 1; j < l.length; j++) ctx.lineTo(l[j][0], l[j][1]); ctx.stroke(); } };
  const sk = SKINS.find(k => k.id === S.skin) || SKINS[0];
  strokeAll(10, sk.body); strokeAll(5, sk.out);

  // draw blood spurts from fresh wounds
  if (S.gore) drawGoreStumps(hc);

  if (S.limbs.head) {
  // hoods go behind the head
  drawAccBehind(hc);

  // head
  ctx.beginPath(); ctx.arc(hc.x, hc.y, L.hr, 0, 7); ctx.lineWidth = 10; ctx.strokeStyle = sk.body; ctx.stroke();
  ctx.fillStyle = sk.head; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = sk.out; ctx.stroke();

  // face
  let lx = cur.x - hc.x, ly = cur.y - hc.y; const ld = Math.hypot(lx, ly) || 1; const lk = Math.min(1, ld / 60) * (1 - sleep);
  lx = lx / ld * lk; ly = ly / ld * lk;
  ctx.fillStyle = ctx.strokeStyle = sk.face; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const ex of [-4.5, 4.5]) {
    const cx = hc.x + ex + lx * 2.5, cy = hc.y - 1 + ly * 2.5;
    if (S.blinkNow > 0 || sleep > 0.5) { ctx.beginPath(); ctx.moveTo(cx - 2.2, cy + 0.5); ctx.lineTo(cx + 2.2, cy + 0.5); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(cx, cy, (K.scared > 0.5 || heldNow) ? 2.8 : 1.9, 0, 7); ctx.fill(); }
  }
  const mx = hc.x + lx * 1.5, my = hc.y + 5.5 + ly * 1.5;
  const talking = bubble && bubble.age < bubble.text.length / 32 + 0.1;
  ctx.beginPath();
  if (K.scared > 0.5 || heldNow) { ctx.ellipse(mx, my, 3, 3 + Math.sin(t * 20) * 0.8, 0, 0, 7); ctx.stroke(); }
  else if (sleep > 0.5) { ctx.ellipse(mx, my, 2, 1.5, 0, 0, 7); ctx.stroke(); }
  else if (talking) { ctx.ellipse(mx, my, 3, 1 + Math.abs(Math.sin(t * 18)) * 2.5, 0, 0, 7); ctx.fill(); }
  else if (['happy', 'dance', 'poke'].includes(S.state)) { ctx.arc(mx, my - 2, 4.5, 0.1, Math.PI - 0.1); ctx.stroke(); }
  else { ctx.arc(mx, my - 1.5, 3.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }

  // zzz
  if (sleep > 0.5) for (let k = 0; k < 3; k++) {
    const z = (t * 0.5 + k / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - z; ctx.font = `700 ${10 + z * 10}px sans-serif`;
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#334'; const zx = hc.x + 14 + z * 18, zy = hc.y - 14 - z * 34;
    ctx.strokeText('z', zx, zy); ctx.fillText('z', zx, zy); ctx.restore();
  }

  // accessories (glasses, hats, earrings, neck and face items)
  drawAcc(hc);
  }

  ctx.restore();

  // severed head
  if (S.headFly) drawHeadFly();

  // ball
  if (S.ball) { const b = S.ball; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1c1c22'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-b.r, 0); ctx.lineTo(b.r, 0); ctx.moveTo(0, -b.r); ctx.lineTo(0, b.r); ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }

  // goal
  if (S.goal) drawGoal(S.goal.x);
  // trashcan
  if (S.trashcan) drawTrashcan(S.trashcan.x);
  // paper ball
  if (S.paper) drawPaper(S.paper);
  // blood particles
  if (S.gore && S.blood.length) drawBlood();

  // music notes
  for (const n of S.notes) { ctx.save(); ctx.globalAlpha = 1 - n.life / 1.6; ctx.font = '700 20px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#1c1c22'; ctx.strokeText(n.ch, n.x, n.y); ctx.fillText(n.ch, n.x, n.y); ctx.restore(); }

  // speech bubble
  if (bubble) {
    const text = bubble.text, n = Math.min(text.length, Math.floor(bubble.age * 32));
    ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
    const w = ctx.measureText(text).width + 22, h = 30;
    const ax = hc.x, ay = hc.y - L.hr - 10;
    const bx = clamp(ax - w / 2, 8, W - w - 8), by = Math.max(6, ay - h - 10);
    const pop = Math.min(1, bubble.age / 0.18), sc = 1 + 2.2 * Math.pow(pop - 1, 3) + 1.2 * Math.pow(pop - 1, 2);
    const fade = clamp((bubble.dur - bubble.age) / 0.4, 0, 1);
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(ax, ay); ctx.scale(sc, sc); ctx.translate(-ax, -ay);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    ctx.beginPath(); ctx.roundRect(bx, by, w, h, 12); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.beginPath(); ctx.moveTo(ax - 6, by + h - 1); ctx.lineTo(ax, ay); ctx.lineTo(ax + 6, by + h - 1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.roundRect(bx, by, w, h, 12); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(ax - 5, by + h - 3, 10, 4);
    ctx.beginPath(); ctx.moveTo(ax - 6, by + h); ctx.lineTo(ax, ay); ctx.lineTo(ax + 6, by + h); ctx.stroke();
    ctx.fillStyle = '#1c1c22'; ctx.textBaseline = 'middle'; ctx.fillText(text.slice(0, n), bx + 11, by + h / 2 + 1);
    ctx.restore();
  }
}

// ---------- accessory drawing ----------
// Everything is anchored to the head centre (hc) and head radius so it stays
// glued to the head while he walks, bobs and backflips.

function drawAccBehind(hc) {
  if ((S.acc.hat || 'none') !== 'hoodie') return;
  const sk = SKINS.find(k => k.id === S.skin) || SKINS[0];
  const r = L.hr + 7;
  ctx.save();
  // hood shell
  ctx.beginPath(); ctx.arc(hc.x, hc.y + 1, r, 0, 7);
  ctx.fillStyle = sk.out; ctx.fill();
  ctx.lineWidth = 2.2; ctx.strokeStyle = '#0c0c11'; ctx.stroke();
  // hood lining
  ctx.beginPath(); ctx.arc(hc.x, hc.y + 1, r - 3.4, 0, 7);
  ctx.fillStyle = sk.body; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 1.2; ctx.stroke();
  // drawstrings
  ctx.strokeStyle = sk.face; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hc.x - 4.5, hc.y + L.hr + 4); ctx.lineTo(hc.x - 5.5, hc.y + L.hr + 15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hc.x + 4.5, hc.y + L.hr + 4); ctx.lineTo(hc.x + 5.5, hc.y + L.hr + 15); ctx.stroke();
  ctx.fillStyle = '#9aa0ad';
  ctx.beginPath(); ctx.arc(hc.x - 5.5, hc.y + L.hr + 15, 1.3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(hc.x + 5.5, hc.y + L.hr + 15, 1.3, 0, 7); ctx.fill();
  ctx.restore();
}

// Builds a lens outline. `side` mirrors it so the outer corner always points outward.
function lensPath(x, y, w, h, kind, side) {
  ctx.save();
  ctx.translate(x, y);
  if (side < 0) ctx.scale(-1, 1);
  ctx.beginPath();
  if (kind === 'round') {
    ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, 7);
  } else if (kind === 'square') {
    ctx.roundRect(-w / 2, -h / 2, w, h, 2.2);
  } else if (kind === 'aviator') {
    ctx.moveTo(-w / 2, -h * 0.08);
    ctx.quadraticCurveTo(-w / 2, -h / 2, 0, -h * 0.46);
    ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h * 0.08);
    ctx.quadraticCurveTo(w / 2, h * 0.44, 0, h / 2);
    ctx.quadraticCurveTo(-w / 2, h * 0.44, -w / 2, -h * 0.08);
    ctx.closePath();
  } else { // cat-eye
    ctx.moveTo(-w * 0.46, -h * 0.04);
    ctx.quadraticCurveTo(-w * 0.32, -h * 0.5, w * 0.18, -h * 0.4);
    ctx.quadraticCurveTo(w * 0.5, -h * 0.33, w * 0.53, -h * 0.14);
    ctx.quadraticCurveTo(w * 0.46, h * 0.36, 0, h * 0.5);
    ctx.quadraticCurveTo(-w * 0.4, h * 0.42, -w * 0.46, -h * 0.04);
    ctx.closePath();
  }
  ctx.restore();
}

function drawGlasses(hc) {
  const g = S.acc.glasses || 'none';
  if (g === 'none') return;
  const hr = L.hr, eyeY = hc.y - 1.2, dx = 4.7;
  const P = {
    rounded:    { w: 8.8,  h: 9.2, rim: 2.0, color: '#2c2c34', tint: 'rgba(175,215,255,0.16)', kind: 'round' },
    square:     { w: 9.0,  h: 8.4, rim: 2.0, color: '#2c2c34', tint: 'rgba(175,215,255,0.16)', kind: 'square' },
    sunglasses: { w: 10.2, h: 7.2, rim: 2.1, color: '#141419', tint: 'rgba(24,28,40,0.92)',     kind: 'square' },
    aviator:    { w: 9.8,  h: 9.4, rim: 1.8, color: '#c9a52e', tint: 'rgba(58,66,86,0.5)',      kind: 'aviator' },
    'cat-eye':  { w: 9.8,  h: 8.8, rim: 2.0, color: '#c2185b', tint: 'rgba(150,25,70,0.24)',    kind: 'cat' },
  }[g];
  if (!P) return;

  // temple arms curving around the sides of the head
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = P.rim;
  ctx.strokeStyle = P.color;
  for (const side of [-1, 1]) {
    const base = side < 0 ? Math.PI : 0;
    ctx.beginPath();
    ctx.arc(hc.x, hc.y, hr + 0.8, base - 0.34, base + 0.3);
    ctx.stroke();
    // short hinge bar from the lens to the head edge
    ctx.beginPath();
    ctx.moveTo(hc.x + side * (dx + P.w / 2 - 0.6), eyeY);
    ctx.lineTo(hc.x + side * (hr - 0.4), eyeY - 0.6);
    ctx.stroke();
  }
  ctx.restore();

  // lenses
  for (const side of [-1, 1]) {
    const lx = hc.x + side * dx;
    lensPath(lx, eyeY, P.w, P.h, P.kind, side);
    ctx.fillStyle = P.tint;
    ctx.fill();
    ctx.lineWidth = P.rim;
    ctx.strokeStyle = P.color;
    ctx.stroke();

    // glass sheen
    ctx.save();
    lensPath(lx, eyeY, P.w, P.h, P.kind, side);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.beginPath();
    ctx.moveTo(lx - P.w / 2, eyeY + P.h * 0.42);
    ctx.lineTo(lx - P.w * 0.1, eyeY - P.h * 0.46);
    ctx.lineTo(lx + P.w * 0.1, eyeY - P.h * 0.46);
    ctx.lineTo(lx - P.w * 0.2, eyeY + P.h * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // hinge dot
    ctx.fillStyle = P.color;
    ctx.beginPath();
    ctx.arc(hc.x + side * (dx + P.w / 2 - 0.8), eyeY - 0.4, 0.9, 0, 7);
    ctx.fill();
  }

  // bridge
  ctx.strokeStyle = P.color;
  ctx.lineWidth = P.rim;
  ctx.beginPath();
  const inner = dx - P.w / 2 + 0.4;
  if (g === 'sunglasses') {
    ctx.moveTo(hc.x - inner, eyeY - 1);
    ctx.lineTo(hc.x + inner, eyeY - 1);
  } else {
    ctx.moveTo(hc.x - inner, eyeY - 0.8);
    ctx.quadraticCurveTo(hc.x, eyeY - 3.4, hc.x + inner, eyeY - 0.8);
  }
  ctx.stroke();

  // nose pads on the thin frames
  if (g === 'rounded' || g === 'square') {
    ctx.fillStyle = 'rgba(40,40,50,0.75)';
    ctx.beginPath(); ctx.arc(hc.x - inner + 0.4, eyeY + 2.2, 0.7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(hc.x + inner - 0.4, eyeY + 2.2, 0.7, 0, 7); ctx.fill();
  }
}

function drawHat(hc) {
  const h = S.acc.hat || 'none';
  if (h === 'none' || h === 'hoodie') return;
  const hr = L.hr, f = S.face, top = hc.y - hr;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  if (h === 'top-hat') {
    const brimY = top + 3.4, brimRX = hr + 7.5, brimRY = 3.2, cw = hr * 0.74, ch = hr * 1.55;
    ctx.fillStyle = '#20202a'; ctx.strokeStyle = '#0d0d12'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(hc.x, brimY, brimRX, brimRY, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hc.x - cw, brimY - 1);
    ctx.quadraticCurveTo(hc.x - cw - 1.2, brimY - ch * 0.55, hc.x - cw * 0.9, brimY - ch);
    ctx.quadraticCurveTo(hc.x, brimY - ch - 2.6, hc.x + cw * 0.9, brimY - ch);
    ctx.quadraticCurveTo(hc.x + cw + 1.2, brimY - ch * 0.55, hc.x + cw, brimY - 1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b08d2a';
    ctx.fillRect(hc.x - cw * 0.99, brimY - 7.4, cw * 1.98, 4.2);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.roundRect(hc.x - cw * 0.55, brimY - ch + 2, 3.2, ch - 6, 1.6); ctx.fill();
  } else if (h === 'beanie') {
    const r = hr + 2.4, chordY = hc.y - 6.5;
    const th = Math.asin(Math.min(1, (hc.y - chordY) / r));
    ctx.fillStyle = '#46557f'; ctx.strokeStyle = '#232c46'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(hc.x, hc.y, r, Math.PI + th, Math.PI * 2 - th);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // knit ribs
    ctx.save();
    ctx.beginPath(); ctx.arc(hc.x, hc.y, r, Math.PI + th, Math.PI * 2 - th); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + th + (Math.PI - 2 * th) * (i / 8);
      ctx.beginPath();
      ctx.moveTo(hc.x + Math.cos(a) * (r - 4.4), hc.y + Math.sin(a) * (r - 4.4));
      ctx.lineTo(hc.x + Math.cos(a) * (r - 0.6), hc.y + Math.sin(a) * (r - 0.6));
      ctx.stroke();
    }
    ctx.restore();
    // fold band
    const bandW = 2 * r * Math.cos(th) + 1.6;
    ctx.fillStyle = '#38466b';
    ctx.beginPath(); ctx.roundRect(hc.x - bandW / 2, chordY - 4.4, bandW, 5.2, 2.2); ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = '#232c46'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(hc.x + i * 3.6, chordY - 3.4); ctx.lineTo(hc.x + i * 3.6, chordY + 0.2); ctx.stroke();
    }
    // pom-pom
    ctx.fillStyle = '#f2c6df'; ctx.strokeStyle = '#cf9bbd'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(hc.x, hc.y - r - 1.4, 3.6, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(hc.x - 1.2, hc.y - r - 2.6, 1.4, 0, 7); ctx.fill();
  } else if (h === 'cap') {
    const r = hr + 1.9, chordY = hc.y - 5.5;
    const th = Math.asin(Math.min(1, (hc.y - chordY) / r));
    ctx.fillStyle = '#2f3d5c'; ctx.strokeStyle = '#182338'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(hc.x, hc.y, r, Math.PI + th, Math.PI * 2 - th);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // panel seams
    ctx.save();
    ctx.beginPath(); ctx.arc(hc.x, hc.y, r, Math.PI + th, Math.PI * 2 - th); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const a = Math.PI + th + (Math.PI - 2 * th) * (i / 5);
      ctx.beginPath();
      ctx.moveTo(hc.x, hc.y - r + 2);
      ctx.lineTo(hc.x + Math.cos(a) * r, hc.y + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
    // brim pointing where he faces
    ctx.save();
    ctx.translate(hc.x + f * (r * 0.42), chordY + 0.6);
    ctx.rotate(f * 0.14);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.98, 3.2, 0, 0, 7);
    ctx.fillStyle = '#24304a'; ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = '#182338'; ctx.stroke();
    ctx.restore();
    // button
    ctx.fillStyle = '#182338';
    ctx.beginPath(); ctx.arc(hc.x, hc.y - r + 1.2, 2, 0, 7); ctx.fill();
  } else if (h === 'crown') {
    const R = hr + 2.6, start = Math.PI + 0.58, end = Math.PI * 2 - 0.58;
    ctx.strokeStyle = '#b8891f'; ctx.lineWidth = 4.4; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(hc.x, hc.y, R, start, end); ctx.stroke();
    ctx.strokeStyle = '#f0c860'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(hc.x, hc.y, R, start, end); ctx.stroke();
    const n = 5;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const a = start + (end - start) * t;
      const bx = hc.x + Math.cos(a) * R, by = hc.y + Math.sin(a) * R;
      const tipH = 10 - Math.abs(t - 0.5) * 5;
      const tx = -Math.sin(a) * 3.6, ty = Math.cos(a) * 3.6;
      ctx.fillStyle = '#f0c860'; ctx.strokeStyle = '#b8891f'; ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(bx - tx, by - ty);
      ctx.lineTo(bx + Math.cos(a) * 1.5, by + Math.sin(a) * 1.5 - tipH);
      ctx.lineTo(bx + tx, by + ty);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ['#ff6b6b', '#5aa9ff', '#6ee08a', '#ffd166', '#c58aff'][i];
      ctx.beginPath(); ctx.arc(bx - Math.cos(a) * 1.6, by - Math.sin(a) * 1.6, 1.5, 0, 7); ctx.fill();
    }
  } else if (h === 'wizard') {
    const brimY = top + 3.6, brimRX = hr + 8;
    ctx.fillStyle = '#332055'; ctx.strokeStyle = '#1a0f2b'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(hc.x, brimY, brimRX, 3.4, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hc.x - 7.4, brimY);
    ctx.quadraticCurveTo(hc.x - 5.5 + f * 2, brimY - 20, hc.x + f * 7.5, brimY - 30);
    ctx.quadraticCurveTo(hc.x + 4.5 + f * 2, brimY - 15, hc.x + 7.4, brimY);
    ctx.closePath();
    ctx.fillStyle = '#3d2663'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#7a5aa8'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hc.x - 7, brimY - 2.2); ctx.lineTo(hc.x + 7, brimY - 2.2); ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    for (const [sx, sy, s] of [[-3.2, -8, 2.2], [2.6, -14, 1.8], [-1.2, -21, 2], [4.2, -24, 1.5]]) {
      ctx.save();
      ctx.translate(hc.x + sx + f * 2, brimY + sy);
      ctx.rotate(S.time * 0.4 + sx);
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const rr = k % 2 ? s * 0.4 : s;
        const aa = k * Math.PI / 4;
        ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawEarThings(hc) {
  const earX = L.hr + 1.2, earY = hc.y + 2;

  if (S.acc.earbuds) {
    ctx.save();
    for (const s of [-1, 1]) {
      const x = hc.x + s * earX;
      ctx.fillStyle = '#f4f6fa'; ctx.strokeStyle = '#b9c0cc'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, earY, 2.6, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dfe4ec';
      ctx.beginPath(); ctx.roundRect(x - 1, earY + 1.6, 2, 4.4, 1); ctx.fill();
      ctx.strokeStyle = '#c7ccd6'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - s * 1, earY + 6);
      ctx.quadraticCurveTo(x - s * 4.5, earY + 12, x - s * 3, earY + 18);
      ctx.stroke();
    }
    ctx.restore();
  }

  const e = S.acc.earrings || 'none';
  if (e !== 'none') {
    ctx.save();
    if (e === 'studs') {
      ctx.fillStyle = '#f1cf5a'; ctx.strokeStyle = '#b8952a'; ctx.lineWidth = 1;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.arc(hc.x + s * earX, earY, 1.8, 0, 7); ctx.fill(); ctx.stroke();
      }
    } else if (e === 'hoops') {
      ctx.strokeStyle = '#f1cf5a'; ctx.lineWidth = 1.6;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.arc(hc.x + s * earX, earY + 2.6, 3, 0, 7); ctx.stroke();
      }
    } else if (e === 'dangle') {
      ctx.strokeStyle = '#d9b93c'; ctx.lineWidth = 1.2;
      for (const s of [-1, 1]) {
        const x = hc.x + s * earX;
        ctx.beginPath(); ctx.moveTo(x, earY); ctx.lineTo(x, earY + 6.5); ctx.stroke();
        ctx.fillStyle = '#7ec8ff'; ctx.strokeStyle = '#4a90c2';
        ctx.beginPath(); ctx.arc(x, earY + 8.2, 2.2, 0, 7); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  if (S.acc.headphones) {
    const R = L.hr + 4;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2a2a33'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(hc.x, hc.y, R, Math.PI + 0.3, Math.PI * 2 - 0.3); ctx.stroke();
    ctx.strokeStyle = '#4a4a58'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(hc.x, hc.y, R, Math.PI + 0.38, Math.PI * 2 - 0.38); ctx.stroke();
    for (const s of [-1, 1]) {
      const cx = hc.x + s * (L.hr + 3.2), cy = hc.y + 1;
      ctx.fillStyle = '#26262e'; ctx.strokeStyle = '#121217'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(cx, cy, 4.6, 6.4, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3c3c48';
      ctx.beginPath(); ctx.ellipse(cx, cy, 2.4, 3.8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5da8ff';
      ctx.beginPath(); ctx.arc(cx, cy, 1, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
}

function drawNeckThings(hc) {
  const neckY = hc.y + L.hr + 2.5;

  if (S.acc.necklace) {
    ctx.save();
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(hc.x, neckY - 1, 7.5, 4.5, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#ffd75e'; ctx.strokeStyle = '#b8912a'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(hc.x, neckY + 1.6);
    ctx.lineTo(hc.x + 3, neckY + 4.6);
    ctx.lineTo(hc.x, neckY + 8);
    ctx.lineTo(hc.x - 3, neckY + 4.6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  if (S.acc.scarf) {
    ctx.save();
    const sway = Math.sin(S.time * 2.2) * 1.4;
    ctx.fillStyle = '#c93a3a'; ctx.strokeStyle = '#8b1f1f'; ctx.lineWidth = 1.6;
    // hanging tail
    ctx.beginPath();
    ctx.moveTo(hc.x + 2.5, neckY + 1);
    ctx.quadraticCurveTo(hc.x + 7 + sway, neckY + 8, hc.x + 6 + sway, neckY + 15);
    ctx.lineTo(hc.x + 2 + sway, neckY + 15);
    ctx.quadraticCurveTo(hc.x + 3, neckY + 8, hc.x + 0.5, neckY + 1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // wrap around the neck
    ctx.beginPath(); ctx.roundRect(hc.x - 10.5, neckY - 2.4, 21, 6, 2.6);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(hc.x + i * 4, neckY - 1.9); ctx.lineTo(hc.x + i * 4, neckY + 3.1); ctx.stroke();
    }
    ctx.restore();
  }

  if (S.acc.bowtie) {
    const y = neckY + 0.8;
    ctx.save();
    ctx.fillStyle = '#e04242'; ctx.strokeStyle = '#8e1f1f'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(hc.x - 1.4, y);
    ctx.quadraticCurveTo(hc.x - 6, y - 4.6, hc.x - 7.2, y - 0.8);
    ctx.quadraticCurveTo(hc.x - 7.8, y + 2.4, hc.x - 1.4, y + 0.6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hc.x + 1.4, y);
    ctx.quadraticCurveTo(hc.x + 6, y - 4.6, hc.x + 7.2, y - 0.8);
    ctx.quadraticCurveTo(hc.x + 7.8, y + 2.4, hc.x + 1.4, y + 0.6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c53131';
    ctx.beginPath(); ctx.roundRect(hc.x - 2, y - 2.2, 4, 4.4, 1.3);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

function drawFaceThings(hc) {
  if (S.acc.glassesChain && (S.acc.glasses || 'none') !== 'none') {
    ctx.save();
    ctx.strokeStyle = '#d8b64a'; ctx.lineWidth = 1; ctx.setLineDash([1.4, 1.8]);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hc.x + s * 9.2, hc.y - 1.2);
      ctx.quadraticCurveTo(hc.x + s * 12, hc.y + 8, hc.x + s * 2.5, hc.y + L.hr + 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (S.acc.mustache) {
    const my = hc.y + 3.4;
    ctx.save();
    ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hc.x, my);
    ctx.quadraticCurveTo(hc.x - 4.4, my - 2.2, hc.x - 6.2, my - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hc.x, my);
    ctx.quadraticCurveTo(hc.x + 4.4, my - 2.2, hc.x + 6.2, my - 0.2);
    ctx.stroke();
    ctx.restore();
  }

  if (S.acc.beard) {
    ctx.save();
    ctx.fillStyle = '#3a2a1e'; ctx.strokeStyle = '#241a12'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(hc.x, hc.y, L.hr + 0.6, Math.PI * 0.17, Math.PI * 0.83);
    ctx.arc(hc.x, hc.y, L.hr - 3.4, Math.PI * 0.83, Math.PI * 0.17, true);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  if (S.acc.freckles) {
    ctx.save();
    ctx.fillStyle = 'rgba(150,90,60,0.7)';
    for (const [ox, oy] of [[-7.2, 1.6], [-5.2, 3], [-3, 1.9], [3, 1.9], [5.2, 3], [7.2, 1.6]]) {
      ctx.beginPath(); ctx.arc(hc.x + ox, hc.y + oy, 0.8, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  if (S.acc.blush) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,110,150,0.32)';
    ctx.beginPath(); ctx.ellipse(hc.x - 6.6, hc.y + 2.4, 3.2, 2, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hc.x + 6.6, hc.y + 2.4, 3.2, 2, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  if (S.acc.faceMask) {
    ctx.save();
    // clip to the head so the mask hugs it
    ctx.beginPath(); ctx.arc(hc.x, hc.y, L.hr - 0.4, 0, 7); ctx.clip();
    ctx.fillStyle = '#e9edf5';
    ctx.beginPath();
    ctx.moveTo(hc.x - L.hr, hc.y - 0.6);
    ctx.quadraticCurveTo(hc.x, hc.y + 2.2, hc.x + L.hr, hc.y - 0.6);
    ctx.lineTo(hc.x + L.hr, hc.y + L.hr);
    ctx.lineTo(hc.x - L.hr, hc.y + L.hr);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,130,150,0.35)'; ctx.lineWidth = 0.9;
    for (let i = 1; i <= 3; i++) {
      const y = hc.y + 3 + i * 2.6;
      ctx.beginPath(); ctx.moveTo(hc.x - L.hr, y); ctx.lineTo(hc.x + L.hr, y); ctx.stroke();
    }
    ctx.restore();
    // ear straps
    ctx.strokeStyle = '#cdd4e0'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(hc.x - L.hr + 0.5, hc.y + 1); ctx.lineTo(hc.x - L.hr - 3, hc.y + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hc.x + L.hr - 0.5, hc.y + 1); ctx.lineTo(hc.x + L.hr + 3, hc.y + 2); ctx.stroke();
  }
}

function drawAcc(hc) {
  drawGlasses(hc);
  drawFaceThings(hc);
  drawEarThings(hc);
  drawNeckThings(hc);
  drawHat(hc);
}

function drawGoal(cx) {
  const gy = floorY - GOAL_H, gx = cx;
  ctx.save();
  // posts
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gx - GOAL_W/2, gy); ctx.lineTo(gx - GOAL_W/2, gy + GOAL_H); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gx + GOAL_W/2, gy); ctx.lineTo(gx + GOAL_W/2, gy + GOAL_H); ctx.stroke();
  // crossbar
  ctx.beginPath(); ctx.moveTo(gx - GOAL_W/2, gy); ctx.lineTo(gx + GOAL_W/2, gy); ctx.stroke();
  // net
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 6; i++) {
    const x = gx - GOAL_W/2 + (GOAL_W / 6) * i;
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy + GOAL_H); ctx.stroke();
  }
  for (let j = 1; j <= 4; j++) {
    const y = gy + (GOAL_H / 4) * j;
    ctx.beginPath(); ctx.moveTo(gx - GOAL_W/2, y); ctx.lineTo(gx + GOAL_W/2, y); ctx.stroke();
  }
  // "GOAL" text when scored
  if (S.goalScored) {
    ctx.save();
    const pop = Math.min(1, S.siuuT / 1.8);
    ctx.translate(gx, gy - 10);
    ctx.scale(pop, pop);
    ctx.font = 'bold 24px "Segoe UI", sans-serif';
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 3;
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.strokeText('GOAL!', 0, 0); ctx.fillText('GOAL!', 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

function drawTrashcan(cx) {
  const cy = floorY - CAN_H;
  ctx.save();
  // body
  ctx.fillStyle = '#3a3a4a'; ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - CAN_W/2, cy, CAN_W, CAN_H, 4);
  ctx.fill(); ctx.stroke();
  // lid
  ctx.fillStyle = '#4a4a5a';
  ctx.beginPath();
  ctx.roundRect(cx - CAN_W/2 - 2, cy - 4, CAN_W + 4, 6, 2);
  ctx.fill(); ctx.stroke();
  // handle
  ctx.strokeStyle = '#6a6a7a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy - 1, 6, 0, Math.PI, true); ctx.stroke();
  // recycle symbol
  ctx.strokeStyle = '#8a8a9a'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 4, cy + 8 + Math.sin(a) * 4);
    ctx.lineTo(cx + Math.cos(a + 0.8) * 4, cy + 8 + Math.sin(a + 0.8) * 4);
    ctx.lineTo(cx + Math.cos(a - 0.8) * 4, cy + 8 + Math.sin(a - 0.8) * 4);
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}

function drawPaper(p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot || 0);
  const crumple = Math.sin(p.life * 15) * 2;
  ctx.fillStyle = '#e8e4d8'; ctx.strokeStyle = '#b8b4a8'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-6 + crumple, -5);
  ctx.lineTo(6 - crumple, -5);
  ctx.lineTo(6 + crumple, 5);
  ctx.lineTo(-6 - crumple, 5);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // crease lines
  ctx.strokeStyle = 'rgba(150,140,120,0.5)'; ctx.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) {
    const y = -3 + i * 3;
    ctx.beginPath(); ctx.moveTo(-4, y); ctx.lineTo(4, y + Math.sin(p.life * 10 + i) * 1.5); ctx.stroke();
  }
  ctx.restore();
}

function drawBlood() {
  ctx.save();
  for (const bp of S.blood) {
    const alpha = 1 - bp.life / 3;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = bp.col;
    ctx.beginPath(); ctx.arc(bp.x, bp.y, bp.r * alpha, 0, 7); ctx.fill();
    // drip trail
    if (bp.vy > 50) {
      ctx.beginPath();
      ctx.moveTo(bp.x, bp.y);
      ctx.lineTo(bp.x - bp.vx * 0.01, bp.y - bp.vy * 0.01);
      ctx.strokeStyle = bp.col; ctx.lineWidth = bp.r * 0.6;
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// gore: bloody stumps where limbs used to be
function drawGoreStumps(hc) {
  if (!S.gore) return;
  const P = S.P; if (!P) return;
  const f = S.face;
  ctx.save();
  ctx.fillStyle = '#8b0000';
  const stump = (x, y) => { ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill(); };
  if (!S.limbs.armL) stump(P[1][0] - f * 4, P[1][1] + 3);
  if (!S.limbs.armR) stump(P[1][0] + f * 4, P[1][1] + 3);
  if (!S.limbs.legL) stump(P[2][0] - f * 4, P[2][1] + 3);
  if (!S.limbs.legR) stump(P[2][0] + f * 4, P[2][1] + 3);
  if (!S.limbs.head) stump(P[1][0], P[1][1] - 7);
  ctx.restore();
}

// the detached head, spinning and rolling
function drawHeadFly() {
  const h = S.headFly, sk = SKINS.find(k => k.id === S.skin) || SKINS[0];
  ctx.save();
  ctx.translate(h.x, h.y); ctx.rotate(h.rot);
  ctx.beginPath(); ctx.arc(0, 0, L.hr, 0, 7);
  ctx.lineWidth = 10; ctx.strokeStyle = sk.body; ctx.stroke();
  ctx.fillStyle = sk.head; ctx.fill();
  ctx.lineWidth = 4.5; ctx.strokeStyle = sk.out; ctx.stroke();
  // dizzy X eyes
  ctx.strokeStyle = ctx.fillStyle = sk.face; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const ex of [-4.5, 4.5]) {
    ctx.beginPath();
    ctx.moveTo(ex - 2, -3.5); ctx.lineTo(ex + 2, 0.5);
    ctx.moveTo(ex + 2, -3.5); ctx.lineTo(ex - 2, 0.5);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(0, 5.5, 3, 2.6, 0, 0, 7); ctx.stroke();
  // neck wound
  ctx.fillStyle = '#8b0000';
  ctx.beginPath(); ctx.arc(0, L.hr - 2, 4.5, 0, 7); ctx.fill();
  ctx.restore();
}

let last = performance.now();
(function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt); draw();
  const heldNow = !!(S.rag && S.rag.held != null), hov = heldNow || hitTest(cur.x, cur.y) != null;
  const cs = heldNow ? 'grabbing' : hov ? 'grab' : 'default';
  if (hov && !heldNow) { S.hoverT += dt; if (S.hoverT > 1.3 && performance.now() / 1000 - S.lastHoverSay > 120) { S.lastHoverSay = performance.now() / 1000; say("psst... hold left click to grab me", 2.8); } } else S.hoverT = 0;
  if (hov !== hovering) { hovering = hov; ipcRenderer.send('hover', hov); }
  if (settingsOpen) { cursorStyle = 'default'; cv.style.cursor = 'default'; }
  else if (cs !== cursorStyle) { cursorStyle = cs; cv.style.cursor = cs; }
  requestAnimationFrame(frame);
})(last);


// ---------- reacting to what you do ----------
const APPS = [
  [/^(chrome|msedge|firefox|brave|opera|vivaldi|arc|iexplore)$/, ["ooh, browsing time", "so many tabs...", "don't fall into a rabbit hole"], null],
  [/spotify|music|itunes|deezer|soundcloud/, ["♪ nice tunes!", "turn it up!", "this one's a banger"], 'dance'],
  [/^(code|cursor|devenv|sublime_text|notepad\+\+|pycharm64|idea64|studio64|webstorm64|atom)$/, ["coding time!", "I'll keep you company", "don't forget to commit"], 'type'],
  [/^notepad$/, ["jotting something down?", "notes!"], 'type'],
  [/winword|onenote|wordpad/, ["essay time?", "writing something good?"], 'type'],
  [/excel/, ["so many cells...", "numbers, numbers, numbers"], 'type'],
  [/powerpnt/, ["slides! make them pretty"], 'wave'],
  [/acrobat|sumatra|kindle|foxit|reader/, ["reading time!", "shh, reading"], 'read'],
  [/roblox|minecraft|javaw|steam|valorant|fortnite|league|genshin|gta|epicgames|riot|csgo|cs2|dota|overwatch|apex/, ["game time!! can I play?", "ooh, a game!", "good luck, have fun!"], 'jacks'],
  [/discord|slack|whatsapp|telegram|line|signal|messenger/, ["chatting?", "say hi for me!", "gossip time?"], 'wave'],
  [/zoom|teams|meet|webex|skype/, ["meeting? I'll be quiet", "act professional!"], 'sit'],
  [/taskmgr|processhacker/, ["is something wrong?!", "uh oh, is the PC okay?"], 'scared'],
  [/^(cmd|powershell|pwsh|windowsterminal|wt|conhost|bash)$/, ["hacker mode!", "I'm in."], 'type'],
  [/mspaint|paint/, ["draw me a friend!", "ooh, art!"], 'wave'],
  [/photoshop|illustrator|figma|krita|gimp|canva|blender/, ["pretty pixels!", "make something cool"], 'wave'],
  [/vlc|wmplayer|potplayer|mpv|video|movies/, ["movie time!", "can I have popcorn?"], 'sit'],
  [/obs/, ["are we live?!", "hi chat!"], 'wave'],
  [/calc/, ["math?! I'm out", "numbers hurt my head"], 'flip'],
  [/systemsettings|settings|control/, ["tinkering with settings?", "don't break anything!"], null],
  [/^explorer$/, ["rummaging through files?", "found anything good?"], null],
  [/regedit|mmc/, ["careful in there!!"], 'scared'],
];
const SITES = [
  [/youtube/i, ["youtube?? I'm watching too", "just one video, right?"], 'sit'],
  [/netflix|disney|prime video|viu|vidio|hbo/i, ["movie night!", "snacks, quick!"], 'sit'],
  [/github|gitlab/i, ["ooh, code!", "any pull requests?"], 'type'],
  [/stack ?overflow/i, ["copy paste time", "the sacred texts"], 'type'],
  [/gmail|outlook|inbox|mail/i, ["emails... ugh", "inbox zero? never"], null],
  [/whatsapp|telegram|messenger/i, ["chatting?"], 'wave'],
  [/instagram|tiktok|facebook|twitter|x\.com|reddit|threads/i, ["scrolling again?", "one more scroll... right?"], null],
  [/chatgpt|claude|gemini|copilot/i, ["asking the robots?", "hi fellow AI!"], 'wave'],
  [/tokopedia|shopee|lazada|amazon|bukalapak|blibli|aliexpress|ebay/i, ["shopping?! wallet check", "add to cart!"], 'jacks'],
  [/docs\.google|google docs|word/i, ["writing something?"], 'type'],
  [/wikipedia|\bwiki/i, ["learning stuff!", "the rabbit hole begins"], 'read'],
  [/google (search|translate|maps)|maps/i, ["looking for something?"], null],
];
const GENERIC = ["oh, {app}!", "what's {app}?", "{app}, huh?", "ooh {app}!"];
const IGNORE = /^(stickbuddy|electron|searchhost|searchapp|shellexperiencehost|startmenuexperiencehost|textinputhost|lockapp|dwm|idle|system|applicationframehost|taskhostw|runtimebroker)$/;
const seen = {}; let lastReact = 0; const startedAt = performance.now() / 1000;
ipcRenderer.on('focus', (e, { proc, title }) => {
  const now = performance.now() / 1000;
  if (now - startedAt < 5 || (S.rag && !S.rag.rec)) return;
  const p = proc.toLowerCase().replace(/\.exe$/, '');
  if (IGNORE.test(p) || (p === 'explorer' && !title)) return;
  let entry = APPS.find(a => a[0].test(p)), key = p, lines = entry && entry[1], act = entry && entry[2], cd = 90;
  if (/^(chrome|msedge|firefox|brave|opera|vivaldi|arc|iexplore)$/.test(p)) {
    const site = SITES.find(x => x[0].test(title));
    if (site) { key = 'site:' + site[0]; lines = site[1]; act = site[2]; cd = 60; }
  }
  if (!lines) { lines = GENERIC; if (Math.random() < 0.35) return; }
  if (now - (seen[key] || -999) < cd || now - lastReact < 5) return;
  seen[key] = now; lastReact = now;
  const pretty = (title && !entry ? p : p).replace(/[-_]/g, ' ').replace(/^./, c => c.toUpperCase());
  say(pick(lines).replace('{app}', pretty), 2.6);
  doAct(act);
});

function greet() {
  if (S.rag) return; const h = new Date().getHours();
  say(h < 5 ? "it's so late! go to sleep soon" : h < 11 ? "good morning!" : h < 14 ? "lunch time? eat something!" : h < 18 ? "good afternoon!" : h < 22 ? "good evening!" : "late night grind, huh?", 3);
}
setTimeout(greet, 7000); setInterval(greet, 45 * 60 * 1000);
if (navigator.getBattery) navigator.getBattery().then(b => { let said = 0; setInterval(() => { if (!b.charging && b.level < 0.2 && Date.now() - said > 600000) { said = Date.now(); say("battery's low! plug in!", 3); } }, 30000); }).catch(() => {});
