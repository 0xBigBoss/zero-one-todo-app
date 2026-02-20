import { useEffect, useState } from 'react'
import * as v from 'valibot'

const SessionSchema = v.object({
  userId: v.pipe(v.string(), v.uuid()),
  displayName: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(40)),
  token: v.pipe(v.string(), v.minLength(16), v.maxLength(2048)),
})

export type Session = v.InferOutput<typeof SessionSchema>

let cachedSession: Session | null = null
let pendingSession: Promise<Session> | null = null

async function fetchSession(): Promise<Session> {
  const response = await fetch('/api/session', {
    credentials: 'same-origin',
    cache: 'no-store',
  })
  if (!response.ok) {
    throw new Error(`session returned ${response.status}`)
  }

  const payload = await response.json()
  return v.parse(SessionSchema, payload)
}

export async function loadSession(): Promise<Session> {
  if (cachedSession) return cachedSession
  if (!pendingSession) {
    pendingSession = fetchSession().then((session) => {
      cachedSession = session
      pendingSession = null
      return session
    }).catch((error) => {
      pendingSession = null
      throw error
    })
  }
  return pendingSession
}

export function useSession(): Session | null {
  const [session, setSession] = useState<Session | null>(cachedSession)

  useEffect(() => {
    let active = true

    loadSession()
      .then((next) => {
        if (active) setSession(next)
      })
      .catch((error) => {
        console.error('Failed to load session:', error)
      })

    return () => {
      active = false
    }
  }, [])

  return session
}
