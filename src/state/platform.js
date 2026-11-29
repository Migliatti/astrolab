// Plataforma de entrada da sessão. É o navegador quem responde, mas a leitura
// é pura: recebe o objeto global e devolve um valor, sem tocar em window por
// conta própria.

export const PLATFORMS = Object.freeze({ touch: 'touch', desktop: 'desktop' })

const COARSE_POINTER_QUERY = '(pointer: coarse)'

export function readPlatform(globalObject) {
  return globalObject?.matchMedia?.(COARSE_POINTER_QUERY).matches === true
    ? PLATFORMS.touch
    : PLATFORMS.desktop
}

/**
 * A leitura de dados da cena aparece em qualquer plataforma. No celular ela
 * começa recolhida (um botão de toque a abre), para não cobrir a cena nem os
 * controles; os mesmos dados e avisos também estão no painel do destino.
 */
export function readoutStartsCollapsed(platform) {
  return platform === PLATFORMS.touch
}
