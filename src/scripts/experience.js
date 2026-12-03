// Uma cena, uma rolagem: o prédio ao pôr do sol → mergulho na janela da sala 2501 → caminhada pela clínica.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const exp = $("#exp"), bld = $("#bld"), sky = $("#sky"), sun = $("#sun");
const flash = $("#flash"), interior = $("#interior"), cv = $("#cv"), ctx = cv.getContext("2d");
const fade = [$("#intro"), $("#hint"), $("#hot"), $("#hotLabel")];
const panels = $$(".panel").map(el => { const [a, b] = el.dataset.r.split(",").map(Number); return { el, a, b, v: el.querySelector("video") }; });
const hud = $("#hud"), hudLinks = $$("#hud a");

// ---- tempos da rolagem (0..1 do trilho) ----
const DIVE = 0.17;           // fim do mergulho
const IN_START = 0.15, IN_END = 0.995;
const AFTER_FLASH = 0.205;   // onde o clique na janela leva

// ---- relógio de João Pessoa ----
const clock = $("#clock");
const tickClock = () => { clock.textContent = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Fortaleza" }).format(new Date()); };
tickClock(); setInterval(tickClock, 30000);

// ---- geometria do prédio ----
const WX = 601 / 1116, WY = 236 / 2000; // centro da janela 2501 na imagem
let vw, vh, bw, bh, bx, by, R = 1;
function layout() {
  vw = innerWidth; vh = innerHeight;
  bh = vh * (vw < 760 ? 0.94 : 0.92); bw = bh * 1116 / 2000;
  bx = vw < 760 ? (vw - bw) / 2 : Math.min(vw * 0.6, vw - bw * 0.55) - bw / 2;
  by = vh - bh;
  bld.style.height = bh + "px";
  R = Math.max(1, exp.offsetHeight - vh);
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  last = -1;
}

// ---- quadros do interior ----
const N = 120, frames = new Array(N);
const src = i => `/tour/c/${String(i + 1).padStart(4, "0")}.webp`;
function load(i) { if (frames[i]) return frames[i]; const im = new Image(); im.decoding = "async"; im.src = src(i); im.onload = () => { last = -1; }; return (frames[i] = im); }
function loadAll() {
  const order = [...Array(N).keys()].sort((a, b) => (a % 6 ? 1 : 0) - (b % 6 ? 1 : 0)); // 1 a cada 6 primeiro
  let k = 0; const step = () => { for (let n = 0; n < 6 && k < order.length; n++) load(order[k++]); if (k < order.length) setTimeout(step, 60); };
  step();
}
function draw(fi, zoom) {
  let im = frames[fi];
  if (!im || !im.naturalWidth) { for (let d = 1; d < N; d++) { const a = frames[fi - d], b = frames[fi + d]; if (a && a.naturalWidth) { im = a; break; } if (b && b.naturalWidth) { im = b; break; } } }
  if (!im || !im.naturalWidth) return;
  const s = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight) * zoom;
  const w = im.naturalWidth * s, h = im.naturalHeight * s;
  ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) * 0.42, w, h);
}

