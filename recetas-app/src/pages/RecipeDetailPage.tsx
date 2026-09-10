import React, { useEffect, useState } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { HeaderNav } from '../components/HeaderNav';
import { recipeRepository } from '../services/recipeRepository';
import type { Recipe } from '../types/recipe';

export const RecipeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const [recipe, setRecipe] = useState<Recipe | undefined>(recipeRepository.getById(id));
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (id) {
      const current = recipeRepository.getById(id);
      setRecipe(current);
      // Incrementa views al abrir la receta (Regla de negocio 3.1 / 4.4)
      recipeRepository.incrementViews(id);
    }
  }, [id]);

  useEffect(() => {
    const update = () => {
      if (id) {
        setRecipe(recipeRepository.getById(id));
      }
    };
    const unsubscribe = recipeRepository.subscribe(update);
    return () => unsubscribe();
  }, [id]);

  if (!recipe) {
    return (
      <div className="app-container">
        <HeaderNav />
        <main className="main-content">
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3 className="empty-title">Receta no encontrada</h3>
            <p className="empty-desc">La receta que buscas no existe o ha sido eliminada.</p>
            <button className="btn-primary" onClick={() => history.push('/')}>
              Volver al inicio
            </button>
          </div>
        </main>
      </div>
    );
  }

  const defaultImage = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&w=800&q=80';

  const handleDelete = async () => {
    await recipeRepository.delete(recipe.id);
    history.push('/');
  };

  const handleToggleFavorite = async () => {
    await recipeRepository.toggleFavorite(recipe.id);
  };

  return (
    <div className="app-container">
      <HeaderNav />

      <main className="main-content">
        {/* Barra superior de acciones */}
        <div className="detail-top-nav">
          <button className="btn-volver" onClick={() => history.push('/')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Volver
          </button>

          <div style={{ display: 'flex', gap: '0.65rem' }}>
            <button
              className="btn-outline"
              onClick={handleToggleFavorite}
              title={recipe.isFavorite ? 'En favoritos' : 'Añadir a favoritos'}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={recipe.isFavorite ? '#C2410C' : 'none'} stroke={recipe.isFavorite ? '#C2410C' : 'currentColor'} strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              {recipe.isFavorite ? 'Favorita' : 'Favorito'}
            </button>

            <button
              className="btn-outline"
              onClick={() => history.push(`/receta/editar/${recipe.id}`)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
              </svg>
              Editar Receta
            </button>

            <button
              className="btn-outline"
              style={{ color: 'var(--danger)', borderColor: 'var(--border-color)' }}
              onClick={() => setShowDeleteConfirm(true)}
              title="Eliminar receta"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
          </div>
        </div>

        {/* Modal de confirmación de eliminación */}
        {showDeleteConfirm && (
          <div className="theme-modal-backdrop" onClick={() => setShowDeleteConfirm(false)}>
            <div className="theme-modal-box" onClick={(e) => e.stopPropagation()}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                ¿Eliminar receta?
              </h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                Esta acción eliminará "{recipe.title}" de tu recetario. No se puede deshacer.
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button className="btn-outline" onClick={() => setShowDeleteConfirm(false)}>
                  Cancelar
                </button>
                <button className="btn-primary" style={{ backgroundColor: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={handleDelete}>
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cabecera con Foto y Ficha de Metadatos */}
        <section className="detail-header-grid">
          <div className="detail-photo-wrap">
            <img
              src={recipe.imageUrl || defaultImage}
              alt={recipe.title}
              className="detail-photo"
            />
          </div>

          <div className="detail-info-card">
            {/* Dificultad */}
            <div className="info-stat-block">
              <span className="info-stat-label">Dificultad</span>
              <div className="info-stat-value" style={{ color: 'var(--text-primary)' }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg
                    key={i}
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill={i < (recipe.difficulty || 1) ? 'var(--primary)' : 'none'}
                    stroke="var(--primary)"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 13.8a4.5 4.5 0 1 1 5-6.8 4.5 4.5 0 1 1 7 4.8 3.5 3.5 0 0 1-.5 6.2H6.5a3.5 3.5 0 0 1-.5-4.2Z" />
                    <path d="M6 18h12v3H6z" />
                  </svg>
                ))}
              </div>
            </div>

            {/* Calificación */}
            <div className="info-stat-block">
              <span className="info-stat-label">Calificación</span>
              <div className="info-stat-value" style={{ color: 'var(--star-color)' }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg
                    key={i}
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill={i < (recipe.rating || 5) ? 'var(--star-color)' : 'none'}
                    stroke="var(--star-color)"
                    strokeWidth="1.5"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>
            </div>

            {/* Prep / Cocción */}
            <div className="info-stat-block">
              <span className="info-stat-label">Prep / Cocción</span>
              <div className="info-stat-value">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>{recipe.prepTime ? (recipe.prepTime.includes(':') ? `${recipe.prepTime} hs` : recipe.prepTime) : '0:20'}</span>
              </div>
            </div>

            {/* Porciones */}
            <div className="info-stat-block">
              <span className="info-stat-label">Porciones</span>
              <div className="info-stat-value">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <span>{recipe.servings ? `${recipe.servings} ${parseInt(recipe.servings, 10) === 1 ? 'porción' : 'porciones'}` : '4 porciones'}</span>
              </div>
            </div>

            {/* Presupuesto */}
            <div className="info-stat-block">
              <span className="info-stat-label">Presupuesto</span>
              <div className="info-stat-value">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                <span>{recipe.budget || 'Medio'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Título de la Receta */}
        <section className="detail-title-section">
          <h1 className="detail-main-title">{recipe.title}</h1>
          <div className="detail-pub-date">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>Publicado: {recipe.createdAt || '2023-10-24'}</span>
            <span style={{ margin: '0 0.5rem' }}>•</span>
            <span>Categoría: <strong>{recipe.category}</strong></span>
            {recipe.views !== undefined && (
              <>
                <span style={{ margin: '0 0.5rem' }}>•</span>
                <span>{recipe.views} visualizaciones</span>
              </>
            )}
          </div>
        </section>

        {/* Columnas: Ingredientes e Instrucciones */}
        <section className="detail-columns-grid">
          {/* Columna Ingredientes */}
          <div>
            <h3 className="col-heading">Ingredientes</h3>
            {recipe.ingredientLists && recipe.ingredientLists.length > 0 ? (
              recipe.ingredientLists.map((list, idx) => (
                <div key={idx} style={{ marginBottom: '1.5rem' }}>
                  {recipe.ingredientLists.length > 1 && (
                    <h4 className="portion-name-tag">{list.portionName || `Variante ${idx + 1}`}</h4>
                  )}
                  <ul className="ingredients-list">
                    {list.items.map((item, itemIdx) => (
                      <li key={itemIdx} className="ingredient-row">
                        <span className="ingredient-name">{item.name}</span>
                        <span className="ingredient-amount">{item.amount}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No se registraron ingredientes.</p>
            )}
          </div>

          {/* Columna Instrucciones */}
          <div>
            <h3 className="col-heading">Instrucciones</h3>
            {recipe.instructions && recipe.instructions.length > 0 ? (
              <ol className="instructions-list">
                {recipe.instructions.map((step, idx) => (
                  <li key={idx} className="instruction-item">
                    <span className="step-badge">{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No se registraron pasos de preparación.</p>
            )}
          </div>
        </section>

        {/* Notas del Chef */}
        {recipe.chefNotes && (
          <section className="chef-notes-box">
            <div className="chef-notes-title">NOTAS DEL CHEF</div>
            <p className="chef-notes-content">{recipe.chefNotes}</p>
          </section>
        )}
      </main>
    </div>
  );
};
