# Boas práticas para a interface do Astrolab (rodada 2, 29/11/2026)

Legenda das fontes: **[F]** documentação oficial ou de padrão, lida nesta rodada; **[B]** blog ou artigo de consultoria, lido nesta rodada; **[NV]** não verificado (a página não abriu ou não trouxe o texto). Todas as fontes com [F] ou [B] foram abertas em **29/11/2026**.

## Fontes

| Marca | Fonte | Link | Lido em | Observação |
|---|---|---|---|---|
| [F] | WCAG 2.2, 2.5.8 Target Size (Minimum), AA | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | 29/11/2026 | Mínimo de 24 × 24 CSS px, com exceções. |
| [F] | WCAG 2.2, 2.5.5 Target Size (Enhanced), AAA | https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html | 29/11/2026 | 44 × 44 CSS px. |
| [F] | WCAG 2.2, 2.4.11 Focus Not Obscured (Minimum), AA | https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html | 29/11/2026 | Foco não pode ficar totalmente coberto por conteúdo do autor. |
| [F] | WCAG 2.2, 2.5.7 Dragging Movements, AA | https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html | 29/11/2026 | Toda função por arrasto precisa de alternativa de um toque. |
| [F] | WCAG 2.2, 2.1.1 Keyboard, A | https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html | 29/11/2026 | Tudo operável pelo teclado. |
| [F] | WCAG 2.2, 2.4.3 Focus Order, A | https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html | 29/11/2026 | Ordem de foco que preserve o sentido. |
| [F] | WCAG 2.2, 2.3.3 Animation from Interactions, AAA | https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html | 29/11/2026 | Animação por interação deve poder ser desligada. |
| [F] | web.dev, "Accessible tap targets" | https://web.dev/articles/accessible-tap-targets | 29/11/2026 | Documentação do Google, última atualização em 31/03/2020 ("Last updated 2020-03-31 UTC"; metadado dateModified: 2020-03-31). Traz 48 px e 8 px de espaçamento. A página é de 2020 e lista cinco autores, sem indicar quem escreveu o trecho. |
| [B] | NN/g, "Minimize Cognitive Load to Maximize Usability" (Kathryn Whitenton) | https://www.nngroup.com/articles/minimize-cognitive-load/ | 29/11/2026 | Publicado em 22/12/2013. Artigo de consultoria, não é norma. |
| [B] | NN/g, "10 Usability Heuristics for User Interface Design" | https://www.nngroup.com/articles/ten-usability-heuristics/ | 29/11/2026 | Publicado em 24/04/1994, revisado em 30/01/2024. Usadas as heurísticas 1, 3 e 6. |
| [NV] | Apple Human Interface Guidelines (accessibility, layout, buttons) | developer.apple.com/design/human-interface-guidelines | 29/11/2026 | As páginas abriram só com o título (conteúdo carregado por JavaScript). O número de 44 pt não foi confirmado nesta rodada. |
| [NV] | Material Design 3 (accessibility basics, gestures) | m3.material.io/foundations | 29/11/2026 | Uma URL deu 404 e a outra não trouxe números. Os 48 dp de alvo não foram confirmados. |

Não foram lidas nesta rodada: o critério 1.4.3 (contraste) e o 1.4.11 (contraste não textual) do WCAG. A regra de contraste de 4,5:1 vem da skill visual-sites-lazarus, e os contrastes foram medidos com a fórmula de luminância relativa sobre o fundo #05070f.

## Práticas, aplicação e o que ficou de fora

### Alvos de toque

| Prática | Fonte | Aplicado | Onde | Ficou de fora |
|---|---|---|---|---|
| Alvo de 44 × 44 px ou mais | WCAG 2.5.5 [F] | Sim. Medido em 390 e 360 px: menor lado de todo alvo é 44 px. | `src/index.css`: `button { min-height: 44px }` e os seletores de `.destination-panel__close`, `.formula__toggle`, `.destination-card__hint`, `.destination-card--open .destination-card__tab`, `.travel-status button`, `.destination-panel__sources a`, `.nav-sidebar__close`. | - |
| 48 px como alvo ideal | web.dev [F] | Parcial. Os alvos medem entre 44 e 61 px, e a maioria dos botões de ação fica em 44 px. | Mesmo arquivo. | Não se aplicou 48 px como mínimo. O brief pede 44 como mínimo e 48 como ideal. |
| Espaçamento de 8 px entre alvos | web.dev [F] | Sim, com exceção: os alvos do rodapé ficam com 9 px. | `.site-header` (`gap: 0.5rem`), `.nav-sidebar__results` (`gap: 0.5rem`), `.settings-option + .settings-option` (`margin-top: 0.5rem`). | - |
| Mínimo de 24 px com exceção de espaçamento | WCAG 2.5.8 [F] | Atendido. O mínimo de 44 px cobre a regra. | - | - |

