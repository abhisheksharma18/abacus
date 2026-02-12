import { useProgress } from '@/state/progressState'
import { useAbacus } from '@/hooks/useAbacus'
import { Abacus } from '@/components/Abacus/Abacus'
import type { AbacusConfig } from '@/hooks/useAbacus'

function AbacusWithConfig({
  config,
  soundEnabled,
}: {
  config: AbacusConfig
  soundEnabled: boolean
}) {
  const abacus = useAbacus(config)
  return <Abacus abacus={abacus} showValue showReset soundEnabled={soundEnabled} />
}

export function HomeView() {
  const { progress } = useProgress()
  const config = progress.abacusConfig

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
      <p style={{ fontSize: '1.2rem', color: 'var(--color-text-muted)', margin: 0 }}>
        Move the beads to explore counting. Each upper bead = 5, each lower bead = 1.
      </p>
      <AbacusWithConfig
        key={`${config.rods}-${config.upperBeads}-${config.lowerBeads}`}
        config={config}
        soundEnabled={progress.soundEnabled}
      />
    </div>
  )
}
