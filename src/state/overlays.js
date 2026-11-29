// Camadas que o Esc pode fechar, da mais alta para a mais baixa. Quem está
// aberto por cima é o que sai primeiro, para o Esc nunca fechar duas coisas.
export const ESCAPE_LAYERS = Object.freeze(['onboarding', 'settings', 'nav', 'panel'])

export function topEscapeLayer({ onboardingOpen, settingsOpen, navOpen, panelExpanded }) {
  const open = {
    onboarding: onboardingOpen,
    settings: settingsOpen,
    nav: navOpen,
    panel: panelExpanded,
  }
  return ESCAPE_LAYERS.find((layer) => open[layer]) ?? null
}
