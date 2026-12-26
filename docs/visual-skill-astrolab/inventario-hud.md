# Inventário do HUD (antes e depois), 29/11/2026

> Registro histórico: o estilo de terminal descrito aqui foi substituído pelo vidro líquido em 26/12/2026.

Objetivo: o estilo de terminal âmbar (variação A) em toda a interface sobre a cena 3D. Cada componente usa tokens e classes centrais (`--hud-*`, `.hud-surface`, `.hud-button`, `.hud-label`, `.hud-prose`, `.hud-input`, `.hud-backdrop`). Capturas em `hud-total/` (`<componente>-desktop.png` e `<componente>-celular.png`, 1440×900 e 390×844).

Convenção de "antes": a interface na rodada 3 (commit 42d60ba), com fontes e cores que ainda não usavam os tokens centrais (azul de botão `#12264d`, bordas `#7183a9`, vidro `--glass-*` e Inter em painéis).

## Tokens e classes centrais

| Nome | Valor | Uso |
|---|---|---|
| `--font-hud` | JetBrains Mono (400, 700) | Todo texto de HUD: rótulos, dados, títulos, botões |
| `--font-sans` | Inter (400, 600) | Só texto corrido longo (`.hud-prose`) |
| `--hud-text` | #d7dde9 | Texto principal |
| `--hud-muted` | #b4bdd0 | Rótulos, notas, texto secundário |
| `--hud-accent` | #ffe38a | Destaque único: foco, seleção, prompt, cursor |
| `--hud-link` | #9fd0ff | Links de fontes |
| `--hud-frame` | rgb(255 227 138 / 45%) | Moldura de todo componente |
| `--hud-bg` | rgb(3 9 23 / 80%) | Superfícies (painéis, leitura, avisos) |
| `--hud-bg-solid` | rgb(3 9 23 / 95%) | Navegação e botões |
| `--hud-backdrop` | rgb(2 4 10 / 55%) | Fundo de diálogos (onboarding, configurações) |
| `--hud-radius` | 0 | Sem cantos arredondados |
| `.hud-surface` | fonte, cor, fundo, moldura, cantos, vidro | Qualquer superfície sobre a cena |
| `.hud-button` (e `button`) | mesmo estilo de botão, alvo ≥ 44 px | Todo botão |
| `.hud-label` | 0,7 rem, `--hud-muted`, mono | Rótulos, metadados, legendas |
| `.hud-prose` | Inter, 0,9 rem | Texto corrido longo (justificado abaixo) |
| `.hud-input` | campo de busca | Campos de texto |
| `.hud-backdrop` | fundo de diálogo | Onboarding e configurações |

Justificativa da Inter em `.hud-prose`: parágrafos de 3 a 6 linhas (descrição, história, fontes). Mono de largura fixa reduz a leitura contínua e aumenta as quebras de linha. Rótulos e dados ficam em mono.

## Componentes

