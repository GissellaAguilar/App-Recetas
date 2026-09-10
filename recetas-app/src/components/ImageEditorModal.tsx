import React, { useState, useRef, useEffect } from 'react';

interface ImageEditorModalProps {
  isOpen: boolean;
  imageSrc: string;
  onConfirm: (editedDataUrl: string) => void;
  onCancel: () => void;
}

export const ImageEditorModal: React.FC<ImageEditorModalProps> = ({
  isOpen,
  imageSrc,
  onConfirm,
  onCancel
}) => {
  const [rotation, setRotation] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [aspectRatio, setAspectRatio] = useState<'square' | 'wide' | 'original'>('wide');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRotation(0);
      setZoom(1);
    }
  }, [isOpen, imageSrc]);

  if (!isOpen || !imageSrc) return null;

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleZoomChange = (delta: number) => {
    setZoom((prev) => Math.max(0.8, Math.min(2.5, +(prev + delta).toFixed(2))));
  };

  const handleSave = () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onConfirm(imageSrc);
        return;
      }

      // Dimensiones objetivo según recorte
      let targetW = 800;
      let targetH = 600; // Por defecto wide 4:3
      if (aspectRatio === 'square') {
        targetW = 800;
        targetH = 800;
      } else if (aspectRatio === 'original') {
        targetW = img.width;
        targetH = img.height;
      }

      canvas.width = targetW;
      canvas.height = targetH;

      ctx.save();
      // Trasladar al centro para rotar y escalar
      ctx.translate(targetW / 2, targetH / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(zoom, zoom);

      // Calcular proporción de llenado (cover)
      const scale = Math.max(targetW / img.width, targetH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;

      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      const result = canvas.toDataURL('image/jpeg', 0.85);
      onConfirm(result);
    };
    img.src = imageSrc;
  };

  return (
    <div className="theme-modal-backdrop" onClick={onCancel}>
      <div className="image-cropper-modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>
            Editar y Recortar Foto
          </h3>
          <button
            type="button"
            onClick={onCancel}
            style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            &times;
          </button>
        </div>

        {/* Visor de recorte */}
        <div
          className="cropper-preview-container"
          style={{
            aspectRatio: aspectRatio === 'square' ? '1 / 1' : '16 / 10',
            height: '240px'
          }}
        >
          <img
            src={imageSrc}
            alt="Edición"
            className="cropper-preview-img"
            style={{
              transform: `rotate(${rotation}deg) scale(${zoom})`
            }}
          />
        </div>

        {/* Controles de edición */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
          {/* Proporción de recorte */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Recorte:</span>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                type="button"
                className={`btn-outline ${aspectRatio === 'wide' ? 'active' : ''}`}
                style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }}
                onClick={() => setAspectRatio('wide')}
              >
                16:10 Panorámico
              </button>
              <button
                type="button"
                className={`btn-outline ${aspectRatio === 'square' ? 'active' : ''}`}
                style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }}
                onClick={() => setAspectRatio('square')}
              >
                1:1 Cuadrado
              </button>
            </div>
          </div>

          {/* Rotación y Zoom */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Ajustes:</span>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button
                type="button"
                className="btn-outline"
                onClick={handleRotate}
                style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}
                title="Rotar 90 grados"
              >
                ↺ Rotar ({rotation}°)
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => handleZoomChange(-0.15)}
                style={{ fontSize: '0.9rem', padding: '0.35rem 0.6rem' }}
                title="Alejar"
              >
                −
              </button>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, minWidth: '40px', textAlign: 'center' }}>
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                className="btn-outline"
                onClick={() => handleZoomChange(0.15)}
                style={{ fontSize: '0.9rem', padding: '0.35rem 0.6rem' }}
                title="Acercar"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Botones de acción */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button type="button" className="btn-outline" onClick={onCancel}>
            Descartar
          </button>
          <button type="button" className="btn-primary" onClick={handleSave}>
            Aplicar y Usar Foto
          </button>
        </div>

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
};
