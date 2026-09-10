import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { HeaderNav } from '../components/HeaderNav';
import { RecipeCard } from '../components/RecipeCard';
import { recipeRepository } from '../services/recipeRepository';
import type { Recipe } from '../types/recipe';

export const FavoritesPage: React.FC = () => {
  const history = useHistory();
  const [recipes, setRecipes] = useState<Recipe[]>(recipeRepository.getAll());

  useEffect(() => {
    const updateRecipes = () => {
      setRecipes(recipeRepository.getAll());
    };
    const unsubscribe = recipeRepository.subscribe(updateRecipes);
    return () => unsubscribe();
  }, []);

  const favoriteRecipes = recipes.filter(r => r.isFavorite);

  return (
    <div className="app-container">
      <HeaderNav />

      <main className="main-content">
        <div style={{ marginBottom: '2.5rem', marginTop: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '2rem', lineHeight: 1 }}>❤️</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.3rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              Mis Favoritas
            </h2>
          </div>
          <p style={{ fontSize: '1.08rem', color: 'var(--text-secondary)', margin: 0 }}>
            Accede rápidamente a las recetas que más te gustan.
          </p>
        </div>

        {favoriteRecipes.length > 0 ? (
          <div className="recipes-grid">
            {favoriteRecipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🤍</div>
            <h4 className="empty-title">Aún no tienes recetas favoritas</h4>
            <p className="empty-desc">
              Toca la estrella en las tarjetas del catálogo para guardar tus platos preferidos en esta sección.
            </p>
            <button className="btn-primary" onClick={() => history.push('/')}>
              Explorar el Recetario
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
