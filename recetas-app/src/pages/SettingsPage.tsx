import React, { useState, useEffect } from 'react';
import type { UserProfile, ThemeName } from '../types/recipe';
import { authService } from '../services/authService';
import { socialService } from '../services/socialService';
import { isFirebaseConfigured } from '../services/firebase';
import { geminiService } from '../services/geminiService';
import { ThemeModal } from '../components/ThemeModal';
import { getInitialTheme } from '../services/themeService';

export const SettingsPage: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>(authService.getCurrentUser());
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio || '');
  const [defaultPublic, setDefaultPublic] = useState(profile.defaultRecipePublic ?? true);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<ThemeName>(getInitialTheme());
  const [followedChefs, setFollowedChefs] = useState<UserProfile[]>([]);

  // Estado Auth Email / Password
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Estado Gemini API Key
  const [geminiKeyInput, setGeminiKeyInput] = useState(geminiService.getApiKey());
  const [testingGemini, setTestingGemini] = useState(false);
  const [geminiTestStatus, setGeminiTestStatus] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    const unsub = authService.subscribe(user => {
      if (user) {
        setProfile(user);
        setDisplayName(user.displayName);
        setBio(user.bio || '');
        setDefaultPublic(user.defaultRecipePublic ?? true);
      }
    });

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
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await authService.loginWithGoogle();
      setSavedSuccess(true);
    } catch (err: any) {
      setAuthError(err.message || 'No se pudo iniciar sesión con Google.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    try {
      if (authMode === 'login') {
        await authService.loginWithEmail(authEmail, authPassword);
      } else {
        await authService.registerWithEmail(authEmail, authPassword, authName || authEmail.split('@')[0]);
      }
      setAuthEmail('');
      setAuthPassword('');
      setAuthName('');
      setSavedSuccess(true);
    } catch (err: any) {
      setAuthError(err.message || 'Error al procesar autenticación.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setProfile(authService.getCurrentUser());
  };

  const handleSaveGeminiKey = () => {
    geminiService.setApiKey(geminiKeyInput.trim());
    setSavedSuccess(true);
    setGeminiTestStatus(null);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleTestGemini = async () => {
    setTestingGemini(true);
    setGeminiTestStatus(null);
    try {
      const res = await geminiService.testConnection(geminiKeyInput.trim());
      setGeminiTestStatus(res);
    } catch (e: any) {
      setGeminiTestStatus({ success: false, message: e.message || 'Error al conectar' });
    } finally {
      setTestingGemini(false);
    }
  };

  const isLoggedInWithAccount = Boolean(profile.email && profile.email !== 'invitado@recetasperfectas.com');
  const hasGemini = geminiService.hasApiKey();

  return (
    <div className="home-container" style={{ paddingBottom: '120px', textAlign: 'left' }}>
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
          ✓ Cambios guardados correctamente
        </div>
      )}

      {/* 1. SECCIÓN: CUENTA E INICIO DE SESIÓN */}
      <div
        style={{
          background: 'var(--color-surface, #ffffff)',
          borderRadius: '20px',
          padding: '20px',
          marginBottom: '24px',
          border: '1px solid rgba(150,150,150,0.15)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>
              👤 Mi Cuenta
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', opacity: 0.75 }}>
              {isLoggedInWithAccount
                ? `Sesión iniciada como ${profile.displayName} (${profile.email})`
                : 'Inicia sesión para respaldar tus recetas y sincronizar con la nube.'}
            </p>
          </div>

          {/* Indicador sutil de sincronización en la nube */}
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              fontWeight: 600,
              background: isFirebaseConfigured ? 'rgba(34, 197, 94, 0.12)' : 'rgba(150, 150, 150, 0.12)',
              color: isFirebaseConfigured ? '#22c55e' : 'inherit'
            }}
          >
            {isFirebaseConfigured ? '☁️ Nube Activa' : '📱 Modo Local'}
          </span>
        </div>

        {authError && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '12px',
              marginBottom: '14px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid #ef4444',
              color: '#ef4444',
              fontSize: '0.85rem'
            }}
          >
            {authError}
          </div>
        )}

        {isLoggedInWithAccount ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: '14px', background: 'rgba(150,150,150,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: 'var(--color-primary, #e5a93b)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '1.1rem'
                }}
              >
                {profile.displayName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{profile.displayName}</div>
                <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>{profile.email}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: 'none',
                background: 'rgba(239, 68, 68, 0.12)',
                color: '#ef4444',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              Cerrar Sesión
            </button>
          </div>
        ) : (
          <div>
            {/* Botón Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={authLoading}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '14px',
                border: '1px solid rgba(150,150,150,0.3)',
                background: 'var(--color-surface, #fff)',
                color: 'inherit',
                fontWeight: 'bold',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                cursor: 'pointer',
                marginBottom: '16px'
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continuar con Google</span>
            </button>

            <div style={{ textAlign: 'center', margin: '12px 0', opacity: 0.5, fontSize: '0.8rem' }}>
              ── O CON CORREO ELECTRÓNICO ──
            </div>

            {/* Selector Modo Login / Registro */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '10px',
                  border: 'none',
                  background: authMode === 'login' ? 'rgba(150,150,150,0.18)' : 'transparent',
                  fontWeight: authMode === 'login' ? 'bold' : 'normal',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '10px',
                  border: 'none',
                  background: authMode === 'register' ? 'rgba(150,150,150,0.18)' : 'transparent',
                  fontWeight: authMode === 'register' ? 'bold' : 'normal',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                Crear Cuenta
              </button>
            </div>

            <form onSubmit={handleEmailAuth} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {authMode === 'register' && (
                <input
                  type="text"
                  placeholder="Nombre o Alias"
                  value={authName}
                  onChange={e => setAuthName(e.target.value)}
                  style={{ padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(150,150,150,0.3)', background: 'rgba(150,150,150,0.05)', color: 'inherit', fontSize: '0.9rem' }}
                />
              )}
              <input
                type="email"
                placeholder="Correo electrónico"
                value={authEmail}
                onChange={e => setAuthEmail(e.target.value)}
                required
                style={{ padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(150,150,150,0.3)', background: 'rgba(150,150,150,0.05)', color: 'inherit', fontSize: '0.9rem' }}
              />
              <input
                type="password"
                placeholder="Contraseña (mínimo 6 caracteres)"
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
                required
                style={{ padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(150,150,150,0.3)', background: 'rgba(150,150,150,0.05)', color: 'inherit', fontSize: '0.9rem' }}
              />

              <button
                type="submit"
                disabled={authLoading}
                style={{
                  marginTop: '4px',
                  padding: '12px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'var(--color-primary, #e5a93b)',
                  color: '#fff',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                {authLoading ? 'Procesando...' : (authMode === 'login' ? 'Entrar' : 'Registrarse')}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* 2. SECCIÓN: PERFIL DEL COCINERO */}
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
              placeholder="Comparte tu estilo culinario..."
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
                Tus nuevas recetas serán visibles para la comunidad automáticamente.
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

      {/* 3. SECCIÓN: APARIENCIA & TEMAS */}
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

      {/* 4. SECCIÓN: INTELIGENCIA ARTIFICIAL GEMINI */}
      <div
        style={{
          background: 'var(--color-surface, #ffffff)',
          borderRadius: '20px',
          padding: '20px',
          marginBottom: '24px',
          border: '1px solid rgba(150,150,150,0.15)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold' }}>
              ✨ Inteligencia Artificial (Gemini)
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.8rem', opacity: 0.75 }}>
              Modelo: <strong>gemini-3.8-flash</strong> (Transcripción de recetas desde fotos)
            </p>
          </div>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '12px',
              fontSize: '0.75rem',
              fontWeight: 600,
              background: hasGemini ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
              color: hasGemini ? '#22c55e' : '#ef4444'
            }}
          >
            {hasGemini ? '● Configurado' : '○ Sin clave'}
          </span>
        </div>

        <p style={{ fontSize: '0.82rem', opacity: 0.8, lineHeight: 1.5, margin: '0 0 14px' }}>
          Para transcribir fotos de recetas manuscritas o impresas, ingresa tu API Key permanente creada en{' '}
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noreferrer"
            style={{ color: 'var(--color-primary, #e5a93b)', fontWeight: 'bold' }}
          >
            Google AI Studio
          </a>
          . (Compatible con claves de Google AI Studio y Google Cloud).
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="password"
            value={geminiKeyInput}
            onChange={e => setGeminiKeyInput(e.target.value)}
            placeholder="Pega aquí tu clave de Gemini (ej: AQ... o AIzaSy...)"
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: '12px',
              border: '1px solid rgba(150,150,150,0.3)',
              background: 'rgba(150,150,150,0.06)',
              color: 'inherit',
              fontSize: '0.9rem',
              fontFamily: 'monospace'
            }}
          />

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={handleSaveGeminiKey}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: '12px',
                border: 'none',
                background: 'var(--color-primary, #e5a93b)',
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              Guardar Clave
            </button>
            <button
              type="button"
              onClick={handleTestGemini}
              disabled={testingGemini || !geminiKeyInput.trim()}
              style={{
                padding: '10px 16px',
                borderRadius: '12px',
                border: '1px solid rgba(150,150,150,0.3)',
                background: 'transparent',
                color: 'inherit',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                cursor: 'pointer',
                opacity: testingGemini || !geminiKeyInput.trim() ? 0.6 : 1
              }}
            >
              {testingGemini ? 'Verificando...' : '🔍 Probar Conexión'}
            </button>
          </div>

          {geminiTestStatus && (
            <div
              style={{
                marginTop: '6px',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '0.85rem',
                fontWeight: 500,
                background: geminiTestStatus.success ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                color: geminiTestStatus.success ? '#16a34a' : '#dc2626',
                border: `1px solid ${geminiTestStatus.success ? '#22c55e' : '#ef4444'}`
              }}
            >
              {geminiTestStatus.message}
            </div>
          )}
        </div>
      </div>

      {/* 5. SECCIÓN: CHEFS QUE SIGUES */}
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
            Aún no sigues a ningún cocinero. Explora el inicio para descubrir creadores.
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {c.photoURL ? (
                    <img
                      src={c.photoURL}
                      alt={c.displayName}
                      style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--color-primary, #e5a93b), #d97706)',
                        color: '#fff',
                        fontWeight: 'bold',
                        fontSize: '0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {c.displayName ? c.displayName.substring(0, 2).toUpperCase() : 'CH'}
                    </div>
                  )}
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{c.displayName}</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>{c.followersCount} seguidores</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await socialService.toggleFollowChef(c.uid);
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

      {/* 5. SECCIÓN: INFORMACIÓN DE LA APP */}
      <div
        style={{
          background: 'rgba(150,150,150,0.06)',
          borderRadius: '18px',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.85rem',
          opacity: 0.8
        }}
      >
        <div>
          <div style={{ fontWeight: 'bold' }}>Recetas Perfectas v2.0</div>
          <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>
            Escaneo por IA Gemini: {hasGemini ? 'Habilitado ✨' : 'Modo demostración'}
          </div>
        </div>
        <span style={{ fontSize: '0.8rem' }}>Android & iOS</span>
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
