import { AU_PER_LIGHT_YEAR } from './layout.js'

// Da mais próxima à mais distante. `span` é a distância do olhar ao foco, em UA.
export const SCALE_LAYERS = Object.freeze([
  { id: 'earth-moon', label: 'Terra e Lua', focusId: 'earth', span: 0.009 },
  { id: 'inner-planets', label: 'Planetas rochosos', focusId: 'sun', span: 4.5 },
  { id: 'solar-system', label: 'Sistema Solar', focusId: 'sun', span: 95 },
  { id: 'nearby-stars', label: 'Estrelas vizinhas', focusId: 'sun', span: 25 * AU_PER_LIGHT_YEAR },
  { id: 'nebulae', label: 'Nebulosas', focusId: 'sun', span: 15_000 * AU_PER_LIGHT_YEAR },
  { id: 'galaxy', label: 'Via Láctea', focusId: 'galactic-center', span: 130_000 * AU_PER_LIGHT_YEAR },
])