| # | Componente | Arquivo | Seletor (antes) | Antes | Depois | Captura |
|---|---|---|---|---|---|---|
| 1 | Botões (base) | src/index.css | `button` | Inter, borda `#7183a9`, fundo azul `#12264d`, cantos de 0,4 rem | `button, .hud-button`: mono, borda `--hud-frame`, fundo `--hud-bg-solid`, cantos 0 | todos abaixo |
| 2 | Barra de controles (celular) | src/App.jsx, src/index.css | `.site-header` | Barra fixa no rodapé, sem moldura própria | Mesma barra, botões do item 1 | [desktop](hud-total/barra-controles-desktop.png) · [celular](hud-total/barra-controles-celular.png) |
| 3 | Navegação (botão) | src/components/NavSidebar.jsx | `.nav-toggle` | Botão azul, mono | `.hud-button` (sem estilo próprio de cor) | [desktop](hud-total/barra-controles-desktop.png) · [celular](hud-total/barra-controles-celular.png) |
| 4 | Configurações (botão) | src/App.jsx | `.settings-toggle` | Botão azul | `.hud-button` | [desktop](hud-total/barra-controles-desktop.png) · [celular](hud-total/barra-controles-celular.png) |
| 5 | Ajuda (botão) | src/App.jsx | `.help-toggle` | Botão azul | `.hud-button` | [desktop](hud-total/barra-controles-desktop.png) · [celular](hud-total/barra-controles-celular.png) |
| 6 | Leitura de dados | src/components/SceneReadout.jsx | `.scene-readout` | Mono, moldura hud, fundo hud 80% (sem classe comum) | `.hud-surface` + layout | [desktop](hud-total/leitura-dados-desktop.png) · [celular](hud-total/leitura-dados-celular.png) |
| 7 | Botão recolher leitura | src/components/SceneReadout.jsx | `.scene-readout-toggle` | Mono, fundo hud | `.hud-button` | [desktop](hud-total/leitura-dados-desktop.png) · [celular](hud-total/leitura-dados-celular.png) |
| 8 | Linhas da leitura | src/components/SceneReadout.jsx | `.scene-readout__entries`, `__prompt`, `__notice` | Colunas, prompt âmbar, nota `--hud-muted` | `.hud-label` no rótulo; valor em `--hud-text` | [desktop](hud-total/leitura-dados-desktop.png) · [celular](hud-total/leitura-dados-celular.png) |
| 9 | Cartão do destino | src/components/DestinationPanel.jsx | `.destination-card`, `__tab`, `__summary`, `__fact`, `__hint` | Vidro 72% (`--glass-bg`), moldura hud, mono | `.hud-surface` + layout; rótulos `.hud-label`; link em `--hud-accent` | [desktop](hud-total/cartao-destino-desktop.png) · [celular](hud-total/cartao-destino-celular.png) |
| 10 | Painel completo | src/components/DestinationPanel.jsx | `.destination-panel`, `__header`, `__meta`, `h2`, `__close` | Vidro 72%, moldura hud, mono | `.hud-surface` + layout; meta em `.hud-label` | [desktop](hud-total/painel-destino-desktop.png) · [celular](hud-total/painel-destino-celular.png) |
| 11 | Corpo do painel | src/components/DestinationPanel.jsx | `__body`, `__section`, `h3`, `__facts`, `__impact`, `__sources`, `__notice` | Títulos mono, parágrafos Inter, links `#9fd0ff`, nota Inter | Títulos mono `.hud-label`; parágrafos `.hud-prose`; links `--hud-link` | [desktop](hud-total/painel-destino-desktop.png) · [celular](hud-total/painel-destino-celular.png) |
| 12 | Fórmula | src/components/DestinationPanel.jsx | `.formula__toggle`, `__content`, `__expression` | Borda `--glass-border-soft` (azul), expressão mono `--font-mono` | Borda `--hud-frame`, expressão `--font-hud` | [desktop](hud-total/formula-desktop.png) · [celular](hud-total/formula-celular.png) |
| 13 | Navegação (painel lateral, inclui o local atual "Você está em") | src/components/NavSidebar.jsx | `.nav-sidebar`, `__header`, `__location`, `__close`, `__results`, `__return` | Fundo 95%, borda hud, mono | `.hud-surface .hud-surface--solid` + layout | [desktop](hud-total/navegacao-desktop.png) · [celular](hud-total/navegacao-celular.png) |
| 14 | Busca e sugestões | src/components/NavSidebar.jsx | `.hud-input`, `.nav-sidebar__row`, `[aria-current]`, `.search-empty` | Campo `#050b1b` com borda `#7183a9`; linhas em botão azul; vazio em Inter | `.hud-input`; linhas são `.hud-button`; vazio `.hud-label` | [desktop](hud-total/busca-sugestoes-desktop.png) · [celular](hud-total/busca-sugestoes-celular.png) |
| 15 | Configurações | src/components/SettingsPanel.jsx | `.settings-backdrop`, `.settings-panel`, `__header`, `__close`, `.settings-group`, `legend`, `.settings-option`, `small`, `__note` | Vidro, borda `--glass-border`, Inter, legenda cinza `--color-text-muted` | `.hud-backdrop`, `.hud-surface`; legendas `.hud-label`; opções mono | [desktop](hud-total/configuracoes-desktop.png) · [celular](hud-total/configuracoes-celular.png) |
| 16 | Onboarding | src/components/Onboarding.jsx | `.onboarding-backdrop`, `.onboarding`, `h2`, `p`, `__progress`, `__actions`, `__skip` | Vidro, borda `--glass-border`, texto Inter, cantos 1 rem | `.hud-backdrop`, `.hud-surface`; títulos mono; parágrafos `.hud-prose`; progresso `.hud-label` | [desktop](hud-total/onboarding-desktop.png) · [celular](hud-total/onboarding-celular.png) |
| 17 | Aviso de viagem | src/components/TravelOverlay.jsx | `.travel-status`, `.travel-status button` | Pílula (cantos 999 px), borda azul, Inter, botão "Pular" sublinhado | `.hud-surface` com cantos 0, mono; "Pular" é `.hud-button` | [desktop](hud-total/aviso-viagem-desktop.png) · [celular](hud-total/aviso-viagem-celular.png) |
| 18 | Rótulo de passagem | src/components/HoverLabel.jsx | `.hover-label` | Pílula (cantos 999 px), borda azul, Inter | `.hud-surface`, cantos 0, mono; subtítulo `.hud-label` | [desktop](hud-total/rotulo-hover-desktop.png) · [celular](hud-total/rotulo-hover-celular.png) |
| 19 | Rótulo do corpo (cena) | src/scene/BodyLabel.jsx | `.body-label` | Pílula, fundo `--glass-bg-strong`, Inter, sem moldura | `.hud-surface`, mono, sem cantos arredondados | [desktop](hud-total/rotulo-corpo-desktop.png) · [celular](hud-total/rotulo-corpo-celular.png) |
| 20 | Foco do teclado | src/index.css | `:focus-visible` | Contorno `#ffe38a` em botões e campos; leitura com contorno | Um só seletor `:where(button, input, [tabindex]):focus-visible` | todos |
| 21 | Seleção, cursor e barra | src/index.css | `::selection`, `caret-color`, `scrollbar-color`, `accent-color` | Cor do tema | Mantido (já aprovado) | — |

## Componentes sem superfície própria
- Barra de controles do celular (item 2): só posiciona os botões.
- Cena 3D (`.exploration-scene`): sem HUD próprio; `touch-action: none` (já aprovado).

## Verificação
- Contraste ≥ 4,5:1 sobre o fundo real (overlay de cada superfície sobre cena escura e branca), em `src/styles.test.js`, cobrindo os tokens novos.
- Alvos ≥ 44 px, sobreposição e teclado: medidos de novo em 390 e 360 px (ver README).
- Conteúdo científico intacto: `git diff main -- src/content` vazio.
