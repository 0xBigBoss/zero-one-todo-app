import { useEffect, useMemo } from 'react'
import { usePathname } from 'one'
import { zero } from '~/src/zero/client'
import { getSession } from '~/src/lib/session'

const HEARTBEAT_INTERVAL = 10_000

export default function PresenceTracker() {
  const pathname = usePathname()
  const session = useMemo(() => getSession(), [])

  useEffect(() => {
    if (!session.userId) return

    // Upsert presence immediately
    zero.mutate.presence.upsert({
      id: session.userId,
      displayName: session.displayName,
      currentPage: pathname,
    })

    // Log page visit
    zero.mutate.activity.log({
      id: crypto.randomUUID(),
      userId: session.userId,
      displayName: session.displayName,
      action: `viewing ${pathname}`,
    })

    // Heartbeat
    const interval = setInterval(() => {
      zero.mutate.presence.upsert({
        id: session.userId,
        displayName: session.displayName,
        currentPage: pathname,
      })
    }, HEARTBEAT_INTERVAL)

    // Cleanup on unmount / page change
    return () => clearInterval(interval)
  }, [pathname, session])

  // Best-effort cleanup on tab close
  useEffect(() => {
    if (!session.userId) return

    const handleUnload = () => {
      zero.mutate.presence.leave({ id: session.userId })
    }
    window.addEventListener('beforeunload', handleUnload)
    return () => window.removeEventListener('beforeunload', handleUnload)
  }, [session])

  return null
}
