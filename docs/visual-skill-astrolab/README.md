# Astrolab: rodada 2 (HUD novo, celular, semântica e boas práticas), 29/11/2026

Esta rodada corrige o HUD da rodada 1. A correção do Gabriel mandou um HUD novo, com estética de terminal, e não a volta ao visual antigo. O conteúdo científico e os textos não mudaram.

## Mudanças da rodada 2
1. **HUD novo, estética de terminal.** A leitura de dados e os botões do topo usam JetBrains Mono (OFL 1.1, em `public/fonts`, com o texto da licença em `public/fonts/LICENSE-JetBrainsMono.txt`). Os rótulos ganham um prompt (`> `), as linhas viram colunas alinhadas com `tabular-nums`, o cursor pisca e para com "reduzir movimento". Uma cor de destaque (#ffe38a, a mesma do foco e da seleção).
2. **Variações do HUD.** Três variações foram capturadas em desktop 1440×900 e celular 390×844 em `hud-variacoes/`. Recomendada: **A (âmbar)**, aplicada. Razões: é a mesma cor de destaque que o app já usa (uma cor só, como pede a correção); tem o maior contraste no texto (14,76:1); a moldura é clara. A B fica sem caixa e perde presença sobre a cena. A C introduz um segundo destaque (ciano).
3. **Celular: controles frequentes no rodapé.** Em até 700 px, Navegação, Configurações e Ajuda formam uma barra fixa no rodapé (contêiner flex). O cartão do destino fica logo acima dela. O resumo do cartão, que era cortado (e escondia "Ver painel completo"), agora cresce para cima.
4. **Alvos de toque de 44 px.** Ver a lista medida abaixo. Espaçamento de 8 px entre alvos.
5. **Gestos.** `touch-action: none` na cena (com `!important`, porque o OrbitControls grava `auto` inline). `overscroll-behavior: contain` nos painéis que rolam.
6. **Semântica.** `header` com h1 oculto ("Astrolab"), `nav` (Destinos), `main` (cena), `aside` (painel e leitura de dados). `aria-current` no destino selecionado, no lugar de `aria-pressed`.
7. **Teclado.** Ordem de Tab lógica (Navegação, Configurações, Ajuda, leitura, cartão). Onboarding e configurações prendem o foco e devolvem o foco a quem abriu. Esc fecha, nesta ordem: onboarding, configurações, navegação, painel expandido. O painel recebe o foco ao abrir e devolve ao fechar. A navegação ganhou botão Fechar.
8. **Correções encontradas na revisão.** As configurações devolviam o foco ao primeiro controle a cada preferência escolhida. O cartão aberto no celular cortava "Ver painel completo". O menu de navegação cobria o próprio botão, sem como fechar.

Detalhes e fontes: `boas-praticas.md`.

## Lista de alvos de toque (medida no Chromium, 390 e 360 px)
Menor lado de cada alvo, em px. Nenhum fica abaixo de 44, e nenhum fica coberto pela barra ou pelos painéis (`elementFromPoint`, fora dos diálogos modais).

| Alvo | Menor lado (px) | Tamanho medido (px) |
|---|---|---|
| Navegação | 44 | 105,5 × 44 |
| Configurações | 44 | 140,4 × 44 |
| Ajuda | 44 | 70,7 × 44 |
| Terra (aba do cartão) | 44 | 325 a 361 × 44 a 48,6 |
| Ver painel completo | 44 | 295 a 325 × 44 |
| Fechar (painel e navegação) | 44 | 69 a 74 × 44 |
| Mostrar fórmula | 44 | ver painel |
| Link de fonte ("Earth Fact Sheet") | 44 | 115 × 44 |
| Buscar destino (campo) | 44 | 323 a 353 × 44 |
| Cada destino da lista | 61,2 | 323 a 353 × 61,2 |
| Opções de configuração (rótulos) | 44 a 76 | 262 a 292 × 44 a 76 |
| Pular (aviso de viagem) | 44 | 54 × 44 |

## Provas (como foram feitas)
- `npx vitest run`: **34 arquivos, 228 testes, todos passam**. Novos: `src/styles.test.js` (contraste do HUD, fonte, cursor, alvos, touch-action, overscroll), `src/utils/focusTrap.test.js` (9 testes), `src/state/overlays.test.js` (4 testes).
- Contraste do HUD sobre #05070f (fórmula de luminância relativa): texto #d7dde9 **14,76:1**; secundário #b4bdd0 **10,66:1**; destaque #ffe38a **15,91:1**.
- `npm run build`: passa (exit 0).
- `npm run lint`: exit 0. Restam 16 avisos antigos: 15 em `.claude/skills/brainstorming` e 1 `react(only-export-components)` em `src/state/PreferencesProvider.jsx`. Nenhum é desta rodada.
- **Alvos (Playwright, Chromium, 390×844 e 360×740, toque emulado):** medição de cada botão, link, campo e rótulo em 6 estados (inicial, navegação aberta, cartão aberto, painel expandido, configurações, onboarding) e na viagem, 105 medições no total. Menor lado de todo alvo: 44 px ou mais. Espaçamento: nos estados sem camada por cima (inicial, cartão, painel, viagem), nenhum par de alvos fica abaixo de 8 px. Nos estados em que a navegação, as configurações ou o onboarding cobrem a tela, os pares próximos são alvos escondidos por essa camada, não vizinhos visíveis. No rodapé, Navegação e Configurações ficam com 9 px de distância em 360 px.
- **Gestos (Playwright com CDP, toque):**
  - Arrastar dentro do painel: o painel rolou (`scrollTop` cresceu); a página não rolou (`window.scrollY` = 0); o `pointerdown` começou no painel, não na cena. Feito em 390 e 360 px.
  - Arrastar sobre a cena (com o painel fechado): o `pointerdown` começou no canvas, e a página não rolou. Feito em 390 e 360 px.
  - `touch-action` computado no canvas: `none`. `overscroll-behavior` no painel: `contain`.
- **Teclado (Playwright, 1440×900):**
  - Onboarding: Tab 7 vezes, sempre dentro do diálogo. Esc fecha. Ao reabrir por Ajuda, Esc devolve o foco a Ajuda.
  - Navegação: Enter abre com foco na busca; Esc fecha e devolve o foco a Navegação.
  - Painel: Tab até "Ver painel completo", Enter expande com foco no título; Esc fecha e devolve o foco ao botão.
  - Configurações: foco entra em "Fechar"; Tab 12 vezes, sempre dentro; escolher uma opção mantém o foco nela; Esc devolve o foco a Configurações.
- **Capturas:** `rodada-2-desktop-1440.png`, `rodada-2-celular-390-inicial.png`, `rodada-2-celular-390-cartao-aberto.png`, `rodada-2-celular-390-painel.png`, `rodada-2-celular-360-navegacao.png`.

## Não verificado
- **Aparelho real:** tudo foi em Chromium com toque emulado. Não houve iPhone/Safari nem Android real. Safari pode se comportar diferente com `touch-action`, `dvh` e a barra de endereço.
- **Leitor de tela:** não foi testado com VoiceOver nem NVDA. A semântica foi conferida pela estrutura do DOM, não por leitura real.
- **Zoom e reflow:** não foi testado a 200% nem a 400% de zoom, nem em paisagem.
- **Contraste sobre a cena:** os contrastes foram medidos sobre o fundo sólido #05070f. As estrelas e os planetas atrás do HUD não foram medidos.
- **Câmera 3D por teclado:** não opera por teclado. Destinos e viagem operam (lista de navegação).
- **Arrasto da câmera sem alternativa de um toque (WCAG 2.5.7):** pendente de decisão do Gabriel (botões para girar ou aproximar).
- **Alvo ideal de 48 px:** não aplicado como mínimo.
- **Apple HIG (44 pt) e Material (48 dp):** não confirmados nesta rodada. As páginas não trouxeram o texto. Ver `boas-praticas.md`.
- **Carregamento da fonte no celular:** não medido em rede lenta. As fontes são locais em `public/fonts`.

## Rodada 1: o que mudou depois desta rodada
Itens da rodada 1 que o HUD novo substitui ou altera:
- **Item 3 (leitura a 80% de opacidade):** superado. A leitura usa o token `--hud-text` (#d7dde9, 14,76:1), e não mais a opacidade.
- **Item 4 (leitura acima da aba no celular):** mantido, com nova posição. A leitura fica em `bottom: 7.5rem` na faixa de 700 px. No celular de toque ela não é mostrada (regra de `showsSceneReadout`, que já existia).
- **Item 5 (cursor e botões na cor do tema):** os botões cedem a 0,97 ao serem pressionados, e isso continua valendo (regra 6 da skill). Seleção de texto, cursor e barra de rolagem também continuam.
- **Item 6 (foco na leitura de dados):** continua com o destaque #ffe38a, agora com contorno sólido de 2 px.
- **Item 7 (teste de contraste de 80%):** substituído pelos testes do HUD novo em `src/styles.test.js`.
- **Fonte da leitura (Inter com tabulares):** superada pela JetBrains Mono. O resto da interface segue na Inter.

Tabela da rodada 1 (superada no que diz respeito à leitura de dados):
| Par | Razão |
|---|---|
| Leitura de dados #9aa3bd a 80% sobre #05070f | 5,39:1 (antes 2,39:1) |
| Texto selecionado #05070f sobre #ffe38a | 15,91:1 |

## Capturas da rodada 1
- Mesmo estado (onboarding aberto): `antes-desktop.png` / `depois-desktop.png` e `antes-celular.png` / `depois-celular.png` (1440×900 e 390×844).
- Cena sem onboarding (depois, rodada 1): `depois-desktop-cena.png` e `depois-celular-cena.png`.
