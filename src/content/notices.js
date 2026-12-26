export const SCALE_NOTICE =
  'Posições e tamanhos em escala real, com os planetas onde estão hoje. De longe, os astros viram marcadores ampliados. Os anéis medem a distância até o astro no centro deles. São ilustrativos a luz, as superfícies, a extensão do Centro Galáctico, as órbitas circulares das luas e o ponto em que estão as de Júpiter e Saturno.'

export const BLACK_HOLE_NOTICE =
  'O disco dobrado sobre a sombra é uma simulação simplificada e ilustrativa do efeito de lente gravitacional.'

// Corpos cuja aparência precisa de um aviso próprio, além do de escala.
export const APPEARANCE_NOTICES = Object.freeze({
  'sagittarius-a-star': BLACK_HOLE_NOTICE,
})

export function getAppearanceNotice(id) {
  return APPEARANCE_NOTICES[id] ?? null
}
