# Astrolab: novo nome e revisão visual (29/11/2026)

O nome muda de Kepler Lab para Astrolab, e o visual é revisto com a skill visual-sites-lazarus. O conteúdo científico, os textos e as fontes ficam como estavam.

## Mudanças
1. Nome "Astrolab" no título da página, no package.json, no README e na documentação. A chave `kepler-lab:preferences` do localStorage foi mantida, para não apagar as preferências de quem já usa o site.
2. Fonte Inter hospedada no projeto (`public/fonts`, licença OFL 1.1), em vez da fonte do sistema de cada aparelho.
3. A leitura de dados da cena passa de 45% para 80% de opacidade: contraste de 2,39:1 para 5,39:1. A nota "posições e tamanhos são ilustrativos" fica legível.
4. No celular, essa leitura sobe para ficar acima da aba do destino, que antes a cobria.
5. Seleção de texto, cursor, controles e barra de rolagem na cor do tema. Os botões cedem a 0,97 ao serem pressionados, exceto com "reduzir movimento" ligado.
6. O foco do teclado na leitura de dados usa a cor de destaque (#ffe38a), em vez de um tracejado cinza com contraste de 2,87:1.
7. Teste novo em `src/styles.test.js` que mede o contraste e garante essas regras.

## Contrastes medidos
| Par | Razão |
|---|---|
| Leitura de dados #9aa3bd a 80% sobre #05070f | 5,39:1 (antes 2,39:1) |
| Texto selecionado #05070f sobre #ffe38a | 15,91:1 |

As medições são sobre o fundo sólido #05070f. A cena 3D atrás varia, e as estrelas e os halos podem baixar o contraste localmente.

## Regras da skill que não se aplicam a um app 3D (justificativa)
- **Regra 1 (tipo):** é um app de software/tech, um explorador 3D. A cena 3D é o conteúdo e não é efeito decorativo.
- **Regra 2 (tipografia):** a interface fica em uma só família (Inter) de propósito. Não há títulos de marketing, e os painéis curtos (24rem, cerca de 45 a 50 caracteres) são de consulta, não texto corrido. A leitura de dados da cena passou da mono do sistema para a Inter hospedada, com algarismos tabulares, porque tem frases. Os tabulares foram conferidos no navegador: "1111" e "0000" medem os dois 103,8 px a 40 px (sem a regra: 65,1 e 100,9 px). A mono do sistema continua só em `.formula__expression` (fórmulas).
- **Regra 3 (hero e margens):** não há hero; a tela inicial é a cena. As margens dos controles fixos são simétricas (1rem).
- **Regra 5 ("1 de 3" no onboarding):** é o indicador de progresso do passo, uma informação de que a pessoa precisa, não um rótulo decorativo.
- **Regra 6 (entrada):** não foi adicionada uma entrada animada, porque a cena 3D já é o movimento de abertura. Animar a interface por cima competiria com ela.
- **Nome nos registros históricos:** os planos e specs das fases 4 e 5 em `docs/superpowers/` citam a chave `kepler-lab:preferences`, que continua valendo.

## Capturas
- Mesmo estado (onboarding aberto): `antes-desktop.png` / `depois-desktop.png` e `antes-celular.png` / `depois-celular.png` (1440×900 e 390×844).
- Cena sem onboarding (depois): `depois-desktop-cena.png` e `depois-celular-cena.png`. No celular, a leitura de dados aparece acima da aba "Terra".
Conferido: 208 testes, build e lint (sem erros; só avisos antigos, de antes desta branch: 15 em `.claude/skills/brainstorming` e 1 `react(only-export-components)` em `src/state/PreferencesProvider.jsx`).
