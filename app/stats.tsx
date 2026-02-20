import { useState, useEffect } from 'react'

export default function StatsPage() {
  const [stats, setStats] = useState<string>('Loading...')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false

    async function fetchStats() {
      try {
        const res = await fetch('/api/statz')
        if (!res.ok) {
          throw new Error(`statz returned ${res.status}`)
        }
        const text = await res.text()
        if (!ignore) {
          setStats(text)
          setError(null)
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to fetch stats')
        }
      }
    }

    fetchStats()
    const interval = setInterval(fetchStats, 5000)

    return () => {
      ignore = true
      clearInterval(interval)
    }
  }, [])

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Zero Cache Stats</h1>
      <p style={styles.subtitle}>auto-refreshes every 5s</p>

      {error ? (
        <div style={styles.error}>{error}</div>
      ) : (
        <pre style={styles.pre}>{stats}</pre>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 900,
    margin: '40px auto',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 700,
    textAlign: 'center',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#888',
    marginBottom: 24,
  },
  error: {
    color: '#e74c3c',
    textAlign: 'center',
    padding: 20,
  },
  pre: {
    backgroundColor: '#1a1a2e',
    color: '#a0ffa0',
    padding: 20,
    borderRadius: 8,
    fontSize: 13,
    lineHeight: 1.5,
    overflow: 'auto',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
}
