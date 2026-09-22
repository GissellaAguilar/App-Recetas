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
  const [showPrintView, setShowPrintView] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    if (!msg) return;
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleWhatsApp = async () => {
    await exportService.shareRecipe(recipe);
  };

  const handleOpenPrintView = () => {
    setShowPrintView(true);
  };

  const handleGenerateCard = async () => {
    setGeneratingCard(true);
    try {
      const url = await exportService.generateRecipeCardImage(recipe);
      setGeneratedImageUrl(url);
    } catch (err) {
      console.error('Error generating card image:', err);
      showToast('Error al generar la tarjeta visual');
    } finally {
      setGeneratingCard(false);
    }
  };

  const handleShareCard = async () => {
    if (!generatedImageUrl) return;
    const res = await exportService.shareGraphicCard(generatedImageUrl, recipe.title);
    if (res.message) showToast(res.message);
  };

  const handleSaveCard = async () => {
    if (!generatedImageUrl) return;
    const res = await exportService.saveImageToDevice(generatedImageUrl, recipe.title);
    showToast(res.message);
  };

  const handlePrintOrShareDoc = async () => {
    await exportService.shareDocumentOrPrint(recipe);
  };

  // Vista Previa de Impresión / Ficha Técnica (Dentro de la app, con botón seguro de volver)
  if (showPrintView) {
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
          zIndex: 1200,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          padding: '12px',
          overflowY: 'auto'
        }}
      >
        <div
          style={{
            background: '#ffffff',
            color: '#1e293b',
            borderRadius: '20px',
            width: '100%',
            maxWidth: '720px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
            overflow: 'hidden',
            margin: 'auto',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Barra de herramientas superior fija */}
          <div
            style={{
              padding: '14px 20px',
              borderBottom: '2px solid #EADBCE',
              background: '#FAF7F2',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px'
            }}
          >
            {/* BOTÓN VOLVER SEGURO: Garantiza que el usuario nunca se quede atrapado */}
            <button
              type="button"
              onClick={() => setShowPrintView(false)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#fff',
                border: '1.5px solid #D1C5B4',
                padding: '8px 16px',
                borderRadius: '12px',
                fontWeight: 'bold',
                fontSize: '0.9rem',
                color: '#2D2424',
                cursor: 'pointer'
              }}
            >
              ← Volver a la Receta
            </button>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={handlePrintOrShareDoc}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#C2410C',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '12px',
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                🖨️ Imprimir / Compartir Ficha
              </button>
            </div>
          </div>

          {/* Contenido del Documento Ficha Editorial */}
          <div style={{ padding: '30px 24px', maxHeight: '78vh', overflowY: 'auto' }}>
            <div style={{ borderBottom: '2px solid #EADBCE', paddingBottom: '16px', marginBottom: '20px' }}>
              <span
                style={{
                  display: 'inline-block',
                  padding: '4px 10px',
                  borderRadius: '10px',
                  background: '#FAF6F0',
                  border: '1px solid #EADBCE',
                  fontSize: '11px',
                  color: '#C2410C',
                  fontWeight: 'bold',
                  marginRight: '8px'
                }}
              >
                RECETAS PERFECTAS
              </span>
              <span
                style={{
                  display: 'inline-block',
                  padding: '4px 10px',
                  borderRadius: '10px',
                  background: '#FAF6F0',
                  border: '1px solid #EADBCE',
                  fontSize: '11px',
                  color: '#C2410C',
                  fontWeight: 'bold'
                }}
              >
                {recipe.category}
              </span>
              <h1 style={{ fontSize: '24px', margin: '12px 0 6px', color: '#2D2424' }}>
                {recipe.title}
              </h1>
              <p style={{ margin: 0, color: '#64748b', fontSize: '13px' }}>
                ⏱ Tiempo: <strong>${recipe.prepTime}</strong> | 👥 Porciones: <strong>${recipe.servings}</strong>
                {recipe.authorName ? ` | 👨‍🍳 Creada por: <strong>${recipe.authorName}</strong>` : ''}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '20px' }}>
              {/* Ingredientes */}
              <div>
                <h3 style={{ fontSize: '16px', borderBottom: '1px solid #EADBCE', paddingBottom: '6px', color: '#2D2424', margin: '0 0 12px' }}>
                  Ingredientes
                </h3>
                {recipe.ingredientLists.map((group, gIdx) => (
                  <div key={gIdx} style={{ marginBottom: '12px' }}>
                    {recipe.ingredientLists.length > 1 && group.portionName && (
                      <div style={{ fontWeight: 'bold', color: '#C2410C', fontSize: '13px', marginBottom: '4px' }}>
                        {group.portionName}
                      </div>
                    )}
                    <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.6', color: '#334155', fontSize: '13px' }}>
                      {group.items.map((it, iIdx) => (
                        <li key={iIdx}>
                          <strong>{it.name}</strong> {it.amount ? `— ${it.amount}` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Instrucciones */}
              <div>
                <h3 style={{ fontSize: '16px', borderBottom: '1px solid #EADBCE', paddingBottom: '6px', color: '#2D2424', margin: '0 0 12px' }}>
                  Preparación
                </h3>
                <ol style={{ margin: 0, paddingLeft: '18px', lineHeight: '1.6', color: '#334155', fontSize: '13px' }}>
                  {recipe.instructions.map((step, sIdx) => (
                    <li key={sIdx} style={{ marginBottom: '10px' }}>
                      <span style={{ fontWeight: 'bold', color: '#C2410C' }}>Paso {sIdx + 1}:</span> {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {recipe.chefNotes && (
              <div style={{ background: '#FAF6F0', border: '1px solid #EADBCE', borderRadius: '12px', padding: '12px 16px', marginTop: '16px' }}>
                <strong style={{ color: '#C2410C', fontSize: '12px' }}>💡 NOTAS DEL CHEF:</strong>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#475569' }}>{recipe.chefNotes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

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
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          overflow: 'hidden'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Aviso flotante interno */}
        {actionNotice && (
          <div
            style={{
              padding: '10px 16px',
              background: '#22c55e',
              color: '#fff',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              textAlign: 'center'
            }}
          >
            {actionNotice}
          </div>
        )}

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

        {/* Opciones */}
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto' }}>
          {/* Opción 1: WhatsApp / Mensajería */}
          <button
            type="button"
            onClick={handleWhatsApp}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '14px 18px',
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

          {/* Opción 2: PDF / Ficha Imprimible (Dentro de la app, sin romper pantalla) */}
          <button
            type="button"
            onClick={handleOpenPrintView}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '14px 18px',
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
              <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Ficha Imprimible / PDF</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>
                Ver diseño editorial de cocina para imprimir o guardar.
              </div>
            </div>
          </button>

          {/* Opción 3: Tarjeta Gráfica Canvas PNG */}
          <button
            type="button"
            onClick={handleGenerateCard}
            disabled={generatingCard}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '14px 18px',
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
              <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Tarjeta Gráfica Nude (PNG)</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>
                {generatingCard ? 'Creando diseño minimalista...' : 'Genera una tarjeta elegante para redes sociales.'}
              </div>
            </div>
          </button>

          {/* Preview de la tarjeta generada con botones duales (Compartir y Guardar en Dispositivo) */}
          {generatedImageUrl && (
            <div
              style={{
                marginTop: '6px',
                textAlign: 'center',
                padding: '14px',
                background: 'rgba(150,150,150,0.06)',
                borderRadius: '16px',
                border: '1px solid rgba(150,150,150,0.15)'
              }}
            >
              <img
                src={generatedImageUrl}
                alt="Tarjeta de receta"
                style={{
                  width: '100%',
                  maxHeight: '220px',
                  objectFit: 'contain',
                  borderRadius: '12px',
                  marginBottom: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleShareCard}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: 'none',
                    background: 'var(--color-primary, #e5a93b)',
                    color: '#fff',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  📲 Compartir
                </button>
                <button
                  type="button"
                  onClick={handleSaveCard}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: '1px solid var(--color-primary, #e5a93b)',
                    background: 'rgba(229, 169, 59, 0.1)',
                    color: 'var(--color-primary, #e5a93b)',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  💾 Guardar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
