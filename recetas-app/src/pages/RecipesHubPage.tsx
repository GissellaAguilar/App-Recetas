import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import type { Recipe } from '../types/recipe';
import { recipeRepository } from '../services/recipeRepository';
import { socialService } from '../services/socialService';
import { authService } from '../services/authService';
import { RecipeCard } from '../components/RecipeCard';
import { ShoppingListModal } from '../components/ShoppingListModal';

export const RecipesHubPage: React.FC = () => {
  const history = useHistory();
  const [tab, setTab] = useState<'mine' | 'saved' | 'favorites'>('mine');
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Recipe[]>([]);
  const [isShoppingOpen, setIsShoppingOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState(authService.getCurrentUser());

  const loadData = React.useCallback(() => {
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    setAllRecipes(recipeRepository.getAll());
    setDrafts(recipeRepository.getDrafts(user.uid));
    setSavedIds(socialService.getSavedRecipeIds());
  }, []);

  useEffect(() => {
    loadData();
    const unsubRepo = recipeRepository.subscribe(loadData);
    const unsubSocial = socialService.subscribe(loadData);
    const unsubAuth = authService.subscribe(() => loadData());
    return () => {
      unsubRepo();
      unsubSocial();
      unsubAuth();
    };
  }, [loadData]);

  // Mis Recetas: aquellas donde el autor es el usuario actual o 'usuario-local'
  const myPublished = allRecipes.filter(
    r => (r.authorId === currentUser.uid || r.userId === currentUser.uid || r.authorId === 'usuario-local' || r.userId === 'usuario-local') && !r.isDraft
  );

  const savedRecipes = allRecipes.filter(r => savedIds.includes(r.id));
  const favoriteRecipes = allRecipes.filter(r => r.isFavorite);

  return (
    <div className="home-container" style={{ paddingBottom: '90px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0 20px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.8rem', textAlign: 'left' }}>Mis Colecciones</h1>
          <p style={{ margin: '4px 0 0', opacity: 0.7, fontSize: '0.9rem', textAlign: 'left' }}>
            Gestiona tus recetas creadas y guardadas
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsShoppingOpen(true)}
          style={{
            padding: '10px 14px',
            borderRadius: '16px',
            border: 'none',
            background: 'rgba(229, 169, 59, 0.15)',
            color: 'var(--color-primary, #e5a93b)',
            fontWeight: 'bold',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer'
          }}
        >
          🛒 Compras
        </button>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          background: 'rgba(150,150,150,0.1)',
          padding: '4px',
          borderRadius: '16px',
          marginBottom: '20px'
        }}
      >
        <button
          type="button"
          onClick={() => setTab('mine')}
          style={{
            flex: 1,
            padding: '10px 8px',
            borderRadius: '12px',
            border: 'none',
            fontWeight: 'bold',
            fontSize: '0.85rem',
            background: tab === 'mine' ? 'var(--color-surface, #fff)' : 'transparent',
            color: 'inherit',
            boxShadow: tab === 'mine' ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
            cursor: 'pointer'
          }}
        >
          Mis Recetas ({myPublished.length + drafts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('saved')}
          style={{
            flex: 1,
            padding: '10px 8px',
            borderRadius: '12px',
            border: 'none',
            fontWeight: 'bold',
            fontSize: '0.85rem',
            background: tab === 'saved' ? 'var(--color-surface, #fff)' : 'transparent',
            color: 'inherit',
            boxShadow: tab === 'saved' ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
            cursor: 'pointer'
          }}
        >
          Guardadas ({savedRecipes.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('favorites')}
          style={{
            flex: 1,
            padding: '10px 8px',
            borderRadius: '12px',
            border: 'none',
            fontWeight: 'bold',
            fontSize: '0.85rem',
            background: tab === 'favorites' ? 'var(--color-surface, #fff)' : 'transparent',
            color: 'inherit',
            boxShadow: tab === 'favorites' ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
            cursor: 'pointer'
          }}
        >
          Favoritas ({favoriteRecipes.length})
        </button>
      </div>

      {/* Contenido según pestaña */}
      {tab === 'mine' && (
        <div>
          {/* Sección Borradores si existen */}
          {drafts.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '12px', textAlign: 'left' }}>
                ✏️ Borradores Pendientes ({drafts.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {drafts.map(d => (
                  <div
                    key={d.id}
                    onClick={() => history.push(`/receta/editar/${d.id}`)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: '14px',
                      background: 'rgba(245, 158, 11, 0.1)',
                      border: '1px solid rgba(245, 158, 11, 0.3)',
                      cursor: 'pointer'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{d.title}</div>
                      <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                        {d.ingredientLists[0]?.items?.length || 0} ingredientes • {d.instructions?.length || 0} pasos
                      </div>
                    </div>
                    <span style={{ fontSize: '0.85rem', color: '#f59e0b', fontWeight: 'bold' }}>
                      Continuar →
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recetas publicadas */}
          {myPublished.length === 0 && drafts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', opacity: 0.6 }}>
              <div style={{ fontSize: '3rem', marginBottom: '10px' }}>👨‍🍳</div>
              <h3>Aún no has creado ninguna receta</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '6px' }}>
                Usa el botón central (+) para crear tu primera receta o escanear una con IA.
              </p>
            </div>
          ) : (
            <div className="recipes-grid">
              {myPublished.map(r => (
                <RecipeCard key={r.id} recipe={r} />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'saved' && (
        <div>
          {savedRecipes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', opacity: 0.6 }}>
              <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🔖</div>
              <h3>No tienes recetas guardadas</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '6px' }}>
                Explora las recetas de la comunidad y guárdalas con el botón de marcador.
              </p>
            </div>
          ) : (
            <div className="recipes-grid">
              {savedRecipes.map(r => (
                <RecipeCard key={r.id} recipe={r} />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div>
          {favoriteRecipes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', opacity: 0.6 }}>
              <div style={{ fontSize: '3rem', marginBottom: '10px' }}>❤️</div>
              <h3>No tienes recetas marcadas con corazón</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '6px' }}>
                Presiona el icono de corazón en cualquier receta para tenerla aquí a mano.
              </p>
            </div>
          ) : (
            <div className="recipes-grid">
              {favoriteRecipes.map(r => (
                <RecipeCard key={r.id} recipe={r} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal de Compras */}
      <ShoppingListModal isOpen={isShoppingOpen} onClose={() => setIsShoppingOpen(false)} />
    </div>
  );
};
