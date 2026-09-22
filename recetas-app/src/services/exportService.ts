import type { Recipe } from '../types/recipe';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';

export const exportService = {
  /**
   * Genera texto con formato legible y elegante para WhatsApp / Mensajería
   */
  generateWhatsAppText(recipe: Recipe): string {
    let text = `🍳 *${recipe.title.toUpperCase()}*\n`;
    text += `⏱ Tiempo: ${recipe.prepTime} | 👥 Porciones: ${recipe.servings} | 📂 ${recipe.category}\n`;
    if (recipe.authorName) {
      text += `👨‍🍳 Creada por: ${recipe.authorName}\n`;
    }
    text += `\n📋 *INGREDIENTES:*\n`;

    recipe.ingredientLists.forEach(group => {
      if (recipe.ingredientLists.length > 1 && group.portionName) {
        text += `\n*${group.portionName}*\n`;
      }
      group.items.forEach(it => {
        text += `• ${it.name}${it.amount ? ` (${it.amount})` : ''}\n`;
      });
    });

    text += `\n📝 *PREPARACIÓN:*\n`;
    recipe.instructions.forEach((inst, idx) => {
      text += `${idx + 1}. ${inst}\n`;
    });

    if (recipe.chefNotes) {
      text += `\n💡 *Consejo del Chef:* ${recipe.chefNotes}\n`;
    }

    if (recipe.sourceUrl) {
      text += `\n🔗 Más info: ${recipe.sourceUrl}\n`;
    }

    text += `\n_Compartido desde Recetas Perfectas_ ✨`;
    return text;
  },

  /**
   * Abre WhatsApp con el texto preparado o usa Capacitor Share en móviles
   */
  async shareRecipe(recipe: Recipe): Promise<void> {
    const text = this.generateWhatsAppText(recipe);

    if (Capacitor.isNativePlatform()) {
      try {
        await Share.share({
          title: recipe.title,
          text: text
        });
        return;
      } catch (err: any) {
        if (err.name === 'AbortError' || err.message?.includes('canceled') || err.message?.includes('cancelled')) return;
        console.warn('Error en Share nativo:', err);
      }
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: recipe.title,
          text: text
        });
        return;
      } catch (err: any) {
        if (err.name === 'AbortError') return;
      }
    }

    // Fallback directo a WhatsApp
    const encoded = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  },

  /**
   * Genera el HTML estructurado y elegante para la ficha técnica / documento imprimible
   */
  generateHtmlDocument(recipe: Recipe): string {
    const ingredientsHtml = recipe.ingredientLists
      .map(
        g => `
        <div style="margin-bottom: 12px;">
          ${recipe.ingredientLists.length > 1 && g.portionName ? `<div style="font-weight: bold; color: #C2410C; margin-bottom: 6px; font-size: 14px;">${g.portionName}</div>` : ''}
          <ul style="margin: 0; padding-left: 20px; line-height: 1.6; color: #334155; font-size: 14px;">
            ${g.items.map(it => `<li><strong>${it.name}</strong> ${it.amount ? `— <em>${it.amount}</em>` : ''}</li>`).join('')}
          </ul>
        </div>
      `
      )
      .join('');

    const instructionsHtml = recipe.instructions
      .map(
        (step, idx) => `
        <li style="margin-bottom: 10px; line-height: 1.5; color: #334155; font-size: 14px;">
          <span style="font-weight: bold; color: #C2410C; margin-right: 4px;">Paso ${idx + 1}:</span> ${step}
        </li>
      `
      )
      .join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${recipe.title} - Recetas Perfectas</title>
          <meta charset="utf-8">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              color: #1e293b;
              padding: 30px;
              max-width: 800px;
              margin: 0 auto;
              background: #fff;
            }
            .header {
              border-bottom: 2px solid #EADBCE;
              padding-bottom: 18px;
              margin-bottom: 24px;
            }
            .badge {
              display: inline-block;
              padding: 4px 10px;
              border-radius: 12px;
              background: #FAF6F0;
              border: 1px solid #EADBCE;
              font-size: 12px;
              color: #C2410C;
              font-weight: bold;
              margin-right: 8px;
            }
            @media print {
              body { padding: 0; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <span class="badge">RECETAS PERFECTAS</span>
            <span class="badge">${recipe.category}</span>
            <h1 style="font-size: 26px; margin: 10px 0 6px; color: #2D2424;">${recipe.title}</h1>
            <p style="margin: 0; color: #64748b; font-size: 13px;">
              ⏱ Tiempo: <strong>${recipe.prepTime}</strong> | 👥 Porciones: <strong>${recipe.servings}</strong>
              ${recipe.authorName ? ` | 👨‍🍳 Creada por: <strong>${recipe.authorName}</strong>` : ''}
            </p>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1.4fr; gap: 24px; margin-bottom: 24px;">
            <div>
              <h3 style="font-size: 16px; border-bottom: 1px solid #EADBCE; padding-bottom: 6px; color: #2D2424;">Ingredientes</h3>
              ${ingredientsHtml}
            </div>
            <div>
              <h3 style="font-size: 16px; border-bottom: 1px solid #EADBCE; padding-bottom: 6px; color: #2D2424;">Preparación</h3>
              <ol style="padding-left: 18px; margin: 0;">
                ${instructionsHtml}
              </ol>
            </div>
          </div>

          ${recipe.chefNotes ? `
            <div style="background: #FAF6F0; border: 1px solid #EADBCE; border-radius: 12px; padding: 14px 18px; margin-top: 20px;">
              <strong style="color: #C2410C; font-size: 13px;">💡 NOTAS DEL CHEF:</strong>
              <p style="margin: 4px 0 0; font-size: 13px; color: #475569;">${recipe.chefNotes}</p>
            </div>
          ` : ''}

          <div style="margin-top: 30px; text-align: center; border-top: 1px solid #EADBCE; padding-top: 14px; font-size: 12px; color: #94a3b8;">
            Recetas Perfectas ✦ Tu recetario y comunidad culinaria digital
          </div>
        </body>
      </html>
    `;
  },

  /**
   * Comparte el documento como archivo o lanza la impresión sin sobrescribir la app
   */
  async shareDocumentOrPrint(recipe: Recipe): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      const sanitizedTitle = recipe.title.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 30);
      const fileName = `ficha_${sanitizedTitle}.html`;
      const htmlContent = this.generateHtmlDocument(recipe);
      try {
        const saved = await Filesystem.writeFile({
          path: fileName,
          data: btoa(unescape(encodeURIComponent(htmlContent))),
          directory: Directory.Cache
        });

        await Share.share({
          title: `Ficha de Receta: ${recipe.title}`,
          text: `Ficha técnica de ${recipe.title} lista para imprimir o guardar.`,
          files: [saved.uri]
        });
        return;
      } catch (err: any) {
        if (err.name === 'AbortError' || err.message?.includes('cancel')) return;
        console.warn('Error compartiendo archivo nativo, usando texto:', err);
      }
      // Fallback a compartir texto
      await this.shareRecipe(recipe);
    } else {
      window.print();
    }
  },

  /**
   * Genera una tarjeta de receta visual con estética minimalista nude y tonos cálidos
   */
  async generateRecipeCardImage(recipe: Recipe): Promise<string> {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350; // Proporción 4:5 vertical ideal para móvil y redes
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Fondo degradado nude minimalista y elegante
    const grad = ctx.createLinearGradient(0, 0, 0, 1350);
    grad.addColorStop(0, '#FAF7F2'); // Crema suave
    grad.addColorStop(1, '#F3ECE4'); // Nude cálido
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    // Marco sutil terracota / nude
    ctx.strokeStyle = '#E8DDD0';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 1008, 1278);

    // Subtítulo superior
    ctx.fillStyle = '#C2410C';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RECETAS PERFECTAS ✦ EDICIÓN GOURMET', 540, 95);

    // Título de la receta
    ctx.fillStyle = '#2D2424';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';

    let displayTitle = recipe.title;
    if (displayTitle.length > 36) {
      displayTitle = displayTitle.substring(0, 33) + '...';
    }
    ctx.fillText(displayTitle, 540, 165);

    // Pill de Metadatos (Fondo blanco suave)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(140, 195, 800, 52, 26);
    ctx.fill();
    ctx.strokeStyle = '#E2D5C5';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#78675E';
    ctx.font = '500 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `⏱ ${recipe.prepTime}   •   👥 ${recipe.servings} porciones   •   🏷 ${recipe.category}`,
      540,
      229
    );

    // Foto de la receta o cuadro decorativo
    let currentY = 275;
    let hasImageDrawn = false;

    if (recipe.imageUrl) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise((resolve, reject) => {
          img.onload = () => resolve(null);
          img.onerror = () => reject(new Error('CORS or load error'));
          img.src = recipe.imageUrl || '';
        });

        if (img.width > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(120, currentY, 840, 440, 28);
          ctx.clip();
          ctx.drawImage(img, 120, currentY, 840, 440);
          ctx.restore();
          currentY += 465;
          hasImageDrawn = true;
        }
      } catch {
        hasImageDrawn = false;
      }
    }

    if (!hasImageDrawn) {
      ctx.fillStyle = '#EFE6DB';
      ctx.beginPath();
      ctx.roundRect(120, currentY, 840, 200, 24);
      ctx.fill();

      ctx.fillStyle = '#C2410C';
      ctx.font = 'bold 36px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🍳', 540, currentY + 90);
      ctx.fillStyle = '#5C4E48';
      ctx.font = '600 24px sans-serif';
      ctx.fillText('Receta destacada de la comunidad', 540, currentY + 135);
      currentY += 235;
    }

    // Sección Ingredientes Principales (Caja blanca)
    const ingredientsBoxHeight = 1200 - currentY;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(120, currentY, 840, ingredientsBoxHeight, 24);
    ctx.fill();
    ctx.strokeStyle = '#E8DDD0';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#C2410C';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('✦ Ingredientes Principales', 160, currentY + 45);

    ctx.fillStyle = '#3F3430';
    ctx.font = '22px sans-serif';
    let lineY = currentY + 90;
    let count = 0;

    for (const group of recipe.ingredientLists) {
      for (const it of group.items) {
        if (count < 6 && lineY < currentY + ingredientsBoxHeight - 30) {
          ctx.fillText(`• ${it.name} ${it.amount ? `(${it.amount})` : ''}`, 160, lineY);
          lineY += 42;
          count++;
        }
      }
    }

    // Pie de página
    ctx.fillStyle = '#8C7B70';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    const authorText = recipe.authorName ? `Creada por ${recipe.authorName}` : 'Receta de la comunidad';
    ctx.fillText(`${authorText} • Creado con App Recetas Perfectas ✨`, 540, 1270);

    return canvas.toDataURL('image/png');
  },

  /**
   * Comparte la tarjeta visual por WhatsApp, Redes o Apps del celular
   */
  async shareGraphicCard(dataUrl: string, title: string): Promise<{ success: boolean; message: string }> {
    const sanitizedTitle = title.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 25);
    const fileName = `tarjeta_${sanitizedTitle}.png`;
    const cleanBase64 = dataUrl.includes('base64,') ? dataUrl.split('base64,')[1] : dataUrl;

    if (Capacitor.isNativePlatform()) {
      try {
        const saved = await Filesystem.writeFile({
          path: fileName,
          data: cleanBase64,
          directory: Directory.Cache
        });

        await Share.share({
          title: `Receta: ${title}`,
          text: `¡Mira esta receta de ${title}!`,
          files: [saved.uri]
        });
        return { success: true, message: 'Tarjeta compartida' };
      } catch (err: any) {
        if (err.name === 'AbortError' || err.message?.includes('cancel')) {
          return { success: true, message: '' };
        }
        console.warn('Error en Share nativo:', err);
      }
    }

    if (navigator.share && navigator.canShare) {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `Receta: ${title}`,
            text: `¡Mira esta receta de ${title}!`
          });
          return { success: true, message: 'Tarjeta compartida' };
        }
      } catch (e: any) {
        if (e.name === 'AbortError') return { success: true, message: '' };
      }
    }

    // Fallback escritorio
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return { success: true, message: 'Descargando tarjeta...' };
  },

  /**
   * Guarda la tarjeta generada en el almacenamiento del dispositivo
   */
  async saveImageToDevice(dataUrl: string, title: string): Promise<{ success: boolean; message: string }> {
    const sanitizedTitle = title.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 25);
    const fileName = `Receta_${sanitizedTitle}_${Date.now()}.png`;
    const cleanBase64 = dataUrl.includes('base64,') ? dataUrl.split('base64,')[1] : dataUrl;

    if (Capacitor.isNativePlatform()) {
      try {
        await Filesystem.writeFile({
          path: fileName,
          data: cleanBase64,
          directory: Directory.Documents
        });
        return { success: true, message: '¡Tarjeta guardada en tus Documentos del celular! 📸' };
      } catch {
        try {
          await Filesystem.writeFile({
            path: fileName,
            data: cleanBase64,
            directory: Directory.Cache
          });
          return { success: true, message: '¡Tarjeta guardada con éxito en tu dispositivo! 📸' };
        } catch (err: any) {
          return { success: false, message: `No se pudo guardar: ${err.message || err}` };
        }
      }
    }

    // En navegador web
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return { success: true, message: '¡Tarjeta guardada en Descargas! 📸' };
  }
};
