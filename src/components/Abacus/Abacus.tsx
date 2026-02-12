import { useCallback, useRef, useState } from 'react'
import type { UseAbacusResult, RodState } from '@/hooks/useAbacus'
import './Abacus.css'

const BEAD_SIZE = 44
const SLOT_GAP = 3
const SLOT_HEIGHT = BEAD_SIZE + SLOT_GAP
const DRAG_THRESHOLD = 8
const SLOTS_HEIGHT = (total: number) => total * SLOT_HEIGHT - SLOT_GAP

interface AbacusProps {
  abacus: UseAbacusResult
  showValue?: boolean
  showReset?: boolean
  soundEnabled?: boolean
  onBeadMove?: () => void
}

/** Slot index for bead i: toward beads (i < count) at slots 0..count-1 next to bar, away at count..total-1 */
function beadSlot(i: number, count: number, total: number): number {
  if (i < count) return i
  return total - 1 - i + count
}

function BeadRow({
  count,
  total,
  kind,
  onTowardBar,
  onAwayFromBar,
  onBeadMove,
}: {
  count: number
  total: number
  kind: 'upper' | 'lower'
  onTowardBar: () => void
  onAwayFromBar: () => void
  onBeadMove?: () => void
}) {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null)
  const [dragOffsetY, setDragOffsetY] = useState(0)
  const startY = useRef(0)
  const didMove = useRef(false)

  const handleBeadClick = useCallback(
    (i: number) => {
      if (didMove.current) return
      if (i < count) {
        onAwayFromBar()
      } else {
        onTowardBar()
      }
      onBeadMove?.()
    },
    [count, onTowardBar, onAwayFromBar, onBeadMove]
  )

  const handlePointerDown = useCallback(
    (e: React.PointerEvent, i: number) => {
      e.preventDefault()
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
      startY.current = e.clientY
      didMove.current = false
      setDraggingIndex(i)
      setDragOffsetY(0)
    },
    []
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (draggingIndex === null) return
      const dy = e.clientY - startY.current
      if (Math.abs(dy) > DRAG_THRESHOLD) didMove.current = true
      setDragOffsetY(dy)
    },
    [draggingIndex]
  )

  const handlePointerUp = useCallback(
    (e: React.PointerEvent, i: number) => {
      const el = e.target as HTMLElement
      el.releasePointerCapture(e.pointerId)
      setDraggingIndex(null)
      setDragOffsetY(0)

      if (!didMove.current) {
        handleBeadClick(i)
        return
      }

      const dy = e.clientY - startY.current
      const towardBar = kind === 'upper' ? dy > 0 : dy < 0
      if (towardBar && count < total) {
        onTowardBar()
        onBeadMove?.()
      } else if (!towardBar && count > 0) {
        onAwayFromBar()
        onBeadMove?.()
      }
    },
    [kind, count, total, onTowardBar, onAwayFromBar, onBeadMove, handleBeadClick]
  )

  const trackHeight = SLOTS_HEIGHT(total)

  return (
    <div
      className={`abacus__bead-slots abacus__bead-slots--${kind}`}
      style={{ height: trackHeight }}
    >
      {Array.from({ length: total }, (_, i) => {
        const slot = beadSlot(i, count, total)
        const topPx = (total - 1 - slot) * SLOT_HEIGHT
        const isDragging = draggingIndex === i
        const active = i < count
        return (
          <div
            key={i}
            role="button"
            tabIndex={0}
            className={`abacus__bead abacus__bead--${kind} ${active ? 'abacus__bead--active' : ''} ${isDragging ? 'abacus__bead--dragging' : ''}`}
            style={{
              top: topPx + (isDragging ? dragOffsetY : 0),
            }}
            onPointerDown={(e) => handlePointerDown(e, i)}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => handlePointerUp(e, i)}
            onPointerLeave={(e) => {
              if (draggingIndex === i) handlePointerUp(e, i)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleBeadClick(i)
              }
            }}
            aria-label={`${kind} bead ${i + 1}, ${active ? 'toward bar' : 'away from bar'}. Drag to move.`}
          />
        )
      })}
    </div>
  )
}

function Rod({
  rodIndex,
  state,
  upperTotal,
  lowerTotal,
  abacus,
  onBeadMove,
}: {
  rodIndex: number
  state: RodState
  upperTotal: number
  lowerTotal: number
  abacus: UseAbacusResult
  onBeadMove?: () => void
}) {
  const [u, l] = state
  return (
    <div className="abacus__rod">
      <div className="abacus__rod-column">
        <div className="abacus__rod-line" aria-hidden />
        <div className="abacus__upper-track">
          <BeadRow
            count={u}
            total={upperTotal}
            kind="upper"
            onTowardBar={() => abacus.moveUpperTowardBar(rodIndex)}
            onAwayFromBar={() => abacus.moveUpperAwayFromBar(rodIndex)}
            onBeadMove={onBeadMove}
          />
        </div>
        <div className="abacus__bar" aria-hidden />
        <div className="abacus__lower-track">
          <BeadRow
            count={l}
            total={lowerTotal}
            kind="lower"
            onTowardBar={() => abacus.moveLowerTowardBar(rodIndex)}
            onAwayFromBar={() => abacus.moveLowerAwayFromBar(rodIndex)}
            onBeadMove={onBeadMove}
          />
        </div>
      </div>
    </div>
  )
}

export function Abacus({ abacus, showValue = true, showReset = true, soundEnabled = false, onBeadMove }: AbacusProps) {
  const { config, rodStates, totalValue, reset } = abacus

  const handleBeadMove = useCallback(() => {
    onBeadMove?.()
    if (soundEnabled) {
      try {
        const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.frequency.value = 400
        gain.gain.value = 0.1
        osc.start()
        osc.stop(ctx.currentTime + 0.05)
      } catch {
        // ignore
      }
    }
  }, [onBeadMove, soundEnabled])

  return (
    <div className="abacus">
      {showValue && <div className="abacus__value" aria-live="polite">Total: {totalValue}</div>}
      <div className="abacus__frame">
        {rodStates.map((state, i) => (
          <Rod
            key={i}
            rodIndex={i}
            state={state}
            upperTotal={config.upperBeads}
            lowerTotal={config.lowerBeads}
            abacus={abacus}
            onBeadMove={handleBeadMove}
          />
        ))}
      </div>
      {showReset && (
        <button type="button" className="abacus__reset" onClick={reset} aria-label="Reset abacus">
          Reset
        </button>
      )}
    </div>
  )
}
