import { useEffect, useRef } from 'react'
import { useQuery } from '~/src/zero/client'
import { onlineUsers } from '~/src/data/queries/presence'
import { recentActivity } from '~/src/data/queries/activity'
import { useSession } from '~/src/lib/session'
import { useIsMobile } from '~/src/lib/useIsMobile'

const STALE_THRESHOLD = 30_000

const PAGE_LABELS: Record<string, string> = {
  '/': 'Todos',
  '/beats': 'Beats',
  '/canvas': 'Canvas',
  '/stats': 'Stats',
}

function timeAgo(ts: number): string {
  const delta = Math.floor((Date.now() - ts) / 1000)
  if (delta < 5) return 'just now'
  if (delta < 60) return `${delta}s ago`
  if (delta < 3600) return `${Math.floor(delta / 60)}m ago`
  return `${Math.floor(delta / 3600)}h ago`
}

export default function ActivityPanel() {
  const [allPresence] = useQuery(onlineUsers)
  const [activities] = useQuery(recentActivity)
  const feedRef = useRef<HTMLDivElement>(null)
  const session = useSession()
  const isMobile = useIsMobile()

  const online = allPresence.filter(
    (p) => Date.now() - p.lastSeen < STALE_THRESHOLD,
  )

  // Auto-scroll feed to top when new activity arrives
  const prevCountRef = useRef(activities.length)
  useEffect(() => {
    if (activities.length > prevCountRef.current && feedRef.current) {
      feedRef.current.scrollTop = 0
    }
    prevCountRef.current = activities.length
  }, [activities.length])

  return (
    <div style={styles.panel}>
      <div style={{
        ...styles.inner,
        flexDirection: isMobile ? 'column' : 'row',
        minHeight: isMobile ? 120 : 180,
      }}>
        {/* Online users */}
        <div style={{
          ...styles.presenceSection,
          width: isMobile ? '100%' : 200,
        }}>
          <div style={styles.sectionHeader}>
            {online.length} online
          </div>
          <div style={styles.userList}>
            {online.map((p) => (
              <div key={p.id} style={styles.userRow}>
                <span
                  style={{
                    ...styles.userDot,
                    backgroundColor:
                      p.id === session?.userId ? '#2ecc71' : '#3498db',
                  }}
                />
                <span style={styles.userName}>
                  {p.displayName}
                  {p.id === session?.userId ? ' (you)' : ''}
                </span>
                <span style={styles.userPage}>
                  {PAGE_LABELS[p.currentPage] ?? p.currentPage}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity feed */}
        <div style={styles.feedSection}>
          <div style={styles.sectionHeader}>live activity</div>
          <div ref={feedRef} style={styles.feed}>
            {activities.map((a) => (
              <div key={a.id} style={styles.feedRow}>
                <span style={styles.feedTime}>{timeAgo(a.createdAt)}</span>
                <span style={styles.feedName}>{a.displayName}</span>
                <span style={styles.feedAction}>{a.action}</span>
              </div>
            ))}
            {activities.length === 0 && (
              <div style={styles.feedEmpty}>
                waiting for activity...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  panel: {
    borderTop: '1px solid #2a2a4a',
    backgroundColor: '#0d0d1a',
    padding: '0 20px',
  },
  inner: {
    maxWidth: 900,
    margin: '0 auto',
    display: 'flex',
    gap: 24,
    padding: '16px 0',
    minHeight: 180,
  },
  presenceSection: {
    width: 200,
    flexShrink: 0,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: 700,
    color: '#666',
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
    marginBottom: 8,
  },
  userList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 4,
  },
  userRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    fontSize: 12,
  },
  userDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    flexShrink: 0,
  },
  userName: {
    color: '#ccc',
    fontWeight: 600,
    whiteSpace: 'nowrap' as const,
  },
  userPage: {
    color: '#555',
    fontSize: 11,
    marginLeft: 'auto',
  },
  feedSection: {
    flex: 1,
    minWidth: 0,
  },
  feed: {
    maxHeight: 150,
    overflowY: 'auto' as const,
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
    lineHeight: 1.6,
  },
  feedRow: {
    display: 'flex',
    gap: 8,
    whiteSpace: 'nowrap' as const,
  },
  feedTime: {
    color: '#444',
    width: 60,
    flexShrink: 0,
    textAlign: 'right' as const,
  },
  feedName: {
    color: '#3498db',
    fontWeight: 600,
    flexShrink: 0,
  },
  feedAction: {
    color: '#888',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  feedEmpty: {
    color: '#444',
    fontStyle: 'italic',
  },
}
