export type ThemeId = 'ocean' | 'forest' | 'sunset'

export interface Theme {
  id: ThemeId
  name: string
  cssVars: Record<string, string>
}

export const themes: Theme[] = [
  {
    id: 'ocean',
    name: 'Ocean',
    cssVars: {
      '--color-bg': '#e8f4f8',
      '--color-surface': '#ffffff',
      '--color-text': '#1a3a42',
      '--color-text-muted': '#5a7a82',
      '--color-primary': '#0d9488',
      '--color-primary-hover': '#0f766e',
      '--color-accent': '#f59e0b',
      '--color-accent-hover': '#d97706',
      '--color-border': '#a7c4cc',
      '--color-bead-upper': '#0d9488',
      '--color-bead-lower': '#14b8a6',
      '--color-rod': '#1e3a42',
      '--color-bar': '#0f766e',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    cssVars: {
      '--color-bg': '#ecfdf5',
      '--color-surface': '#ffffff',
      '--color-text': '#14532d',
      '--color-text-muted': '#166534',
      '--color-primary': '#059669',
      '--color-primary-hover': '#047857',
      '--color-accent': '#ca8a04',
      '--color-accent-hover': '#a16207',
      '--color-border': '#86efac',
      '--color-bead-upper': '#059669',
      '--color-bead-lower': '#10b981',
      '--color-rod': '#14532d',
      '--color-bar': '#047857',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    cssVars: {
      '--color-bg': '#fff7ed',
      '--color-surface': '#ffffff',
      '--color-text': '#431407',
      '--color-text-muted': '#9a3412',
      '--color-primary': '#ea580c',
      '--color-primary-hover': '#c2410c',
      '--color-accent': '#dc2626',
      '--color-accent-hover': '#b91c1c',
      '--color-border': '#fdba74',
      '--color-bead-upper': '#ea580c',
      '--color-bead-lower': '#f97316',
      '--color-rod': '#431407',
      '--color-bar': '#c2410c',
    },
  },
]
