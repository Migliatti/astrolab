// Contornos geográficos ([longitude, latitude] em graus) prontos para um mapa
// equirretangular. Puro: devolve caminhos em graus; quem pinta é planetMap.js.

function shiftNear(longitude, reference) {
  return longitude - Math.round((longitude - reference) / 360) * 360
}

// Tira o salto de 180/-180 para que o contorno seja contínuo no plano.
export function unwrapOutline(outline) {
  const path = []
  for (const [longitude, latitude] of outline) {
    const previous = path.at(-1)
    path.push([previous ? shiftNear(longitude, previous[0]) : longitude, latitude])
  }
  return path
}

/**
 * Caminho fechado no plano do mapa. Um contorno que dá a volta em um polo não
 * fecha em si mesmo: termina 360° adiante, e a área é a faixa até o polo.
 */
export function toMapPath(outline) {
  const path = unwrapOutline(outline)
  const [firstLongitude, firstLatitude] = path[0]
  const [lastLongitude] = path.at(-1)
  const end = shiftNear(firstLongitude, lastLongitude)
  if (Math.abs(end - firstLongitude) < 1) return path

  const pole = path.reduce((sum, [, latitude]) => sum + latitude, 0) >= 0 ? 90 : -90
  return [...path, [end, firstLatitude], [end, pole], [firstLongitude, pole]]
}
