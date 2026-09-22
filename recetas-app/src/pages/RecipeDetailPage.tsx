import React, { useEffect, useState } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { ExportModal } from '../components/ExportModal';
import { ShoppingListModal } from '../components/ShoppingListModal';
import { recipeRepository } from '../services/recipeRepository';
import { socialService } from '../services/socialService';
import { shoppingListService } from '../services/shoppingListService';
import { authService } from '../services/authService';
import type { Recipe } from '../types/recipe';

export const RecipeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const [recipe, setRecipe] = useState<Recipe | undefined>(recipeRepository.getById(id));
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [userRating, setUserRating] = useState<number>(0);
  const [isFollowingAuthor, setIsFollowingAuthor] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isShoppingOpen, setIsShoppingOpen] = useState(false);
  const [shoppingAddedNotice, setShoppingAddedNotice] = useState(false);
  const [expandedInstructions, setExpandedInstructions] = useState<Record<number, boolean>>({});

  const currentUser = authService.getCurrentUser();

  const loadData = React.useCallback(() => {
    if (!id) return;
    const current = recipeRepository.getById(id);
    setRecipe(current);
    setIsSaved(socialService.isRecipeSaved(id));
    setUserRating(socialService.getUserRatingForRecipe(id) || 0);
    if (current?.authorId) {
      setIsFollowingAuthor(socialService.isFollowing(current.authorId));
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      loadData();
      recipeRepository.incrementViews(id);
    }
    const unsubRepo = recipeRepository.subscribe(loadData);
    const unsubSocial = socialService.subscribe(loadData);
    return () => {
      unsubRepo();
      unsubSocial();
    };
  }, [id, loadData]);

  if (!recipe) {
    return (
      <div className="app-container" style={{ paddingBottom: '90px' }}>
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

  const handleToggleSave = () => {
    const saved = socialService.toggleSaveRecipe(recipe.id);
    setIsSaved(saved);
    recipeRepository.updateSavedCount(recipe.id, saved ? 1 : -1);
  };

  const handleRate = async (stars: number) => {
    setUserRating(stars);
    const updatedStats = await socialService.rateRecipe(
      recipe.id,
      stars,
      recipe.ratingAverage || recipe.rating || 5,
      recipe.ratingsCount || 1
    );
    recipeRepository.updateRating(recipe.id, updatedStats.ratingAverage, updatedStats.ratingsCount);
  };

  const handleToggleFollowAuthor = async () => {
    if (!recipe.authorId) return;
    const following = await socialService.toggleFollowChef(recipe.authorId);
    setIsFollowingAuthor(following);
  };

  const handleAddToShoppingList = () => {
    const count = shoppingListService.addIngredientsFromRecipe(recipe);
    if (count > 0) {
      setShoppingAddedNotice(true);
      setTimeout(() => setShoppingAddedNotice(false), 3000);
    }
  };

  const toggleInstructionExpand = (idx: number) => {
    setExpandedInstructions(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const isOwner = recipe.authorId === currentUser.uid || recipe.userId === currentUser.uid || recipe.authorId === 'usuario-local' || recipe.userId === 'usuario-local';

  return (
    <div className="app-container" style={{ paddingBottom: '90px' }}>
      <main className="main-content">
        {/* Barra superior de acciones */}
        <div className="detail-top-nav">
          <button className="btn-volver" onClick={() => history.push('/')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Volver
          </button>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {/* Guardar / Bookmark */}
            <button
              className="btn-outline"
              onClick={handleToggleSave}
              title={isSaved ? 'Guardada en mis colecciones' : 'Guardar receta'}
              style={{
                borderColor: isSaved ? 'var(--color-primary, #e5a93b)' : 'inherit',
                color: isSaved ? 'var(--color-primary, #e5a93b)' : 'inherit',
                background: isSaved ? 'rgba(229, 169, 59, 0.1)' : 'transparent'
              }}
            >
              <span>{isSaved ? '🔖 Guardada' : '🔖 Guardar'}</span>
              {recipe.savedCount ? <span style={{ opacity: 0.8 }}>({recipe.savedCount})</span> : null}
            </button>

            {/* Favorito Corazón */}
            <button
              className="btn-outline"
              onClick={handleToggleFavorite}
              title={recipe.isFavorite ? 'En favoritos' : 'Añadir a favoritos'}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={recipe.isFavorite ? '#C2410C' : 'none'} stroke={recipe.isFavorite ? '#C2410C' : 'currentColor'} strokeWidth="2">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </button>

            {/* Compartir */}
            <button
              className="btn-outline"
              onClick={() => setIsExportOpen(true)}
              title="Compartir o exportar"
            >
              📤 Compartir
            </button>

            {/* Editar solo si es autor */}
            {isOwner && (
              <button
                className="btn-outline"
                onClick={() => history.push(`/receta/editar/${recipe.id}`)}
              >
                ✏️ Editar
              </button>
            )}

            {/* Eliminar si es autor */}
            {isOwner && (
              <button
                className="btn-outline"
                style={{ color: 'var(--danger)', borderColor: 'var(--border-color)' }}
                onClick={() => setShowDeleteConfirm(true)}
                title="Eliminar receta"
              >
                🗑
              </button>
            )}
          </div>
        </div>

        {/* Notificación Push-Up Flotante Superior de ingredientes agregados */}
        {shoppingAddedNotice && (
          <div
            style={{
              position: 'fixed',
              top: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '92%',
              maxWidth: '460px',
              padding: '12px 18px',
              borderRadius: '18px',
              background: 'var(--color-surface, #ffffff)',
              border: '1.5px solid #22c55e',
              boxShadow: '0 12px 30px rgba(0,0,0,0.22)',
              zIndex: 9999,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              animation: 'slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.4rem' }}>🛒</span>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#22c55e' }}>
                  ¡Ingredientes añadidos!
                </div>
                <div style={{ fontSize: '0.78rem', opacity: 0.8 }}>
                  Se agregaron a tu Lista de Compras
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setShoppingAddedNotice(false);
                  setIsShoppingOpen(true);
                }}
                style={{
                  background: '#22c55e',
                  color: '#fff',
                  border: 'none',
                  padding: '7px 14px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '0.85rem',
                  boxShadow: '0 2px 6px rgba(34, 197, 94, 0.3)'
                }}
              >
                Ver Lista
              </button>
              <button
                type="button"
                onClick={() => setShoppingAddedNotice(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  opacity: 0.6,
                  padding: '4px'
                }}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Modal de confirmación de eliminación */}
        {showDeleteConfirm && (
          <div className="theme-modal-backdrop" onClick={() => setShowDeleteConfirm(false)}>
            <div className="theme-modal-box" onClick={(e) => e.stopPropagation()}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>
                ¿Eliminar receta?
              </h3>
              <p style={{ fontSize: '0.92rem', opacity: 0.8, marginBottom: '1.5rem' }}>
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

        {/* Tarjeta de Autor / Comunidad */}
        {recipe.authorName && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderRadius: '18px',
              background: 'rgba(150,150,150,0.08)',
              marginBottom: '18px'
            }}
          >
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
              onClick={() => recipe.authorId && recipe.authorId !== 'usuario-local' && history.push(`/perfil/${recipe.authorId}`)}
            >
              {recipe.authorPhotoURL ? (
                <img
                  src={recipe.authorPhotoURL}
                  alt={recipe.authorName}
                  style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ fontSize: '1.8rem' }}>👨‍🍳</div>
              )}
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{recipe.authorName}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                  {recipe.isPublic !== false ? 'Receta Pública' : 'Receta Privada'}
                </div>
              </div>
            </div>

            {recipe.authorId && recipe.authorId !== currentUser.uid && recipe.authorId !== 'usuario-local' && (
              <button
                type="button"
                onClick={handleToggleFollowAuthor}
                style={{
                  padding: '6px 14px',
                  borderRadius: '12px',
                  border: isFollowingAuthor ? '1px solid rgba(150,150,150,0.4)' : 'none',
                  background: isFollowingAuthor ? 'transparent' : 'var(--color-primary, #e5a93b)',
                  color: isFollowingAuthor ? 'inherit' : '#fff',
                  fontWeight: 'bold',
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}
              >
                {isFollowingAuthor ? '✓ Siguiendo' : '+ Seguir'}
              </button>
            )}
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

            {/* Calificación Comunidad */}
            <div className="info-stat-block">
              <span className="info-stat-label">Comunidad</span>
              <div className="info-stat-value" style={{ color: 'var(--star-color)' }}>
                <span style={{ fontWeight: 'bold', fontSize: '1rem', marginRight: '6px' }}>
                  ★ {recipe.ratingAverage ? recipe.ratingAverage.toFixed(1) : (recipe.rating || 5)}
                </span>
                <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                  ({recipe.ratingsCount || 1})
                </span>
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

        {/* Título de la Receta y Enlace de Fuente */}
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

          {recipe.sourceUrl && (
            <div style={{ marginTop: '8px' }}>
              <a
                href={recipe.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--color-primary, #e5a93b)', fontSize: '0.85rem', textDecoration: 'underline' }}
              >
                🔗 Fuente original: {recipe.sourceUrl}
              </a>
            </div>
          )}
        </section>

        {/* Fila de Valoración Interactiva */}
        <div
          style={{
            margin: '20px 0',
            padding: '16px',
            borderRadius: '16px',
            background: 'rgba(150,150,150,0.06)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
            {userRating > 0 ? `Tu valoración: ${userRating} estrellas` : '¿Probaste esta receta? Califícala:'}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type="button"
                onClick={() => handleRate(star)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.8rem',
                  cursor: 'pointer',
                  color: star <= (userRating || recipe.ratingAverage || 5) ? '#e5a93b' : '#94a3b8',
                  transition: 'transform 0.15s'
                }}
                title={`Valorar con ${star} estrellas`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        {/* Columnas: Ingredientes e Instrucciones */}
        <section className="detail-columns-grid">
          {/* Columna Ingredientes */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 className="col-heading" style={{ margin: 0 }}>Ingredientes</h3>
              <button
                type="button"
                onClick={handleAddToShoppingList}
                style={{
                  padding: '6px 12px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'rgba(229, 169, 59, 0.15)',
                  color: 'var(--color-primary, #e5a93b)',
                  fontWeight: 'bold',
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}
              >
                + A lista de compras
              </button>
            </div>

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

          {/* Columna Instrucciones con truncamiento si son extensas */}
          <div>
            <h3 className="col-heading">Instrucciones</h3>
            {recipe.instructions && recipe.instructions.length > 0 ? (
              <ol className="instructions-list">
                {recipe.instructions.map((step, idx) => {
                  const isLong = step.length > 180;
                  const isExpanded = Boolean(expandedInstructions[idx]);
                  const displayText = isLong && !isExpanded ? step.substring(0, 160) + '...' : step;

                  return (
                    <li key={idx} className="instruction-item" style={{ alignItems: 'flex-start' }}>
                      <span className="step-badge">{idx + 1}</span>
                      <div style={{ flex: 1 }}>
                        <span>{displayText}</span>
                        {isLong && (
                          <button
                            type="button"
                            onClick={() => toggleInstructionExpand(idx)}
                            style={{
                              display: 'inline-block',
                              marginLeft: '6px',
                              background: 'none',
                              border: 'none',
                              color: 'var(--color-primary, #e5a93b)',
                              fontSize: '0.85rem',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              padding: 0
                            }}
                          >
                            {isExpanded ? 'Ver menos' : 'Ver más...'}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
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

      {/* Modales */}
      <ExportModal
        recipe={recipe}
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />

      <ShoppingListModal
        isOpen={isShoppingOpen}
        onClose={() => setIsShoppingOpen(false)}
      />
    </div>
  );
};
