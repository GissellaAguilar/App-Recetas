import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import type { UserProfile, ThemeName } from '../types/recipe';
import { authService } from '../services/authService';
import { geminiService } from '../services/geminiService';
import { socialService } from '../services/socialService';
import { ThemeModal } from '../components/ThemeModal';
import { getInitialTheme } from '../services/themeService';

export const SettingsPage: React.FC = () => {
  const history = useHistory();
  const [profile, setProfile] = useState<UserProfile>(authService.getCurrentUser());
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio || '');
  const [defaultPublic, setDefaultPublic] = useState(profile.defaultRecipePublic ?? true);
  const [apiKey, setApiKey] = useState(geminiService.getApiKey());
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<ThemeName>(getInitialTheme());
  const [followedChefs, setFollowedChefs] = useState<UserProfile[]>([]);

  useEffect(() => {
    const unsub = authService.subscribe(user => {
      if (user) {
        setProfile(user);
        setDisplayName(user.displayName);
        setBio(user.bio || '');
        setDefaultPublic(user.defaultRecipePublic ?? true);
      }
    });

    // Cargar chefs seguidos
    const followingIds = socialService.getFollowingChefIds();
    const allChefs = socialService.getCommunityChefs();
    setFollowedChefs(allChefs.filter(c => followingIds.includes(c.uid)));

    return unsub;
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    authService.updateUserProfile({
      displayName,
      bio,
      defaultRecipePublic: defaultPublic
    });
    geminiService.setApiKey(apiKey);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleGoogleLogin = async () => {
    try {
      await authService.loginWithGoogle();
    } catch (err) {
      console.warn('Google login popup error/cancelled:', err);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setProfile(authService.getCurrentUser());
  };

  return (
    <div className="home-container" style={{ paddingBottom: '100px', textAlign: 'left' }}>
      <h1 style={{ margin: '16px 0 20px', fontSize: '1.8rem' }}>Configuración</h1>

      {savedSuccess && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '14px',
            background: 'rgba(34, 197, 94, 0.15)',
            border: '1px solid #22c55e',
            color: '#22c55e',
            fontWeight: 'bold',
            marginBottom: '20px',
            fontSize: '0.9rem'
          }}
        >
          ✓ Configuración guardada correctamente
        </div>
      )}

      {/* 1. Perfil del Cocinero */}
      <div
        style={{
          background: 'var(--color-surface, #ffffff)',
          borderRadius: '20px',
          padding: '20px',
          marginBottom: '24px',
          border: '1px solid rgba(150,150,150,0.15)'
        }}
      >
        <h3 style={{ margin: '0 0 16px', fontSize: '1.2rem', fontWeight: 'bold' }}>
          👨‍🍳 Perfil del Cocinero
        </h3>

        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '6px', opacity: 0.8 }}>
              Nombre de Chef / Alias
            </label>
            <input
              type="text"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="Ej: Chef Gourmet"
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '12px',
                border: '1px solid rgba(150,150,150,0.3)',
                background: 'rgba(150,150,150,0.05)',
                color: 'inherit',
                fontSize: '0.95rem'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '6px', opacity: 0.8 }}>
              Biografía / Presentación
            </label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Comparte tu estilo de cocina favorito o experiencia..."
              rows={3}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '12px',
                border: '1px solid rgba(150,150,150,0.3)',
                background: 'rgba(150,150,150,0.05)',
                color: 'inherit',
                fontSize: '0.95rem',
                resize: 'none'
              }}
            />
          </div>

          {/* Privacidad predeterminada */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 0',
              borderTop: '1px solid rgba(150,150,150,0.15)'
            }}
          >
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Recetas públicas por defecto</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                Las nuevas recetas serán visibles para la comunidad automáticamente.
              </div>
            </div>
            <input
              type="checkbox"
              checked={defaultPublic}
              onChange={e => setDefaultPublic(e.target.checked)}
              style={{ width: '22px', height: '22px', accentColor: 'var(--color-primary, #e5a93b)', cursor: 'pointer' }}
            />
          </div>

          <button
            type="submit"
            style={{
              marginTop: '8px',
              padding: '12px',
              borderRadius: '14px',
              background: 'var(--color-primary, #e5a93b)',
              color: '#fff',
              border: 'none',
              fontWeight: 'bold',
              fontSize: '0.95rem',
              cursor: 'pointer'
            }}
          >
            Guardar Cambios de Perfil
          </button>
        </form>
      </div>

      {/* 2. Configuración de Inteligencia Artificial Gemini */}
      <div
        style={{
          background: 'var(--color-surface, #ffffff)',
          borderRadius: '20px',
          padding: '20px',
          marginBottom: '24px',
          border: '1px solid rgba(150,150,150,0.15)'
        }}
      >
        <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', fontWeight: 'bold' }}>
          ✨ Escaneo con IA (Google AI Studio)
        </h3>
        <p style={{ fontSize: '0.85rem', opacity: 0.75, margin: '0 0 14px', lineHeight: 1.4 }}>
          Usa Gemini 2.0 Flash para transcribir recetas desde fotografías y manuscritos con coste $0 usando el tier gratuito.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 'bold', opacity: 0.8 }}>
            Gemini API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            placeholder="Pega aquí tu clave AI Studio..."
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: '12px',
              border: '1px solid rgba(150,150,150,0.3)',
              background: 'rgba(150,150,150,0.05)',
              color: 'inherit',
              fontSize: '0.95rem'
            }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: '0.8rem', color: 'var(--color-primary, #e5a93b)', textDecoration: 'underline' }}
            >
              Obtener clave gratis en Google AI Studio →
            </a>
            <button
              type="button"
              onClick={() => {
                geminiService.setApiKey(apiKey);
                setSavedSuccess(true);
                setTimeout(() => setSavedSuccess(false), 3000);
              }}
              style={{
                padding: '8px 16px',
                borderRadius: '10px',
                border: '1px solid rgba(150,150,150,0.3)',
                background: 'transparent',
                color: 'inherit',
                fontSize: '0.85rem',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              Guardar Clave
            </button>
          </div>
        </div>
      </div>

      {/* 3. Personalización y Temas */}
      <div
        style={{
          background: 'var(--color-surface, #ffffff)',
          borderRadius: '20px',
          padding: '20px',
          marginBottom: '24px',
          border: '1px solid rgba(150,150,150,0.15)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold' }}>🎨 Apariencia & Temas</h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', opacity: 0.7 }}>
            Elige degradados de dos tonos del tema
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsThemeModalOpen(true)}
          style={{
            padding: '10px 18px',
            borderRadius: '14px',
            border: 'none',
            background: 'var(--color-primary, #e5a93b)',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: '0.85rem',
            cursor: 'pointer'
          }}
        >
          Cambiar Tema
        </button>
      </div>

      {/* 4. Chefs que Sigues */}
      <div
        style={{
          background: 'var(--color-surface, #ffffff)',
          borderRadius: '20px',
          padding: '20px',
          marginBottom: '24px',
          border: '1px solid rgba(150,150,150,0.15)'
        }}
      >
        <h3 style={{ margin: '0 0 14px', fontSize: '1.1rem', fontWeight: 'bold' }}>
          👥 Chefs que sigues ({followedChefs.length})
        </h3>
        {followedChefs.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.6 }}>
            Aún no sigues a ningún cocinero. Explora el feed de inicio para descubrir creadores.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {followedChefs.map(c => (
              <div
                key={c.uid}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid rgba(150,150,150,0.1)'
                }}
              >
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
                  onClick={() => history.push(`/perfil/${c.uid}`)}
                >
                  <img
                    src={c.photoURL}
                    alt={c.displayName}
                    style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{c.displayName}</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>{c.followersCount} seguidores</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    socialService.toggleFollowChef(c.uid);
                    setFollowedChefs(prev => prev.filter(x => x.uid !== c.uid));
                  }}
                  style={{
                    background: 'none',
                    border: '1px solid rgba(150,150,150,0.3)',
                    padding: '6px 12px',
                    borderRadius: '10px',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    color: 'inherit'
                  }}
                >
                  Dejar de seguir
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Cuenta & Autenticación */}
      <div
        style={{
          background: 'var(--color-surface, #ffffff)',
          borderRadius: '20px',
          padding: '20px',
          border: '1px solid rgba(150,150,150,0.15)'
        }}
      >
        <h3 style={{ margin: '0 0 10px', fontSize: '1.1rem', fontWeight: 'bold' }}>
          🔐 Cuenta & Sincronización
        </h3>
        <p style={{ margin: '0 0 16px', fontSize: '0.85rem', opacity: 0.7 }}>
          Sesión actual: <strong>{profile.email || profile.displayName || 'Usuario Local / Invitado'}</strong>
        </p>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={handleGoogleLogin}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '14px',
              border: '1px solid rgba(150,150,150,0.3)',
              background: 'transparent',
              color: 'inherit',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            Vincular con Google
          </button>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              padding: '12px 18px',
              borderRadius: '14px',
              border: 'none',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              fontWeight: 'bold',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            Cerrar Sesión
          </button>
        </div>
      </div>

      <ThemeModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        currentTheme={currentTheme}
        onSelectTheme={t => setCurrentTheme(t)}
      />
    </div>
  );
};
