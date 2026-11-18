import { createGlobalStyle } from 'styled-components';

const GlobalStyles = createGlobalStyle`
  /* ─── Tokens CSS — FuturoVest Design System ─── */
  :root {
    /* Cores Primárias */
    --color-primary:        ${({ theme }) => theme.colors.primary};
    --color-primary-hover:  ${({ theme }) => theme.colors.primaryHover};
    --color-secondary:      ${({ theme }) => theme.colors.secondary};

    /* Backgrounds */
    --color-bg:             ${({ theme }) => theme.isDark ? theme.colors.bgDark : theme.colors.bgLight};
    --color-bg-dark:        ${({ theme }) => theme.colors.bgDark};
    --color-bg-light:       ${({ theme }) => theme.colors.bgLight};

    /* Superfícies */
    --color-surface:        ${({ theme }) => theme.isDark ? theme.colors.surfaceDark : theme.colors.surfaceLight};

    /* Textos */
    --color-text:           ${({ theme }) => theme.isDark ? theme.colors.textPrimary : theme.colors.textDark};
    --color-text-muted:     ${({ theme }) => theme.colors.textMuted};

    /* Feedback */
    --color-accent:         ${({ theme }) => theme.colors.accent};
    --color-danger:         ${({ theme }) => theme.colors.danger};
    --color-success:        ${({ theme }) => theme.colors.success};
    --color-warning:        ${({ theme }) => theme.colors.warning};

    /* Bordas */
    --color-border:         ${({ theme }) => theme.isDark ? theme.colors.borderDark : theme.colors.borderLight};

    /* Tipografia */
    --font-sans:            ${({ theme }) => theme.fonts.sans};
    --font-mono:            ${({ theme }) => theme.fonts.mono};

    /* Espaçamentos */
    --space-xs:  ${({ theme }) => theme.spacing.xs};
    --space-sm:  ${({ theme }) => theme.spacing.sm};
    --space-md:  ${({ theme }) => theme.spacing.md};
    --space-lg:  ${({ theme }) => theme.spacing.lg};
    --space-xl:  ${({ theme }) => theme.spacing.xl};
    --space-2xl: ${({ theme }) => theme.spacing['2xl']};

    /* Bordas arredondadas */
    --radius-sm: ${({ theme }) => theme.radii.sm};
    --radius-md: ${({ theme }) => theme.radii.md};
    --radius-lg: ${({ theme }) => theme.radii.lg};
    --radius-xl: ${({ theme }) => theme.radii.xl};

    /* Sombras */
    --shadow-sm: ${({ theme }) => theme.shadows.sm};
    --shadow-md: ${({ theme }) => theme.shadows.md};
    --shadow-lg: ${({ theme }) => theme.shadows.lg};
    --shadow-glow: ${({ theme }) => theme.shadows.glow};

    /* Transições */
    --transition-fast:   ${({ theme }) => theme.transitions.fast};
    --transition-normal: ${({ theme }) => theme.transitions.normal};
    --transition-slow:   ${({ theme }) => theme.transitions.slow};
  }

  /* ─── Reset Moderno ─── */
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    font-size: 16px;
    scroll-behavior: smooth;
    -webkit-text-size-adjust: 100%;
  }

  body {
    font-family: var(--font-sans);
    background-color: var(--color-bg);
    color: var(--color-text);
    line-height: 1.6;
    min-height: 100vh;
    transition: background-color var(--transition-normal), color var(--transition-normal);
    /* Previne overflow horizontal em mobile */
    overflow-x: hidden;
  }

  /* ─── Tipografia Semântica ─── */
  h1, h2, h3, h4, h5, h6 {
    font-family: var(--font-sans);
    font-weight: 600;
    line-height: 1.3;
    color: var(--color-text);
  }

  h1 { font-size: clamp(1.75rem, 4vw, 2.25rem); }
  h2 { font-size: clamp(1.375rem, 3vw, 1.875rem); }
  h3 { font-size: clamp(1.125rem, 2.5vw, 1.5rem); }
  h4 { font-size: 1.125rem; }

  p {
    font-size: 1rem;
    color: var(--color-text);
  }

  a {
    color: var(--color-primary);
    text-decoration: none;
    transition: color var(--transition-fast);

    &:hover { color: var(--color-primary-hover); }
    /* Acessibilidade: foco visível */
    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 3px;
      border-radius: var(--radius-sm);
    }
  }

  /* ─── Acessibilidade — Foco Global ─── */
  :focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 3px;
  }

  /* Remove outline apenas quando não é navegação por teclado */
  :focus:not(:focus-visible) {
    outline: none;
  }

  /* ─── Imagens e Mídia ─── */
  img, video, svg {
    max-width: 100%;
    display: block;
  }

  /* ─── Formulários ─── */
  input, textarea, select, button {
    font-family: inherit;
    font-size: inherit;
  }

  button {
    cursor: pointer;
    border: none;
    background: none;
    min-height: 44px;
    max-width: 100%;
    touch-action: manipulation;
    transition: transform var(--transition-fast), filter var(--transition-fast), box-shadow var(--transition-fast);

    &:hover:not(:disabled) { filter: brightness(1.06); }
    &:active:not(:disabled) { transform: scale(0.98); }
    &:disabled { cursor: not-allowed; opacity: 0.65; }
  }

  a {
    transition: color var(--transition-fast), transform var(--transition-fast), filter var(--transition-fast);

    &:active { transform: scale(0.98); }
  }

  [data-fv-card] {
    min-width: 0;
    animation: cardEnter 520ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
    transition: transform var(--transition-normal), box-shadow var(--transition-normal);
  }

  [data-fv-card]:nth-child(2) { animation-delay: 60ms; }
  [data-fv-card]:nth-child(3) { animation-delay: 120ms; }
  [data-fv-card]:nth-child(4) { animation-delay: 180ms; }

  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    a:hover { transform: translateY(-1px); }
    [data-fv-card]:hover {
      transform: translateY(-3px);
      box-shadow: var(--shadow-md);
    }
  }

  @media (max-width: 640px) {
    main {
      padding: var(--space-md) !important;
    }

    main > * { min-width: 0; }

    main button[type='submit'] { width: 100%; }

    main table {
      display: block;
      max-width: 100%;
      overflow-x: auto;
      white-space: nowrap;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      scroll-behavior: auto !important;
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

  /* ─── Listas ─── */
  ul, ol { list-style: none; }

  /* ─── Scrollbar customizada (desktop) ─── */
  @media (min-width: 768px) {
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: var(--color-bg); }
    ::-webkit-scrollbar-thumb {
      background: var(--color-primary);
      border-radius: var(--radius-full, 9999px);
    }
    ::-webkit-scrollbar-thumb:hover { background: var(--color-primary-hover); }
  }

  /* ─── Utilitários de Acessibilidade ─── */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  /* ─── Animações globais ─── */
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  @keyframes cardEnter {
    from { opacity: 0; transform: translateY(14px) scale(0.985); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.5; }
  }
`;

export default GlobalStyles;
