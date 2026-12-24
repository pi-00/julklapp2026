// ================= ÄNDRA HÄR =================
const FRIEND_NAME = "Kompis";

// type:   "catch" | "memory" | "whack" | "simon" | "reaction"
// reveal: alla använder "scratch" (skrapkortet)
// goal:   catch = antal paket | memory = max drag | whack = antal snögubbar
//         simon = antal rundor | reaction = antal träffar
const GAMES = [
  { title: "Ballionaire", key: "KGDED-2GHPM-PNTG9", cover: "Ballionaire.webp", redeem: "https://store.steampowered.com/account/registerkey", type: "catch",    goal: 12, color: "#ff3b4e", reveal: "scratch" },
  { title: "Slots & Daggers", key: "https://get.plyxa.com/?c=subtn3rfa18j72oiez3t254r", cover: "sad.jpe", redeem: "https://store.steampowered.com/account/registerkey", type: "memory",   goal: 18, color: "#2dff8a", reveal: "scratch" },
  { title: "Cuphead", key: "https://luderagamesdelivery.com/g/M2WTOmo5NjV-", cover: "cuphead.jpe", redeem: "https://store.steampowered.com/account/registerkey", type: "whack",    goal: 15, color: "#ffd54a", reveal: "scratch" },
  { title: "Raccoin", key: "https://steam.autogivex.com/en/?token=9315efdb-ab62-4a67-a742-2189e623fd95", cover: "raccoin.jpg", redeem: "https://store.steampowered.com/account/registerkey", type: "simon",    goal: 6,  color: "#4cc9f0", reveal: "scratch" },
  { title: "Hades", key: "https://steam.autogivex.com/en/?token=34ac1d39-a875-4886-a6ad-e54d9d4e19d8", cover: "hades.jpg", redeem: "https://store.steampowered.com/account/registerkey", type: "reaction", goal: 5,  color: "#ff7ad9", reveal: "scratch" },
];
// cover = t.ex. "covers/spel1.jpg" (tom sträng = ingen bild)
// =============================================

const $ = id => document.getElementById(id);
let saved = JSON.parse(localStorage.getItem("unlocked") || "[]");
const rnd = n => Math.floor(Math.random() * n);
const wait = (f, ms) => setTimeout(f, ms);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Titel med vågor ---------- */
$("title").innerHTML = [...`God Jul, ${FRIEND_NAME}!`].map((c, i) => `<span class="ch" style="--i:${i}">${c === " " ? "&nbsp;" : c}</span>`).join("");

/* ---------- Ljud ---------- */
let actx = null, muted = false;
function ac() { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); return actx; }
function tone(f, d = .12, type = "sine", v = .08, delay = 0) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
}
function sweep(f1, f2, d, type = "sawtooth", v = .05) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d + .1);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .1);
  } catch (e) {}
}
function noise(d = .6, v = .25) {
  if (muted) return;
  try {
    const a = ac(), n = a.sampleRate * d, buf = a.createBuffer(1, n, a.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; g.gain.value = v; s.connect(g); g.connect(a.destination); s.start();
  } catch (e) {}
}
const sfx = {
  good: () => tone(880, .1, "triangle"), bad: () => tone(120, .3, "sawtooth", .1),
  click: () => tone(520, .06, "square", .04), flip: () => tone(660, .07, "triangle"),
  win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .3, "triangle", .1, i * .09)),
  lose: () => [400, 300, 200].forEach((f, i) => tone(f, .25, "sawtooth", .08, i * .15)),
};
$("mute").onclick = () => { muted = !muted; $("mute").textContent = muted ? "🔇" : "🔊"; };
function shakeScreen() { document.body.classList.add("shake"); wait(() => document.body.classList.remove("shake"), 450); }

