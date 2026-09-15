import React, { useState, useEffect } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import type { Recipe, UserProfile } from '../types/recipe';
import { recipeRepository } from '../services/recipeRepository';
import { socialService } from '../services/socialService';
import { RecipeCard } from '../components/RecipeCard';

export const UserProfilePage: React.FC = () => {
  const { uid } = useParams<{ uid: string }>();
  const history = useHistory();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    if (!uid) return;
    const chefs = socialService.getCommunityChefs();
    const chef = chefs.find(c => c.uid === uid);
    if (chef) {
      setProfile(chef);
    } else {
      // Perfil genérico
      setProfile({
        uid,
        displayName: 'Chef Comunitario',
        bio: 'Amante de la gastronomía y las recetas con alma.',
        photoURL: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80',
        followersCount: 12,
        followingCount: 5,
        defaultRecipePublic: true
      });
    }

    setIsFollowing(socialService.isFollowing(uid));

    // Cargar recetas del chef
    const all = recipeRepository.getAll();
    setRecipes(all.filter(r => (r.authorId === uid || r.userId === uid) && r.isPublic !== false));
  }, [uid]);

  const handleToggleFollow = () => {
    if (!uid) return;
    const newState = socialService.toggleFollowChef(uid);
    setIsFollowing(newState);
    if (profile) {
      setProfile({
        ...profile,
        followersCount: Math.max(0, (profile.followersCount || 0) + (newState ? 1 : -1))
      });
    }
  };

  if (!profile) {
    return (
      <div className="home-container" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <p>Cargando perfil de chef...</p>
      </div>
    );
  }

  return (
    <div className="home-container" style={{ paddingBottom: '90px' }}>
      {/* Botón Volver */}
      <div style={{ margin: '12px 0 16px', textAlign: 'left' }}>
        <button
          type="button"
          onClick={() => history.goBack()}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '1rem',
            fontWeight: 600,
            color: 'var(--color-primary, #e5a93b)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          ← Volver
        </button>
      </div>

      {/* Cabecera del Perfil */}
      <div
        style={{
          background: 'rgba(150,150,150,0.08)',
          borderRadius: '24px',
          padding: '24px 20px',
          textAlign: 'center',
          marginBottom: '28px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <img
          src={profile.photoURL || 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80'}
          alt={profile.displayName}
          style={{
            width: '90px',
            height: '90px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: '3px solid var(--color-primary, #e5a93b)',
            marginBottom: '14px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}
        />

        <h2 style={{ margin: '0 0 6px', fontSize: '1.4rem', fontWeight: 'bold' }}>
          {profile.displayName}
        </h2>

        {profile.bio && (
          <p style={{ margin: '0 0 16px', fontSize: '0.9rem', opacity: 0.8, maxWidth: '400px' }}>
            {profile.bio}
          </p>
        )}

        {/* Métricas */}
        <div style={{ display: 'flex', gap: '24px', marginBottom: '18px' }}>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{recipes.length}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Recetas</div>
          </div>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{profile.followersCount || 0}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Seguidores</div>
          </div>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{profile.followingCount || 0}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Siguiendo</div>
          </div>
        </div>

        {/* Botón Seguir */}
        <button
          type="button"
          onClick={handleToggleFollow}
          style={{
            padding: '10px 28px',
            borderRadius: '16px',
            border: isFollowing ? '1px solid rgba(150,150,150,0.4)' : 'none',
            background: isFollowing ? 'transparent' : 'var(--color-primary, #e5a93b)',
            color: isFollowing ? 'inherit' : '#fff',
            fontWeight: 'bold',
            fontSize: '0.95rem',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          {isFollowing ? '✓ Siguiendo' : '+ Seguir Chef'}
        </button>
      </div>

      {/* Recetas del Chef */}
      <div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '16px', textAlign: 'left' }}>
          Recetas de {profile.displayName} ({recipes.length})
        </h3>

        {recipes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', opacity: 0.6 }}>
            <p>Este chef aún no tiene recetas públicas.</p>
          </div>
        ) : (
          <div className="recipes-grid">
            {recipes.map(r => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
