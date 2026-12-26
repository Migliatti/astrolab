# Astrolab: rodada 2 (HUD novo, celular, semântica e boas práticas), 29/11/2026

> Registro histórico: o estilo de terminal descrito aqui foi substituído pelo vidro líquido em 26/12/2026.

Esta rodada corrige o HUD da rodada 1. A correção do Gabriel mandou um HUD novo, com estética de terminal, e não a volta ao visual antigo. O conteúdo científico e os textos não mudaram.

## HUD total: terminal âmbar em toda a interface (29/11/2026)

Brief: `lazarus/frentes/sites-para-clientes/tarefas/brief-astrolab-hud-total-2026-11-29.md`. Inventário (antes e depois, com capturas por componente): `inventario-hud.md`. Capturas: `hud-total/<componente>-desktop.png` e `hud-total/<componente>-celular.png` (1440×900 e 390×844).

**Tokens e classes centrais** (em `src/index.css`):
- Tokens: `--font-hud` (JetBrains Mono), `--font-sans` (Inter, só texto longo), `--hud-text`, `--hud-muted`, `--hud-accent`, `--hud-link`, `--hud-frame` (moldura), `--hud-bg` (superfície 80%), `--hud-bg-solid` (95%), `--hud-bg-hover`, `--hud-backdrop`, `--hud-blur`, `--hud-radius` (0).
- Classes: `.hud-surface` (superfície; `.hud-surface--solid` para lista longa), `button` e `.hud-button` (mesmo estilo, alvo ≥ 44 px), `.hud-label`, `.hud-prose` (Inter), `.hud-input`, `.hud-backdrop`.
- Os tokens `--glass-*` e `--font-mono` foram removidos. Nenhum componente declara fundo ou moldura próprios (testado). Nenhuma cor escrita direto nas regras de componente (testado).
- Componentes que usam as classes: barra de controles, leitura de dados (e botão recolher), cartão, painel completo, fórmula, navegação (com local atual), busca e sugestões, configurações, onboarding, aviso de viagem, rótulo de passagem e rótulo do corpo na cena.

**Justificativa da Inter:** só em `.hud-prose` (parágrafos do painel e do onboarding, notas e impacto do destino), porque parágrafos de 3 a 6 linhas em mono de largura fixa leem pior. Rótulos e dados ficam em mono.

**Contraste (testes em `src/styles.test.js`, sobre o fundo real: overlay sobre cena escura e branca):**
- Superfície `--hud-bg` (80%): texto, notas, destaque e link ≥ 4,5:1 nos dois casos.
- Botão `--hud-bg-solid` (95%) e hover `--hud-bg-hover` (85%): texto e destaque ≥ 4,5:1 nos dois casos.
- Alto contraste (97%): texto e notas ≥ 4,5:1 nos dois casos.

**Medido de novo em 390 e 360 px (Playwright, toque emulado):**
- Alvos: 118 medições em 7 estados. Nenhum alvo menor que 44 px.
- Sobreposição: nenhum alvo visível coberto pela barra ou pelo painel. Os casos listados abaixo são de camadas modais (diálogos cobrem a tela de propósito) ou de conteúdo rolado: "Earth Fact Sheet" no painel de 360 px fica cortado pela borda do corpo rolável, e a parte visível (660–673 px) está acima da barra (683 px); "Mostrar fórmula" está rolado para fora da tela.
- Teclado: Tab em ordem (Navegação, Configurações, Ajuda, leitura, cartão); onboarding e configurações prendem o Tab; Esc fecha cada camada e devolve o foco (Ajuda, Navegação, "Ver painel completo", Configurações).
- Gestos: arrastar no painel rola o painel e não a página; arrastar na cena começa no canvas; `touch-action` none.
- Reduzir movimento: cursor da leitura e o efeito de pressionar param com `data-reduced-motion='on'`.
- Testes: 35 arquivos, 248 testes passam; build passa; lint com 16 avisos antigos (sem erros).
- Conteúdo científico intacto: `git diff main -- src/content` vazio.