/* ---------- Bakgrund ---------- */
const bg = $("bg"), bctx = bg.getContext("2d");
let stars = [], flakes = [], shoot = [], mx = 0;
function sizeBg() {
  bg.width = innerWidth; bg.height = innerHeight;
  stars = Array.from({ length: 150 }, () => ({ x: Math.random() * bg.width, y: Math.random() * bg.height * .7, r: Math.random() * 1.4 + .3, p: Math.random() * 6 }));
  flakes = Array.from({ length: 180 }, () => ({ x: Math.random() * bg.width, y: Math.random() * bg.height, r: Math.random() * 3.5 + .8, d: Math.random() * 6 }));
}
sizeBg(); addEventListener("resize", sizeBg);
addEventListener("mousemove", e => mx = (e.clientX / innerWidth - .5) * 2);
setInterval(() => shoot.push({ x: Math.random() * bg.width, y: Math.random() * bg.height * .3, vx: 9 + Math.random() * 5, vy: 4 + Math.random() * 3, life: 40 }), 3500);
(function bgLoop(t) {
  bctx.clearRect(0, 0, bg.width, bg.height);
  stars.forEach(s => { bctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(t / 900 + s.p)); bctx.fillStyle = "#fff"; bctx.beginPath(); bctx.arc(s.x, s.y, s.r, 0, 7); bctx.fill(); });
  shoot = shoot.filter(s => s.life > 0);
  shoot.forEach(s => {
    s.x += s.vx; s.y += s.vy; s.life--; bctx.globalAlpha = s.life / 40; bctx.strokeStyle = "#fff"; bctx.lineWidth = 2;
    bctx.beginPath(); bctx.moveTo(s.x, s.y); bctx.lineTo(s.x - s.vx * 6, s.y - s.vy * 6); bctx.stroke();
  });
  bctx.fillStyle = "#fff";
  flakes.forEach(f => {
    f.y += f.r * .35 + .3; f.d += .01; f.x += Math.sin(f.d) * .4 + mx * f.r * .35;
    if (f.y > bg.height) { f.y = -6; f.x = Math.random() * bg.width; }
    if (f.x > bg.width + 10) f.x = -10; if (f.x < -10) f.x = bg.width + 10;
    bctx.globalAlpha = .35 + f.r / 6; bctx.beginPath(); bctx.arc(f.x, f.y, f.r, 0, 7); bctx.fill();
  });
  requestAnimationFrame(bgLoop);
})(0);

/* ---------- Konfetti, gnistor, fyrverkerier ---------- */
const conf = $("confetti"), cctx = conf.getContext("2d");
let pieces = [], sparks = [];
function sizeConf() { conf.width = innerWidth; conf.height = innerHeight; }
sizeConf(); addEventListener("resize", sizeConf);
function boom(n = 260) {
  const cols = ["#ff3b4e", "#2dff8a", "#ffd54a", "#fff", "#4cc9f0", "#ff7ad9"];
  for (let i = 0; i < n; i++) pieces.push({ x: innerWidth / 2, y: innerHeight * .55, vx: (Math.random() - .5) * 28, vy: Math.random() * -24 - 4, w: Math.random() * 8 + 4, h: Math.random() * 12 + 4, c: cols[rnd(cols.length)], a: Math.random() * 6, life: 260 });
}
function spark(x, y, o = {}) {
  const life = o.life || 30;
  sparks.push({ x, y, vx: o.vx ?? (Math.random() - .5) * 1.5, vy: o.vy ?? (Math.random() - .5) * 1.5, life, max: life, h: o.h ?? rnd(360), r: o.r || 2.5, g: o.g || 0 });
}
function firework(x = innerWidth * (.1 + Math.random() * .8), y = innerHeight * (.1 + Math.random() * .4)) {
  const h = rnd(360);
  for (let i = 0; i < 100; i++) { const a = Math.PI * 2 * i / 100, s = Math.random() * 6 + 2; spark(x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 60 + rnd(35), h: h + rnd(50), r: 2.6, g: .07 }); }
  noise(.35, .08); tone(300 + rnd(300), .3, "triangle", .05);
}
addEventListener("pointermove", e => spark(e.clientX, e.clientY, { life: 26, r: 3, h: (performance.now() / 6) % 360 }));
(function confLoop() {
  cctx.globalCompositeOperation = "source-over"; cctx.clearRect(0, 0, conf.width, conf.height);
  pieces = pieces.filter(p => p.life > 0);
  pieces.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += .4; p.vx *= .99; p.a += .2; p.life--;
    cctx.save(); cctx.translate(p.x, p.y); cctx.rotate(p.a); cctx.fillStyle = p.c; cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cctx.restore();
  });
  cctx.globalCompositeOperation = "lighter";
  sparks = sparks.filter(s => s.life > 0);
  sparks.forEach(s => {
    s.x += s.vx; s.y += s.vy; s.vy += s.g; if (s.g) s.vx *= .985; s.life--;
    cctx.globalAlpha = s.life / s.max; cctx.fillStyle = `hsl(${s.h},100%,60%)`;
    cctx.beginPath(); cctx.arc(s.x, s.y, s.r, 0, 7); cctx.fill();
  });
  cctx.globalAlpha = 1;
  requestAnimationFrame(confLoop);
})();

