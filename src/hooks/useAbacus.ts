import { useState, useCallback } from 'react'

/** Bead layout: [upperBeads, lowerBeads] e.g. [2, 5] for 2 above bar, 5 below */
export interface AbacusConfig {
  rods: number
  upperBeads: number
  lowerBeads: number
}

/** Per-rod state: [upperCount, lowerCount] (beads toward the bar) */
export type RodState = [number, number]

export interface UseAbacusResult {
  config: AbacusConfig
  rodStates: RodState[]
  /** Total numeric value (place value: rightmost rod = ones, then tens, etc.) */
  totalValue: number
  /** Set a single rod's upper count (0..upperBeads) and lower count (0..lowerBeads) */
  setRod: (rodIndex: number, upper: number, lower: number) => void
  /** Move one upper bead toward bar (rodIndex, +1 upper) */
  moveUpperTowardBar: (rodIndex: number) => void
  /** Move one upper bead away from bar */
  moveUpperAwayFromBar: (rodIndex: number) => void
  /** Move one lower bead toward bar */
  moveLowerTowardBar: (rodIndex: number) => void
  /** Move one lower bead away from bar */
  moveLowerAwayFromBar: (rodIndex: number) => void
  /** Reset all rods to 0 */
  reset: () => void
  /** Update config (e.g. number of rods); resets state */
  setConfig: (config: AbacusConfig) => void
}

/** Standard soroban: each upper bead = 5, each lower bead = 1 */
function rodValue(upper: number, lower: number): number {
  return upper * 5 + lower
}

function totalFromRods(rodStates: RodState[]): number {
  let value = 0
  for (let i = 0; i < rodStates.length; i++) {
    const [u, l] = rodStates[i]
    value += rodValue(u, l) * Math.pow(10, rodStates.length - 1 - i)
  }
  return value
}

function initialRodStates(config: AbacusConfig): RodState[] {
  return Array.from({ length: config.rods }, () => [0, 0])
}

export function useAbacus(initialConfig: AbacusConfig): UseAbacusResult {
  const [config, setConfigState] = useState<AbacusConfig>(initialConfig)
  const [rodStates, setRodStates] = useState<RodState[]>(() => initialRodStates(initialConfig))

  const totalValue = totalFromRods(rodStates)

  const setRod = useCallback((rodIndex: number, upper: number, lower: number) => {
    setRodStates((prev) => {
      const next = [...prev]
      if (!next[rodIndex]) return prev
      next[rodIndex] = [
        Math.max(0, Math.min(config.upperBeads, upper)),
        Math.max(0, Math.min(config.lowerBeads, lower)),
      ]
      return next
    })
  }, [config.upperBeads, config.lowerBeads])

  const moveUpperTowardBar = useCallback((rodIndex: number) => {
    setRodStates((prev) => {
      const next = [...prev]
      const [u, l] = next[rodIndex] ?? [0, 0]
      if (u >= config.upperBeads) return prev
      next[rodIndex] = [u + 1, l]
      return next
    })
  }, [config.upperBeads])

  const moveUpperAwayFromBar = useCallback((rodIndex: number) => {
    setRodStates((prev) => {
      const next = [...prev]
      const [u, l] = next[rodIndex] ?? [0, 0]
      if (u <= 0) return prev
      next[rodIndex] = [u - 1, l]
      return next
    })
  }, [])

  const moveLowerTowardBar = useCallback((rodIndex: number) => {
    setRodStates((prev) => {
      const next = [...prev]
      const [u, l] = next[rodIndex] ?? [0, 0]
      if (l >= config.lowerBeads) return prev
      next[rodIndex] = [u, l + 1]
      return next
    })
  }, [config.lowerBeads])

  const moveLowerAwayFromBar = useCallback((rodIndex: number) => {
    setRodStates((prev) => {
      const next = [...prev]
      const [u, l] = next[rodIndex] ?? [0, 0]
      if (l <= 0) return prev
      next[rodIndex] = [u, l - 1]
      return next
    })
  }, [])

  const reset = useCallback(() => {
    setRodStates(initialRodStates(config))
  }, [config])

  const setConfig = useCallback((newConfig: AbacusConfig) => {
    setConfigState(newConfig)
    setRodStates(initialRodStates(newConfig))
  }, [])

  return {
    config,
    rodStates,
    totalValue,
    setRod,
    moveUpperTowardBar,
    moveUpperAwayFromBar,
    moveLowerTowardBar,
    moveLowerAwayFromBar,
    reset,
    setConfig,
  }
}
