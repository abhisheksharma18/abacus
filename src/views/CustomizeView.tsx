import { useTheme, themes } from '@/state/themeState'
import { useProgress } from '@/state/progressState'
import type { ThemeId } from '@/theme/themes'
import './CustomizeView.css'

export function CustomizeView() {
  const { themeId, setThemeId } = useTheme()
  const { progress, setProgress } = useProgress()

  const handleThemeChange = (id: ThemeId) => {
    setThemeId(id)
    setProgress((p) => ({ ...p, themeId: id }))
  }

  const handleRodsChange = (rods: number) => {
    setProgress((p) => ({
      ...p,
      abacusConfig: { ...p.abacusConfig, rods },
    }))
  }

  const handleBeadsChange = (upper: number, lower: number) => {
    setProgress((p) => ({
      ...p,
      abacusConfig: { ...p.abacusConfig, upperBeads: upper, lowerBeads: lower },
    }))
  }

  const handleSoundToggle = () => {
    setProgress((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
  }

  return (
    <div className="customize">
      <h2 className="customize__heading">Customize</h2>

      <section className="customize__section">
        <h3 className="customize__label">Theme</h3>
        <div className="customize__theme-grid">
          {themes.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`customize__theme-btn ${themeId === t.id ? 'customize__theme-btn--active' : ''}`}
              onClick={() => handleThemeChange(t.id)}
              style={{
                backgroundColor: t.cssVars['--color-primary'],
                borderColor: themeId === t.id ? 'var(--color-accent)' : 'transparent',
              }}
              aria-pressed={themeId === t.id}
            >
              {t.name}
            </button>
          ))}
        </div>
      </section>

      <section className="customize__section">
        <h3 className="customize__label">Number of rods</h3>
        <div className="customize__rod-options">
          {[5, 7, 9].map((n) => (
            <button
              key={n}
              type="button"
              className={`customize__option-btn ${progress.abacusConfig.rods === n ? 'customize__option-btn--active' : ''}`}
              onClick={() => handleRodsChange(n)}
              aria-pressed={progress.abacusConfig.rods === n}
            >
              {n}
            </button>
          ))}
        </div>
      </section>

      <section className="customize__section">
        <h3 className="customize__label">Beads per rod</h3>
        <p className="customize__hint">Upper (value 5) / Lower (value 1)</p>
        <div className="customize__bead-options">
          <button
            type="button"
            className={`customize__option-btn ${progress.abacusConfig.upperBeads === 1 && progress.abacusConfig.lowerBeads === 5 ? 'customize__option-btn--active' : ''}`}
            onClick={() => handleBeadsChange(1, 5)}
            aria-pressed={progress.abacusConfig.upperBeads === 1 && progress.abacusConfig.lowerBeads === 5}
          >
            1 + 5 (standard)
          </button>
          <button
            type="button"
            className={`customize__option-btn ${progress.abacusConfig.upperBeads === 2 && progress.abacusConfig.lowerBeads === 5 ? 'customize__option-btn--active' : ''}`}
            onClick={() => handleBeadsChange(2, 5)}
            aria-pressed={progress.abacusConfig.upperBeads === 2 && progress.abacusConfig.lowerBeads === 5}
          >
            2 + 5
          </button>
        </div>
      </section>

      <section className="customize__section">
        <h3 className="customize__label">Sound</h3>
        <button
          type="button"
          className={`customize__option-btn customize__option-btn--wide ${progress.soundEnabled ? 'customize__option-btn--active' : ''}`}
          onClick={handleSoundToggle}
          aria-pressed={progress.soundEnabled}
        >
          {progress.soundEnabled ? 'Sound on' : 'Sound off'}
        </button>
      </section>
    </div>
  )
}