/* ---------- Intro ---------- */
$("intro").onclick = () => {
  if ($("introGift").classList.contains("open")) return;
  $("introGift").classList.add("open");
  sweep(150, 1400, .8); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, .3, "triangle", .1, .5 + i * .1));
  wait(() => { flash(); firework(innerWidth / 2, innerHeight / 2); boom(160); $("intro").classList.add("gone"); }, 750);
  wait(() => { firework(innerWidth * .25, innerHeight * .3); firework(innerWidth * .75, innerHeight * .3); }, 1100);
};

/* ---------- Kort + ljusslinga ---------- */
let finaleOn = false;
function renderLights() {
  $("lights").innerHTML = GAMES.map((g, i) => `<span class="bulb ${saved.includes(i) ? "on" : ""}" style="--c:${g.color}"></span>`).join("");
  if (saved.length >= GAMES.length) {
    $("heroText").textContent = "Alla fem presenter öppnade! Njut av spelen och god jul! 🎉";
    if (!finaleOn) { finaleOn = true; setInterval(() => firework(), 1100); }
  }
}
function renderCards() {
  $("gifts").innerHTML = "";
  GAMES.forEach((g, i) => {
    const done = saved.includes(i), T = TYPES[g.type];
    const card = document.createElement("div");
    card.className = "card " + (done ? "unlocked" : "locked");
    card.style.setProperty("--c", g.color);
    card.innerHTML = `
      <div class="cvr">${g.cover ? `<img src="${g.cover}" alt="">` : `<span style="font-size:80px">${done ? "🎮" : ""}</span>`}<div class="box">🎁</div></div>
      <h3>${done ? g.title : "Present #" + (i + 1)}</h3>
      <div class="tag">${done ? "Upplåst ✅" : T.icon + " " + T.name}</div>
      <button class="btn">${done ? "Visa nyckel" : "Öppna"}</button>
      <div class="holo"></div><div class="shine"></div>`;
    const act = () => { sfx.click(); done ? showReveal(i, false) : openGame(i); };
    card.querySelector("button").onclick = act;
    card.querySelector(".cvr").onclick = act;
    card.onmousemove = e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", x * 100 + "%"); card.style.setProperty("--my", y * 100 + "%");
      card.style.transform = `rotateY(${(x - .5) * 22}deg) rotateX(${-(y - .5) * 22}deg) scale(1.05)`;
    };
    card.onmouseleave = () => card.style.transform = "";
    $("gifts").appendChild(card);
  });
  renderLights();
}

