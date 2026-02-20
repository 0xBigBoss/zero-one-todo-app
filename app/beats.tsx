import { useState, useEffect, useRef, useCallback } from 'react'
import { useQuery, zero } from '~/src/zero/client'
import { allCells } from '~/src/data/queries/beatCell'
import { globalState } from '~/src/data/queries/beatState'
import { useSession } from '~/src/lib/session'
import { useIsMobile } from '~/src/lib/useIsMobile'

const ROWS = 8
const COLS = 16
const DEFAULT_BPM = 120

const ROW_COLORS = [
  '#e74c3c', // kick - red
  '#e67e22', // snare - orange
  '#f1c40f', // hihat - yellow
  '#2ecc71', // tom high - green
  '#1abc9c', // tom low - teal
  '#3498db', // synth 1 - blue
  '#9b59b6', // synth 2 - purple
  '#e91e63', // synth 3 - pink
]

const ROW_LABELS = [
  'KICK',
  'SNARE',
  'HIHAT',
  'TOM HI',
  'TOM LO',
  'SYN 1',
  'SYN 2',
  'SYN 3',
]

const ROW_LABELS_SHORT = ['KK', 'SN', 'HH', 'TH', 'TL', 'S1', 'S2', 'S3']

type CellRow = { id: string; rowIdx: number; colIdx: number; active: boolean }

function createAudioContext(): AudioContext {
  return new AudioContext()
}

function playKick(ctx: AudioContext, time: number) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(150, time)
  osc.frequency.exponentialRampToValueAtTime(30, time + 0.15)
  gain.gain.setValueAtTime(1, time)
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(time)
  osc.stop(time + 0.2)
}

function playSnare(ctx: AudioContext, time: number) {
  const bufferSize = ctx.sampleRate * 0.1
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1
  }
  const noise = ctx.createBufferSource()
  noise.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 3000
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.8, time)
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15)
  noise.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  noise.start(time)
  noise.stop(time + 0.15)
}

function playHihat(ctx: AudioContext, time: number) {
  const bufferSize = ctx.sampleRate * 0.05
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1
  }
  const noise = ctx.createBufferSource()
  noise.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = 8000
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.4, time)
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.06)
  noise.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  noise.start(time)
  noise.stop(time + 0.06)
}

function playTone(ctx: AudioContext, time: number, freq: number, duration: number) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.3, time)
  gain.gain.exponentialRampToValueAtTime(0.01, time + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(time)
  osc.stop(time + duration)
}

const SOUND_PLAYERS: Array<(ctx: AudioContext, time: number) => void> = [
  playKick,
  playSnare,
  playHihat,
  (ctx, t) => playTone(ctx, t, 220, 0.15),   // tom high - A3
  (ctx, t) => playTone(ctx, t, 147, 0.2),     // tom low - D3
  (ctx, t) => playTone(ctx, t, 523, 0.12),    // synth 1 - C5
  (ctx, t) => playTone(ctx, t, 659, 0.12),    // synth 2 - E5
  (ctx, t) => playTone(ctx, t, 784, 0.12),    // synth 3 - G5
]

function deriveCurrentStep(
  bpm: number,
  startedAt: number,
  startStep: number,
): number {
  const stepDurationMs = 60_000 / bpm / 4
  const elapsed = Date.now() - startedAt
  return (startStep + Math.floor(elapsed / stepDurationMs)) % COLS
}

