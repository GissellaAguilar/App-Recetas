import React from 'react';
import { THEMES, applyTheme } from '../services/themeService';
import type { ThemeName } from '../types/recipe';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: ThemeName;
  onSelectTheme: (theme: ThemeName) => void;
}

export const ThemeModal: React.FC<ThemeModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  onSelectTheme
}) => {
  if (!isOpen) return null;

  const handleSelect = (themeId: ThemeName) => {
    applyTheme(themeId);
    onSelectTheme(themeId);
    onClose();
  };

  return (
    <div className="theme-modal-backdrop" onClick={onClose}>
      <div className="theme-modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
            Tema de la Aplicación
          </h3>
          <button 
            onClick={onClose} 
            style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            &times;
          </button>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
          Elige una paleta culinaria con degradado de claro a oscuro:
        </p>

        <div className="theme-options-grid">
          {THEMES.map((theme) => {
            const isActive = currentTheme === theme.id;
            return (
              <div
                key={theme.id}
                className={`theme-card-option ${isActive ? 'active' : ''}`}
                onClick={() => handleSelect(theme.id)}
              >
                {/* Círculo de degradado de dos tonos (Item 6) */}
                <div
                  className="theme-gradient-swatch"
                  style={{ background: theme.gradient }}
                  title={`${theme.name} (Degradado)`}
                />
                <span style={{ fontSize: '0.88rem', fontWeight: isActive ? 700 : 500, textAlign: 'center' }}>
                  {theme.name}
                </span>
                {isActive ? (
                  <span style={{ fontSize: '0.72rem', color: theme.secondaryColor, fontWeight: 700 }}>
                    ✓ Activo
                  </span>
                ) : (
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Degradado
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
