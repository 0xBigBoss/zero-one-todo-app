import { useQuery } from '~/src/zero/client'
import { onlineUsers } from '~/src/data/queries/presence'

const STALE_THRESHOLD = 30_000

export default function OnlineCount() {
  const [allPresence] = useQuery(onlineUsers)
  const count = allPresence.filter(
    (p) => Date.now() - p.lastSeen < STALE_THRESHOLD,
  ).length

  return (
    <span style={{ fontSize: 12, color: '#888' }}>
      {count} online
    </span>
  )
}
