/**
 * Miroir TypeScript centralisé des tokens de src/styles/tokens.css.
 * Modifier tokens.css propage automatiquement les couleurs dans les 4 espaces.
 */
export const themeTokens = {
  colors: {
    brandNavy: '#012845',
    brandPastel: '#A6C5FE',
    brandSky: '#BDE7FF',
    surface: '#FFFFFF',
    canvas: '#F5F5F5',
    textMuted: '#516579',
    border: '#DCE5ED',
    success: '#146343',
    successBg: '#E5F6EC',
    warning: '#814800',
    warningBg: '#FFF2D6',
    danger: '#A32632',
    dangerBg: '#FDEBED',
  },
  fonts: {
    sans: 'Manrope, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  layout: {
    sidebarWidth: 248,
    radiusCard: 18,
    radiusField: 12,
    buttonHeight: 46,
  },
} as const
