import React, { useState, useEffect } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

export const BottomNav: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [isCompact, setIsCompact] = useState(false);

  // Escuchar el scroll para encoger la barra suavemente sin desaparecer nunca
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      const shouldBeCompact = scrollY > 25;
      setIsCompact(shouldBeCompact);
      document.documentElement.style.setProperty(
        '--current-nav-height',
        shouldBeCompact ? '48px' : '64px'
      );
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleScanClick = () => {
    setShowAddMenu(false);
    history.push('/receta/nueva?mode=scan');
  };

  const handleManualClick = () => {
    setShowAddMenu(false);
    history.push('/receta/nueva');
  };

  return (
    <>
      {/* Menú emergente de agregar (Manual o Escanear con IA) */}
      {showAddMenu && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAddMenu(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 1100,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            paddingBottom: isCompact ? '65px' : '82px',
            transition: 'padding-bottom 0.25s ease'
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'var(--color-surface, #ffffff)',
              color: 'var(--color-text, #1e293b)',
              borderRadius: '20px',
              padding: '16px',
              width: '90%',
              maxWidth: '340px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ fontWeight: 'bold', fontSize: '1rem', textAlign: 'center', marginBottom: '4px' }}>
              Nueva Receta
            </div>

            <button
              type="button"
              onClick={handleManualClick}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '14px',
                border: '1px solid rgba(150,150,150,0.2)',
                background: 'rgba(150,150,150,0.06)',
                color: 'inherit',
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <span style={{ fontSize: '1.4rem' }}>✍️</span>
              <div>
                <div>Crear Manualmente</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Ingresa ingredientes y pasos paso a paso</div>
              </div>
            </button>

            <button
              type="button"
              onClick={handleScanClick}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '14px',
                border: '1px solid rgba(229, 169, 59, 0.4)',
                background: 'rgba(229, 169, 59, 0.1)',
                color: 'inherit',
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <span style={{ fontSize: '1.4rem' }}>✨</span>
              <div>
                <div>Escanear con IA (Gemini)</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Transcribe foto de receta o manuscrito</div>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Barra de navegación siempre visible, con clase compact al hacer scroll */}
      <nav
        className={`bottom-navbar ${isCompact ? 'compact' : ''}`}
        role="navigation"
        aria-label="Navegación principal"
      >
        {/* 1. Botón Inicio */}
        <button
          className={`bottom-nav-item ${location.pathname === '/' ? 'active' : ''}`}
          onClick={() => history.push('/')}
          title="Inicio"
          aria-label="Inicio"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span className="bottom-nav-label">Inicio</span>
        </button>

        {/* 2. Botón Recetas (Hub Mis Recetas / Guardadas) */}
        <button
          className={`bottom-nav-item ${location.pathname.startsWith('/recetas') || location.pathname.startsWith('/favoritas') ? 'active' : ''}`}
          onClick={() => history.push('/recetas')}
          title="Recetas"
          aria-label="Recetas"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
            <path d="M6 6h10" />
            <path d="M6 10h10" />
          </svg>
          <span className="bottom-nav-label">Recetas</span>
        </button>

        {/* 3. Botón Agregar (+) con popup */}
        <button
          className="bottom-nav-add-btn"
          onClick={() => setShowAddMenu(prev => !prev)}
          title="Agregar Receta"
          aria-label="Agregar Receta"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>

        {/* 4. Botón Configuración */}
        <button
          className={`bottom-nav-item ${location.pathname === '/configuracion' ? 'active' : ''}`}
          onClick={() => history.push('/configuracion')}
          title="Configuración"
          aria-label="Configuración"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
          <span className="bottom-nav-label">Ajustes</span>
        </button>
      </nav>
    </>
  );
};

export const HeaderNav = BottomNav;
