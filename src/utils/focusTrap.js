// Foco preso em um diálogo. Dada a posição atual entre os elementos focáveis
// do diálogo, devolve o índice que deve receber o foco quando Tab sai de uma
// borda; null quando o próprio navegador já move o foco.
export function trapTabTarget({ count, index, shiftKey }) {
  if (count === 0) return null
  if (shiftKey && index <= 0) return count - 1
  if (!shiftKey && (index === count - 1 || index === -1)) return 0
  return null
}

export const FOCUSABLE = 'button, input, [href], select, textarea, [tabindex]:not([tabindex="-1"])'

// Paradas de Tab reais entre os itens (descritos por tipo, nome, marcado e
// desabilitado). Num grupo de radios só o marcado, ou o primeiro se nenhum
// estiver marcado, recebe Tab; os demais são alcançados com as setas.
export function pickTabStops(items) {
  return items.filter((item) => {
    if (item.disabled) return false
    if (item.type !== 'radio' || item.checked) return true
    const group = items.filter((other) => !other.disabled && other.type === 'radio' && other.name === item.name)
    return group[0] === item && !group.some((other) => other.checked)
  })
}

export function tabStops(container) {
  const elements = [...(container?.querySelectorAll(FOCUSABLE) ?? [])]
  const described = elements.map((el) => ({ el, type: el.type, name: el.name, checked: el.checked, disabled: el.disabled }))
  return pickTabStops(described).map((item) => item.el)
}
