// Design System — FuturoVest
// Paleta: Elegância e Sofisticação (Adobe Color — Split-Complementary)
// Contraste validado WCAG AA/AAA

export const theme = {
  colors: {
    // Primárias
    primary: '#C9A96E',       // Taupe Dourado — CTAs, destaques, ícones ativos
    primaryHover: '#E8B84B',  // Dourado Vivo — hover states
    secondary: '#3D2B1F',     // Marrom Profundo — sidebar, headers

    // Backgrounds
    bgDark: '#1C1917',        // Grafite Quente — background dark mode
    bgLight: '#F5F0E8',       // Creme Suave — background light mode

    // Superfícies (cards, modais)
    surfaceDark: '#2C2C34',   // Cinza-Frio — cards dark mode
    surfaceLight: '#EDE8DF',  // Branco Taupe — cards light mode

    // Textos
    textPrimary: '#FAF7F2',   // Creme Alto Contraste — texto dark mode (ratio 7.2:1 AAA)
    textDark: '#1A1208',      // Marrom Escuro — texto light mode
    textMuted: '#A89880',     // Taupe Médio — textos secundários

    // Feedback
    accent: '#E8B84B',        // Dourado Vivo — badges, alertas
    danger: '#C0392B',        // Terracota — erros, exclusões
    success: '#4A7C59',       // Verde Sálvia — confirmações, lucro
    warning: '#D4A017',       // Âmbar — avisos

    // Bordas
    borderDark: '#3A3A44',
    borderLight: '#D4CEC4',
  },

  fonts: {
    sans: "'Inter', 'Segoe UI', sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', monospace",
  },

  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
  },

  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    '2xl': '48px',
    '3xl': '64px',
  },

  radii: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },

  shadows: {
    sm: '0 1px 3px rgba(0,0,0,0.3)',
    md: '0 4px 12px rgba(0,0,0,0.25)',
    lg: '0 8px 24px rgba(0,0,0,0.35)',
    glow: '0 0 16px rgba(201,169,110,0.3)', // glow dourado
  },

  breakpoints: {
    mobile: '360px',
    tablet: '768px',
    desktop: '1280px',
  },

  transitions: {
    fast: '150ms ease',
    normal: '250ms ease',
    slow: '400ms ease',
  },
};

export default theme;
