# Prompts de assets: Perazzo Odontologia

Você gera por fora (Higgsfield, Kling, Veo, Midjourney, etc.) e salva com o **nome exato** na pasta `assets-entrada/` na raiz do repo. A conversão (WebP, frames, encode para scrub) fica comigo.

Regras para todos os prompts:
- nada de texto, logo, rosto de paciente ou procedimento em andamento (CFO)
- mesma proporção entre o frame inicial e o final de cada vídeo (senão aparecem barras)
- gere de 2 a 4 variações e escolha a melhor

## Preâmbulo A: CG cinematográfico (hero e fechamento)
Cole palavra por palavra no início de cada prompt do hero e do fechamento:

> Cinematic CG render in the style of a high-end animated feature film, physically based materials, volumetric light, subtle film grain, faithful to the real architecture in the reference photo, palette deep petrol blue (#0d1b24), warm cream (#f7f5f0), sea-green accents (#0f6b5c), no text, no logos, no people, not claymation, not low-poly.

## Preâmbulo B: foto editorial (páginas de tratamento)
> Photoreal editorial dental-clinic photography, calm, warm cream (#f7f5f0) and deep petrol blue (#0d1b24) palette, soft natural light, 35mm, shallow depth of field, no text, no logos, no people's faces.

---

## 1. Hero: Eco Business em CG (image-to-image)
**Referência obrigatória:** uma foto real da fachada do Empresarial Eco Business (R. Antônio Rabelo Júnior, 161, Miramar), de preferência de baixo para cima, com a fachada inteira e o céu. A foto `8.jpeg` do site atual é o consultório por dentro, então não serve aqui.

| Arquivo | Proporção / resolução | Prompt (depois do Preâmbulo A) |
|---|---|---|
| `hero-noite.png` | 16:9, 2560×1440 | Re-render the reference building facade at night, same camera angle and framing. Deep petrol-blue sky with a few stars, distant ocean horizon of Miramar on the left, scattered dim office windows. One window on the 25th floor is dark but clearly framed, slightly brighter frame edge, the hero of the shot. Calm, quiet, 3am mood. |
| `hero-noite-acesa.png` | 16:9, 2560×1440 | Same image as hero-noite (use it as reference), identical in every pixel except the 25th-floor window, which is now lit from inside with warm neutral light (#f3d9a4) and a soft glow spilling on the facade. |
| `hero-amanhecer.png` | 16:9 | Same building and framing, blue hour at dawn, pale peach horizon, windows mostly dark. |
| `hero-dia.png` | 16:9 | Same building and framing, bright tropical morning, soft clouds, crisp facade. |
| `hero-entardecer.png` | 16:9 | Same building and framing, golden hour, warm sidelight on the facade, sky shifting to petrol blue. |
| `hero-noite-m.png` / `hero-noite-acesa-m.png` | 9:16, 1440×2560 | Vertical versions of the two night shots, building centered, the lit window in the upper third. |

**Planos com transparência** (para o parallax; peça "isolate on transparent background" ou recorte com remove-bg):
- `plano-ceu.png`: só o céu, sem prédio (inpainting do prédio).
- `plano-predio.png`: só o prédio, com fundo transparente.
- `plano-orla.png`: cidade e mar, com fundo transparente.

## 2. Fechamento: a janela acende (image-to-video)
| Arquivo | Especificação | Prompt |
|---|---|---|
| `fechamento.mp4` | 5 s, 1080p, 16:9, sem áudio. Frame inicial `hero-noite.png`, frame final `hero-noite-acesa.png` | Slow cinematic push-in toward the dark 25th-floor window; the window light switches on smoothly and warmly; locked, steady camera, no flicker, no camera shake. |

## 3. Jornada pela clínica (vídeo real)
Base: vídeo da clínica "Um passeio pelo nosso consultório" (YouTube `ZBcC2Y-5sig`), extraído por mim com `scripts/frames.mjs`. **Só se o vídeo tiver resolução baixa ou cortes bruscos:** escolha de 4 a 6 frames-chave em `public/tour/d/` e gere:
| Arquivo | Especificação | Prompt |
|---|---|---|
| `tour-k1.png … tour-k6.png` | 16:9, 2560×1440, image-to-image a partir de cada frame-chave | Preâmbulo A + "Re-render this exact dental clinic room, same layout, same furniture and equipment positions, clean and bright, soft morning light." |
| `tour-t12.mp4 … tour-t56.mp4` | 4 s cada, frame inicial kN e frame final kN+1 | Smooth continuous camera walk from frame one to frame two, natural and aesthetic, steady gimbal movement, no morphing of objects. |

## 4. Página de lentes e facetas (pico da página)
| Arquivo | Especificação | Prompt (depois do Preâmbulo B) |
|---|---|---|
| `faceta-a.png` | 16:9, 2560×1440, fundo `#0d1b24` | Macro shot of a single thin translucent porcelain veneer held in tweezers, backlit, dark petrol background, extreme detail of the ceramic layers. |
| `faceta-b.png` | idem | The same veneer, same position; a raking warm light now reveals the internal translucency gradient from incisal edge to body. |
| `faceta.mp4` | 5 s, frames a → b | Smooth transition from frame one to frame two, slow light sweep across the porcelain, locked camera. |

## 5. Implantes
`implante.png` (16:9) com o Preâmbulo B + "Treatment planning table: plaster dental model, surgical guide and a tablet showing a 3D scan, soft daylight, no surgery, no blood."

## 6. Clareamento
`clareamento.png` (16:9) com o Preâmbulo B + "Porcelain shade guide fanned out in macro, gradient of tooth shades, cream backdrop."

## 7. Do Dr. Raphael Perazzo (foto real, não gerar)
`dr-perazzo.jpg`: retrato real 4:5, luz suave, fundo neutro claro. Pela regra do CFO e pela credibilidade, não usamos rosto gerado por IA.

---
Quando os arquivos estiverem em `assets-entrada/`, me avise. Eu converto (AVIF/WebP, frames, `encode.sh`), troco os placeholders e publico como versão `v4-assets`.
