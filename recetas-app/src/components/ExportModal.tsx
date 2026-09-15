import React, { useState } from 'react';
import type { Recipe } from '../types/recipe';
import { exportService } from '../services/exportService';

interface ExportModalProps {
  recipe: Recipe;
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ recipe, isOpen, onClose }) => {
  const [generatingCard, setGeneratingCard] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleWhatsApp = async () => {
    await exportService.shareRecipe(recipe);
  };

  const handlePrint = () => {
    onClose();
    setTimeout(() => {
      exportService.triggerPdfPrint();
    }, 200);
  };

  const handleGenerateCard = async () => {
    setGeneratingCard(true);
    try {
      const url = await exportService.generateRecipeCardImage(recipe);
      setGeneratedImageUrl(url);
    } catch (err) {
      console.error('Error generating card image:', err);
    } finally {
      setGeneratingCard(false);
    }
  };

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
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 1100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--color-surface, #ffffff)',
          color: 'var(--color-text, #1e293b)',
          borderRadius: '24px',
          width: '100%',
          maxWidth: '460px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          overflow: 'hidden'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid rgba(150,150,150,0.2)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>Compartir Receta</h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', opacity: 0.7 }}>
              {recipe.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: 'inherit',
              padding: '4px 8px'
            }}
          >
            ✕
          </button>
        </div>

        {/* Options */}
        <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Opción 1: WhatsApp / Mensajería */}
          <button
            type="button"
            onClick={handleWhatsApp}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '16px 18px',
              borderRadius: '16px',
              border: '1px solid rgba(150,150,150,0.2)',
              background: 'rgba(37, 211, 102, 0.08)',
              cursor: 'pointer',
              textAlign: 'left',
              color: 'inherit'
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>💬</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>WhatsApp / Mensajería</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>
                Envía ingredientes y pasos con formato limpio y emojis.
              </div>
            </div>
          </button>

          {/* Opción 2: PDF / Imprimir */}
          <button
            type="button"
            onClick={handlePrint}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '16px 18px',
              borderRadius: '16px',
              border: '1px solid rgba(150,150,150,0.2)',
              background: 'rgba(239, 68, 68, 0.08)',
              cursor: 'pointer',
              textAlign: 'left',
              color: 'inherit'
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>📄</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Imprimir / Guardar en PDF</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>
                Vista limpia para imprimir o archivar en hojas de cocina.
              </div>
            </div>
          </button>

          {/* Opción 3: Tarjeta Canvas PNG */}
          <button
            type="button"
            onClick={handleGenerateCard}
            disabled={generatingCard}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '16px 18px',
              borderRadius: '16px',
              border: '1px solid rgba(150,150,150,0.2)',
              background: 'rgba(229, 169, 59, 0.1)',
              cursor: 'pointer',
              textAlign: 'left',
              color: 'inherit'
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>🎨</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Tarjeta Gráfica (PNG)</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>
                {generatingCard ? 'Creando diseño...' : 'Genera una tarjeta elegante para redes sociales.'}
              </div>
            </div>
          </button>

          {/* Preview de la tarjeta generada si existe */}
          {generatedImageUrl && (
            <div
              style={{
                marginTop: '10px',
                textAlign: 'center',
                padding: '12px',
                background: 'rgba(150,150,150,0.06)',
                borderRadius: '16px'
              }}
            >
              <img
                src={generatedImageUrl}
                alt="Tarjeta de receta"
                style={{
                  width: '100%',
                  maxHeight: '220px',
                  objectFit: 'contain',
                  borderRadius: '10px',
                  marginBottom: '10px'
                }}
              />
              <a
                href={generatedImageUrl}
                download={`${recipe.title.toLowerCase().replace(/\s+/g, '-')}-tarjeta.png`}
                style={{
                  display: 'inline-block',
                  padding: '10px 18px',
                  borderRadius: '12px',
                  background: 'var(--color-primary, #e5a93b)',
                  color: '#fff',
                  fontWeight: 'bold',
                  textDecoration: 'none',
                  fontSize: '0.9rem'
                }}
              >
                ⬇ Descargar Tarjeta PNG
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
