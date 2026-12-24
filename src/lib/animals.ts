import animals from './animals.json' with { type: 'json' }

// Cada chave identifica a capa salva e o arquivo em public/animais.
// Em caso de empate, a ordem no catálogo define a próxima capa.
export { animals }

export type AnimalId = keyof typeof animals
export const animalIds = Object.keys(animals) as AnimalId[]

export function nextAnimal(used: readonly AnimalId[]): AnimalId {
  const counts = new Map<AnimalId, number>()
  for (const id of used) counts.set(id, (counts.get(id) ?? 0) + 1)
  return animalIds.reduce((best, id) => (counts.get(id) ?? 0) < (counts.get(best) ?? 0) ? id : best)
}

function savedAnimal(icon: string): AnimalId | undefined {
  if (icon === 'home') return 'tatu'
  if (icon === 'work') return 'arara'
  if (icon === 'school') return 'coruja'
  if (Object.hasOwn(animals, icon)) return icon as AnimalId
}

export function restoreAnimals<T extends { icon: string }>(spaces: T[]) {
  // Reserve as capas conhecidas antes de distribuir as que usavam o antigo "folder".
  const saved = spaces.map(space => savedAnimal(space.icon))
  const used = saved.filter(id => id !== undefined)
  return spaces.map((space, i) => {
    const icon = saved[i] ?? nextAnimal(used)
    if (!saved[i]) used.push(icon)
    return { ...space, icon }
  })
}
