export const SCALE_NOTICE = 'Posições e tamanhos são ilustrativos para permitir a exploração, assim como a luz e o detalhe das superfícies.'

export const BLACK_HOLE_NOTICE =
  'O disco dobrado sobre a sombra é uma simulação simplificada e ilustrativa do efeito de lente gravitacional.'

// Corpos cuja aparência precisa de um aviso próprio, além do de escala.
export const APPEARANCE_NOTICES = Object.freeze({
  'sagittarius-a-star': BLACK_HOLE_NOTICE,
})

export function getAppearanceNotice(id) {
  return APPEARANCE_NOTICES[id] ?? null
}