/* ---------- Minigames ---------- */
const TYPES = {
  catch: {
    name: "Fånga paketen", icon: "🧺",
    desc: goal => `Flytta korgen med musen, fingret eller piltangenterna. Fånga ${goal} paket och undvik kolbitarna 🪨. Du har 3 liv.`,
    start(stage, goal, api) {
      const c = document.createElement("canvas"); c.width = 480; c.height = 640; stage.appendChild(c);
      const ctx = c.getContext("2d"), W = 480, H = 640;
      let score = 0, lives = 3, items = [], spawn = 0, speed = 1, bx = W / 2, raf, last = performance.now(), keys = {}, over = false;
      const hud = () => api.hud(`🎁 ${score}/${goal} &nbsp; ${"❤️".repeat(lives)}${"🖤".repeat(3 - lives)}`); hud();
      const mv = x => { const r = c.getBoundingClientRect(); bx = (x - r.left) * (W / r.width); };
      const onM = e => mv(e.clientX), onT = e => { e.preventDefault(); mv(e.touches[0].clientX); };
      const kd = e => keys[e.key] = true, ku = e => keys[e.key] = false;
      c.addEventListener("mousemove", onM); c.addEventListener("touchmove", onT, { passive: false }); c.addEventListener("touchstart", onT, { passive: false });
      addEventListener("keydown", kd); addEventListener("keyup", ku);
      const loop = t => {
        if (over) return;
        const dt = Math.min((t - last) / 16.67, 3); last = t;
        if (keys.ArrowLeft || keys.a) bx -= 9 * dt; if (keys.ArrowRight || keys.d) bx += 9 * dt;
        bx = Math.max(45, Math.min(W - 45, bx));
        spawn -= dt;
        if (spawn <= 0) {
          const bad = Math.random() < .28;
          items.push({ x: 30 + Math.random() * (W - 60), y: -30, v: (2.6 + Math.random() * 1.6) * speed, bad, e: bad ? "🪨" : ["🎁", "🎁", "⭐", "🍬"][rnd(4)] });
          spawn = 36 / speed;
        }
        items.forEach(it => it.y += it.v * dt);
        items = items.filter(it => {
          if (it.y > H - 85 && it.y < H - 25 && Math.abs(it.x - bx) < 52) {
            if (it.bad) { lives--; sfx.bad(); api.shake(); } else { score++; speed += .035; sfx.good(); }
            hud(); return false;
          }
          return it.y < H + 40;
        });
        ctx.clearRect(0, 0, W, H); ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = "36px serif"; items.forEach(it => ctx.fillText(it.e, it.x, it.y));
        ctx.font = "68px serif"; ctx.fillText("🧺", bx, H - 50);
        if (lives <= 0) { over = true; api.lose(); } else if (score >= goal) { over = true; api.win(); } else raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => { over = true; cancelAnimationFrame(raf); removeEventListener("keydown", kd); removeEventListener("keyup", ku); };
    }
  },

  memory: {
    name: "Julmemory", icon: "🃏",
    desc: goal => `Hitta alla 8 par på max ${goal} drag. Tänk efter!`,
    start(stage, goal, api) {
      const em = ["🎅", "🦌", "⛄", "🎄", "🔔", "🍪", "🧦", "🕯️"];
      const deck = shuffle([...em, ...em]);
      const grid = document.createElement("div"); grid.className = "mem"; stage.appendChild(grid);
      let first = null, lock = false, moves = 0, matched = 0, timers = [];
      const hud = () => api.hud(`Drag: ${moves}/${goal} &nbsp; Par: ${matched}/8`); hud();
      deck.forEach(e => {
        const b = document.createElement("button"); b.className = "mcard"; b.dataset.e = e;
        b.innerHTML = `<div class="in"><div class="b">❄️</div><div class="f">${e}</div></div>`;
        b.onclick = () => {
          if (lock || b.classList.contains("flip")) return;
          b.classList.add("flip"); sfx.flip();
          if (!first) { first = b; return; }
          moves++; lock = true;
          const a = first; first = null;
          if (a.dataset.e === b.dataset.e) {
            matched++; a.classList.add("done"); b.classList.add("done"); sfx.good(); lock = false; hud();
            if (matched === 8) timers.push(wait(api.win, 700));
            else if (moves >= goal) timers.push(wait(api.lose, 700));
          } else {
            hud();
            timers.push(wait(() => { a.classList.remove("flip"); b.classList.remove("flip"); lock = false; if (moves >= goal) api.lose(); }, 800));
          }
        };
        grid.appendChild(b);
      });
      return () => timers.forEach(clearTimeout);
    }
  },

  whack: {
    name: "Snögubbejakt", icon: "⛄",
    desc: goal => `Klicka på ${goal} snögubbar ⛄ på 30 sekunder. Klicka INTE på Grinchen 👹. 3 missar och du är ute.`,
    start(stage, goal, api) {
      const grid = document.createElement("div"); grid.className = "holes"; stage.appendChild(grid);
      let score = 0, lives = 3, time = 30, over = false, holes = [], timers = [], spawnI, clockI, rate = 800;
      const hud = () => api.hud(`⛄ ${score}/${goal} &nbsp; ⏱ ${time}s &nbsp; ${"❤️".repeat(lives)}`); hud();
      for (let i = 0; i < 9; i++) {
        const h = document.createElement("div"); h.className = "hole"; h.innerHTML = "<span></span>"; h.up = false;
        h.onpointerdown = () => {
          if (!h.up || over) return;
          h.up = false; h.classList.add("hit"); h.classList.remove("up");
          if (h.bad) { lives--; sfx.bad(); api.shake(); } else { score++; sfx.good(); }
          hud(); check();
        };
        grid.appendChild(h); holes.push(h);
      }
      function check() {
        if (over) return;
        if (score >= goal) { over = true; stop(); api.win(); }
        else if (lives <= 0 || time <= 0) { over = true; stop(); api.lose(); }
      }
      function stop() { clearInterval(clockI); timers.forEach(clearTimeout); clearTimeout(spawnI); }
      function spawn() {
        if (over) return;
        const free = holes.filter(h => !h.up);
        if (free.length) {
          const h = free[rnd(free.length)]; h.bad = Math.random() < .25;
          h.firstChild.textContent = h.bad ? "👹" : "⛄"; h.up = true; h.classList.remove("hit"); h.classList.add("up");
          timers.push(wait(() => { h.up = false; h.classList.remove("up"); }, 900));
        }
        rate = Math.max(380, rate - 8); spawnI = setTimeout(spawn, rate);
      }
      spawn();
      clockI = setInterval(() => { time--; hud(); check(); }, 1000);
      return () => { over = true; stop(); };
    }
  },

  simon: {
    name: "Ljussekvens", icon: "💡",
    desc: goal => `Titta på ljusen och upprepa sekvensen. Klara ${goal} rundor i rad!`,
    start(stage, goal, api) {
      const cols = ["#ff3b4e", "#2dff8a", "#ffd54a", "#4cc9f0"], notes = [330, 392, 494, 587];
      const box = document.createElement("div"); box.className = "simon"; stage.appendChild(box);
      let seq = [], idx = 0, accept = false, timers = [], pads = [];
      const hud = t => api.hud(t || `Runda ${seq.length}/${goal}`);
      const light = i => { pads[i].classList.add("lit"); tone(notes[i], .3, "triangle", .12); timers.push(wait(() => pads[i].classList.remove("lit"), 350)); };
      cols.forEach((c, i) => {
        const p = document.createElement("button"); p.className = "pad"; p.style.setProperty("--c", c); p.textContent = ["🎄", "🔔", "⭐", "❄️"][i];
        p.onclick = () => {
          if (!accept) return; light(i);
          if (seq[idx] !== i) { accept = false; api.shake(); return api.lose(); }
          idx++;
          if (idx === seq.length) { accept = false; if (seq.length >= goal) timers.push(wait(api.win, 500)); else timers.push(wait(next, 900)); }
        };
        box.appendChild(p); pads.push(p);
      });
      function next() {
        seq.push(rnd(4)); idx = 0; accept = false; hud("Titta...");
        seq.forEach((n, k) => timers.push(wait(() => light(n), 600 + k * 650)));
        timers.push(wait(() => { accept = true; hud(`Din tur! Runda ${seq.length}/${goal}`); }, 600 + seq.length * 650));
      }
      timers.push(wait(next, 500));
      return () => timers.forEach(clearTimeout);
    }
  },

  reaction: {
    name: "Perfekt timing", icon: "🎯",
    desc: goal => `Stoppa markören i det gröna fältet ${goal} gånger. Du har 3 missar på dig.`,
    start(stage, goal, api) {
      const box = document.createElement("div"); box.className = "reaction"; stage.appendChild(box);
      box.innerHTML = `<h3>Tryck STOPPA när markören är i det gröna!</h3>
        <div class="rbar"><div class="rzone"></div><div class="rmark"></div></div>
        <button class="btn rbtn">STOPPA</button>`;
      const zone = box.querySelector(".rzone"), mark = box.querySelector(".rmark"), btn = box.querySelector(".rbtn");
      let pos = 0, dir = 1, speed = 72, zoneStart = 40, zoneW = 24, score = 0, lives = 3, over = false, raf, last = performance.now();
      const hud = () => api.hud(`🎯 ${score}/${goal} &nbsp; ${"❤️".repeat(lives)}${"🖤".repeat(3 - lives)}`); hud();
      function newZone() {
        zoneW = Math.max(10, 24 - score * 2.6);
        zoneStart = Math.random() * (100 - zoneW);
        zone.style.left = zoneStart + "%"; zone.style.width = zoneW + "%";
      }
      newZone();
      function loop(t) {
        if (over) return;
        const dt = Math.min((t - last) / 1000, .05); last = t;
        pos += dir * speed * dt;
        if (pos >= 100) { pos = 100; dir = -1; }
        if (pos <= 0) { pos = 0; dir = 1; }
        mark.style.left = pos + "%";
        raf = requestAnimationFrame(loop);
      }
      raf = requestAnimationFrame(loop);
      btn.onclick = () => {
        if (over) return;
        const hit = pos >= zoneStart && pos <= zoneStart + zoneW;
        if (hit) { score++; sfx.good(); speed += 7; }
        else { lives--; sfx.bad(); api.shake(); }
        hud();
        if (score >= goal) { over = true; cancelAnimationFrame(raf); api.win(); return; }
        if (lives <= 0) { over = true; cancelAnimationFrame(raf); api.lose(); return; }
        newZone();
      };
      return () => { over = true; cancelAnimationFrame(raf); };
    }
  }
};

/* ---------- Modal / spelflöde ---------- */
let cur = 0, cleanup = null;
const api = {
  hud: t => $("hudInfo").innerHTML = t,
  shake: shakeScreen,
  win() { stopGame(); closeGame(); unlock(cur); },
  lose() {
    stopGame(); sfx.lose();
    $("ovIcon").textContent = "😅"; $("ovTitle").textContent = "Aj! Försök igen";
    $("ovDesc").textContent = "Det gick inte hela vägen, men du klarar det!";
    $("startBtn").textContent = "Försök igen"; $("overlay").style.display = "flex";
  }
};
function stopGame() { if (cleanup) cleanup(); cleanup = null; }
function openGame(i) {
  cur = i; const g = GAMES[i], T = TYPES[g.type];
  $("hudTitle").textContent = "Present #" + (i + 1); $("hudInfo").textContent = "";
  $("ovIcon").textContent = T.icon; $("ovTitle").textContent = T.name; $("ovDesc").textContent = T.desc(g.goal);
  $("startBtn").textContent = "Starta"; $("overlay").style.display = "flex";
  $("stage").innerHTML = ""; $("modal").classList.remove("hidden");
}
function closeGame() { stopGame(); $("modal").classList.add("hidden"); }
$("closeBtn").onclick = closeGame;
$("startBtn").onclick = () => {
  sfx.click(); stopGame(); $("stage").innerHTML = ""; $("overlay").style.display = "none";
  const g = GAMES[cur]; cleanup = TYPES[g.type].start($("stage"), g.goal, api);
};

/* ====== UNLOCK-ANIMATION ====== */
function flash() {
  const f = $("flash"); f.style.transition = "none"; f.style.opacity = 1;
  wait(() => { f.style.transition = "opacity 1s"; f.style.opacity = 0; }, 40);
}
let warpRun = false;

const CINE = {
  scratch(box, g, end) {
    box.innerHTML = `<div class="scratchwrap"><div class="under">${g.cover ? `<img src="${g.cover}" alt="">` : `<div class="em">🎮</div>`}<div>${g.title}</div></div><canvas class="scratch" width="320" height="420"></canvas></div><div class="hint">✨ Skrapa för att avslöja din present ✨</div>`;
    const cv = box.querySelector("canvas"), x = cv.getContext("2d"); let down = false, n = 0, done = false;
    const gr = x.createLinearGradient(0, 0, 320, 420);
    [[0, "#c9d1dc"], [.3, "#f6f8fb"], [.55, "#9aa5b5"], [.8, "#eef1f6"], [1, "#aab4c3"]].forEach(([p, c]) => gr.addColorStop(p, c));
    x.fillStyle = gr; x.fillRect(0, 0, 320, 420);
    x.fillStyle = "rgba(0,0,0,.14)"; x.font = "bold 22px sans-serif"; x.textAlign = "center";
    for (let r = 0; r < 9; r++) x.fillText(r % 2 ? "❄ SKRAPA ❄" : "🎁 SKRAPA 🎁", 160, 40 + r * 46);
    const paint = e => {
      const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * 320 / r.width, py = (e.clientY - r.top) * 420 / r.height;
      x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(px, py, 28, 0, 7); x.fill(); n++;
      spark(e.clientX, e.clientY, { life: 24, r: 3, h: 190, vx: (Math.random() - .5) * 4, vy: (Math.random() - .5) * 4 });
      if (n % 5 === 0) tone(250 + rnd(250), .04, "sawtooth", .02);
      if (n % 10 === 0 && !done) {
        const d = x.getImageData(0, 0, 320, 420).data; let tot = 0, clr = 0;
        for (let i = 3; i < d.length; i += 256) { tot++; if (d[i] < 40) clr++; }
        if (clr / tot > .5) {
          done = true; cv.style.opacity = 0; box.querySelector(".hint").style.display = "none";
          sfx.win(); boom(300); firework(); wait(() => firework(), 300); wait(() => firework(), 600); flash(); shakeScreen(); wait(end, 1800);
        }
      }
    };
    cv.onpointerdown = e => { down = true; cv.setPointerCapture(e.pointerId); paint(e); };
    cv.onpointermove = e => { if (down && !done) paint(e); };
    cv.onpointerup = () => down = false;
  }
};

function cinematic(i, done) {
  const g = GAMES[i], cine = $("cine"), box = $("cineBox");
  cine.style.setProperty("--c", g.color); cine.classList.remove("hidden"); box.innerHTML = "";
  CINE.scratch(box, g, () => {
    warpRun = false; $("warp").style.display = "none";
    cine.classList.add("hidden"); box.innerHTML = ""; done();
  });
}

function unlock(i) {
  const first = !saved.includes(i);
  cinematic(i, () => {
    if (first) { saved.push(i); localStorage.setItem("unlocked", JSON.stringify(saved)); }
    renderCards(); showReveal(i, true);
    sfx.win(); boom(); wait(boom, 350);
    if (saved.length >= GAMES.length) wait(() => { boom(450); sfx.win(); firework(); }, 1800);
  });
}

/* ---------- Visa nyckel ---------- */
function showReveal(i, fresh) {
  const g = GAMES[i], el = $("revealKey");
  $("revealTitle").textContent = g.title;
  $("revealCover").style.display = g.cover ? "inline-block" : "none"; if (g.cover) $("revealCover").src = g.cover;
  $("redeemLink").href = g.redeem; $("copyBtn").textContent = "Kopiera";
  $("reveal").classList.remove("hidden");
  if (!fresh) { el.textContent = g.key; return; }
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789", n = g.key.length; let f = 0;
  const iv = setInterval(() => {
    f++; const rv = Math.floor(f / 3);
    el.textContent = g.key.split("").map((ch, k) => k < rv || ch === "-" ? ch : chars[rnd(chars.length)]).join("");
    if (f % 2 === 0) tone(600 + rnd(600), .04, "square", .02);
    if (rv >= n) { clearInterval(iv); el.textContent = g.key; }
  }, 40);
}
$("copyBtn").onclick = () => { navigator.clipboard.writeText($("revealKey").textContent); $("copyBtn").textContent = "Kopierad! ✅"; sfx.good(); };
$("revealClose").onclick = () => $("reveal").classList.add("hidden");

renderCards();