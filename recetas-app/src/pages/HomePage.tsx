import React, { useState, useEffect, useMemo } from 'react';
import { HeaderNav } from '../components/HeaderNav';
import { RecipeCard } from '../components/RecipeCard';
import { recipeRepository } from '../services/recipeRepository';
import { filterRecipes } from '../services/recipeLogic';
import type { Recipe } from '../types/recipe';

const FILTER_CHIPS = [
  'Vegetariano',
  'Vegano',
  'Carnes',
  'Repostería',
  'Cócteles',
  'Bajo Presupuesto',
  'Dificultad'
];

export const HomePage: React.FC = () => {
  const [recipes, setRecipes] = useState<Recipe[]>(recipeRepository.getAll());
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeChip, setActiveChip] = useState<string | null>(null);

  useEffect(() => {
    const updateRecipes = () => {
      setRecipes(recipeRepository.getAll());
    };
    const unsubscribe = recipeRepository.subscribe(updateRecipes);
    recipeRepository.syncWithCloud();
    return () => unsubscribe();
  }, []);

  const handleChipClick = (chip: string) => {
    // Regla 3.2.2: Al seleccionar una etiqueta ya activa, se deselecciona
    setActiveChip(prev => (prev === chip ? null : chip));
  };

  const filteredList = useMemo(() => {
    return filterRecipes(recipes, searchTerm, activeChip);
  }, [recipes, searchTerm, activeChip]);

  // Recetas Populares ordenadas por mayor número de vistas
  const popularRecipes = useMemo(() => {
    return [...recipes].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3);
  }, [recipes]);

  const isFiltering = searchTerm.trim().length > 0 || activeChip !== null;

  return (
    <div className="app-container">
      <HeaderNav />

      <main className="main-content">
        {/* Hero Section */}
        <section className="hero-section">
          <h2 className="hero-title">
            Descubre Recetas <span className="highlight">Perfectas</span>
          </h2>
          <p className="hero-subtitle">
            Tu libro de cocina digital personalizado. Guarda, edita y disfruta de tus creaciones culinarias.
          </p>

          {/* Barra de Búsqueda */}
          <div className="search-container">
            <div className="search-icon-wrapper">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <input
              type="text"
              className="search-input"
              placeholder="Buscar recetas por nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Fila de Chips de Filtro */}
          <div className="chips-row-wrapper">
            <div className="filter-icon-badge" title="Filtros">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
            </div>

            {FILTER_CHIPS.map((chip) => {
              const isActive = activeChip === chip;
              return (
                <button
                  key={chip}
                  className={`chip-btn ${isActive ? 'active' : ''}`}
                  onClick={() => handleChipClick(chip)}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </section>

        {/* Sección de Recetas */}
        {!isFiltering ? (
          <>
            {/* Recetas Populares */}
            <section style={{ marginBottom: '2.5rem' }}>
              <div className="section-header">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                  <polyline points="17 6 23 6 23 12" />
                </svg>
                <h3 className="section-title">Recetas Populares</h3>
              </div>

              <div className="recipes-grid">
                {popularRecipes.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            </section>

            {/* Todas las recetas del recetario */}
            <section>
              <div className="section-header">
                <h3 className="section-title">Explora Todas las Recetas</h3>
              </div>

              <div className="recipes-grid">
                {recipes.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            </section>
          </>
        ) : (
          /* Resultados de búsqueda y filtro */
          <section>
            <div className="section-header">
              <h3 className="section-title">
                Resultados {activeChip ? `(${activeChip})` : ''}
              </h3>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                {filteredList.length} {filteredList.length === 1 ? 'receta encontrada' : 'recetas encontradas'}
              </span>
            </div>

            {filteredList.length > 0 ? (
              <div className="recipes-grid">
                {filteredList.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">🍳</div>
                <h4 className="empty-title">No se encontraron recetas</h4>
                <p className="empty-desc">
                  No hay recetas que coincidan con tu búsqueda actual. Prueba con otros términos o retira el filtro.
                </p>
                <button
                  className="btn-outline"
                  onClick={() => {
                    setSearchTerm('');
                    setActiveChip(null);
                  }}
                >
                  Restablecer filtros
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};
