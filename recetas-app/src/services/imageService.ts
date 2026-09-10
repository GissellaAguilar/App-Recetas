import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

/**
 * Comprime una imagen en el navegador/cliente usando Canvas
 * Ajusta a ancho/alto máximo de 1280px con calidad 80% (JPEG o WebP)
 */
export async function compressImage(dataUrlOrBlobUrl: string, maxWidth = 1280, maxHeight = 1280, quality = 0.8): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        resolve(dataUrlOrBlobUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
      resolve(compressedDataUrl);
    };

    img.onerror = (err) => {
      console.error('Error al comprimir imagen:', err);
      resolve(dataUrlOrBlobUrl);
    };

    img.src = dataUrlOrBlobUrl;
  });
}

/**
 * Invoca la cámara o selector de fotos mediante Capacitor Camera con opción de recorte nativo
 * Funciona de forma unificada en Android, iOS y Web (con PWA Elements)
 */
export async function takeOrPickPhoto(): Promise<string | null> {
  try {
    const photo = await Camera.getPhoto({
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt, // Pregunta entre Tomar Foto o Galería
      quality: 85,
      width: 1280,
      height: 1280,
      allowEditing: true, // Habilita recorte/edición en cámara y galería nativa (Item 7)
      promptLabelHeader: 'Foto de la Receta',
      promptLabelPhoto: 'Elegir de la galería',
      promptLabelPicture: 'Tomar foto con la cámara',
      promptLabelCancel: 'Cancelar'
    });

    if (photo.dataUrl) {
      return await compressImage(photo.dataUrl, 1280, 1280, 0.85);
    }
    return null;
  } catch (err: any) {
    if (err.message && (err.message.includes('cancelled') || err.message.includes('User cancelled'))) {
      return null;
    }
    console.warn('Cámara nativa no disponible o cancelada, intentando selector web estándar:', err);
    return pickImageWeb();
  }
}

/**
 * Selector web alternativo estándar por si Capacitor Camera se cancela o falla
 */
export function pickImageWeb(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e: any) => {
      const file = e.target?.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = async (event) => {
        const result = event.target?.result as string;
        if (result) {
          const compressed = await compressImage(result, 1280, 1280, 0.85);
          resolve(compressed);
        } else {
          resolve(null);
        }
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    };
    input.click();
  });
}
