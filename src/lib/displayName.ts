const ADJECTIVES = [
  'Swift',
  'Brave',
  'Calm',
  'Bold',
  'Keen',
  'Warm',
  'Cool',
  'Wise',
  'Kind',
  'Wild',
  'Shy',
  'Sly',
  'Zany',
  'Cozy',
  'Fuzzy',
  'Dizzy',
  'Hazy',
  'Jolly',
  'Lucky',
  'Witty',
  'Noble',
  'Quiet',
  'Vivid',
  'Rapid',
  'Merry',
] as const

const ANIMALS = [
  'Panda',
  'Fox',
  'Bear',
  'Wolf',
  'Owl',
  'Hawk',
  'Deer',
  'Lynx',
  'Seal',
  'Crow',
  'Swan',
  'Dove',
  'Frog',
  'Moth',
  'Crab',
  'Hare',
  'Mole',
  'Wren',
  'Lark',
  'Newt',
  'Otter',
  'Finch',
  'Koala',
  'Sloth',
  'Raven',
] as const

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generateDisplayName(): string {
  return `${pick(ADJECTIVES)} ${pick(ANIMALS)}`
}
