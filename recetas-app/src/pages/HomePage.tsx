import React, { useState, useEffect, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import { RecipeCard } from '../components/RecipeCard';
import { BottomSheetFilter } from '../components/BottomSheetFilter';
import { OnboardingModal } from '../components/OnboardingModal';
import { recipeRepository } from '../services/recipeRepository';
import { socialService } from '../services/socialService';
import { authService } from '../services/authService';
import type { Recipe, FilterOptions, SearchScope, UserProfile } from '../types/recipe';

const SCOPE_CHIPS: Array<{ id: SearchScope; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'my_recipes', label: 'Mis Recetas' },
  { id: 'saved', label: 'Guardadas' },
  { id: 'community', label: 'Comunidad' },
  { id: 'profiles', label: 'Chefs' }
];

const DEFAULT_FILTERS: FilterOptions = {
  scope: 'all',
  category: 'Todas',
  prepTimeRange: 'all'
};

export const HomePage: React.FC = () => {
  const history = useHistory();
  const [recipes, setRecipes] = useState<Recipe[]>(recipeRepository.getAll());
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filters, setFilters] = useState<FilterOptions>(DEFAULT_FILTERS);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [communityChefs, setCommunityChefs] = useState<UserProfile[]>(socialService.getCommunityChefs());

  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    const update = () => {
      setRecipes(recipeRepository.getAll());
      setCommunityChefs(socialService.getCommunityChefs());
    };
    const unsubRepo = recipeRepository.subscribe(update);
    const unsubSocial = socialService.subscribe(update);
    recipeRepository.syncWithCloud();
    return () => {
      unsubRepo();
      unsubSocial();
    };
  }, []);

  const handleScopeClick = (scope: SearchScope) => {
    setFilters(prev => ({ ...prev, scope }));
  };

  // Filtrado compuesto con todos los criterios V2
  const filteredRecipes = useMemo(() => {
    const savedIds = socialService.getSavedRecipeIds();

    return recipes.filter(r => {
      // Si es borrador, no mostrar en feed general
      if (r.isDraft && filters.scope !== 'my_recipes') return false;

      // 1. Ámbito / Scope
      if (filters.scope === 'my_recipes') {
        const isMine = r.authorId === currentUser.uid || r.userId === currentUser.uid || r.authorId === 'usuario-local';
        if (!isMine) return false;
      } else if (filters.scope === 'saved') {
        if (!savedIds.includes(r.id)) return false;
      } else if (filters.scope === 'community') {
        if (r.isPublic === false) return false;
      }

      // 2. Búsqueda por texto (título, autor, ingredientes o notas)
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchesTitle = r.title.toLowerCase().includes(q);
        const matchesAuthor = r.authorName?.toLowerCase().includes(q);
        const matchesCategory = r.category?.toLowerCase().includes(q);
        const matchesIngredient = r.ingredientLists.some(g =>
          g.items.some(i => i.name.toLowerCase().includes(q))
        );
        if (!matchesTitle && !matchesAuthor && !matchesCategory && !matchesIngredient) {
          return false;
        }
      }

      // 3. Categoría
      if (filters.category && filters.category !== 'Todas') {
        if (r.category !== filters.category) return false;
      }

      // 4. Dificultad
      if (filters.difficulty && r.difficulty !== filters.difficulty) {
        return false;
      }

      // 5. Presupuesto
      if (filters.budget && r.budget !== filters.budget) {
        return false;
      }

      // 6. Tiempo de Preparación
      if (filters.prepTimeRange && filters.prepTimeRange !== 'all') {
        let minutes = 30;
        if (r.prepTime?.includes(':')) {
          const parts = r.prepTime.split(':');
          minutes = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
        } else if (r.prepTime?.includes('min')) {
          minutes = parseInt(r.prepTime, 10) || 30;
        }

        if (filters.prepTimeRange === 'under_30' && minutes > 30) return false;
        if (filters.prepTimeRange === 'under_60' && minutes > 60) return false;
        if (filters.prepTimeRange === 'over_60' && minutes <= 60) return false;
      }

      return true;
    });
  }, [recipes, searchTerm, filters, currentUser]);

  // Helper para renderizar avatar limpio con iniciales cuando no hay foto
  const renderChefAvatar = (chef: UserProfile, size = 54) => {
    if (chef.photoURL) {
      return (
        <img
          src={chef.photoURL}
          alt={chef.displayName}
          style={{ width: `${size}px`, height: `${size}px`, borderRadius: '50%', objectFit: 'cover', margin: size > 40 ? '0 auto 8px' : 0 }}
        />
      );
    }
    const initials = chef.displayName
      ? chef.displayName.trim().split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase()
      : 'CH';
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--color-primary, #e5a93b), #d97706)',
          color: '#fff',
          fontWeight: 'bold',
          fontSize: size > 40 ? '1.1rem' : '0.85rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: size > 40 ? '0 auto 8px' : 0,
          flexShrink: 0
        }}
      >
        {initials}
      </div>
    );
  };

  // Chefs filtrados si el scope es "profiles" (excluyendo al usuario actual)
  const filteredChefs = useMemo(() => {
    const list = communityChefs.filter(c => c.uid !== currentUser.uid && c.uid !== 'usuario-local');
    if (!searchTerm.trim()) return list;
    const q = searchTerm.toLowerCase();
    return list.filter(c =>
      c.displayName.toLowerCase().includes(q) || (c.bio && c.bio.toLowerCase().includes(q))
    );
  }, [communityChefs, searchTerm, currentUser]);

  // Contar filtros activos distintos a 'default'
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.category && filters.category !== 'Todas') count++;
    if (filters.difficulty) count++;
    if (filters.budget) count++;
    if (filters.prepTimeRange && filters.prepTimeRange !== 'all') count++;
    return count;
  }, [filters]);

  const popularRecipes = useMemo(() => {
    return [...recipes].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 4);
  }, [recipes]);

  const isFiltering = searchTerm.trim().length > 0 || filters.scope !== 'all' || activeFiltersCount > 0;

  return (
    <div className="app-container" style={{ paddingBottom: '90px' }}>
      <OnboardingModal />

      <main className="main-content">
        {/* Hero Section */}
        <section className="hero-section">
          <h2 className="hero-title">
            Descubre Recetas <span className="highlight">Perfectas</span>
          </h2>
          <p className="hero-subtitle">
            Tu libro de cocina y comunidad culinaria digital.
          </p>

          {/* Barra de Búsqueda con Botón de Filtros */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', width: '100%', maxWidth: '600px', margin: '0 auto 16px' }}>
            <div className="search-container" style={{ flex: 1, margin: 0 }}>
              <div className="search-icon-wrapper">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
              <input
                type="text"
                className="search-input"
                placeholder="Buscar recetas, ingredientes o chefs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Botón Sheet Filtros */}
            <button
              type="button"
              onClick={() => setIsFilterOpen(true)}
              style={{
                height: '46px',
                padding: '0 14px',
                borderRadius: '16px',
                border: activeFiltersCount > 0 ? 'none' : '1px solid rgba(150,150,150,0.3)',
                background: activeFiltersCount > 0 ? 'var(--color-primary, #e5a93b)' : 'var(--color-surface, #fff)',
                color: activeFiltersCount > 0 ? '#fff' : 'inherit',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '0.85rem'
              }}
              title="Filtros avanzados"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
              </svg>
              {activeFiltersCount > 0 && <span>({activeFiltersCount})</span>}
            </button>
          </div>

          {/* Scope Chips Bar */}
          <div className="chips-row-wrapper" style={{ justifyContent: 'center' }}>
            {SCOPE_CHIPS.map((sc) => {
              const isActive = filters.scope === sc.id;
              return (
                <button
                  key={sc.id}
                  className={`chip-btn ${isActive ? 'active' : ''}`}
                  onClick={() => handleScopeClick(sc.id)}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Carrusel de Chefs Destacados (si no está filtrando activamente) */}
        {!isFiltering && (
          <section style={{ marginBottom: '2rem', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>
                👨‍🍳 Chefs de la Comunidad
              </h3>
              <button
                type="button"
                onClick={() => setFilters(prev => ({ ...prev, scope: 'profiles' }))}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary, #e5a93b)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Ver todos →
              </button>
            </div>

            <div style={{ display: 'flex', gap: '14px', overflowX: 'auto', paddingBottom: '8px' }}>
              {communityChefs
                .filter(c => c.uid !== currentUser.uid && c.uid !== 'usuario-local')
                .map(chef => (
                <div
                  key={chef.uid}
                  onClick={() => history.push(`/perfil/${chef.uid}`)}
                  style={{
                    minWidth: '130px',
                    padding: '14px 10px',
                    borderRadius: '18px',
                    background: 'var(--color-surface, #ffffff)',
                    border: '1px solid rgba(150,150,150,0.15)',
                    textAlign: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
                  }}
                >
                  {renderChefAvatar(chef, 54)}
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {chef.displayName}
                  </div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '2px' }}>
                    {chef.followersCount || 0} seguidores
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Vista si está seleccionada la pestaña de Chefs */}
        {filters.scope === 'profiles' ? (
          <section style={{ textAlign: 'left' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '16px' }}>
              Chefs y Creadores ({filteredChefs.length})
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
              {filteredChefs.map(chef => {
                const isFollowing = socialService.isFollowing(chef.uid);
                return (
                  <div
                    key={chef.uid}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '14px 16px',
                      borderRadius: '16px',
                      background: 'var(--color-surface, #ffffff)',
                      border: '1px solid rgba(150,150,150,0.15)',
                      cursor: 'pointer'
                    }}
                    onClick={() => history.push(`/perfil/${chef.uid}`)}
                  >
                    {renderChefAvatar(chef, 50)}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{chef.displayName}</div>
                      <div style={{ fontSize: '0.8rem', opacity: 0.7, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {chef.bio || 'Chef de la comunidad'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await socialService.toggleFollowChef(chef.uid);
                        setCommunityChefs(socialService.getCommunityChefs());
                      }}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '12px',
                        border: isFollowing ? '1px solid rgba(150,150,150,0.4)' : 'none',
                        background: isFollowing ? 'transparent' : 'var(--color-primary, #e5a93b)',
                        color: isFollowing ? 'inherit' : '#fff',
                        fontWeight: 'bold',
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      {isFollowing ? '✓' : '+ Seguir'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ) : !isFiltering ? (
          <>
            {/* Populares */}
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

            {/* Todas las recetas */}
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
          /* Resultados filtrados */
          <section>
            <div className="section-header">
              <h3 className="section-title">
                Resultados ({filteredRecipes.length})
              </h3>
            </div>

            {filteredRecipes.length > 0 ? (
              <div className="recipes-grid">
                {filteredRecipes.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">🍳</div>
                <h4 className="empty-title">No se encontraron recetas</h4>
                <p className="empty-desc">
                  Prueba cambiando tus filtros o ámbito de búsqueda.
                </p>
                <button
                  className="btn-outline"
                  onClick={() => {
                    setSearchTerm('');
                    setFilters(DEFAULT_FILTERS);
                  }}
                >
                  Restablecer filtros
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Bottom Sheet Filter */}
      <BottomSheetFilter
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filters={filters}
        onChange={newF => setFilters(newF)}
        onReset={() => {
          setFilters(DEFAULT_FILTERS);
          setSearchTerm('');
        }}
      />
    </div>
  );
};
