import React, { useState, useEffect } from 'react';
import type { ShoppingListItem } from '../types/recipe';
import { shoppingListService } from '../services/shoppingListService';

interface ShoppingListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShoppingListModal: React.FC<ShoppingListModalProps> = ({ isOpen, onClose }) => {
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemAmount, setNewItemAmount] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setItems(shoppingListService.getItems());
    const unsub = shoppingListService.subscribe(() => {
      setItems(shoppingListService.getItems());
    });
    return unsub;
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    shoppingListService.addItem(newItemName, newItemAmount);
    setNewItemName('');
    setNewItemAmount('');
  };

  const pendingCount = items.filter(i => !i.checked).length;
  const completedCount = items.filter(i => i.checked).length;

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
          maxWidth: '500px',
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
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>🛒 Lista de Compras</h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', opacity: 0.7 }}>
              {pendingCount} pendientes • {completedCount} listos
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

        {/* Input para nuevo ingrediente manual */}
        <form
          onSubmit={handleAdd}
          style={{
            display: 'flex',
            gap: '8px',
            padding: '14px 20px',
            background: 'rgba(150,150,150,0.06)',
            borderBottom: '1px solid rgba(150,150,150,0.15)'
          }}
        >
          <input
            type="text"
            placeholder="Añadir ingrediente..."
            value={newItemName}
            onChange={e => setNewItemName(e.target.value)}
            style={{
              flex: 2,
              padding: '10px 14px',
              borderRadius: '12px',
              border: '1px solid rgba(150,150,150,0.3)',
              background: 'var(--color-surface, #fff)',
              color: 'inherit',
              fontSize: '0.9rem'
            }}
          />
          <input
            type="text"
            placeholder="Cant. (ej: 200g)"
            value={newItemAmount}
            onChange={e => setNewItemAmount(e.target.value)}
            style={{
              flex: 1,
              padding: '10px 10px',
              borderRadius: '12px',
              border: '1px solid rgba(150,150,150,0.3)',
              background: 'var(--color-surface, #fff)',
              color: 'inherit',
              fontSize: '0.9rem'
            }}
          />
          <button
            type="submit"
            style={{
              padding: '10px 16px',
              borderRadius: '12px',
              background: 'var(--color-primary, #e5a93b)',
              color: '#fff',
              border: 'none',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            +
          </button>
        </form>

        {/* Lista con scroll */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 10px', opacity: 0.6 }}>
              <div style={{ fontSize: '3rem', marginBottom: '8px' }}>🥦</div>
              <p>Tu lista de compras está vacía.</p>
              <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>
                Agrega ingredientes desde el detalle de cualquier receta.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {items.map(item => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    background: item.checked ? 'rgba(150,150,150,0.08)' : 'rgba(150,150,150,0.14)',
                    opacity: item.checked ? 0.6 : 1,
                    transition: 'all 0.2s'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => shoppingListService.toggleChecked(item.id)}
                    style={{
                      width: '20px',
                      height: '20px',
                      cursor: 'pointer',
                      accentColor: 'var(--color-primary, #e5a93b)'
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      textDecoration: item.checked ? 'line-through' : 'none',
                      cursor: 'pointer'
                    }}
                    onClick={() => shoppingListService.toggleChecked(item.id)}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{item.name}</span>
                    {item.amount && (
                      <span style={{ marginLeft: '8px', fontSize: '0.85rem', opacity: 0.8 }}>
                        ({item.amount})
                      </span>
                    )}
                    {item.recipeTitle && (
                      <div style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: '2px' }}>
                        De: {item.recipeTitle}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => shoppingListService.removeItem(item.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      padding: '4px 8px'
                    }}
                    title="Eliminar ítem"
                  >
                    🗑
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div
            style={{
              padding: '14px 20px',
              borderTop: '1px solid rgba(150,150,150,0.2)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'rgba(150,150,150,0.04)'
            }}
          >
            <button
              type="button"
              onClick={() => shoppingListService.clearCompleted()}
              style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                opacity: 0.7,
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              Borrar completados
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('¿Deseas vaciar toda la lista de compras?')) {
                  shoppingListService.clearAll();
                }
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#ef4444',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Vaciar todo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
