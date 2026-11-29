# Astrolab: rodada 2 (HUD novo, celular, semântica e boas práticas), 29/11/2026

Esta rodada corrige o HUD da rodada 1. A correção do Gabriel mandou um HUD novo, com estética de terminal, e não a volta ao visual antigo. O conteúdo científico e os textos não mudaram.

## Mudanças da rodada 2
1. **HUD novo, estética de terminal.** A leitura de dados e os botões do topo usam JetBrains Mono (OFL 1.1, em `public/fonts`, com o texto da licença em `public/fonts/LICENSE-JetBrainsMono.txt`). As linhas viram colunas alinhadas com `tabular-nums`, o cursor pisca e para com "reduzir movimento". Uma cor de destaque (#ffe38a, a mesma do foco e da seleção).
2. **Rótulos curtos só na apresentação.** `src/utils/hudLabels.js` troca o rótulo na tela (ex.: "Distância média do Sol" → `dist_sol`). O conteúdo em `src/content` não muda. O texto completo fica num trecho oculto para o leitor de tela (`visually-hidden`), e aparece como dica ao passar o mouse (`title`). O mapa cobre todos os rótulos do catálogo, e um teste garante isso.
3. **Variações do HUD.** As quatro capturas (atual, A, B e C) estão em `hud-variacoes/`, em 390×844 e 1440×900. Recomendada: **A (âmbar)**, aplicada. O motivo é usar a mesma cor de destaque do app (foco e seleção), para uma cor só. Não é contraste: B é a que tem o maior contraste. Números na seção abaixo.
4. **Celular: controles frequentes no rodapé.** Em até 700 px, Navegação, Configurações e Ajuda formam uma barra fixa no rodapé (contêiner flex). O cartão do destino fica logo acima dela. O resumo do cartão aberto cresce para cima, e "Ver painel completo" deixou de ficar cortado.
5. **Alvos de toque de 44 px.** Ver a lista medida abaixo. Espaçamento de 8 px entre alvos.
6. **Gestos.** `touch-action: none` na cena (com `!important`, porque o OrbitControls grava `auto` inline). `overscroll-behavior: contain` nos painéis que rolam.
7. **Semântica.** `header` com h1 oculto ("Astrolab"), `nav` (Destinos), `main` (cena), `aside` (painel e leitura de dados). `aria-current` no destino selecionado, no lugar de `aria-pressed`.
8. **Teclado.** Ordem de Tab lógica (Navegação, Configurações, Ajuda, leitura, cartão). Onboarding e configurações prendem o foco e devolvem o foco a quem abriu. Esc fecha, nesta ordem: onboarding, configurações, navegação, painel expandido. O painel recebe o foco ao abrir e, ao fechar (Esc ou Fechar), devolve o foco ao controle que o abriu: "Ver painel completo", se foi por ele, ou a aba do destino, se foi pela aba. A navegação ganhou botão Fechar.
9. **Correções encontradas na revisão.** As configurações devolviam o foco ao primeiro controle a cada preferência escolhida. O cartão aberto no celular cortava "Ver painel completo". O menu de navegação cobria o próprio botão, sem como fechar. Ao fechar o painel, o foco ia para a aba, e não para "Ver painel completo", porque o nó guardado já tinha saído do DOM.

Detalhes e fontes: `boas-praticas.md`.

## Contraste do HUD (calculado, não estimado)
O HUD fica sobre a cena com um fundo `rgb(3 9 23 / 80%)`. O fundo efetivo é a cor desse overlay composta sobre a cena. A conta usa a luminância relativa do WCAG.

Sobre a cena escura do canvas (#03050c, fundo efetivo ≈ rgb(3, 8, 21)):

| Variação | Texto principal | Destaque (prompt, foco, seleção) |
|---|---|---|
| A âmbar (aplicada) | #d7dde9: **14,67:1** | #ffe38a: **15,81:1** |
| B verde | #cfe9d9: 15,53:1 | #8dffb0: 16,25:1 |
| C ciano | #cfe6ef: 15,44:1 | #7fe3ff: 13,65:1 |

Sobre cena branca (pior caso, fundo efetivo ≈ rgb(53, 58, 69)), a variação A: texto **8,33:1** e destaque **8,98:1**. Não há um limite de cena clara abaixo de 4,5:1 na faixa de luminância de 0 a 255, porque o overlay de 80% já escurece o fundo. O teste `src/styles.test.js` recalcula esses valores a partir dos tokens do CSS.

**Divergência com a nota de revisão.** A nota pedia texto cerca de 11,7:1 e destaque cerca de 5,5:1. Não consegui reproduzir esses números com o fundo rgb(3 9 23 / 80%) sobre a cena: a conta dá 14,67:1 e 15,81:1 (escura) e 8,33:1 e 8,98:1 (branca). Se o revisor usou outro fundo ou outra fórmula, a diferença precisa ser conferida. Os números aqui seguem a fórmula do WCAG.

## Cor de destaque: por que A
A escolha de A não é por contraste, porque B e C têm contraste igual ou maior. A tem a mesma cor de destaque do app (#ffe38a), que já marca foco e seleção. Assim o HUD e o restante da interface usam uma cor só. B e C criariam um segundo destaque.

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
| Mostrar fórmula | 44 | 125,1 × 44 (390 e 360 px, sem cobertura) |
| Link de fonte ("Earth Fact Sheet") | 44 | 115 × 44 |
| Buscar destino (campo) | 44 | 323 a 353 × 44 |
| Cada destino da lista | 61,2 | 323 a 353 × 61,2 |
| Opções de configuração (rótulos) | 44 a 76 | 262 a 292 × 44 a 76 |
| Pular (aviso de viagem) | 44 | 54 × 44 |

## Provas (como foram feitas)
- `npx vitest run`: **35 arquivos, 235 testes, todos passam**. Novos nesta correção: `src/utils/hudLabels.test.js` (5 testes: mapa, fallback, texto completo intacto, cobertura do catálogo, nomes únicos) e o contraste sobre cena escura e branca em `src/styles.test.js`. Da rodada anterior: `src/utils/focusTrap.test.js` (9) e `src/state/overlays.test.js` (4).
- `npm run build`: passa (exit 0).
- `npm run lint`: exit 0. Restam 16 avisos antigos: 15 em `.claude/skills/brainstorming` e 1 `react(only-export-components)` em `src/state/PreferencesProvider.jsx`. Nenhum é desta rodada.
- **Alvos (Playwright, Chromium, 390×844 e 360×740, toque emulado):** medição de cada botão, link, campo e rótulo em 6 estados (inicial, navegação aberta, cartão aberto, painel expandido, configurações, onboarding) e na viagem, 105 medições no total. Menor lado de todo alvo: 44 px ou mais. Espaçamento: nos estados sem camada por cima (inicial, cartão, painel, viagem), nenhum par de alvos fica abaixo de 8 px. Nos estados em que a navegação, as configurações ou o onboarding cobrem a tela, os pares próximos são alvos escondidos por essa camada, não vizinhos visíveis. No rodapé, Navegação e Configurações ficam com 9 px de distância em 360 px.
- **Foco ao fechar o painel (Playwright, 1440×900):** expandido pelo resumo, Esc e Fechar devolvem o foco a "Ver painel completo". Expandido pela aba, Esc e Fechar devolvem o foco à aba "Terra".
- **Gestos (Playwright com CDP, toque):**
  - Arrastar dentro do painel: o painel rolou (`scrollTop` cresceu); a página não rolou (`window.scrollY` = 0); o `pointerdown` começou no painel, não na cena. Feito em 390 e 360 px.
  - Arrastar sobre a cena (com o painel fechado): o `pointerdown` começou no canvas, e a página não rolou. Feito em 390 e 360 px.
  - `touch-action` computado no canvas: `none`. `overscroll-behavior` no painel: `contain`.
- **Teclado (Playwright, 1440×900):**
  - Onboarding: Tab 7 vezes, sempre dentro do diálogo. Esc fecha. Ao reabrir por Ajuda, Esc devolve o foco a Ajuda.
  - Navegação: Enter abre com foco na busca; Esc fecha e devolve o foco a Navegação.
  - Configurações: foco entra em "Fechar"; Tab 12 vezes, sempre dentro; escolher uma opção mantém o foco nela; Esc devolve o foco a Configurações.
- **Capturas:** `hud-variacoes/atual-celular.png`, `variacao-a-ambar-celular.png`, `variacao-b-verde-celular.png` e `variacao-c-ciano-celular.png` (390×844), e as versões de 1440×900 ao lado. Em `rodada-2-*.png`, os estados de celular e o desktop com o build atual.

## Não verificado
- **Aparelho real:** tudo foi em Chromium com toque emulado. Não houve iPhone/Safari nem Android real. Safari pode se comportar diferente com `touch-action`, `dvh` e a barra de endereço.
- **Leitor de tela:** não foi testado com VoiceOver nem NVDA. A semântica e os rótulos foram conferidos pelo DOM, não por leitura real.
- **Zoom e reflow:** não foi testado a 200% nem a 400% de zoom, nem em paisagem.
- **Contraste sobre pixels da cena:** os contrastes são calculados com o overlay sobre um fundo escuro e um branco. Não medi pixels reais atrás do HUD.
- **Câmera 3D por teclado:** não opera por teclado. Destinos e viagem operam (lista de navegação).
- **Arrasto da câmera sem alternativa de um toque (WCAG 2.5.7):** pendente de decisão do Gabriel (botões para girar ou aproximar).
- **Alvo ideal de 48 px:** não aplicado como mínimo.
- **Apple HIG (44 pt) e Material (48 dp):** não confirmados nesta rodada. As páginas não trouxeram o texto. Ver `boas-praticas.md`.
- **Carregamento da fonte no celular:** não medido em rede lenta. As fontes são locais em `public/fonts`.
- **Variação B:** o prefixo de linha virou `> ` em todas as variações (antes B usava `$ `), porque agora o prefixo é texto no marcado. As capturas de B e C mostram só cor e moldura.

## Rodada 1: o que mudou depois desta rodada
Itens da rodada 1 que o HUD novo substitui ou altera:
- **Item 3 (leitura a 80% de opacidade):** superado. A leitura usa o token `--hud-text` (#d7dde9), e o fundo do HUD é `--hud-bg`, rgb(3 9 23 / 80%).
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
