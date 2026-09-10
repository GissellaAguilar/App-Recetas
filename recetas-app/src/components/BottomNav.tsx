import React, { useEffect, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { recipeRepository } from '../services/recipeRepository';
import { ThemeModal } from './ThemeModal';
import { getInitialTheme } from '../services/themeService';
import type { ThemeName } from '../types/recipe';

export const BottomNav: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const [favoritesCount, setFavoritesCount] = useState<number>(recipeRepository.getFavoritesCount());
  const [isThemeModalOpen, setIsThemeModalOpen] = useState<boolean>(false);
  const [currentTheme, setCurrentTheme] = useState<ThemeName>(getInitialTheme());

  useEffect(() => {
    const updateCount = () => {
      setFavoritesCount(recipeRepository.getFavoritesCount());
    };
    const unsubscribe = recipeRepository.subscribe(updateCount);
    return () => unsubscribe();
  }, []);

  // Si estamos en la página de crear o editar receta, no mostramos la barra de navegación estándar
  // ya que la parte inferior está reservada exclusivamente para los botones de Cancelar y Guardar (Item 1 y 2)
  const isFormPage = location.pathname.startsWith('/receta/nueva') || location.pathname.startsWith('/receta/editar');
  if (isFormPage) {
    return null;
  }

  return (
    <>
      <nav className="bottom-navbar" role="navigation" aria-label="Navegación principal">
        {/* 1. Botón Inicio */}
        <button
          className={`bottom-nav-item ${location.pathname === '/' ? 'active' : ''}`}
          onClick={() => history.push('/')}
          title="Inicio"
          aria-label="Inicio"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span className="bottom-nav-label">Inicio</span>
        </button>

        {/* 2. Botón Favoritos con Badge dinámico */}
        <button
          className={`bottom-nav-item ${location.pathname === '/favoritas' ? 'active' : ''}`}
          onClick={() => history.push('/favoritas')}
          title="Favoritos"
          aria-label="Favoritos"
        >
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill={location.pathname === '/favoritas' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            {favoritesCount > 0 && (
              <span className="bottom-nav-badge">{favoritesCount}</span>
            )}
          </div>
          <span className="bottom-nav-label">Favoritos</span>
        </button>

        {/* 3. Botón Agregar Receta (+) */}
        <button
          className="bottom-nav-add-btn"
          onClick={() => history.push('/receta/nueva')}
          title="Agregar Receta"
          aria-label="Agregar Receta"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>

        {/* 4. Botón Temas */}
        <button
          className="bottom-nav-item"
          onClick={() => setIsThemeModalOpen(true)}
          title="Temas"
          aria-label="Temas"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
            <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
            <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
            <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
          </svg>
          <span className="bottom-nav-label">Temas</span>
        </button>
      </nav>

      <ThemeModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        currentTheme={currentTheme}
        onSelectTheme={(theme) => setCurrentTheme(theme)}
      />
    </>
  );
};

// Reexportamos también como HeaderNav para mantener compatibilidad si algún archivo lo importa
export const HeaderNav = BottomNav;
