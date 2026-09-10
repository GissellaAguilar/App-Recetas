import React, { useState, useEffect } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { recipeRepository } from '../services/recipeRepository';
import { takeOrPickPhoto } from '../services/imageService';
import { validateRecipeTitle } from '../services/recipeLogic';
import { DigitalClockPicker } from '../components/DigitalClockPicker';
import { PortionStepper } from '../components/PortionStepper';
import { ImageEditorModal } from '../components/ImageEditorModal';
import type { Recipe, Category, BudgetLevel, IngredientList } from '../types/recipe';

const CATEGORIES: Category[] = [
  'Vegetariano',
  'Vegano',
  'Carnes',
  'Repostería',
  'Cócteles',
  'Otro'
];

const BUDGETS: BudgetLevel[] = ['Bajo', 'Medio', 'Alto'];

const UNIT_OPTIONS = [
  'g',
  'kg',
  'ml',
  'l',
  'taza',
  'cda',
  'cdta',
  'unidad',
  'al gusto'
];

export const RecipeFormPage: React.FC = () => {
  const history = useHistory();
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);

  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [pendingCropImage, setPendingCropImage] = useState<string | null>(null);
  const [isCropperOpen, setIsCropperOpen] = useState(false);

  const [difficulty, setDifficulty] = useState<number>(2);
  const [rating, setRating] = useState<number>(5);
  const [prepTime, setPrepTime] = useState<string>('0:25');
  const [servings, setServings] = useState<string>('4');
  const [budget, setBudget] = useState<BudgetLevel>('Medio');
  const [category, setCategory] = useState<Category>('Otro');

  // Ingredientes estructurados
  const [ingredientLists, setIngredientLists] = useState<IngredientList[]>([
    {
      portionName: 'Ingredientes principales',
      items: [{ name: '', amount: '', unit: 'g' }]
    }
  ]);
  const [instructions, setInstructions] = useState<string[]>(['']);
  const [chefNotes, setChefNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (id) {
      const existing = recipeRepository.getById(id);
      if (existing) {
        setTitle(existing.title || '');
        setImageUrl(existing.imageUrl || '');
        setDifficulty(existing.difficulty || 2);
        setRating(existing.rating || 5);
        setPrepTime(existing.prepTime && existing.prepTime.includes(':') ? existing.prepTime : '0:30');
        setServings(existing.servings ? existing.servings.replace(/[^0-9]/g, '') || '4' : '4');
        setBudget(existing.budget || 'Medio');
        setCategory(existing.category || 'Otro');
        
        if (existing.ingredientLists && existing.ingredientLists.length > 0) {
          const mappedLists = existing.ingredientLists.map(list => ({
            ...list,
            items: list.items.map(item => {
              let cleanAmount = item.amount || '';
              let cleanUnit = item.unit || 'g';
              if (!item.unit) {
                if (cleanAmount.toLowerCase().includes('al gusto')) {
                  cleanUnit = 'al gusto';
                  cleanAmount = '';
                } else {
                  const match = cleanAmount.match(/^([0-9.,]+)\s*(.*)$/);
                  if (match) {
                    cleanAmount = match[1];
                    cleanUnit = match[2] || 'g';
                  }
                }
              }
              return {
                name: item.name,
                amount: cleanAmount,
                unit: cleanUnit
              };
            })
          }));
          setIngredientLists(mappedLists);
        } else {
          setIngredientLists([{ portionName: 'Ingredientes principales', items: [{ name: '', amount: '', unit: 'g' }] }]);
        }

        setInstructions(
          existing.instructions && existing.instructions.length > 0
            ? existing.instructions
            : ['']
        );
        setChefNotes(existing.chefNotes || '');
      }
    }
  }, [id]);

  // Captura y recorte de fotos
  const handleCapturePhoto = async () => {
    try {
      const photoDataUrl = await takeOrPickPhoto();
      if (photoDataUrl) {
        setPendingCropImage(photoDataUrl);
        setIsCropperOpen(true);
      }
    } catch (err) {
      console.error('Error al capturar foto:', err);
    }
  };

  const handleEditCurrentPhoto = () => {
    if (imageUrl) {
      setPendingCropImage(imageUrl);
      setIsCropperOpen(true);
    }
  };

  const handleConfirmCroppedPhoto = (croppedDataUrl: string) => {
    setImageUrl(croppedDataUrl);
    setPendingCropImage(null);
    setIsCropperOpen(false);
  };

  // Manejo de Ingredientes
  const addIngredientItem = (listIndex: number) => {
    const updated = [...ingredientLists];
    updated[listIndex].items.push({ name: '', amount: '', unit: 'g' });
    setIngredientLists(updated);
  };

  const updateIngredientName = (listIndex: number, itemIndex: number, rawVal: string) => {
    const lettersOnly = rawVal.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]/g, '');
    const updated = [...ingredientLists];
    updated[listIndex].items[itemIndex].name = lettersOnly;
    setIngredientLists(updated);
  };

  const updateIngredientAmount = (listIndex: number, itemIndex: number, rawVal: string) => {
    const numbersOnly = rawVal.replace(/[^0-9.,]/g, '');
    const updated = [...ingredientLists];
    updated[listIndex].items[itemIndex].amount = numbersOnly;
    setIngredientLists(updated);
  };

  const updateIngredientUnit = (listIndex: number, itemIndex: number, unitVal: string) => {
    const updated = [...ingredientLists];
    updated[listIndex].items[itemIndex].unit = unitVal;
    if (unitVal === 'al gusto') {
      updated[listIndex].items[itemIndex].amount = '';
    }
    setIngredientLists(updated);
  };

  const removeIngredientItem = (listIndex: number, itemIndex: number) => {
    const updated = [...ingredientLists];
    updated[listIndex].items.splice(itemIndex, 1);
    setIngredientLists(updated);
  };

  const addIngredientSection = () => {
    setIngredientLists([
      ...ingredientLists,
      { portionName: `Variante ${ingredientLists.length + 1}`, items: [{ name: '', amount: '', unit: 'g' }] }
    ]);
  };

  // Manejo de Instrucciones
  const addInstructionStep = () => {
    setInstructions([...instructions, '']);
  };

  const updateInstructionStep = (index: number, text: string) => {
    const updated = [...instructions];
    updated[index] = text;
    setInstructions(updated);
  };

  const removeInstructionStep = (index: number) => {
    const updated = [...instructions];
    updated.splice(index, 1);
    setInstructions(updated);
  };

  // Guardar Receta
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!validateRecipeTitle(title)) {
      setErrorMessage('El nombre de la receta es obligatorio y no puede estar en blanco.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrorMessage('');
    setIsSaving(true);

    try {
      const cleanedIngredientLists = ingredientLists
        .map(list => ({
          ...list,
          items: list.items
            .filter(item => item.name.trim() !== '')
            .map(item => {
              const isAlGusto = item.unit === 'al gusto';
              const displayAmount = isAlGusto
                ? 'al gusto'
                : item.unit
                ? `${item.amount} ${item.unit}`.trim()
                : item.amount;

              return {
                name: item.name.trim(),
                amount: displayAmount,
                unit: item.unit
              };
            })
        }))
        .filter(list => list.items.length > 0);

      const cleanedInstructions = instructions.filter(step => step.trim() !== '');

      const recipePayload: Partial<Recipe> = {
        ...(id ? { id } : {}),
        title: title.trim(),
        imageUrl: imageUrl.trim() || undefined,
        difficulty: Number(difficulty),
        rating: Number(rating),
        prepTime: prepTime.trim() || '0:20',
        servings: servings.trim() || '4',
        budget,
        category,
        ingredientLists: cleanedIngredientLists.length > 0
          ? cleanedIngredientLists
          : [{ portionName: 'Ingredientes principales', items: [] }],
        instructions: cleanedInstructions,
        chefNotes: chefNotes.trim() || undefined
      };

      const saved = await recipeRepository.save(recipePayload);
      history.push(`/receta/${saved.id}`);
    } catch (err: any) {
      console.error('Error al guardar receta:', err);
      setErrorMessage('Hubo un error al guardar la receta. Intenta de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="app-container">
      <main className="main-content">
        <form onSubmit={handleSubmit}>
          {/* Item 1: Solo aparece el título Crear Receta o Editar Receta, SIN botón de cancelar ni de guardado en la parte superior */}
          <div className="form-header-title-only">
            <h1>{isEditing ? 'Editar Receta' : 'Crear Receta'}</h1>
          </div>

          {errorMessage && (
            <div style={{ padding: '0.85rem 1rem', background: '#FEE2E2', border: '1px solid #F87171', borderRadius: 'var(--radius-sm)', color: '#991B1B', marginBottom: '1.25rem', fontWeight: 500 }}>
              {errorMessage}
            </div>
          )}

          {/* Tarjeta 1: Información General */}
          <section className="form-card">
            <h3 className="form-card-title" style={{ marginBottom: '1.25rem' }}>Información General</h3>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Nombre de la Receta *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej. Lasaña de la abuela"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Imagen URL (o foto)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="https://..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={handleCapturePhoto}
                    title="Tomar foto con cámara o galería con recorte"
                    style={{ padding: '0.5rem 0.8rem' }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Vista previa de foto si existe */}
            {imageUrl && (
              <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <img
                  src={imageUrl}
                  alt="Vista previa"
                  style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={handleEditCurrentPhoto}
                    style={{ fontSize: '0.82rem', padding: '0.35rem 0.7rem' }}
                  >
                    ✂️ Editar / Recortar
                  </button>
                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600, padding: '0.35rem 0.5rem' }}
                    onClick={() => setImageUrl('')}
                  >
                    Quitar
                  </button>
                </div>
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Dificultad (1-5)</label>
                <div className="custom-select-wrapper">
                  <select
                    className="custom-select"
                    value={difficulty}
                    onChange={(e) => setDifficulty(Number(e.target.value))}
                  >
                    <option value={1}>1 - Muy fácil</option>
                    <option value={2}>2 - Fácil (Baja)</option>
                    <option value={3}>3 - Media</option>
                    <option value={4}>4 - Avanzada</option>
                    <option value={5}>5 - Chef experto</option>
                  </select>
                  <span className="custom-select-arrow">▼</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Calificación (1-5)</label>
                <div className="custom-select-wrapper">
                  <select
                    className="custom-select"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5 estrellas)</option>
                    <option value={4}>⭐⭐⭐⭐ (4 estrellas)</option>
                    <option value={3}>⭐⭐⭐ (3 estrellas)</option>
                    <option value={2}>⭐⭐ (2 estrellas)</option>
                    <option value={1}>⭐ (1 estrella)</option>
                  </select>
                  <span className="custom-select-arrow">▼</span>
                </div>
              </div>
            </div>

            <div className="form-grid-2">
              {/* Selector de Tiempo Formato Reloj Digital */}
              <div className="form-group">
                <label className="form-label">Tiempo Prep. (Reloj digital)</label>
                <DigitalClockPicker
                  value={prepTime}
                  onChange={(val) => setPrepTime(val)}
                />
              </div>

              {/* Aumentador de Porciones (- 4 +) */}
              <div className="form-group">
                <label className="form-label">Porciones</label>
                <PortionStepper
                  value={servings}
                  onChange={(val) => setServings(val)}
                  min={1}
                  max={50}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Presupuesto</label>
                <div className="custom-select-wrapper">
                  <select
                    className="custom-select"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value as BudgetLevel)}
                  >
                    {BUDGETS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                  <span className="custom-select-arrow">▼</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Categoría</label>
                <div className="custom-select-wrapper">
                  <select
                    className="custom-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <span className="custom-select-arrow">▼</span>
                </div>
              </div>
            </div>
          </section>

          {/* Tarjeta 2: Ingredientes */}
          <section className="form-card">
            <div className="form-card-header">
              <h3 className="form-card-title">Ingredientes</h3>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', maxWidth: '100%' }}>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={addIngredientSection}
                  style={{ fontSize: '0.82rem', padding: '0.35rem 0.65rem' }}
                >
                  + Otra porción
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => addIngredientItem(0)}
                  style={{ fontSize: '0.82rem', padding: '0.35rem 0.65rem' }}
                >
                  + Ingrediente
                </button>
              </div>
            </div>

            {ingredientLists.map((list, listIdx) => (
              <div key={listIdx} style={{ marginBottom: '1.5rem', background: 'var(--bg-surface)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', maxWidth: '100%', boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Nombre de la porción (Ej: Para 2 personas, Masa)"
                    value={list.portionName}
                    onChange={(e) => {
                      const updated = [...ingredientLists];
                      updated[listIdx].portionName = e.target.value;
                      setIngredientLists(updated);
                    }}
                    style={{ fontWeight: 600, maxWidth: '240px', background: '#ffffff' }}
                  />
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => addIngredientItem(listIdx)}
                    style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }}
                  >
                    + Añadir ítem
                  </button>
                </div>

                {list.items.length > 0 && (
                  <div className="ingredient-structured-row" style={{ marginBottom: '0.4rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    <span>Nombre (solo letras)</span>
                    <span>Cantidad (núm)</span>
                    <span>Medida</span>
                    <span></span>
                  </div>
                )}

                {list.items.length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic', padding: '1rem' }}>
                    No hay ingredientes añadidos en esta sección.
                  </p>
                ) : (
                  list.items.map((item, itemIdx) => {
                    const isAlGusto = item.unit === 'al gusto';
                    return (
                      <div key={itemIdx} className="ingredient-structured-row">
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Ej. Harina"
                          value={item.name}
                          onChange={(e) => updateIngredientName(listIdx, itemIdx, e.target.value)}
                          style={{ background: '#ffffff' }}
                        />

                        <input
                          type="text"
                          inputMode="decimal"
                          className="form-input"
                          placeholder={isAlGusto ? '—' : 'Ej. 200'}
                          value={item.amount}
                          disabled={isAlGusto}
                          onChange={(e) => updateIngredientAmount(listIdx, itemIdx, e.target.value)}
                          style={{
                            background: isAlGusto ? 'var(--bg-surface)' : '#ffffff',
                            opacity: isAlGusto ? 0.45 : 1,
                            cursor: isAlGusto ? 'not-allowed' : 'text'
                          }}
                        />

                        <div className="custom-select-wrapper">
                          <select
                            className="custom-select"
                            value={item.unit || 'g'}
                            onChange={(e) => updateIngredientUnit(listIdx, itemIdx, e.target.value)}
                            style={{ padding: '0.6rem 1.6rem 0.6rem 0.6rem', fontSize: '0.85rem' }}
                          >
                            {UNIT_OPTIONS.map((u) => (
                              <option key={u} value={u}>{u}</option>
                            ))}
                          </select>
                          <span className="custom-select-arrow" style={{ right: '0.4rem', fontSize: '0.7rem' }}>▼</span>
                        </div>

                        <button
                          type="button"
                          className="ingredient-delete-btn"
                          onClick={() => removeIngredientItem(listIdx, itemIdx)}
                          title="Eliminar ingrediente"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            ))}
          </section>

          {/* Tarjeta 3: Instrucciones (Enumeradas) */}
          <section className="form-card">
            <div className="form-card-header">
              <h3 className="form-card-title">Instrucciones (Enumeradas)</h3>
              <button
                type="button"
                className="btn-outline"
                onClick={addInstructionStep}
                style={{ fontSize: '0.82rem', padding: '0.35rem 0.65rem' }}
              >
                + Añadir paso
              </button>
            </div>

            {instructions.map((step, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.85rem', alignItems: 'flex-start' }}>
                <span className="step-badge" style={{ marginTop: '0.5rem' }}>{idx + 1}</span>
                <textarea
                  className="form-textarea"
                  placeholder={`Describe el paso ${idx + 1}...`}
                  value={step}
                  onChange={(e) => updateInstructionStep(idx, e.target.value)}
                  style={{ flex: 1, minHeight: '65px' }}
                />
                {instructions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeInstructionStep(idx)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.5rem', marginTop: '0.5rem' }}
                    title="Eliminar paso"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </section>

          {/* Tarjeta 4: Notas adicionales */}
          <section className="form-card">
            <h3 className="form-card-title" style={{ marginBottom: '1rem' }}>Notas adicionales</h3>
            <textarea
              className="form-textarea"
              placeholder="Consejos, sustitutos de ingredientes, etc."
              value={chefNotes}
              onChange={(e) => setChefNotes(e.target.value)}
              style={{ minHeight: '120px' }}
            />
          </section>

          {/* Item 2: SOLO EN LA PARTE INFERIOR aparecen Cancelar y Guardar Receta */}
          <div className="form-bottom-actions-bar">
            <button
              type="button"
              className="btn-outline"
              onClick={() => history.push(id ? `/receta/${id}` : '/')}
              style={{ padding: '0.65rem 1.4rem', fontSize: '0.95rem' }}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={isSaving}
              style={{ padding: '0.65rem 1.6rem', fontSize: '0.95rem' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              {isSaving ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Guardar Receta')}
            </button>
          </div>
        </form>
      </main>

      {/* Modal de edición y recorte de foto */}
      <ImageEditorModal
        isOpen={isCropperOpen}
        imageSrc={pendingCropImage || ''}
        onConfirm={handleConfirmCroppedPhoto}
        onCancel={() => {
          setIsCropperOpen(false);
          setPendingCropImage(null);
        }}
      />
    </div>
  );
};