### Gestos e toque

| Prática | Fonte | Aplicado | Onde | Ficou de fora |
|---|---|---|---|---|
| Arrasto com alternativa de um toque | WCAG 2.5.7 [F] (AA) | Parcial. Destinos têm alternativa de um toque: a lista de Navegação (toque seleciona, segundo toque viaja) e um toque num corpo da cena (idem). Girar e deslocar a câmera por arrasto não tem alternativa. | Lista de Navegação (`NavSidebar.jsx`) e `CelestialBodies.jsx`. | Decisão pendente do Gabriel: (a) botões de um toque para girar e aproximar; (b) exceção de arrasto essencial; (c) manter e aceitar o risco. Ver README, seção "WCAG 2.5.7". |
| Gestos da cena não rolam a página | Prática do brief (touch-action) | Sim. | `.exploration-scene canvas { touch-action: none !important }`. O `!important` é necessário porque o OrbitControls grava `touch-action: auto` inline ao desmontar. | - |
| Painéis rolam sozinhos | Prática do brief | Sim. | `overscroll-behavior: contain` em `.destination-panel__body`, `.nav-sidebar` e `.settings-panel`. | - |
| Uso com uma mão | Prática do brief | Sim. | Em até 700 px, `.site-header` vira uma barra fixa no rodapé com Navegação, Configurações e Ajuda. O cartão do destino fica logo acima dela. | - |

### Teclado e foco

| Prática | Fonte | Aplicado | Onde | Ficou de fora |
|---|---|---|---|---|
| Tudo operável pelo teclado | WCAG 2.1.1 [F] | Sim, para navegação, destinos, painel, configurações e onboarding. | `src/components/NavSidebar.jsx`, `DestinationPanel.jsx`, `SettingsPanel.jsx`, `Onboarding.jsx`. | A câmera 3D não gira por teclado. Os destinos e a viagem são feitos pela lista. |
| Ordem de foco lógica | WCAG 2.4.3 [F] | Sim. Ordem: Navegação, Configurações, Ajuda, leitura de dados, cartão do destino. | `src/App.jsx`: o `header` vem antes da cena, e os diálogos vêm por último. Verificado por Tab a partir do início da página. | - |
| Foco entra no diálogo e não sai | WCAG 2.4.3 [F] e boa prática de diálogo | Sim, no onboarding e nas configurações. O Tab dá a volta dentro do diálogo. | `src/utils/focusTrap.js` (`trapTabTarget`, `pickTabStops`), usado em `Onboarding.jsx` e `SettingsPanel.jsx`. Cobertura: 9 testes unitários e prova no navegador. | - |
| Foco volta a quem abriu | Boa prática de diálogo | Sim: onboarding (volta a Ajuda), configurações (volta a Configurações), navegação (volta a Navegação), painel (volta a "Ver painel completo", ou à aba do destino). | `Onboarding.jsx`, `SettingsPanel.jsx`, `NavSidebar.jsx`, `DestinationPanel.jsx`. | - |
| Esc fecha a camada de cima | Heurística 3 (NN/g) [B] | Sim. Uma só ordem: onboarding, configurações, navegação, painel. | `src/state/overlays.js` (`topEscapeLayer`), com 4 testes unitários. | - |
| Foco não coberto | WCAG 2.4.11 [F] | Verificado com `elementFromPoint` em todos os estados medidos, em 390 e 360 px. Nenhum alvo fica coberto pela barra ou pelos painéis. | Medição (ver README). | Diálogos modais cobrem a página de propósito, e isso é esperado. |
| Ajuste de foco ao trocar preferência | Correção encontrada na revisão | Sim. Antes, escolher uma opção devolvia o foco ao primeiro controle. | `SettingsPanel.jsx`: o efeito deixou de depender de `onClose`, que muda a cada render. | - |

### Movimento

| Prática | Fonte | Aplicado | Onde | Ficou de fora |
|---|---|---|---|---|
| Animação por interação pode ser desligada | WCAG 2.3.3 [F] (AAA) | Sim. O cursor do HUD para com `data-reduced-motion='on'`, e o efeito de pressionar o botão também. | `src/index.css`: `:root[data-reduced-motion='on'] .scene-readout::after` e `button:active`. | - |

### Semântica

| Prática | Fonte | Aplicado | Onde | Ficou de fora |
|---|---|---|---|---|
| Título único, sem pular nível | WCAG 1.3.1 [NV] (não lido nesta rodada) e boa prática | Sim. Um `h1` oculto ("Astrolab"), `h2` nos diálogos e no nome do destino, `h3` nas seções. | `src/App.jsx` (`.visually-hidden`), `DestinationPanel.jsx`. | - |
| Landmarks | Boa prática (WCAG 1.3.1 [NV]) | Sim. `header`, `nav` (Destinos), `main` (cena), `aside` (painel e leitura de dados). | `App.jsx`, `NavSidebar.jsx`, `ExplorationScene.jsx`. | - |
| `aria-current` no destino selecionado, no lugar de `aria-pressed` | Regra do brief: ARIA só quando falta o nativo | Sim. `aria-pressed` indicava botão de alternância, e a seleção não é isso. | `NavSidebar.jsx` e `index.css` (`[aria-current='true']`). | - |

