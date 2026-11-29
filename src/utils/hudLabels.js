// Rótulos curtos, no estilo de linha de comando, usados só na apresentação do
// HUD. O texto completo continua no conteúdo e é ele que o leitor de tela lê.
export const SHORT_HUD_LABELS = Object.freeze({
  'Ascensão reta': 'asc_reta',
  'Declinação': 'declinacao',
  'Distância da Terra': 'dist_terra',
  'Distância média da Terra': 'dist_terra_media',
  'Distância média do Sol': 'dist_sol',
  'Distância média de Júpiter': 'dist_jupiter',
  'Distância média de Saturno': 'dist_saturno',
  'Distância do Sol ao centro': 'dist_centro',
  'Período orbital': 'periodo_orbital',
  'Corpo central': 'corpo_central',
  'Posição': 'posicao',
  'Volta ao redor do centro galáctico': 'volta_centro',
  'Diâmetro do disco': 'diametro_disco',
  'Direção do centro no céu': 'dir_centro',
})

export function hudLabelFor(label) {
  return { short: SHORT_HUD_LABELS[label] ?? label, full: label }
}
