import { useState, useRef, useCallback } from 'react'
import { useQuery, zero } from '~/src/zero/client'
import { allPixels } from '~/src/data/queries/pixel'
import { useSession } from '~/src/lib/session'

const PAINT_THROTTLE_MS = 100

const GRID_SIZE = 32

const PALETTE = [
  '#1a1a2e', // background (erase)
  '#e74c3c', // red
  '#e67e22', // orange
  '#f1c40f', // yellow
  '#2ecc71', // green
  '#3498db', // blue
  '#9b59b6', // purple
  '#e91e63', // pink
  '#ffffff', // white
  '#1abc9c', // teal
]

type PixelRow = {
  id: string
  rowIdx: number
  colIdx: number
  color: string
}

export default function PixelCanvas() {
  const [pixels] = useQuery(allPixels)
  const [selectedColor, setSelectedColor] = useState(PALETTE[1])
  const [isPainting, setIsPainting] = useState(false)
  const session = useSession()
  const lastPaintRef = useRef(0)
  const paintCountRef = useRef(0)

  const grid = groupPixelsByRow(pixels)

  const handlePaint = useCallback((id: string) => {
    const now = Date.now()
    if (now - lastPaintRef.current < PAINT_THROTTLE_MS) return
    lastPaintRef.current = now
    paintCountRef.current++
    zero.mutate.pixel.paint({ id, color: selectedColor })
  }, [selectedColor])

  const handlePaintEnd = useCallback(() => {
    setIsPainting(false)
    if (paintCountRef.current > 0 && session?.userId) {
      zero.mutate.activity.log({
        id: crypto.randomUUID(),
        action: `painted ${paintCountRef.current} pixel${paintCountRef.current > 1 ? 's' : ''} ${selectedColor}`,
      })
      paintCountRef.current = 0
    }
  }, [selectedColor, session?.userId])

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Pixel Canvas</h1>
      <p style={styles.subtitle}>collaborative pixel art — pick a color, paint together</p>

      <div style={styles.palette}>
        {PALETTE.map((color) => (
          <button
            key={color}
            onClick={() => setSelectedColor(color)}
            style={{
              ...styles.paletteColor,
              backgroundColor: color,
              outline: color === selectedColor
                ? '3px solid #fff'
                : '1px solid #444',
              outlineOffset: 1,
            }}
          />
        ))}
      </div>

      <div style={styles.gridWrapper}>
        <div
          style={styles.grid}
          onMouseDown={() => setIsPainting(true)}
          onMouseUp={handlePaintEnd}
          onMouseLeave={handlePaintEnd}
          onTouchEnd={handlePaintEnd}
        >
          {Array.from({ length: GRID_SIZE }, (_, rowIdx) => (
            <div key={rowIdx} style={styles.row}>
              {Array.from({ length: GRID_SIZE }, (_, colIdx) => {
                const id = `${rowIdx}-${colIdx}`
                const pixel = grid[rowIdx]?.[colIdx]
                const color = pixel?.color ?? '#1a1a2e'

                return (
                  <div
                    key={id}
                    onMouseDown={() => handlePaint(id)}
                    onMouseEnter={() => {
                      if (isPainting) handlePaint(id)
                    }}
                    onTouchStart={(e) => {
                      e.preventDefault()
                      handlePaint(id)
                      setIsPainting(true)
                    }}
                    style={{
                      ...styles.pixel,
                      backgroundColor: color,
                    }}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <p style={styles.hint}>
        click or drag to paint — changes sync to all connected clients in real time
      </p>
    </div>
  )
}

function groupPixelsByRow(
  pixels: readonly PixelRow[],
): Record<number, Record<number, PixelRow>> {
  const grid: Record<number, Record<number, PixelRow>> = {}
  for (const pixel of pixels) {
    if (!grid[pixel.rowIdx]) grid[pixel.rowIdx] = {}
    grid[pixel.rowIdx][pixel.colIdx] = pixel
  }
  return grid
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 900,
    margin: '40px auto',
    padding: '20px 12px',
    color: '#fff',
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
  palette: {
    display: 'flex',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
    flexWrap: 'wrap' as const,
  },
  paletteColor: {
    width: 32,
    height: 32,
    borderRadius: 6,
    cursor: 'pointer',
    border: 'none',
    padding: 0,
  },
  gridWrapper: {
    display: 'flex',
    justifyContent: 'center',
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
  },
  grid: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 0,
    userSelect: 'none' as const,
    touchAction: 'none',
    aspectRatio: '1',
    maxWidth: '100%',
  },
  row: {
    display: 'flex',
    gap: 0,
  },
  pixel: {
    width: 'clamp(8px, 2.5vw, 18px)',
    height: 'clamp(8px, 2.5vw, 18px)',
    cursor: 'crosshair',
    transition: 'background-color 0.05s',
    flexShrink: 0,
  },
  hint: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
  },
}
