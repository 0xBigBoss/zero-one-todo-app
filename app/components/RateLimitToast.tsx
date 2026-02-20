import { useState, useEffect, useRef } from 'react'
import { zeroEvents } from '~/src/zero/client'

const TOAST_DURATION_MS = 3_000

export default function RateLimitToast() {
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const unsubscribe = zeroEvents.listen((event) => {
      if (!event || event.type !== 'error') return

      setVisible(true)

      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setVisible(false), TOAST_DURATION_MS)
    })

    return () => {
      unsubscribe()
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  if (!visible) return null

  return (
    <div style={styles.toast}>slow down — too many changes</div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  toast: {
    position: 'fixed',
    bottom: 80,
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#2a2a4a',
    color: '#f1c40f',
    fontSize: 13,
    fontWeight: 600,
    padding: '10px 20px',
    borderRadius: 8,
    border: '1px solid #3a3a5a',
    zIndex: 9999,
    pointerEvents: 'none',
    animation: 'fadeInToast 0.2s ease-out',
  },
}
