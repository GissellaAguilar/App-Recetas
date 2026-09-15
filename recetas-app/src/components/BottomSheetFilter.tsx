import React from 'react';
import type { FilterOptions, SearchScope, RecipeCategory } from '../types/recipe';

interface BottomSheetFilterProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterOptions;
  onChange: (newFilters: FilterOptions) => void;
  onReset: () => void;
}

const CATEGORIES: Array<RecipeCategory | 'Todas'> = [
  'Todas',
  'Carnes',
  'Vegetariano',
  'Vegano',
  'Repostería',
  'Cócteles'
];

const SCOPES: Array<{ id: SearchScope; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'my_recipes', label: 'Mis Recetas' },
  { id: 'saved', label: 'Guardadas' },
  { id: 'community', label: 'Comunidad' },
  { id: 'profiles', label: 'Chefs' }
];

export const BottomSheetFilter: React.FC<BottomSheetFilterProps> = ({
  isOpen,
  onClose,
  filters,
  onChange,
  onReset
}) => {
  if (!isOpen) return null;

  const update = (partial: Partial<FilterOptions>) => {
    onChange({ ...filters, ...partial });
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
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--color-surface, #ffffff)',
          color: 'var(--color-text, #1e293b)',
          borderTopLeftRadius: '24px',
          borderTopRightRadius: '24px',
          padding: '24px 20px',
          paddingBottom: 'calc(24px + env(safe-area-inset-bottom, 0px))',
          maxHeight: '85vh',
          overflowY: 'auto',
          boxShadow: '0 -10px 25px rgba(0,0,0,0.3)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Handle visual */}
        <div
          style={{
            width: '44px',
            height: '5px',
            background: 'rgba(150, 150, 150, 0.4)',
            borderRadius: '10px',
            alignSelf: 'center',
            marginBottom: '4px'
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 'bold' }}>Filtros de Búsqueda</h3>
          <button
            type="button"
            onClick={onReset}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-primary, #e5a93b)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer'
            }}
          >
            Restablecer
          </button>
        </div>

        {/* Alcance / Scope */}
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '8px', opacity: 0.8 }}>
            ÁMBITO
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {SCOPES.map(s => {
              const active = filters.scope === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => update({ scope: s.id })}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    border: active ? 'none' : '1px solid rgba(150,150,150,0.3)',
                    background: active ? 'var(--color-primary, #e5a93b)' : 'transparent',
                    color: active ? '#fff' : 'inherit',
                    cursor: 'pointer'
                  }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Categoría */}
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '8px', opacity: 0.8 }}>
            CATEGORÍA
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {CATEGORIES.map(cat => {
              const active = filters.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => update({ category: cat })}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    border: active ? 'none' : '1px solid rgba(150,150,150,0.3)',
                    background: active ? 'var(--color-primary, #e5a93b)' : 'transparent',
                    color: active ? '#fff' : 'inherit',
                    cursor: 'pointer'
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tiempo de Preparación */}
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '8px', opacity: 0.8 }}>
            TIEMPO MÁXIMO
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { id: 'all', label: 'Cualquiera' },
              { id: 'under_30', label: '< 30 min' },
              { id: 'under_60', label: '< 1 hora' },
              { id: 'over_60', label: '> 1 hora' }
            ].map(t => {
              const active = filters.prepTimeRange === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => update({ prepTimeRange: t.id as any })}
                  style={{
                    flex: 1,
                    padding: '8px 6px',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    border: active ? 'none' : '1px solid rgba(150,150,150,0.3)',
                    background: active ? 'var(--color-primary, #e5a93b)' : 'transparent',
                    color: active ? '#fff' : 'inherit',
                    cursor: 'pointer'
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dificultad */}
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '8px', opacity: 0.8 }}>
            DIFICULTAD
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[1, 2, 3, 4, 5].map(lvl => {
              const active = filters.difficulty === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => update({ difficulty: active ? undefined : lvl })}
                  style={{
                    flex: 1,
                    padding: '10px 0',
                    borderRadius: '12px',
                    fontSize: '0.9rem',
                    fontWeight: 'bold',
                    border: active ? 'none' : '1px solid rgba(150,150,150,0.3)',
                    background: active ? 'var(--color-primary, #e5a93b)' : 'transparent',
                    color: active ? '#fff' : 'inherit',
                    cursor: 'pointer'
                  }}
                >
                  {'★'.repeat(lvl)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Presupuesto */}
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '8px', opacity: 0.8 }}>
            PRESUPUESTO
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['Todos', 'Bajo', 'Medio', 'Alto'].map(b => {
              const active = (b === 'Todos' && !filters.budget) || filters.budget === b;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => update({ budget: b === 'Todos' ? undefined : (b as any) })}
                  style={{
                    flex: 1,
                    padding: '8px 0',
                    borderRadius: '12px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    border: active ? 'none' : '1px solid rgba(150,150,150,0.3)',
                    background: active ? 'var(--color-primary, #e5a93b)' : 'transparent',
                    color: active ? '#fff' : 'inherit',
                    cursor: 'pointer'
                  }}
                >
                  {b}
                </button>
              );
            })}
          </div>
        </div>

        {/* Botón Aplicar */}
        <button
          type="button"
          onClick={onClose}
          style={{
            marginTop: '10px',
            width: '100%',
            padding: '14px',
            borderRadius: '14px',
            background: 'var(--color-primary, #e5a93b)',
            color: '#ffffff',
            border: 'none',
            fontSize: '1rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(229, 169, 59, 0.4)'
          }}
        >
          Aplicar Filtros
        </button>
      </div>
    </div>
  );
};
