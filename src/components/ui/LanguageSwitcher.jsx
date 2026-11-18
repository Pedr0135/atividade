import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { AVAILABLE_LANGUAGES } from '../../i18n';

// ─── Estilos ───────────────────────────────────────────────────────────────

const Wrapper = styled.div`
  position: relative;
  display: inline-block;
`;

const Trigger = styled.button`
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-xs) var(--space-sm);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-size: 0.875rem;
  cursor: pointer;
  transition: border-color var(--transition-fast), background var(--transition-fast);

  &:hover {
    border-color: var(--color-primary);
  }

  /* Acessibilidade: foco visível */
  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }
`;

const Dropdown = styled.ul`
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 160px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  z-index: 100;
  overflow: hidden;
  animation: fadeIn 150ms ease;
`;

const Option = styled.li`
  button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    padding: var(--space-sm) var(--space-md);
    background: ${({ $active }) => $active ? 'rgba(201,169,110,0.15)' : 'transparent'};
    color: ${({ $active }) => $active ? 'var(--color-primary)' : 'var(--color-text)'};
    font-size: 0.875rem;
    font-weight: ${({ $active }) => $active ? '600' : '400'};
    transition: background var(--transition-fast);
    text-align: left;

    &:hover { background: rgba(201,169,110,0.1); }
    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: -2px;
    }
  }
`;

// ─── Componente ───────────────────────────────────────────────────────────

/**
 * LanguageSwitcher — Dropdown para troca de idioma
 * Persiste seleção no localStorage via i18n config
 * Para adicionar idioma: edite src/i18n/index.js → AVAILABLE_LANGUAGES
 */
export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const current = AVAILABLE_LANGUAGES.find(l => l.code === i18n.language)
    || AVAILABLE_LANGUAGES[0];

  // Fecha dropdown ao clicar fora
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fecha com Escape
  useEffect(() => {
    function handleEsc(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, []);

  function handleSelect(code) {
    i18n.changeLanguage(code);
    setOpen(false);
  }

  return (
    <Wrapper ref={wrapperRef}>
      <Trigger
        onClick={() => setOpen(prev => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('common.language')}
        title={t('common.language')}
      >
        <span aria-hidden="true">{current.flag}</span>
        <span>{current.label}</span>
        <span aria-hidden="true" style={{ fontSize: '0.65rem', opacity: 0.7 }}>
          {open ? '▲' : '▼'}
        </span>
      </Trigger>

      {open && (
        <Dropdown role="listbox" aria-label={t('common.language')}>
          {AVAILABLE_LANGUAGES.map(lang => (
            <Option key={lang.code} $active={lang.code === i18n.language}>
              <button
                role="option"
                aria-selected={lang.code === i18n.language}
                onClick={() => handleSelect(lang.code)}
              >
                <span aria-hidden="true">{lang.flag}</span>
                <span>{lang.label}</span>
              </button>
            </Option>
          ))}
        </Dropdown>
      )}
    </Wrapper>
  );
}
