import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';

const ToggleButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text);
  font-size: 1.1rem;
  transition: border-color var(--transition-fast), background var(--transition-fast), transform var(--transition-fast);

  &:hover {
    border-color: var(--color-primary);
    transform: scale(1.05);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }
`;

/**
 * ThemeToggle — Botão para alternar entre dark e light mode
 * Consome useApp() para acessar isDark e toggleTheme
 */
export default function ThemeToggle() {
  const { isDark, toggleTheme } = useApp();
  const { t } = useTranslation();

  return (
    <ToggleButton
      onClick={toggleTheme}
      aria-label={isDark ? t('common.lightMode') : t('common.darkMode')}
      title={isDark ? t('common.lightMode') : t('common.darkMode')}
    >
      <span aria-hidden="true">{isDark ? '☀️' : '🌙'}</span>
    </ToggleButton>
  );
}
