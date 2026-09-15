import React, { useState } from 'react';
import { authService } from '../services/authService';

export const WelcomeAuthPage: React.FC = () => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const formatFirebaseError = (err: any): string => {
    const code = err?.code || '';
    if (code.includes('user-not-found') || code.includes('invalid-credential') || code.includes('wrong-password')) {
      return 'Correo o contraseña incorrectos. Verifica tus datos e intenta nuevamente.';
    }
    if (code.includes('email-already-in-use')) {
      return 'Este correo ya está registrado. Por favor, selecciona "Iniciar Sesión".';
    }
    if (code.includes('weak-password')) {
      return 'La contraseña debe tener al menos 6 caracteres.';
    }
    if (code.includes('invalid-email')) {
      return 'El formato de correo no es válido.';
    }
    if (code.includes('popup-closed-by-user')) {
      return 'Ventana de Google cerrada antes de completar el inicio de sesión.';
    }
    if (
      code.includes('missing-initial-state') || 
      code.includes('sessionStorage') ||
      err?.message?.includes('missing initial state') ||
      err?.message?.includes('sessionStorage is inaccessible')
    ) {
      return 'El navegador bloqueó las cookies de terceros necesarias para la ventana de Google. Puedes habilitarlas en el icono del ojo/candado de la barra de direcciones o crear tu cuenta directamente con Correo y Contraseña.';
    }
    return err?.message || 'Ocurrió un error inesperado al autenticar.';
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim()) {
      setErrorMsg('Por favor ingresa tu correo electrónico.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      if (tab === 'login') {
        await authService.loginWithEmail(email.trim(), password);
      } else {
        await authService.registerWithEmail(email.trim(), password, name.trim() || email.split('@')[0]);
      }
    } catch (err: any) {
      console.error('Error de autenticación:', err);
      setErrorMsg(formatFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await authService.loginWithGoogle();
    } catch (err: any) {
      console.error('Error Google Sign-In:', err);
      setErrorMsg(formatFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        boxSizing: 'border-box',
        background: 'var(--color-bg, #f8fafc)',
        color: 'var(--color-text, #1e293b)',
        fontFamily: 'inherit'
      }}
    >
      {/* Contenedor Principal */}
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'var(--color-surface, #ffffff)',
          borderRadius: '32px',
          padding: '36px 28px',
          boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.12)',
          border: '1px solid rgba(150, 150, 150, 0.15)',
          textAlign: 'center',
          boxSizing: 'border-box'
        }}
      >
        {/* Logo & Marca */}
        <div
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '26px',
            background: 'var(--color-primary-gradient, linear-gradient(135deg, #f59e0b, #ea580c))',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.8rem',
            margin: '0 auto 20px',
            boxShadow: '0 12px 24px -6px rgba(234, 88, 12, 0.35)'
          }}
        >
          🍳
        </div>

        <h1
          style={{
            fontSize: '1.9rem',
            fontWeight: '800',
            margin: '0 0 8px',
            letterSpacing: '-0.5px'
          }}
        >
          Recetas Perfectas
        </h1>

        <p
          style={{
            fontSize: '0.95rem',
            opacity: 0.75,
            margin: '0 0 24px',
            lineHeight: 1.4
          }}
        >
          Tu recetario inteligente, comunidad culinaria y digitalización con IA
        </p>

        {/* Píldoras de Introducción / Propuesta de Valor */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            marginBottom: '28px',
            textAlign: 'left'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 14px',
              borderRadius: '16px',
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              fontSize: '0.88rem'
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>✨</span>
            <span>Digitaliza fotos y notas con Gemini Vision IA</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 14px',
              borderRadius: '16px',
              background: 'rgba(234, 88, 12, 0.08)',
              border: '1px solid rgba(234, 88, 12, 0.2)',
              fontSize: '0.88rem'
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>👨‍🍳</span>
            <span>Descubre chefs y comparte en la comunidad</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 14px',
              borderRadius: '16px',
              background: 'rgba(59, 130, 246, 0.08)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              fontSize: '0.88rem'
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>⏱️</span>
            <span>Reloj digital, cálculo de porciones y lista de compras</span>
          </div>
        </div>

        {/* Selector de Pestañas: Iniciar Sesión / Crear Cuenta */}
        <div
          style={{
            display: 'flex',
            background: 'var(--color-input-bg, #f1f5f9)',
            borderRadius: '16px',
            padding: '4px',
            marginBottom: '20px'
          }}
        >
          <button
            type="button"
            onClick={() => { setTab('login'); setErrorMsg(null); }}
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: '12px',
              border: 'none',
              background: tab === 'login' ? 'var(--color-surface, #ffffff)' : 'transparent',
              color: tab === 'login' ? 'var(--color-primary, #ea580c)' : 'var(--color-text, #64748b)',
              fontWeight: tab === 'login' ? '700' : '500',
              fontSize: '0.9rem',
              cursor: 'pointer',
              boxShadow: tab === 'login' ? '0 2px 8px rgba(0, 0, 0, 0.08)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => { setTab('register'); setErrorMsg(null); }}
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: '12px',
              border: 'none',
              background: tab === 'register' ? 'var(--color-surface, #ffffff)' : 'transparent',
              color: tab === 'register' ? 'var(--color-primary, #ea580c)' : 'var(--color-text, #64748b)',
              fontWeight: tab === 'register' ? '700' : '500',
              fontSize: '0.9rem',
              cursor: 'pointer',
              boxShadow: tab === 'register' ? '0 2px 8px rgba(0, 0, 0, 0.08)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            Crear Cuenta
          </button>
        </div>

        {/* Mensaje de Error */}
        {errorMsg && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: '14px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid #ef4444',
              color: '#ef4444',
              fontSize: '0.85rem',
              lineHeight: 1.4,
              marginBottom: '18px',
              textAlign: 'left'
            }}
          >
            ⚠️ {errorMsg}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleEmailAuth} style={{ textAlign: 'left' }}>
          {tab === 'register' && (
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', marginBottom: '6px', opacity: 0.85 }}>
                Tu Nombre o Apodo Culinario
              </label>
              <input
                type="text"
                placeholder="Ej. Chef Valentina"
                value={name}
                onChange={e => setName(e.target.value)}
                required={tab === 'register'}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '14px',
                  border: '1px solid rgba(150, 150, 150, 0.3)',
                  background: 'var(--color-surface, #ffffff)',
                  color: 'inherit',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          )}

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', marginBottom: '6px', opacity: 0.85 }}>
              Correo Electrónico
            </label>
            <input
              type="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '14px',
                border: '1px solid rgba(150, 150, 150, 0.3)',
                background: 'var(--color-surface, #ffffff)',
                color: 'inherit',
                fontSize: '0.95rem',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: '600', opacity: 0.85 }}>
                Contraseña
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '0.8rem',
                  color: 'var(--color-primary, #ea580c)',
                  cursor: 'pointer',
                  padding: 0
                }}
              >
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '14px',
                border: '1px solid rgba(150, 150, 150, 0.3)',
                background: 'var(--color-surface, #ffffff)',
                color: 'inherit',
                fontSize: '0.95rem',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Botón Principal */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '16px',
              border: 'none',
              background: 'var(--color-primary-gradient, linear-gradient(135deg, #f59e0b, #ea580c))',
              color: '#ffffff',
              fontWeight: '700',
              fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              boxShadow: '0 8px 20px -4px rgba(234, 88, 12, 0.4)',
              transition: 'all 0.2s',
              marginBottom: '16px'
            }}
          >
            {loading ? 'Procesando...' : (tab === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta')}
          </button>
        </form>

        {/* Separador */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            margin: '8px 0 16px',
            opacity: 0.5
          }}
        >
          <div style={{ flex: 1, height: '1px', background: 'currentColor' }} />
          <span style={{ padding: '0 12px', fontSize: '0.8rem', fontWeight: '500' }}>o</span>
          <div style={{ flex: 1, height: '1px', background: 'currentColor' }} />
        </div>

        {/* Botón Google */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          style={{
            width: '100%',
            padding: '13px 16px',
            borderRadius: '16px',
            border: '1px solid rgba(150, 150, 150, 0.3)',
            background: 'var(--color-surface, #ffffff)',
            color: 'inherit',
            fontWeight: '600',
            fontSize: '0.95rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
            transition: 'all 0.2s'
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continuar con Google</span>
        </button>
      </div>
    </div>
  );
};