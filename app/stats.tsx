import { useState, useEffect } from 'react'

export default function StatsPage() {
  const [stats, setStats] = useState<string>('Loading...')
  const [error, setError] = useState<string | null>(null)
  const [passwordInput, setPasswordInput] = useState('')
  const [statsPassword, setStatsPassword] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const saved = sessionStorage.getItem('bop-stats-password')
    if (saved) {
      setStatsPassword(saved)
      setPasswordInput(saved)
    }
  }, [])

  useEffect(() => {
    if (!statsPassword) {
      setStats('Enter a stats password to view server metrics.')
      setError(null)
      return
    }

    let ignore = false

    async function fetchStats() {
      try {
        const res = await fetch('/api/statz', {
          headers: { 'x-bop-stats-password': statsPassword },
        })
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
  }, [statsPassword])

  const handleUnlock = () => {
    const trimmed = passwordInput.trim()
    if (!trimmed) {
      setError('Password is required')
      return
    }
    sessionStorage.setItem('bop-stats-password', trimmed)
    setStatsPassword(trimmed)
    setError(null)
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Server Stats</h1>
      <p style={styles.subtitle}>auto-refreshes every 5s</p>

      <div style={styles.unlockRow}>
        <input
          type="password"
          value={passwordInput}
          onChange={(e) => setPasswordInput(e.target.value)}
          placeholder="stats password"
          style={styles.passwordInput}
        />
        <button style={styles.unlockButton} onClick={handleUnlock}>
          Unlock
        </button>
      </div>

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
    marginBottom: 12,
  },
  unlockRow: {
    display: 'flex',
    gap: 8,
    marginBottom: 16,
  },
  passwordInput: {
    flex: 1,
    padding: '10px 14px',
    fontSize: 14,
    border: '1px solid #2a2a4a',
    borderRadius: 6,
    outline: 'none',
    backgroundColor: '#16213e',
    color: '#fff',
  },
  unlockButton: {
    padding: '10px 16px',
    fontSize: 14,
    backgroundColor: '#2ecc71',
    color: '#000',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontWeight: 600,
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
