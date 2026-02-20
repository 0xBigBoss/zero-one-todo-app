const ADJECTIVES = [
  'Swift', 'Brave', 'Calm', 'Bold', 'Keen',
  'Warm', 'Cool', 'Wise', 'Kind', 'Wild',
  'Shy', 'Sly', 'Zany', 'Cozy', 'Fuzzy',
  'Dizzy', 'Hazy', 'Jolly', 'Lucky', 'Witty',
  'Noble', 'Quiet', 'Vivid', 'Rapid', 'Merry',
] as const

const ANIMALS = [
  'Panda', 'Fox', 'Bear', 'Wolf', 'Owl',
  'Hawk', 'Deer', 'Lynx', 'Seal', 'Crow',
  'Swan', 'Dove', 'Frog', 'Moth', 'Crab',
  'Hare', 'Mole', 'Wren', 'Lark', 'Newt',
  'Otter', 'Finch', 'Koala', 'Sloth', 'Raven',
] as const

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function generateName(): string {
  return `${pick(ADJECTIVES)} ${pick(ANIMALS)}`
}

export type Session = { userId: string; displayName: string }

const SESSION_KEY = 'bop-session'

let cached: Session | null = null

export function getSession(): Session {
  if (cached) return cached
  if (typeof window === 'undefined') return { userId: '', displayName: '' }

  const stored = localStorage.getItem(SESSION_KEY)
  if (stored) {
    cached = JSON.parse(stored) as Session
    return cached
  }

  cached = {
    userId: crypto.randomUUID(),
    displayName: generateName(),
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(cached))
  return cached
}
