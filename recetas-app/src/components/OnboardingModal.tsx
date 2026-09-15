import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';

interface OnboardingModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen: propIsOpen, onClose: propOnClose }) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (propIsOpen !== undefined) {
      setInternalOpen(propIsOpen);
      return;
    }

    const unsub = authService.subscribe(user => {
      const hasCompleted = user.hasCompletedTutorial || 
        (user.uid && localStorage.getItem(`recetas_tutorial_completed_${user.uid}`) === 'true');

      // Solo mostrar para cuentas nuevas que aún no hayan completado el tutorial
      if (user.isNewUser && !hasCompleted) {
        setInternalOpen(true);
      } else {
        setInternalOpen(false);
      }
    });

    return () => unsub();
  }, [propIsOpen]);

  const handleFinish = async () => {
    await authService.completeTutorial();
    setInternalOpen(false);
    if (propOnClose) propOnClose();
  };

  const isVisible = propIsOpen !== undefined ? propIsOpen : internalOpen;
  if (!isVisible) return null;

  const slides = [
    {
      emoji: '🍳',
      title: 'Tu Libro Culinario Personal',
      desc: 'Crea, organiza y perfecciona tus recetas con reloj digital preciso, cálculo de porciones y temas degradados.'
    },
    {
      emoji: '👨‍🍳',
      title: 'Comunidad & Chefs Favoritos',
      desc: 'Sigue a otros cocineros, explora sus creaciones públicas, califícalas con 5 estrellas y guarda tus favoritas en tu colección.'
    },
    {
      emoji: '✨',
      title: 'Herramientas Inteligentes & IA',
      desc: 'Digitaliza fotos y notas con Gemini Vision, genera tu lista de compras interactiva y exporta tus recetas por WhatsApp y PDF.'
    }
  ];

  const current = slides[slideIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(6px)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <div
        style={{
          background: 'var(--color-surface, #ffffff)',
          color: 'var(--color-text, #1e293b)',
          borderRadius: '28px',
          width: '100%',
          maxWidth: '420px',
          padding: '36px 28px',
          textAlign: 'center',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'rgba(229, 169, 59, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '3rem',
            marginBottom: '20px'
          }}
        >
          {current.emoji}
        </div>

        <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', margin: '0 0 12px' }}>
          {current.title}
        </h2>

        <p style={{ fontSize: '0.95rem', opacity: 0.8, lineHeight: 1.5, minHeight: '66px' }}>
          {current.desc}
        </p>

        {/* Puntos indicadores */}
        <div style={{ display: 'flex', gap: '8px', margin: '24px 0' }}>
          {slides.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === slideIndex ? '24px' : '8px',
                height: '8px',
                borderRadius: '4px',
                background: i === slideIndex ? 'var(--color-primary, #e5a93b)' : 'rgba(150,150,150,0.3)',
                transition: 'all 0.3s'
              }}
            />
          ))}
        </div>

        {/* Botones */}
        <div style={{ display: 'flex', width: '100%', gap: '12px' }}>
          {slideIndex < slides.length - 1 ? (
            <>
              <button
                type="button"
                onClick={handleFinish}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '14px',
                  background: 'none',
                  border: '1px solid rgba(150,150,150,0.3)',
                  color: 'inherit',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Saltar
              </button>
              <button
                type="button"
                onClick={() => setSlideIndex(prev => prev + 1)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '14px',
                  background: 'var(--color-primary, #e5a93b)',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Siguiente
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '14px',
                background: 'var(--color-primary, #e5a93b)',
                color: '#fff',
                border: 'none',
                fontWeight: 'bold',
                fontSize: '1rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(229, 169, 59, 0.4)'
              }}
            >
              ¡Comenzar a Cocinar!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
