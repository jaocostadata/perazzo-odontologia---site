// Uma cena, uma rolagem: o prédio ao pôr do sol → mergulho na janela da sala 2501 → caminhada pela clínica em CG.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const exp = $("#exp"), stage = $("#stage"), bld = $("#bld"), sky = $("#sky"), sun = $("#sun");
const flash = $("#flash"), interior = $("#interior"), cv = $("#cv"), ctx = cv.getContext("2d");
const fade = [$("#intro"), $("#hint"), $("#hot"), $("#hotLabel")];
const panels = $$(".panel").map(el => { const [a, b] = el.dataset.r.split(",").map(Number); return { el, a, b }; });
const hud = $("#hud"), hudLinks = $$("#hud a");
const cap = $("#sceneCap"), capN = $("#sceneN"), capT = $("#sceneT");

// ---- tempos da rolagem (0..1 do trilho) ----
const DIVE = 0.17;                 // fim do mergulho na janela
const W0 = 0.19, WL = 0.16;        // caminhada: início e duração de cada cena (igual ao index.astro)
const ENTER_AT = W0 + 0.045;       // onde o clique na janela deixa a pessoa

// ---- cenas em CG: caminho de câmera em coordenadas da imagem (centro x,y e zoom) ----
const SCENES = [
  { src: "/cg/recepcao.webp",    t: "Recepção",            a: [0.36, 0.52, 1.00], b: [0.58, 0.50, 1.10] },
  { src: "/cg/cafe.webp",        t: "Café e água",         a: [0.46, 0.50, 1.04], b: [0.70, 0.46, 1.14] },
  { src: "/cg/recepcao-tv.webp", t: "Sala de espera",      a: [0.40, 0.44, 1.02], b: [0.62, 0.58, 1.12] },
  { src: "/cg/consultorio.webp", t: "Consultório",         a: [0.40, 0.50, 1.00], b: [0.66, 0.56, 1.12] },
  { src: "/cg/vista-mar.webp",   t: "Vista do 25º andar",  a: [0.52, 0.46, 1.00], b: [0.86, 0.42, 1.22] },
];
const imgs = SCENES.map(s => { const im = new Image(); im.decoding = "async"; im.src = s.src; im.onload = () => { last = -1; }; return im; });

