# Astrolab: novo nome e revisão visual (29/11/2026)

O nome muda de Kepler Lab para Astrolab, e o visual é revisto com a skill visual-sites-lazarus. O conteúdo científico, os textos e as fontes ficam como estavam.

## Mudanças
1. Nome "Astrolab" no título da página, no package.json, no README e na documentação. A chave `kepler-lab:preferences` do localStorage foi mantida, para não apagar as preferências de quem já usa o site.
2. Fonte Inter hospedada no projeto (`public/fonts`, licença OFL 1.1), em vez da fonte do sistema de cada aparelho.
3. A leitura de dados da cena passa de 45% para 80% de opacidade: contraste de 2,39:1 para 5,39:1. A nota "posições e tamanhos são ilustrativos" fica legível.
4. No celular, essa leitura sobe para ficar acima da aba do destino, que antes a cobria.
5. Seleção de texto, cursor, controles e barra de rolagem na cor do tema. Os botões cedem a 0,97 ao serem pressionados, exceto com "reduzir movimento" ligado.
6. Teste novo em `src/styles.test.js` que mede o contraste e garante essas regras.

## Contrastes medidos
| Par | Razão |
|---|---|
| Leitura de dados #9aa3bd a 80% sobre #05070f | 5,39:1 (antes 2,39:1) |
| Texto selecionado #05070f sobre #ffe38a | 15,91:1 |

Capturas: `antes-*.png` e `depois-*.png` (desktop 1440×900, celular 390×844).
Conferido: 208 testes, build e lint (só os avisos antigos em `.claude/skills/brainstorming`).
