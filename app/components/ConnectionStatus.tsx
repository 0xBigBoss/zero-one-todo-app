import { useState, useEffect } from 'react'
import { zero } from '~/src/zero/client'

type DisplayState = 'connected' | 'connecting' | 'disconnected'

const STATE_COLORS: Record<DisplayState, string> = {
  connected: '#2ecc71',
  connecting: '#f1c40f',
  disconnected: '#e74c3c',
}

function toDisplayState(name: string): DisplayState {
  switch (name) {
    case 'connected':
      return 'connected'
    case 'connecting':
      return 'connecting'
    default:
      return 'disconnected'
  }
}

export default function ConnectionStatus() {
  const [state, setState] = useState<DisplayState>(() =>
    toDisplayState(zero.connection.state.current.name),
  )

  useEffect(() => {
    const unsubscribe = zero.connection.state.subscribe((connectionState) => {
      setState(toDisplayState(connectionState.name))
    })
    return unsubscribe
  }, [])

  return (
    <span
      style={{
        display: 'inline-block',
        width: 10,
        height: 10,
        borderRadius: '50%',
        backgroundColor: STATE_COLORS[state],
        marginLeft: 8,
        verticalAlign: 'middle',
      }}
      title={`Zero: ${state}`}
    />
  )
}