### Carga cognitiva

| Prática | Fonte | Aplicado | Onde | Ficou de fora |
|---|---|---|---|---|
| Reduzir ruído visual e usar um padrão conhecido | NN/g, carga cognitiva [B] | Sim. Leitura de dados com uma moldura, colunas alinhadas e um prompt por linha, em vez de texto corrido. Mesmo texto. | `src/index.css`: `.scene-readout` e `.scene-readout__entries`. | Não se reduziu o conteúdo. O brief manda manter os textos. |
| Rótulo curto na tela, texto completo para leitor de tela e dica | Boa prática do brief (rótulo completo acessível); NN/g, carga cognitiva [B] | Sim. `dist_sol` na tela (`aria-hidden`), "Distância média do Sol" em texto oculto e em `title`. | `src/utils/hudLabels.js` e `SceneReadout.jsx`. Cobertura de todos os rótulos do catálogo em teste. | Os rótulos do painel do destino continuam completos. |
| Contraste sobre o fundo real | Skill visual-sites-lazarus, regra 4 (4,5:1); WCAG 1.4.3 [NV] (não lido nesta rodada) | Sim. O fundo do HUD é rgb(3 9 23 / 80%) sobre a cena. Texto e destaque passam 4,5:1 sobre cena escura (14,67:1 e 15,81:1) e sobre cena branca (8,33:1 e 8,98:1). | `src/styles.test.js` recalcula a partir dos tokens. | Pixels reais atrás do HUD não foram medidos. |
| Ver o que pode ser feito, sem lembrar | NN/g, heurística 6 [B] | Sim. A lista mostra todos os destinos com o tipo, e "Você está em" fica visível. | `NavSidebar.jsx`. | - |
| Status visível | NN/g, heurística 1 [B] | Sim, já existia. A viagem mostra "Viajando para..." em `role="status"`. | `TravelOverlay.jsx`. | - |

## Resumo do que sobrou aberto
- Rotação da câmera por arrasto sem alternativa de um toque (WCAG 2.5.7): pendente de decisão.
- A câmera 3D não é operada por teclado (WCAG 2.1.1): os destinos e a viagem são.
- 48 px como alvo ideal: não aplicado como mínimo.
- Números da Apple HIG e do Material Design: não confirmados nesta rodada.

## Rodada 3 (29/11/2026)

| Prática | Fonte | Aplicado | Onde | Ficou de fora |
|---|---|---|---|---|
| Informação disponível no toque: a leitura de dados aparece também no celular, recolhida por um botão de 44 px | NN/g, heurística 1 (visibilidade do status) [B]; WCAG 2.5.5 [F] para o alvo | Sim. Botão "Dados do destino" no canto superior; a leitura não cobre a barra nem o cartão. | `src/components/SceneReadout.jsx`, `src/state/platform.js`, `src/index.css` (`.scene-readout-dock`). | - |
| Aviso de estado não cobre o conteúdo que ele precisa: no celular, a leitura de dados sai da tela durante a viagem | WCAG 2.4.11 [F] (AA) | Sim. Medido com `elementFromPoint` em 390 e 360 px: a primeira linha da leitura aberta não é coberta, e durante a viagem não há leitura sob o aviso. | `src/state/platform.js` (`isReadoutHiddenDuringTravel`), `src/App.jsx`, `src/index.css` (`.travel-status` no celular). | Não medido em alturas abaixo de 740 px. |
| Contraste dos textos de painel sobre vidro translúcido, nos dois casos (cena escura e branca) | Skill visual-sites-lazarus, regra 4 (4,5:1); WCAG 1.4.3 [NV] | Sim. O cinza antigo (#9aa3bd) caía a 3,32:1 sobre cena branca; usa-se #c8d5ee nos textos secundários dos painéis. | `src/index.css` (`--glass-text-muted`), `src/styles.test.js`. | Pixels reais atrás do vidro não foram medidos. |
| Espaço entre o texto e o link vizinho (não encostar) | web.dev, espaçamento de 8 px [F] | Sim. "Ver painel completo" com 9,0 px acima. | `.destination-card__hint` (`margin-top`). | - |
| Mono para dados e títulos; Inter para texto corrido longo | Boa prática de legibilidade (decisão de projeto, justificada no README) | Sim. | `index.css`: cartão, aba, painel e navegação. | Sem fonte de pesquisa lida nesta rodada para o uso de mono; a justificativa é de projeto. |