**Não verificado:** alto contraste visualmente (sem captura); aparelho real e Safari; leitor de tela; zoom 200%; o rótulo de passagem no celular foi capturado em ponteiro fino (no celular de toque ele não aparece, porque depende de hover).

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

## Rodada 3 (correção do crítico, 29/11/2026)

1. **Leitura de dados no celular.** Antes ela era escondida em toque. Agora aparece também no celular, recolhida: um botão de 44 px no canto superior esquerdo ("Dados do destino") abre e fecha a leitura. A regra mudou em `src/state/platform.js` (`readoutStartsCollapsed`, com teste; `showsSceneReadout` foi removida, porque ficou sempre verdadeira). No desktop nada muda: a leitura começa aberta no canto inferior.
   - Medido em 390 px: botão recolhido em 13,5 a 169,3 px × 13,5 a 57,5 px. Aberta: 13,5 a 376,5 px × 66,5 a 197,2 px. Não encosta na barra (topo em 786,5 px) nem no cartão (topo em 549,3 px com o cartão aberto; em 360 px, 445,3 px).
   - Em 360 px a leitura aberta vai até 346,5 px, sem cobrir a barra (topo em 682,5 px).
   - O aviso de viagem ("Viajando para…", com "Pular") desceu para 4,25 rem no celular. Antes ele cobria o botão de dados. Medido: pílula em 76,5 a 115,3 px, sem sobreposição com o botão (13,5 a 57,5 px). Durante a viagem, no celular, a leitura de dados sai da tela e volta quando a viagem termina (medido em 390 e 360 px: a leitura voltou em até 2,8 s de espera, depois que a viagem terminou). Assim o aviso nunca cobre a leitura. Medição com `elementFromPoint` nos dois tamanhos: com a leitura aberta, a primeira linha de dados fica em 78,3 a 98,4 px e o aviso não está na tela; durante a viagem, não há leitura e "Pular" (73,9 a 117,9 px) é alcançável; o aviso fica acima da barra e fora do cartão.
