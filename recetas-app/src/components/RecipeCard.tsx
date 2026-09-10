import React from 'react';
import { useHistory } from 'react-router-dom';
import type { Recipe } from '../types/recipe';
import { recipeRepository } from '../services/recipeRepository';

interface RecipeCardProps {
  recipe: Recipe;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe }) => {
  const history = useHistory();

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await recipeRepository.toggleFavorite(recipe.id);
  };

  const handleCardClick = () => {
    history.push(`/receta/${recipe.id}`);
  };

  const defaultImage = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="recipe-card" onClick={handleCardClick}>
      <div className="card-image-wrap">
        <img
          src={recipe.imageUrl || defaultImage}
          alt={recipe.title}
          className="card-image"
          loading="lazy"
        />
        <button
          className="card-fav-btn"
          onClick={handleToggleFavorite}
          title={recipe.isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          aria-label="Favorito"
        >
          {recipe.isFavorite ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#C2410C" stroke="#C2410C" strokeWidth="1">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#74685D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          )}
        </button>
      </div>

      <div className="card-body">
        <h3 className="card-title">{recipe.title}</h3>

        <div className="card-meta-row">
          {/* Tiempo de preparación */}
          <div className="card-meta-item">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>{recipe.prepTime ? (recipe.prepTime.includes(':') ? `${recipe.prepTime} hs` : recipe.prepTime) : '0:20'}</span>
          </div>

          {/* Dificultad (Gorro de chef) */}
          <div className="card-meta-item">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 13.8a4.5 4.5 0 1 1 5-6.8 4.5 4.5 0 1 1 7 4.8 3.5 3.5 0 0 1-.5 6.2H6.5a3.5 3.5 0 0 1-.5-4.2Z" />
              <path d="M6 18h12v3H6z" />
            </svg>
            <span>{recipe.difficulty ? `${recipe.difficulty}/5` : '2/5'}</span>
          </div>

          {/* Calificación */}
          <div className="rating-badge">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span>{recipe.rating || 5}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