export default function BeatMachine() {
  const [cells] = useQuery(allCells)
  const [beatState] = useQuery(globalState)
  const [currentStep, setCurrentStep] = useState(-1)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const rafRef = useRef<number | null>(null)
  const isMobile = useIsMobile()
  const session = useSession()

  const bpm = beatState?.bpm ?? DEFAULT_BPM
  const isPlaying = beatState?.isPlaying ?? false
  const startedAt = beatState?.startedAt ?? 0
  const startStep = beatState?.startStep ?? 0

  // Group cells into a 2D grid for fast lookup
  const grid = groupCellsByRow(cells)

  // rAF loop to derive current step from shared transport state
  const prevStepRef = useRef(-1)
  const cellsRef = useRef(cells)
  cellsRef.current = cells

  useEffect(() => {
    if (!isPlaying || startedAt === 0) {
      setCurrentStep(-1)
      prevStepRef.current = -1
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      return
    }

    const tick = () => {
      const step = deriveCurrentStep(bpm, startedAt, startStep)
      setCurrentStep(step)

      // Trigger sounds on step transitions
      if (step !== prevStepRef.current) {
        prevStepRef.current = step
        if (audioCtxRef.current) {
          const ctx = audioCtxRef.current
          const now = ctx.currentTime
          for (let row = 0; row < ROWS; row++) {
            const cellId = `${row}-${step}`
            const cell = cellsRef.current.find((c) => c.id === cellId)
            if (cell?.active) {
              SOUND_PLAYERS[row](ctx, now)
            }
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [isPlaying, bpm, startedAt, startStep])

  // Ensure AudioContext is created on first user interaction
  const ensureAudioCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = createAudioContext()
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume()
    }
  }, [])

  const handleToggle = (id: string, active: boolean) => {
    zero.mutate.beatCell.toggle({ id, active: !active })
    const [row, col] = id.split('-').map(Number)
    const verb = active ? 'muted' : 'activated'
    if (session?.userId) {
      zero.mutate.activity.log({
        id: crypto.randomUUID(),
        action: `${verb} ${ROW_LABELS[row]} step ${col + 1}`,
      })
    }
  }

  const togglePlay = () => {
    ensureAudioCtx()
    if (isPlaying) {
      zero.mutate.beatState.stop()
    } else {
      zero.mutate.beatState.play({ bpm, startedAt: Date.now() })
    }
  }

  const handleBpmChange = (newBpm: number) => {
    const currentDerivedStep = isPlaying
      ? deriveCurrentStep(bpm, startedAt, startStep)
      : 0
    zero.mutate.beatState.changeBpm({
      bpm: newBpm,
      startedAt: Date.now(),
      startStep: currentDerivedStep,
    })
  }

  const labels = isMobile ? ROW_LABELS_SHORT : ROW_LABELS
  const labelWidth = isMobile ? 28 : 56

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Beat Machine</h1>
      <p style={styles.subtitle}>collaborative step sequencer — tap a cell, everyone hears it</p>

      <div style={{
        ...styles.controls,
        flexDirection: isMobile ? 'column' : 'row',
      }}>
        <button style={styles.playButton} onClick={togglePlay}>
          {isPlaying ? 'STOP' : 'PLAY'}
        </button>
        <label style={{
          ...styles.bpmLabel,
          width: isMobile ? '100%' : 'auto',
        }}>
          BPM: {bpm}
          <input
            type="range"
            min={60}
            max={200}
            value={bpm}
            onChange={(e) => handleBpmChange(Number(e.target.value))}
            style={{
              ...styles.bpmSlider,
              width: isMobile ? '100%' : 120,
              flex: isMobile ? 1 : undefined,
            }}
          />
        </label>
      </div>

      <div style={styles.gridWrapper}>
        <div style={styles.grid}>
          {Array.from({ length: ROWS }, (_, rowIdx) => (
            <div key={rowIdx} style={styles.row}>
              <div style={{
                ...styles.rowLabel,
                color: ROW_COLORS[rowIdx],
                width: labelWidth,
                fontSize: isMobile ? 8 : 10,
              }}>
                {labels[rowIdx]}
              </div>
              {Array.from({ length: COLS }, (_, colIdx) => {
                const cellId = `${rowIdx}-${colIdx}`
                const cell = grid[rowIdx]?.[colIdx]
                const isActive = cell?.active ?? false
                const isCurrentStep = colIdx === currentStep
                const isBeat = colIdx % 4 === 0

                return (
                  <button
                    key={cellId}
                    onClick={() => handleToggle(cellId, isActive)}
                    style={{
                      ...styles.cell,
                      ...(isMobile
                        ? { width: 24, height: 24, flexShrink: 0 }
                        : { flex: 1, aspectRatio: '1' }),
                      backgroundColor: isActive
                        ? ROW_COLORS[rowIdx]
                        : isBeat
                          ? '#3a3a3a'
                          : '#2a2a2a',
                      opacity: isActive ? 1 : 0.7,
                      boxShadow: isCurrentStep
                        ? '0 0 8px rgba(255, 255, 255, 0.6)'
                        : 'none',
                      border: isCurrentStep
                        ? '2px solid rgba(255, 255, 255, 0.8)'
                        : '2px solid transparent',
                    }}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <p style={styles.hint}>
        tap cells to toggle — changes sync to all connected clients in real time
      </p>
    </div>
  )
}

function groupCellsByRow(
  cells: readonly CellRow[],
): Record<number, Record<number, CellRow>> {
  const grid: Record<number, Record<number, CellRow>> = {}
  for (const cell of cells) {
    if (!grid[cell.rowIdx]) grid[cell.rowIdx] = {}
    grid[cell.rowIdx][cell.colIdx] = cell
  }
  return grid
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 900,
    margin: '40px auto',
    padding: 20,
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
  controls: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 24,
  },
  playButton: {
    padding: '10px 32px',
    fontSize: 18,
    fontWeight: 700,
    backgroundColor: '#2ecc71',
    color: '#000',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    letterSpacing: 2,
  },
  bpmLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 14,
    color: '#aaa',
  },
  bpmSlider: {
    cursor: 'pointer',
  },
  gridWrapper: {
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
  },
  grid: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 4,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  rowLabel: {
    fontWeight: 700,
    textAlign: 'right' as const,
    paddingRight: 8,
    flexShrink: 0,
    letterSpacing: 1,
  },
  cell: {
    borderRadius: 4,
    cursor: 'pointer',
    transition: 'background-color 0.1s, box-shadow 0.1s',
    padding: 0,
  },
  hint: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
  },
}