2. **Coerência visual.** A moldura fina (`--hud-frame`) e a JetBrains Mono nos rótulos e dados passam para a aba do destino, o cartão, o painel completo e a navegação. Ficam na Inter os textos corridos longos (parágrafos do painel, notas, fontes), porque mono de largura fixa cansa em parágrafos. Configurações também usam o tom secundário novo.
   - Contraste do texto dos painéis, sobre o vidro a 72% (`--glass-bg`), composto sobre cena escura e cena branca: texto #f1f5ff 18,36:1 e 7,65:1; destaque #ffe38a 15,84:1 e 6,60:1; link #9fd0ff 12,35:1 e 5,15:1; títulos #c8d5ee 13,56:1 e 5,65:1.
   - O cinza antigo do texto secundário (#9aa3bd) caía a **3,32:1** sobre cena branca. Por isso os textos secundários dos painéis usam `--glass-text-muted` (#c8d5ee). `--color-text-muted` continua igual no resto do app.
   - Notas do HUD (`--hud-muted`, #b4bdd0): 10,60:1 sobre cena escura e 6,02:1 sobre branca.
   - Os testes de contraste estão em `src/styles.test.js`, e recalculam tudo a partir dos tokens.
3. **Cartão aberto (390 e 360 px).** "Ver painel completo" ganhou 8 px de respiro (`margin-top: 0.5rem`). Medido: 9,0 px de espaço entre a linha "Massa" e o link, e 26,2 px entre o link e a barra. A linha "Massa" aparece inteira, e o link não é coberto (`elementFromPoint`). Captura: `rodada-2-celular-390-cartao-aberto.png`.
4. **Variações A, B e C no celular.** Recapturadas com toque emulado, 390×844, com a leitura aberta por toque (o estado real). Arquivos: `hud-variacoes/atual-celular.png`, `variacao-a-ambar-celular.png`, `variacao-b-verde-celular.png`, `variacao-c-ciano-celular.png`.
5. **WCAG 2.5.7 (arrasto), registrado.** Ver a seção abaixo.

## WCAG 2.5.7 (arrasto na cena): o que existe e o que falta
O critério 2.5.7 (AA) exige que uma função feita por arrasto também tenha uma alternativa de um único toque ou clique, salvo se o arrasto for essencial. Fonte: WCAG 2.2, lida em 29/11/2026 (ver `boas-praticas.md`).

- **Existe (um toque):** escolher um destino pela lista de Navegação (o toque na linha seleciona, o segundo toque viaja). Também um toque num corpo da cena: o primeiro seleciona, o segundo viaja (`CelestialBodies.jsx`). Assim, a câmera chega a cada destino sem arrastar.
- **Falta:** girar a câmera e deslocá-la (pan) por arrasto não tem alternativa de um toque. Zoom por roda ou pinça não é arrasto de um dedo, então não entra no critério. Não há botões para girar ou aproximar.
- **Decisão pendente do Gabriel**, uma de três: (a) acrescentar botões de um toque para girar e aproximar a câmera; (b) aceitar o arrasto como essencial à exploração 3D e registrar isso como exceção do critério; (c) manter o arrasto e não acrescentar nada, aceitando o risco de não atender 2.5.7. Não escolhi entre elas.

## Contraste do HUD (calculado, não estimado)
O HUD fica sobre a cena com um fundo `rgb(3 9 23 / 80%)`. O fundo efetivo é a cor desse overlay composta sobre a cena. A conta usa a luminância relativa do WCAG.

Sobre a cena escura do canvas (#03050c, fundo efetivo ≈ rgb(3, 8, 21)):

| Variação | Texto principal | Destaque (prompt, foco, seleção) |
|---|---|---|
| A âmbar (aplicada) | #d7dde9: **14,67:1** | #ffe38a: **15,81:1** |
| B verde | #cfe9d9: 15,53:1 | #8dffb0: 16,25:1 |
| C ciano | #cfe6ef: 15,44:1 | #7fe3ff: 13,65:1 |

Sobre branco puro (pior caso, fundo efetivo ≈ rgb(53, 58, 69) depois do overlay), o texto dá **8,33:1** e o destaque **8,98:1**, acima de 4,5:1. O teste `src/styles.test.js` recalcula esses valores a partir dos tokens do CSS.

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
- `npx vitest run`: **35 arquivos, 241 testes, todos passam**. Novos nesta correção: `src/utils/hudLabels.test.js` (5 testes: mapa, fallback, texto completo intacto, cobertura do catálogo, nomes únicos) e o contraste sobre cena escura e branca em `src/styles.test.js`. Da rodada anterior: `src/utils/focusTrap.test.js` (9) e `src/state/overlays.test.js` (4).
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
- **Girar e deslocar a câmera por arrasto (WCAG 2.5.7):** decisão pendente do Gabriel. Ver a seção "WCAG 2.5.7" abaixo.
- **Alvo ideal de 48 px:** não aplicado como mínimo.
- **Apple HIG (44 pt) e Material (48 dp):** não confirmados nesta rodada. As páginas não trouxeram o texto. Ver `boas-praticas.md`.
- **Carregamento da fonte no celular:** não medido em rede lenta. As fontes são locais em `public/fonts`.
- **Variação B:** o prefixo de linha virou `> ` em todas as variações (antes B usava `$ `), porque agora o prefixo é texto no marcado. As capturas de B e C mostram só cor e moldura.

## Rodada 1: o que mudou depois desta rodada
Itens da rodada 1 que o HUD novo substitui ou altera:
- **Item 3 (leitura a 80% de opacidade):** superado. A leitura usa o token `--hud-text` (#d7dde9), e o fundo do HUD é `--hud-bg`, rgb(3 9 23 / 80%).
- **Item 4 (leitura acima da aba no celular):** mantido, com nova posição. A leitura fica em `bottom: 7.5rem` na faixa de 700 px. Na rodada 3 ela passou a aparecer também no celular, recolhida (ver rodada 3).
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