// ---- loop ----
let last = -1;
const easeIn = t => t * t * t, easeOut = t => 1 - Math.pow(1 - t, 3);
function frame() {
  const p = clamp((scrollY - exp.offsetTop) / R);
  if (p !== last) { render(p); last = p; }
  requestAnimationFrame(frame);
}
function render(p) {
  // 1) mergulho na janela
  const d = clamp(p / DIVE);
  const s = reduce ? 1 : Math.exp(Math.log(34) * easeIn(d));
  const ox = bw * WX, oy = bh * WY;                        // janela no prédio (px)
  const m = reduce ? 0 : easeOut(clamp(d * 1.5));
  const dx = (vw / 2 - (bx + ox)) * m, dy = (vh / 2 - (by + oy)) * m;
  const tx = bx + ox - ox * s + dx, ty = by + oy - oy * s + dy;
  const showOut = p < 0.22;
  bld.style.visibility = sky.style.visibility = sun.style.visibility = showOut ? "visible" : "hidden";
  if (showOut) {
    bld.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
    const k = reduce ? 0 : easeIn(d);
    sky.style.transform = `scale(${1 + 0.18 * k}) translateY(${(m * 6).toFixed(2)}%)`;
    sun.style.transform = `scale(${1 + 0.3 * k})`;
  }
  const fo = 1 - clamp(p / 0.03);
  fade.forEach(el => { el.style.opacity = fo; el.style.pointerEvents = fo > 0.5 ? "" : "none"; });

  // 2) clarão quente ao atravessar o vidro
  const up = clamp((d - 0.55) / 0.4), down = 1 - clamp((p - DIVE) / 0.05);
  flash.style.opacity = Math.min(up, down).toFixed(3);

  // 3) caminhada pela clínica
  const io = clamp((p - IN_START) / 0.04);
  interior.style.opacity = io.toFixed(3);
  if (io > 0) {
    const f = clamp((p - IN_START) / (IN_END - IN_START));
    draw(Math.round(f * (N - 1)), 1.04 + 0.06 * f);
  }

  // 4) painéis 01–05
  let cur = -1;
  panels.forEach((P, i) => {
    const o = clamp((p - P.a) / 0.02) * clamp((P.b - p) / 0.02);
    P.el.style.opacity = o.toFixed(3);
    P.el.style.visibility = o > 0.01 ? "visible" : "hidden";
    const y = ((1 - o) * 24).toFixed(1);
    P.el.style.transform = vw < 760 ? `translateY(${y}px)` : `translateY(calc(-50% + ${y}px))`;
    if (p >= P.a - 0.01) cur = i;
    if (P.v) { if (o > 0.2 && P.v.paused) { P.v.preload = "auto"; P.v.play().catch(() => {}); } else if (o <= 0.2 && !P.v.paused) P.v.pause(); }
  });
  hud.classList.toggle("on", p > AFTER_FLASH - 0.01 && p < 0.995);
  hudLinks.forEach((a, i) => a.setAttribute("aria-current", i === cur ? "true" : "false"));
}

// ---- rolagem programada (clique na janela, HUD, âncoras) ----
let tween = 0;
function scrollToP(p, dur = 1400) {
  const target = exp.offsetTop + p * R;
  if (reduce) { scrollTo(0, target); return; }
  const from = scrollY, t0 = performance.now(), id = ++tween;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const step = now => { if (id !== tween) return; const t = clamp((now - t0) / dur); scrollTo(0, from + (target - from) * ease(t)); if (t < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
["wheel", "touchstart", "keydown"].forEach(ev => addEventListener(ev, () => { tween++; }, { passive: true }));
$("#hot").addEventListener("click", () => scrollToP(AFTER_FLASH, 2600));
const byId = Object.fromEntries(panels.map(P => [P.el.id, P]));
$$('a[href^="#"]').forEach(a => {
  const P = byId[a.getAttribute("href").slice(1)];
  if (P) a.addEventListener("click", e => { e.preventDefault(); scrollToP(P.a + 0.035); });
});

// ---- partida ----
const bar = $("#loadbar"), loader = $("#loader");
const img = bld.querySelector("img");
const first = load(0);
const ready = Promise.all([img.decode().catch(() => {}), new Promise(r => { first.onload = () => { last = -1; r(); }; first.onerror = r; })]);
let fake = 0; const fill = setInterval(() => { fake = Math.min(90, fake + 7); bar.style.width = fake + "%"; }, 120);
Promise.race([ready, new Promise(r => setTimeout(r, 5000))]).then(() => {
  clearInterval(fill); bar.style.width = "100%";
  setTimeout(() => loader.classList.add("done"), 250);
  loadAll();
});
addEventListener("resize", layout);
layout();
requestAnimationFrame(frame);
