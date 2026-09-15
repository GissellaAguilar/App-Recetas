import type { Recipe } from '../types/recipe';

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
   * Abre WhatsApp con el texto preparado o usa Web Share API si es compatible
   */
  async shareRecipe(recipe: Recipe): Promise<void> {
    const text = this.generateWhatsAppText(recipe);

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
   * Activa el diálogo de impresión/guardado en PDF del navegador
   */
  triggerPdfPrint(): void {
    window.print();
  },

  /**
   * Genera una tarjeta de receta visual en formato PNG mediante Canvas
   */
  async generateRecipeCardImage(recipe: Recipe): Promise<string> {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350; // Proporción 4:5 vertical para redes sociales
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Fondo degradado elegante
    const grad = ctx.createLinearGradient(0, 0, 0, 1350);
    grad.addColorStop(0, '#1a1f2c');
    grad.addColorStop(1, '#0e1117');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    // Borde decorativo
    ctx.strokeStyle = '#e5a93b';
    ctx.lineWidth = 6;
    ctx.strokeRect(30, 30, 1020, 1290);

    // Cabecera de la App
    ctx.fillStyle = '#e5a93b';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RECETAS PERFECTAS ✦ EDICIÓN CHEF', 540, 90);

    // Título de la receta
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';

    // Cortar título largo si excede
    let displayTitle = recipe.title;
    if (displayTitle.length > 35) {
      displayTitle = displayTitle.substring(0, 32) + '...';
    }
    ctx.fillText(displayTitle, 540, 170);

    // Metadatos (Tiempo, Porciones, Categoría)
    ctx.fillStyle = '#94a3b8';
    ctx.font = '26px sans-serif';
    ctx.fillText(
      `⏱ ${recipe.prepTime}   •   👥 ${recipe.servings} porciones   •   🏷 ${recipe.category}`,
      540,
      225
    );

    // Intentar dibujar imagen de la receta si existe
    let currentY = 270;
    if (recipe.imageUrl) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise((resolve) => {
          img.onload = () => resolve(null);
          img.onerror = () => resolve(null);
          img.src = recipe.imageUrl || '';
        });

        if (img.width > 0) {
          ctx.save();
          // Esquinas redondeadas para imagen
          ctx.beginPath();
          ctx.roundRect(140, currentY, 800, 420, 24);
          ctx.clip();
          ctx.drawImage(img, 140, currentY, 800, 420);
          ctx.restore();
          currentY += 450;
        }
      } catch {
        // Fallback sin imagen
        currentY += 20;
      }
    }

    // Sección Ingredientes Clave
    ctx.fillStyle = '#e5a93b';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('✦ Ingredientes Principales', 100, currentY + 30);
    currentY += 70;

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '24px sans-serif';
    let count = 0;
    for (const group of recipe.ingredientLists) {
      for (const it of group.items) {
        if (count < 8) {
          ctx.fillText(`• ${it.name} ${it.amount ? `(${it.amount})` : ''}`, 100, currentY);
          currentY += 36;
          count++;
        }
      }
    }

    // Pie de página con autor
    ctx.fillStyle = '#64748b';
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    const authorText = recipe.authorName ? `Por ${recipe.authorName}` : 'Receta de la comunidad';
    ctx.fillText(`${authorText} • Creado con App Recetas Perfectas`, 540, 1260);

    return canvas.toDataURL('image/png');
  }
};