// ---- relógio de João Pessoa ----
const clock = $("#clock");
const tickClock = () => { clock.textContent = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Fortaleza" }).format(new Date()); };
tickClock(); setInterval(tickClock, 30000);

// ---- geometria ----
const WX = 601 / 1116, WY = 236 / 2000; // centro da janela 2501 na imagem do prédio
let vw, vh, bw, bh, bx, by, R = 1, dpr = 1;
function layout() {
  vw = innerWidth; vh = innerHeight;
  bh = vh * (vw < 760 ? 0.94 : 0.92); bw = bh * 1116 / 2000;
  bx = vw < 760 ? (vw - bw) / 2 : Math.min(vw * 0.6, vw - bw * 0.55) - bw / 2;
  by = vh - bh;
  bld.style.height = bh + "px";
  R = Math.max(1, exp.offsetHeight - vh);
  dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  last = -1;
}

// desenha uma cena com câmera [cx, cy, zoom]; extra = zoom adicional, dx = deslocamento lateral (fração da tela)
function drawScene(i, cam, alpha, dx = 0) {
  const im = imgs[i];
  if (!im || !im.naturalWidth || alpha <= 0) return;
  const [cx, cy, z] = cam;
  const W = cv.width, H = cv.height, iw = im.naturalWidth, ih = im.naturalHeight;
  const s = Math.max(W / iw, H / ih) * z;
  const w = iw * s, h = ih * s;
  // centro desejado, preso para a imagem sempre cobrir a tela
  let x = W / 2 - cx * w, y = H / 2 - cy * h;
  x = clamp(x, W - w, 0); y = clamp(y, H - h, 0);
  ctx.globalAlpha = alpha;
  ctx.drawImage(im, x + dx * W, y, w, h);
  ctx.globalAlpha = 1;
}
function walk(f) {
  // f: 0..1 ao longo das 5 cenas; o último terço de cada cena é a transição para a próxima
  const n = SCENES.length, pos = clamp(f) * n, i = Math.min(n - 1, Math.floor(pos)), u = pos - i;
  const camAt = (k, t) => { const S = SCENES[k]; const e = smooth(clamp(t)); return [lerp(S.a[0], S.b[0], e), lerp(S.a[1], S.b[1], e), lerp(S.a[2], S.b[2], e)]; };
  ctx.fillStyle = "#0e0d12"; ctx.fillRect(0, 0, cv.width, cv.height);
  const T = 0.32; // duração da transição dentro da cena
  const tr = i < n - 1 ? clamp((u - (1 - T)) / T) : 0;
  const e = smooth(tr);
  // cena atual: segue o caminho e, na transição, avança um pouco mais (a câmera "passa" para o próximo ambiente)
  const cur = camAt(i, u / (1 - T * (i < n - 1 ? 1 : 0)));
  drawScene(i, [cur[0], cur[1], cur[2] * (1 + 0.16 * e)], 1, -0.06 * e);
  if (tr > 0) {
    const nx = camAt(i + 1, 0);
    drawScene(i + 1, [nx[0], nx[1], nx[2] * (1.12 - 0.12 * e)], e, 0.06 * (1 - e));
  }
  const k = tr > 0.5 ? i + 1 : i;
  if (capT.textContent !== SCENES[k].t) { capT.textContent = SCENES[k].t; capN.textContent = String(k + 1).padStart(2, "0"); }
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
  const ox = bw * WX, oy = bh * WY;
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
  stage.classList.toggle("flying", fo < 0.5);

  // 2) clarão quente ao atravessar o vidro
  const up = clamp((d - 0.55) / 0.4), down = 1 - clamp((p - DIVE) / 0.05);
  flash.style.opacity = Math.min(up, down).toFixed(3);

  // 3) caminhada pela clínica
  const io = clamp((p - 0.15) / 0.04);
  interior.style.opacity = io.toFixed(3);
  if (io > 0) walk((p - W0) / (WL * SCENES.length));
  cap.classList.toggle("on", p > W0 && p < 0.995);

  // 4) painéis 01–05
  let cur = -1;
  panels.forEach((P, i) => {
    const o = clamp((p - P.a) / 0.02) * clamp((P.b - p) / 0.02);
    P.el.style.opacity = o.toFixed(3);
    P.el.style.visibility = o > 0.01 ? "visible" : "hidden";
    const y = ((1 - o) * 24).toFixed(1);
    P.el.style.transform = vw < 760 ? `translateY(${y}px)` : `translateY(calc(-50% + ${y}px))`;
    if (p >= P.a - 0.01) cur = i;
  });
  hud.classList.toggle("on", p > W0 && p < 0.995);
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
// rolagem manual interrompe a animação (o toque que inicia o clique não conta)
addEventListener("wheel", () => { tween++; }, { passive: true });
addEventListener("touchmove", () => { tween++; }, { passive: true });

const enter = e => { e?.preventDefault(); if (scrollY - exp.offsetTop < ENTER_AT * R * 0.9) scrollToP(ENTER_AT, 3000); };
$("#hot").addEventListener("click", enter);
bld.querySelector("img").addEventListener("click", enter);

const byId = Object.fromEntries(panels.map(P => [P.el.id, P]));
$$('a[href^="#"]').forEach(a => {
  const P = byId[a.getAttribute("href").slice(1)];
  if (P) a.addEventListener("click", e => { e.preventDefault(); scrollToP(P.a + 0.03); });
});

// ---- partida ----
const bar = $("#loadbar"), loader = $("#loader");
const ready = Promise.all([bld.querySelector("img"), ...imgs].map(im => im.decode().catch(() => {})));
let fake = 0; const fill = setInterval(() => { fake = Math.min(90, fake + 7); bar.style.width = fake + "%"; }, 120);
Promise.race([ready, new Promise(r => setTimeout(r, 4500))]).then(() => {
  clearInterval(fill); bar.style.width = "100%";
  setTimeout(() => loader.classList.add("done"), 250);
  last = -1;
});
addEventListener("resize", layout);
layout();
requestAnimationFrame(frame);
