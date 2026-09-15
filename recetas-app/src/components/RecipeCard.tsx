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
    if (recipe.isDraft) {
      history.push(`/receta/editar/${recipe.id}`);
    } else {
      history.push(`/receta/${recipe.id}`);
    }
  };

  const handleAuthorClick = (e: React.MouseEvent) => {
    if (recipe.authorId && recipe.authorId !== 'usuario-local') {
      e.stopPropagation();
      history.push(`/perfil/${recipe.authorId}`);
    }
  };

  const defaultImage = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="recipe-card" onClick={handleCardClick}>
      <div className="card-image-wrap" style={{ position: 'relative' }}>
        <img
          src={recipe.imageUrl || defaultImage}
          alt={recipe.title}
          className="card-image"
          loading="lazy"
        />

        {/* Badge de Borrador */}
        {recipe.isDraft && (
          <div
            style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              background: '#f59e0b',
              color: '#ffffff',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              padding: '4px 8px',
              borderRadius: '8px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
            }}
          >
            ✏️ Borrador
          </div>
        )}

        {/* Botón Favorito */}
        <button
          className="card-fav-btn"
          onClick={handleToggleFavorite}
          title={recipe.isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          aria-label="Favorito"
        >
          {recipe.isFavorite ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#C2410C" stroke="#C2410C" strokeWidth="1">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#74685D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          )}
        </button>
      </div>

      <div className="card-body">
        {/* Autor */}
        {recipe.authorName && (
          <div
            onClick={handleAuthorClick}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '6px',
              fontSize: '0.8rem',
              fontWeight: 600,
              opacity: 0.85,
              cursor: recipe.authorId && recipe.authorId !== 'usuario-local' ? 'pointer' : 'default'
            }}
          >
            {recipe.authorPhotoURL ? (
              <img
                src={recipe.authorPhotoURL}
                alt={recipe.authorName}
                style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <span style={{ fontSize: '0.9rem' }}>👨‍🍳</span>
            )}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {recipe.authorName}
            </span>
          </div>
        )}

        <h3 className="card-title">{recipe.title}</h3>

        <div className="card-meta-row">
          {/* Tiempo */}
          <div className="card-meta-item">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>{recipe.prepTime ? (recipe.prepTime.includes(':') ? `${recipe.prepTime} hs` : recipe.prepTime) : '0:20'}</span>
          </div>

          {/* Dificultad */}
          <div className="card-meta-item">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 13.8a4.5 4.5 0 1 1 5-6.8 4.5 4.5 0 1 1 7 4.8 3.5 3.5 0 0 1-.5 6.2H6.5a3.5 3.5 0 0 1-.5-4.2Z" />
              <path d="M6 18h12v3H6z" />
            </svg>
            <span>{recipe.difficulty ? `${recipe.difficulty}/5` : '2/5'}</span>
          </div>

          {/* Calificación promedio de comunidad */}
          <div className="rating-badge" title={`${recipe.ratingsCount || 0} valoraciones`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span>{recipe.ratingAverage ? recipe.ratingAverage.toFixed(1) : (recipe.rating || 5)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
