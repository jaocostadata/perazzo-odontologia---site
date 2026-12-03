// Extrai a jornada "da rua até a sala 2501" do vídeo real da clínica.
// Uso: node scripts/frames.mjs .raw/tour.f606.mp4
// Recorta a área útil do vídeo vertical (sem as faixas e as legendas),
// junta só os trechos nítidos e sem rostos, e gera WebP + manifest com as paradas.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import ffmpeg from "ffmpeg-static";

const src = process.argv[2];
if (!src) { console.error("uso: node scripts/frames.mjs <video>"); process.exit(1); }
const FPS = 3;
// [inicio, fim, parada]: parada = índice em site.json > tour (null = continua a parada anterior)
const SEG = [
  [2, 8, 0], [16, 24, null],      // chegada e estacionamento
  [40, 50, 1],                    // entrada frontal do Eco Business
  [62, 68, 2],                    // hall (sem pessoas em primeiro plano)
  [85, 91, 3],                    // elevador até o 25º
  [96, 103, 4],                   // porta da sala 2501
  [117, 121.5, 5],                  // recepção da clínica
  [124, 127.5, 6], [132.5, 136.5, null], // consultório e vista para o mar (pula o banheiro)
];
const sel = SEG.map(([a, b]) => `between(t,${a},${b})`).join("+");
const grade = "eq=contrast=1.05:saturation=0.85:gamma=0.98,colorbalance=bs=0.03:bh=0.02:rs=-0.02";
const vf = `select='${sel}',setpts=N/FRAME_RATE/TB,fps=${FPS},crop=480:520:0:132,hqdn3d=2:2:3:3,scale=960:1040:flags=lanczos,${grade},unsharp=5:5:0.5`;

const out = "public/tour/f";
rmSync("public/tour", { recursive: true, force: true }); mkdirSync(out, { recursive: true });
execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-i", src, "-an", "-vf", vf, "-c:v", "libwebp", "-quality", "70", "-compression_level", "6", `${out}/%04d.webp`], { stdio: "inherit" });
const count = readdirSync(out).length;

// posição (0..1) de início de cada parada na sequência
const total = SEG.reduce((s, [a, b]) => s + (b - a), 0);
let acc = 0; const stopsAt = [];
for (const [a, b, stop] of SEG) { if (stop !== null) stopsAt[stop] = +(acc / total).toFixed(3); acc += b - a; }
writeFileSync("public/tour/manifest.json", JSON.stringify({
  desktop: { count, pattern: "/tour/f/{n}.webp" },
  mobile: { count, pattern: "/tour/f/{n}.webp" },
  stopsAt,
}, null, 2));
console.log(count, "frames · paradas em", stopsAt.join(", "));
