import { Slot, usePathname } from 'one'
import { Platform } from 'react-native'
import { ProvideZero } from '~/src/zero/client'
import { useSession } from '~/src/lib/session'
import ConnectionStatus from './components/ConnectionStatus'
import OnlineCount from './components/OnlineCount'
import PresenceTracker from './components/PresenceTracker'
import ActivityPanel from './components/ActivityPanel'
import RateLimitToast from './components/RateLimitToast'

const getCacheURL = () => {
  if (typeof window !== 'undefined') {
    // Behind reverse proxy (HTTPS): zero-cache is on same origin via /sync/* route
    if (window.location.protocol === 'https:') {
      return window.location.origin
    }
    // Local dev: zero-cache on port 4848
    return `http://${window.location.hostname}:4848`
  }
  return 'http://localhost:4848'
}

const NAV_ITEMS = [
  { href: '/', label: 'Todos' },
  { href: '/beats', label: 'Beats' },
  { href: '/canvas', label: 'Canvas' },
  { href: '/stats', label: 'Stats' },
] as const

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "img-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "connect-src 'self' ws: wss: http://localhost:4848 http://127.0.0.1:4848",
].join('; ')

function Nav() {
  const pathname = usePathname()

  return (
    <nav style={styles.nav}>
      <div style={styles.navInner}>
        <div style={styles.navLinks}>
          {NAV_ITEMS.map(({ href, label }) => {
            const isActive = pathname === href
            return (
              <a
                key={href}
                href={href}
                style={{
                  ...styles.navLink,
                  ...(isActive ? styles.navLinkActive : {}),
                }}
              >
                {label}
              </a>
            )
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <OnlineCount />
          <ConnectionStatus />
        </div>
      </div>
    </nav>
  )
}

export default function Layout() {
  const session = useSession()

  const content = session ? (
    <ProvideZero
      cacheURL={getCacheURL()}
      userID={session.userId}
      auth={session.token}
      authData={{ id: session.userId, displayName: session.displayName }}
    >
      <Nav />
      <PresenceTracker />
      <Slot />
      <ActivityPanel />
      <RateLimitToast />
    </ProvideZero>
  ) : (
    <div style={styles.loading}>connecting...</div>
  )

  if (Platform.OS === 'web') {
    return (
      <html lang="en-US">
        <head>
          <meta charSet="utf-8" />
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1, maximum-scale=5"
          />
          <meta httpEquiv="Content-Security-Policy" content={CONTENT_SECURITY_POLICY} />
          <title>bop</title>
          <style>{`
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #1a1a2e; }
            a { text-decoration: none; }

            /* Styled scrollbars for overflow containers */
            ::-webkit-scrollbar { height: 6px; width: 6px; }
            ::-webkit-scrollbar-track { background: transparent; }
            ::-webkit-scrollbar-thumb { background: #2a2a4a; border-radius: 3px; }
            ::-webkit-scrollbar-thumb:hover { background: #3a3a5a; }

            @keyframes fadeInToast {
              from { opacity: 0; transform: translateX(-50%) translateY(8px); }
              to { opacity: 1; transform: translateX(-50%) translateY(0); }
            }

            @media (max-width: 640px) {
              nav { padding: 0 8px !important; }
              nav a { padding: 6px 10px !important; font-size: 13px !important; }
            }
            @media (max-width: 480px) {
              nav a { padding: 6px 8px !important; font-size: 12px !important; }
            }
          `}</style>
        </head>
        <body>{content}</body>
      </html>
    )
  }

  return content
}

const styles: Record<string, React.CSSProperties> = {
  nav: {
    backgroundColor: '#16213e',
    borderBottom: '1px solid #2a2a4a',
    padding: '0 20px',
  },
  navInner: {
    maxWidth: 900,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
  },
  navLinks: {
    display: 'flex',
    gap: 4,
  },
  navLink: {
    color: '#888',
    fontSize: 14,
    fontWeight: 600,
    padding: '8px 16px',
    borderRadius: 6,
    transition: 'color 0.15s, background-color 0.15s',
  },
  navLinkActive: {
    color: '#fff',
    backgroundColor: '#2a2a4a',
  },
  loading: {
    maxWidth: 900,
    margin: '0 auto',
    color: '#888',
    fontSize: 14,
    padding: '24px 20px',
  },
}
