import React, { useState, useEffect } from 'react';
import { useHistory, useParams, useLocation } from 'react-router-dom';
import { recipeRepository } from '../services/recipeRepository';
import { authService } from '../services/authService';
import { geminiService } from '../services/geminiService';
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
  const location = useLocation();
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);

  const currentUser = authService.getCurrentUser();

  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [pendingCropImage, setPendingCropImage] = useState<string | null>(null);
  const [isCropperOpen, setIsCropperOpen] = useState(false);

  const [difficulty, setDifficulty] = useState<number>(2);
  const [rating, setRating] = useState<number>(5);
  const [prepTime, setPrepTime] = useState<string>('00:25');
  const [servings, setServings] = useState<string>('4');
  const [budget, setBudget] = useState<BudgetLevel>('Medio');
  const [category, setCategory] = useState<Category>('Otro');
  const [isPublic, setIsPublic] = useState<boolean>(currentUser.defaultRecipePublic ?? true);
  const [sourceUrl, setSourceUrl] = useState<string>('');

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
  const [isScanning, setIsScanning] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  // Carga de datos si es edición
  useEffect(() => {
    if (id) {
      const existing = recipeRepository.getById(id);
      if (existing) {
        setTitle(existing.title || '');
        setImageUrl(existing.imageUrl || '');
        setDifficulty(existing.difficulty || 2);
        setRating(existing.rating || 5);
        setPrepTime(existing.prepTime && existing.prepTime.includes(':') ? existing.prepTime : '00:30');
        setServings(existing.servings ? existing.servings.replace(/[^0-9]/g, '') || '4' : '4');
        setBudget(existing.budget || 'Medio');
        setCategory(existing.category || 'Otro');
        setIsPublic(existing.isPublic ?? true);
        setSourceUrl(existing.sourceUrl || '');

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

  // Escaneo de receta con Gemini Vision
  const handleScanWithAI = async () => {
    try {
      const photoDataUrl = await takeOrPickPhoto();
      if (!photoDataUrl) return;

      setIsScanning(true);
      setImageUrl(photoDataUrl);

      const extracted = await geminiService.transcribeRecipeImage(photoDataUrl);

      if (extracted.title) setTitle(extracted.title);
      if (extracted.prepTime) setPrepTime(extracted.prepTime);
      if (extracted.servings) setServings(extracted.servings);
      if (extracted.category) setCategory(extracted.category as Category);
      if (extracted.difficulty) setDifficulty(extracted.difficulty);
      if (extracted.budget) setBudget(extracted.budget);
      if (extracted.chefNotes) setChefNotes(extracted.chefNotes);

      if (extracted.ingredientLists && extracted.ingredientLists.length > 0) {
        setIngredientLists(extracted.ingredientLists.map(g => ({
          portionName: g.portionName || 'Ingredientes',
          items: g.items.map(it => {
            const match = it.amount.match(/^([0-9.,]+)\s*(.*)$/);
            return {
              name: it.name,
              amount: match ? match[1] : it.amount,
              unit: match ? (match[2] || 'g') : 'g'
            };
          })
        })));
      }

      if (extracted.instructions && extracted.instructions.length > 0) {
        setInstructions(extracted.instructions);
      }
    } catch (err: any) {
      console.error('Error al escanear con IA:', err);
      alert('No se pudo transcribir la imagen con IA: ' + err.message);
    } finally {
      setIsScanning(false);
    }
  };

  // Captura directa de foto para la receta (con edición opcional)
  const handleCapturePhoto = async () => {
    try {
      const photoDataUrl = await takeOrPickPhoto();
      if (photoDataUrl) {
        setImageUrl(photoDataUrl);
      }
    } catch (err) {
      console.error('Error al capturar foto:', err);
    }
  };

  const handleOpenCropper = () => {
    if (imageUrl) {
      setPendingCropImage(imageUrl);
      setIsCropperOpen(true);
    }
  };

  const handleConfirmCroppedPhoto = (croppedBase64: string) => {
    setImageUrl(croppedBase64);
    setIsCropperOpen(false);
    setPendingCropImage(null);
  };

  // Si viene con ?mode=scan en query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'scan' && !isEditing) {
      handleScanWithAI();
    }
  }, [location.search, isEditing]);

  // Manejadores de listas de ingredientes
  const addPortionGroup = () => {
    setIngredientLists(prev => [
      ...prev,
      {
        portionName: `Grupo ${prev.length + 1}`,
        items: [{ name: '', amount: '', unit: 'g' }]
      }
    ]);
  };

  const removePortionGroup = (listIdx: number) => {
    if (ingredientLists.length <= 1) return;
    setIngredientLists(prev => prev.filter((_, idx) => idx !== listIdx));
  };

  const updatePortionName = (listIdx: number, newName: string) => {
    setIngredientLists(prev => {
      const copy = [...prev];
      copy[listIdx].portionName = newName;
      return copy;
    });
  };

  const addIngredientItem = (listIdx: number) => {
    setIngredientLists(prev => {
      const copy = [...prev];
      copy[listIdx].items.push({ name: '', amount: '', unit: 'g' });
      return copy;
    });
  };

  const removeIngredientItem = (listIdx: number, itemIdx: number) => {
    setIngredientLists(prev => {
      const copy = [...prev];
      copy[listIdx].items = copy[listIdx].items.filter((_, idx) => idx !== itemIdx);
      return copy;
    });
  };

  const updateIngredientItem = (
    listIdx: number,
    itemIdx: number,
    field: 'name' | 'amount' | 'unit',
    value: string
  ) => {
    setIngredientLists(prev => {
      const copy = [...prev];
      copy[listIdx].items[itemIdx] = {
        ...copy[listIdx].items[itemIdx],
        [field]: value
      };
      return copy;
    });
  };

  // Manejadores de instrucciones con Reordenamiento Drag & Drop
  const [draggedStepIdx, setDraggedStepIdx] = useState<number | null>(null);
  const touchStartY = React.useRef<number | null>(null);
  const touchActiveIdx = React.useRef<number | null>(null);

  const moveInstructionStep = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= instructions.length || fromIdx === toIdx) return;
    setInstructions(prev => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const handleStepDragStart = (e: React.DragEvent, index: number) => {
    setDraggedStepIdx(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleStepDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedStepIdx === null || draggedStepIdx === index) return;
    moveInstructionStep(draggedStepIdx, index);
    setDraggedStepIdx(index);
  };

  const handleStepDragEnd = () => {
    setDraggedStepIdx(null);
  };

  const handleTouchStart = (idx: number, e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchActiveIdx.current = idx;
    setDraggedStepIdx(idx);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchActiveIdx.current === null) return;
    const currentY = e.touches[0].clientY;
    const el = document.elementFromPoint(e.touches[0].clientX, currentY);
    const stepEl = el?.closest('[data-step-index]');
    if (stepEl) {
      const targetIdx = parseInt(stepEl.getAttribute('data-step-index') || '-1', 10);
      if (targetIdx >= 0 && targetIdx !== touchActiveIdx.current) {
        moveInstructionStep(touchActiveIdx.current, targetIdx);
        touchActiveIdx.current = targetIdx;
        setDraggedStepIdx(targetIdx);
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartY.current = null;
    touchActiveIdx.current = null;
    setDraggedStepIdx(null);
  };

  const addInstructionStep = () => {
    setInstructions(prev => [...prev, '']);
  };

  const updateInstructionStep = (idx: number, text: string) => {
    setInstructions(prev => {
      const copy = [...prev];
      copy[idx] = text;
      return copy;
    });
  };

  const removeInstructionStep = (idx: number) => {
    if (instructions.length <= 1) return;
    setInstructions(prev => prev.filter((_, i) => i !== idx));
  };

  // Cancelar con confirmación de borrador
  const handleCancelClick = () => {
    const hasData = title.trim() || instructions.some(i => i.trim()) || ingredientLists.some(g => g.items.some(it => it.name.trim()));
    if (hasData && !isEditing) {
      setShowExitModal(true);
    } else {
      history.push(id ? `/receta/${id}` : '/');
    }
  };

  const handleSaveAsDraft = () => {
    const payload: Partial<Recipe> = {
      id: id || `draft-${Date.now()}`,
      title: title.trim() || 'Borrador sin título',
      imageUrl,
      prepTime,
      servings,
      budget,
      difficulty,
      rating,
      category,
      isPublic: false,
      isDraft: true,
      sourceUrl,
      ingredientLists: ingredientLists.map(list => ({
        portionName: list.portionName,
        items: list.items.map(it => ({
          name: it.name,
          amount: it.amount ? `${it.amount} ${it.unit || ''}`.trim() : (it.unit || '')
        }))
      })),
      instructions: instructions.filter(i => i.trim()),
      chefNotes,
      userId: currentUser.uid,
      authorId: currentUser.uid,
      authorName: currentUser.displayName,
      authorPhotoURL: currentUser.photoURL
    };

    recipeRepository.saveDraft(payload);
    setShowExitModal(false);
    history.push('/recetas');
  };

  // Guardar receta final
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const isValid = validateRecipeTitle(title);
    if (!isValid) {
      setErrorMessage('El título de la receta es obligatorio y no puede estar vacío');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsSaving(true);

    try {
      const formattedLists: IngredientList[] = ingredientLists.map(list => ({
        portionName: list.portionName,
        items: list.items
          .filter(it => it.name.trim() !== '')
          .map(it => ({
            name: it.name.trim(),
            amount: it.amount ? `${it.amount} ${it.unit || ''}`.trim() : (it.unit || '')
          }))
      }));

      const cleanInstructions = instructions.filter(i => i.trim() !== '');

      const payload: Partial<Recipe> = {
        title: title.trim(),
        imageUrl: imageUrl.trim(),
        difficulty,
        rating,
        prepTime,
        servings,
        budget,
        category,
        isPublic,
        isDraft: false,
        sourceUrl: sourceUrl.trim(),
        ingredientLists: formattedLists,
        instructions: cleanInstructions.length > 0 ? cleanInstructions : ['Seguir pasos tradicionales.'],
        chefNotes: chefNotes.trim(),
        userId: currentUser.uid,
        authorId: currentUser.uid,
        authorName: currentUser.displayName,
        authorPhotoURL: currentUser.photoURL
      };

      if (isEditing && id) {
        payload.id = id;
      }

      const saved = await recipeRepository.save(payload);
      history.push(`/receta/${saved.id}`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al guardar la receta');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="app-container" style={{ paddingBottom: '160px' }}>
      <main className="main-content">
        {/* Cabecera limpia: Título únicamente */}
        <div style={{ padding: '1.2rem 0 1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
            {isEditing ? 'Editar Receta' : 'Crear Receta'}
          </h2>
        </div>

        {/* Banner de escaneo con IA si no es edición */}
        {!isEditing && (
          <div
            style={{
              padding: '14px 18px',
              borderRadius: '16px',
              background: 'rgba(229, 169, 59, 0.1)',
              border: '1px dashed var(--color-primary, #e5a93b)',
              marginBottom: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>✨ ¿Tienes una foto de la receta?</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>
                Gemini Vision transcribirá ingredientes y preparación automáticamente.
              </div>
            </div>
            <button
              type="button"
              disabled={isScanning}
              onClick={handleScanWithAI}
              style={{
                padding: '8px 16px',
                borderRadius: '12px',
                border: 'none',
                background: 'var(--color-primary, #e5a93b)',
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {isScanning ? 'Escaneando...' : 'Escanear con IA'}
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="error-alert" style={{ marginBottom: '1.5rem' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Tarjeta 1: Información Básica */}
          <section className="form-card">
            <h3 className="form-card-title">Información Básica</h3>

            <div className="form-group">
              <label className="form-label required">Título de la receta</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ej: Pasta Carbonara Tradicional"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Foto y Cámara */}
            <div className="form-group">
              <label className="form-label">Foto de la receta</label>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://ejemplo.com/foto.jpg o saca una foto"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn-outline"
                  onClick={handleCapturePhoto}
                  title="Tomar foto con cámara o galería"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.65rem 0.9rem' }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                  <span>Cámara</span>
                </button>
              </div>

              {imageUrl && (
                <div style={{ marginTop: '0.75rem', position: 'relative', display: 'inline-block' }}>
                  <img
                    src={imageUrl}
                    alt="Previsualización"
                    style={{ maxHeight: '190px', borderRadius: '14px', objectFit: 'cover', display: 'block' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '8px',
                      right: '8px',
                      display: 'flex',
                      gap: '6px'
                    }}
                  >
                    <button
                      type="button"
                      onClick={handleOpenCropper}
                      style={{
                        background: 'rgba(0,0,0,0.75)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '5px 10px',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                      title="Recortar o ajustar proporciones"
                    >
                      ✂️ Recortar
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      style={{
                        background: 'rgba(239, 68, 68, 0.85)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '5px 10px',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                      }}
                      title="Eliminar foto"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Categoría & Presupuesto */}
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Categoría</label>
                <div className="custom-select-wrapper">
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <span className="custom-select-arrow">▼</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Presupuesto</label>
                <div className="custom-select-wrapper">
                  <select
                    className="form-select"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value as BudgetLevel)}
                  >
                    {BUDGETS.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                  <span className="custom-select-arrow">▼</span>
                </div>
              </div>
            </div>

            {/* Tiempo y Porciones */}
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Tiempo de Preparación</label>
                <DigitalClockPicker
                  value={prepTime}
                  onChange={setPrepTime}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Porciones</label>
                <PortionStepper
                  value={servings}
                  onChange={setServings}
                  min={1}
                  max={50}
                />
              </div>
            </div>

            {/* Dificultad y Privacidad */}
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Dificultad ({difficulty}/5)</label>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '6px' }}>
                  {[1, 2, 3, 4, 5].map(lvl => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '10px',
                        border: lvl === difficulty ? '2px solid var(--color-primary, #e5a93b)' : '1px solid rgba(150,150,150,0.3)',
                        background: lvl <= difficulty ? 'rgba(229, 169, 59, 0.15)' : 'transparent',
                        color: 'inherit',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                      }}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggle Privacidad */}
              <div className="form-group">
                <label className="form-label">Visibilidad de la Receta</label>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    background: 'rgba(150,150,150,0.06)',
                    border: '1px solid rgba(150,150,150,0.2)',
                    marginTop: '6px'
                  }}
                >
                  <input
                    type="checkbox"
                    id="privacy-toggle"
                    checked={isPublic}
                    onChange={e => setIsPublic(e.target.checked)}
                    style={{ width: '20px', height: '20px', accentColor: 'var(--color-primary, #e5a93b)', cursor: 'pointer' }}
                  />
                  <label htmlFor="privacy-toggle" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
                    {isPublic ? '🌐 Pública (visible en la comunidad)' : '🔒 Privada (solo tú la ves)'}
                  </label>
                </div>
              </div>
            </div>

            {/* Enlace de Fuente Externa */}
            <div className="form-group" style={{ marginTop: '8px' }}>
              <label className="form-label">Enlace a la fuente original (opcional)</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://ejemplo.com/receta-original"
                value={sourceUrl}
                onChange={e => setSourceUrl(e.target.value)}
              />
            </div>
          </section>

          {/* Tarjeta 2: Ingredientes */}
          <section className="form-card">
            <div className="form-card-header">
              <h3 className="form-card-title">Ingredientes</h3>
              <button
                type="button"
                className="btn-outline"
                onClick={addPortionGroup}
                style={{ fontSize: '0.82rem', padding: '0.35rem 0.65rem' }}
              >
                + Añadir grupo
              </button>
            </div>

            {ingredientLists.map((list, listIdx) => (
              <div key={listIdx} style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    value={list.portionName}
                    onChange={(e) => updatePortionName(listIdx, e.target.value)}
                    placeholder="Nombre del grupo (ej: Para la salsa)"
                    style={{ fontWeight: 600, fontSize: '0.9rem' }}
                  />
                  {ingredientLists.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePortionGroup(listIdx)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.4rem' }}
                      title="Eliminar grupo"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {list.items.map((item, itemIdx) => (
                    <div key={itemIdx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Nombre ingrediente"
                        value={item.name}
                        onChange={(e) => updateIngredientItem(listIdx, itemIdx, 'name', e.target.value)}
                        style={{ flex: 3 }}
                      />
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Cant."
                        value={item.amount}
                        onChange={(e) => updateIngredientItem(listIdx, itemIdx, 'amount', e.target.value)}
                        style={{ flex: 1 }}
                      />
                      <div className="custom-select-wrapper" style={{ flex: 1.5 }}>
                        <select
                          className="form-select"
                          value={item.unit}
                          onChange={(e) => updateIngredientItem(listIdx, itemIdx, 'unit', e.target.value)}
                        >
                          {UNIT_OPTIONS.map(u => (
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
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addIngredientItem(listIdx)}
                  style={{
                    marginTop: '8px',
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary, #e5a93b)',
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  + Agregar ingrediente
                </button>
              </div>
            ))}
          </section>

          {/* Tarjeta 3: Instrucciones */}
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

            <p style={{ fontSize: '0.8rem', opacity: 0.7, margin: '0 0 12px' }}>
              💡 Puedes arrastrar desde el icono <strong style={{ color: 'var(--color-primary, #e5a93b)' }}>⋮⋮</strong> para reordenar los pasos a tu gusto.
            </p>

            {instructions.map((step, idx) => (
              <div
                key={idx}
                data-step-index={idx}
                draggable
                onDragStart={(e) => handleStepDragStart(e, idx)}
                onDragOver={(e) => handleStepDragOver(e, idx)}
                onDragEnd={handleStepDragEnd}
                style={{
                  display: 'flex',
                  gap: '0.65rem',
                  marginBottom: '0.85rem',
                  alignItems: 'flex-start',
                  padding: '8px 10px',
                  borderRadius: '16px',
                  background: draggedStepIdx === idx ? 'rgba(229, 169, 59, 0.15)' : 'rgba(150, 150, 150, 0.04)',
                  border: draggedStepIdx === idx ? '1.5px dashed var(--color-primary, #e5a93b)' : '1px solid transparent',
                  transition: 'background 0.2s, border 0.2s'
                }}
              >
                {/* Asa táctil y de arrastre */}
                <div
                  onTouchStart={(e) => handleTouchStart(idx, e)}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  style={{
                    cursor: 'grab',
                    padding: '6px 4px',
                    marginTop: '4px',
                    touchAction: 'none',
                    color: 'var(--color-primary, #e5a93b)',
                    fontSize: '1.25rem',
                    userSelect: 'none',
                    lineHeight: 1
                  }}
                  title="Arrastra para reordenar este paso"
                >
                  ⋮⋮
                </div>

                <span className="step-badge" style={{ marginTop: '0.5rem', flexShrink: 0 }}>
                  {idx + 1}
                </span>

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
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '0.5rem',
                      marginTop: '0.5rem'
                    }}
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
              style={{ minHeight: '100px' }}
            />
          </section>

          {/* Botones inferiores exclusivamente (Cancelar y Guardar) */}
          <div className="form-bottom-actions-bar">
            <button
              type="button"
              className="btn-outline"
              onClick={handleCancelClick}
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
              {isSaving ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Guardar Receta')}
            </button>
          </div>
        </form>
      </main>

      {/* Modal de salida: Guardar borrador o descartar */}
      {showExitModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            zIndex: 1500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setShowExitModal(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'var(--color-surface, #fff)',
              color: 'var(--color-text, #1e293b)',
              borderRadius: '24px',
              padding: '24px',
              maxWidth: '380px',
              width: '100%',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>💾</div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>¿Guardar como borrador?</h3>
            <p style={{ margin: '0 0 20px', fontSize: '0.85rem', opacity: 0.8 }}>
              Tienes cambios sin publicar. Puedes guardar este borrador para continuarlo más tarde.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                onClick={handleSaveAsDraft}
                style={{
                  padding: '12px',
                  borderRadius: '12px',
                  background: 'var(--color-primary, #e5a93b)',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Guardar como Borrador
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitModal(false);
                  history.push('/');
                }}
                style={{
                  padding: '10px',
                  borderRadius: '12px',
                  background: 'none',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#ef4444',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Descartar Cambios
              </button>
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                style={{
                  padding: '8px',
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  opacity: 0.6,
                  cursor: 'pointer'
                }}
              >
                Continuar Editando
              </button>
            </div>
          </div>
        </div>
      )}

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
