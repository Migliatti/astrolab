// Ordem e grupos da lista de destinos: do Sol para fora.
export const DESTINATION_GROUPS = Object.freeze([
  {
    label: 'Sistema Solar',
    ids: [
      'sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'io', 'europa',
      'saturn', 'titan', 'uranus', 'neptune', 'pluto',
    ],
  },
  { label: 'Estrelas e nebulosas', ids: ['alpha-centauri', 'sirius', 'betelgeuse', 'orion-nebula', 'crab-nebula'] },
  { label: 'A galáxia', ids: ['milky-way', 'galactic-center', 'sagittarius-a-star'] },
])
