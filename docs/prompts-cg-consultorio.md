# Consultório Perazzo em CG: prints e prompts

O objetivo é transformar o interior real da sala 2501 no mesmo estilo de computação gráfica do prédio (realista, com cara de filme de animação de alto nível) e gerar os vídeos que ligam um ambiente ao outro. Esses vídeos substituem os quadros borrados da caminhada no site.

Os prints estão em `prints/`, já sem as faixas e as legendas do vídeo e ampliados para 1440×1560. A folha `folha-de-referencia.jpg` mostra todos lado a lado.

## Ordem no site

| Momento no site | Print de referência | Gerar |
|---|---|---|
| Janela vista de fora (fim do mergulho) | `k00-janela-2501-fachada.png` | vídeo T0 |
| Recepção: poltronas | `k03-recepcao.png` | imagem C03 |
| Recepção: cantinho do café | `k04-cafe.png` | imagem C04 |
| Recepção: TV e prateleira | `k05-recepcao-tv.png` | imagem C05 |
| Consultório | `k06-consultorio.png` | imagem C06 |
| Vista para o mar | `k07-vista-mar.png` | imagem C07 |
| Painel "Como chegar": corredor | `k01-corredor.png` | imagem C01 |
| Painel "Como chegar": porta da 2501 | `k02-porta-2501.png` | imagem C02 |

## Regras para todas as gerações

- **Image-to-image** sempre a partir do print, com força de referência alta (0,6 a 0,75). Assim a IA mantém o layout real (posição dos móveis, portas e janelas) e só muda o acabamento.
- **Gere primeiro a C06 (consultório)**, escolha a melhor e use como *style reference* em todas as outras. Isso garante a mesma luz e o mesmo acabamento em todos os ambientes.
- **Formatos:** 16:9 em 2560×1440 para o desktop e 9:16 em 1440×2560 para o celular. Se a ferramenta não fizer os dois, gere em 16:9 e use outpainting/expand para o 9:16.
- **Sem pessoas, sem texto, sem logotipo.** A IA deforma letras: na porta (C02) peça o vidro jateado liso. Eu aplico depois o logo real da Perazzo por cima.
- **Nada de procedimento, sangue ou instrumentos em uso** (regra do CFO).
- Gere de 2 a 4 variações por imagem e escolha a mais fiel ao print.

## Preâmbulo de estilo (cole no início de todos os prompts)

> Cinematic CG interior render in the style of a high-end animated feature film, physically based materials, soft global illumination, gentle volumetric light, subtle film grain, clean and calm, faithful to the exact layout, furniture and proportions of the reference photo, warm late-afternoon light coming from the window, palette of warm white walls, soft greys, black leather and light wood with warm golden accents (#ffd59a), no people, no text, no logos, not claymation, not low-poly, not cartoonish.

---

## Imagens (depois do preâmbulo)

**C03 · Recepção, poltronas** (`k03-recepcao.png`)
> Dental clinic waiting room corner: two black leather armchairs against a warm white wall, framed artwork above, a small white built-in niche on the right. Wide-angle eye-level view, cozy and quiet, golden sunset light grazing the wall.

**C04 · Cantinho do café** (`k04-cafe.png`)
> The coffee corner of the same waiting room: white cabinet with a black espresso machine, cups and a small water dispenser, a round wall clock, a small plant. Same light and materials as the waiting room, eye-level, slightly wider framing.

**C05 · TV e prateleira** (`k05-recepcao-tv.png`)
> Waiting room wall with a wall-mounted TV (screen off, dark glass reflecting the warm light), a long floating glass shelf below with a suggestion box, a small plant and framed certificates (blank, no readable text). Grey lower wall panel, warm white upper wall.

**C06 · Consultório** (`k06-consultorio.png`) ← gere primeiro
> Modern dental treatment room: grey dental chair with stool, wall-mounted X-ray arm, grey glossy upper cabinets and grey drawers, white countertop with neatly arranged supplies, recessed ceiling lights. Spotless, organized, premium, warm sunset light mixed with soft cool clinical light.

**C07 · Vista para o mar** (`k07-vista-mar.png`)
> Corner of the treatment room by a large window on the 25th floor: view of João Pessoa's seaside skyline and the Atlantic ocean at sunset, round wall clock, white office chair and a computer monitor (screen glowing softly, no readable content). The window is the brightest element, warm golden hour sky outside.

**C01 · Corredor do 25º andar** (`k01-corredor.png`)
> Clean office building corridor leading to a frosted glass door at the end, warm light glowing behind the glass, light stone floor, white walls, recessed ceiling panel lights. Calm, inviting, one-point perspective.

**C02 · Porta da sala 2501** (`k02-porta-2501.png`)
> Close view of a frosted glass clinic door with a slim stainless steel handle and a biometric reader beside it, a small black room-number plaque on the frame (blank). Smooth plain frosted glass, no lettering, warm light behind the glass.

---

## Vídeos de transição (image-to-video, frame inicial → frame final)

Kling, Veo ou Higgsfield, com **5 s, 1080p, sem áudio**, na mesma proporção das imagens. Depois que você me mandar, eu converto em quadros para a rolagem do site.

Prompt base de câmera (use em todos e acrescente a linha específica):
> Smooth continuous camera glide like a slow cinematic drone/gimbal move, steady, no shake, no cuts, no morphing or melting of objects, furniture stays solid and in place, consistent lighting.

| Arquivo | Frame inicial → final | Linha específica |
|---|---|---|
| `T0-entrada-janela.mp4` | `k00-janela-2501-fachada.png` → **C03** | The camera flies toward the single lit window on the facade and passes through the glass into the waiting room; a brief warm bloom of light as it crosses the window. |
| `T1.mp4` | C03 → C04 | The camera drifts right along the waiting room toward the coffee corner. |
| `T2.mp4` | C04 → C05 | The camera continues turning right to reveal the TV wall and the glass shelf. |
| `T3.mp4` | C05 → C06 | The camera glides through the doorway into the treatment room. |
| `T4.mp4` | C06 → C07 | The camera turns toward the large window and slowly pushes in on the sunset sea view. |
| `T5-chegada.mp4` *(opcional)* | C01 → C02 | Slow walk down the corridor toward the frosted glass door, ending close to the handle. |

Se o T0 sair estranho na passagem pelo vidro, gere em duas partes: fachada → janela em close, depois janela em close → C03.

---

## Como me entregar

Coloque na pasta `Perazzo/assets-entrada/` com estes nomes:
- imagens: `C01.png` … `C07.png` (com `-m` no fim para as versões 9:16, por exemplo `C06-m.png`)
- vídeos: `T0-entrada-janela.mp4`, `T1.mp4` … `T5-chegada.mp4`

Quando chegar, eu:
1. converto os vídeos em sequências de quadros (desktop e celular);
2. troco a caminhada atual pela versão em CG, com o T0 emendado ao mergulho na janela;
3. aplico o logo real na porta;
4. publico como `v3-cg` para você comparar com a versão atual.
