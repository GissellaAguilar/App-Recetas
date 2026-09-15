# Recetas Perfectas v2: Documento de Diseño Consensuado

## 1\. Contexto y Problema Raíz

* **¿Qué problema resuelve?** La evolución de "Recetas Perfectas" desde un recetario personal hacia una plataforma culinaria comunitaria e interactiva para iOS, Android y Web. Permite a los usuarios conectarse mediante autenticación, descubrir y seguir perfiles de otros cocineros, compartir recetas, interactuar con rankings comunitarios, transcribir recetas físicas manuscritas o impresas mediante fotos con IA, generar listas de compra dinámicas y disfrutar de una experiencia visual nativa adaptada a las safe areas y temas personalizados del sistema.  
* **Criterio de Éxito / Resultado esperado:** Implementar las 19 nuevas características bajo una arquitectura modular y reactiva sobre Ionic 8 \+ React 19 \+ Capacitor, manteniendo un costo $0 estricto en Firebase Spark Plan y Google AI Studio (Gemini 1.5/2.0 Flash), con experiencia táctil fluida, navegación ergonómica y alta resiliencia offline.

---

## 2\. Enfoque Seleccionado y Justificación

* **Decisión:** **Arquitectura Client-First Modular Progresiva (Spark Plan / Costo $0)** que combina Firebase (Auth, Firestore y Storage) con llamadas directas del cliente a la API multimodal de Gemini para OCR/transcripción, y plugins nativos de Capacitor para hardware, cámara e impresión/compartir.  
* **Justificación:** Garantiza un costo operativo de $0.00 absoluto (sin riesgo de facturación en tarjeta de crédito), centraliza la lógica en TypeScript dentro del mismo repositorio de React, y permite una entrega controlada en 3 bloques independientes sin romper la funcionalidad previa de la aplicación.  
* **Trade-offs Aceptados:**  
  - La clave de API de Gemini se restringe por cuota y permisos en la consola de Google Cloud / AI Studio al operar desde el cliente.  
  - La agregación de ratings, listas de compra y filtros con conjunción `AND` se procesa reactivamente en la memoria del dispositivo para no saturar las cuotas diarias de lectura de Firestore.

---

## 3\. Delimitación del Alcance

### ✅ Dentro del Alcance (In-Scope / v2)

1. **Ergonomía UI & Navegación:**  
   - Corrección de resaltado azul (`-webkit-tap-highlight-color: transparent`).  
   - Nueva barra de navegación inferior fija de 4 botones: \[Inicio / Logo minimalista\], \[Recetas: Mis Recetas / Guardadas\], \[Agregar Receta (+)\], \[Configuración\].  
   - Adaptación estricta a *Safe Areas* (`env(safe-area-inset-bottom)`) para evitar colisiones con botones del sistema en Android.  
   - Home depurado centrado en recetas destacadas.  
2. **Onboarding & Cuentas de Usuario:**  
   - Firebase Auth (Google Sign-In y Email/Contraseña).  
   - Mini tutorial inspirador en carrusel con frase de bienvenida para nuevos usuarios.  
   - Perfil de usuario con configuración de privacidad global y por receta.  
3. **Ecosistema Social Comunitario en Firestore:**  
   - Visualización de autor en tarjetas y vista de detalle de recetas.  
   - Sistema para seguir/dejar de seguir perfiles de otros cocineros.  
   - Pestaña de "Recetas Guardadas" para almacenar creaciones de terceros con contador público de guardados (`savedCount`).  
   - Sistema de calificación comunitaria por estrellas (1 a 5\) con promedio atómico recalculado (`ratingAverage`).  
4. **Búsqueda y Experiencia de Receta:**  
   - Buscador con selector de ámbitos: *Todas (Prioridad)*, *Mis Recetas*, *Recetas Guardadas*, *Perfiles*, *Recetas de otros*.  
   - Hoja modal inferior (*Bottom Sheet*) desplegable con todos los filtros combinados.  
   - Truncado de instrucciones largas con botón "Ver más..." / "Ver menos" (sin scroll interno molesto).  
   - Campo opcional de enlace a la fuente original de la receta.  
   - Guardado de borrador con diálogo de confirmación al salir de la creación.  
5. **Herramientas Culinarias Avanzadas:**  
   - Transcripción inteligente de recetas manuscritas o impresas mediante foto procesada por Gemini API con retorno en JSON estructurado.  
   - Generación de Lista de Compras interactiva con casillas de verificación para marcar en el supermercado.  
   - Exportación multicanal: compartir a WhatsApp con texto formateado y emojis, exportar a PDF / imprimir, y compartir como imagen/tarjeta gráfica.

### ⛔ Fuera de Alcance (Anti-Scope / Descartado)

- ❌ Chat o mensajería interna entre usuarios (se utiliza WhatsApp y herramientas nativas del teléfono).  
- ❌ Algoritmos complejos de machine learning para feed algorítmico o recomendaciones automatizadas.  
- ❌ Notificaciones push en segundo plano para nuevos seguidores.  
- ❌ Servidores backend dedicados o bases de datos de pago (Cloud SQL, plan Blaze).

---

## 4\. Especificación Detallada (Co-Diseñada por Secciones)

### 4.1. Navegación, Safe Areas y Estilo Táctil

* **Safe Area Navbar:**  
  .custom-bottom-navbar {  
  &nbsp;&nbsp;padding-bottom: max(12px, env(safe-area-inset-bottom));  
  &nbsp;&nbsp;min-height: calc(56px \+ env(safe-area-inset-bottom));  
  }  
* **Estilo Táctil Global:** Eliminación de selección azul con `-webkit-tap-highlight-color: transparent` y restricción de `user-select` únicamente a campos de formulario interactivos.  
* **Estructura de la Navbar:**  
  - `Home`: Icono minimalista que conduce a la cabecera limpia, buscador y recetas destacadas.  
  - `Recetas`: Selector superior con dos pestañas (*Mis Recetas* y *Recetas Guardadas*).  
  - `Agregar Receta`: Botón circular central `(+)` con opciones para creación manual o escaneo por foto.  
  - `Configuración`: Panel con gestión de seguidos/seguidores, privacidad del perfil, selector de temas y cierre de sesión.

### 4.2. Autenticación, Perfiles y Red Social en Firestore

* **Colección `users/{uid}`:**  
  export interface UserProfile {  
  &nbsp;&nbsp;uid: string;  
  &nbsp;&nbsp;displayName: string;  
  &nbsp;&nbsp;email: string;  
  &nbsp;&nbsp;photoURL?: string;  
  &nbsp;&nbsp;bio?: string;  
  &nbsp;&nbsp;isProfilePrivate: boolean;  
  &nbsp;&nbsp;followersCount: number;  
  &nbsp;&nbsp;followingCount: number;  
  &nbsp;&nbsp;createdAt: string;  
  }  
* **Entidad `Recipe` Actualizada:**  
  export interface Recipe {  
  &nbsp;&nbsp;id?: string;  
  &nbsp;&nbsp;authorId: string;  
  &nbsp;&nbsp;authorName: string;  
  &nbsp;&nbsp;authorPhotoURL?: string;  
  &nbsp;&nbsp;isPublic: boolean;  
  &nbsp;&nbsp;isDraft?: boolean;  
  &nbsp;&nbsp;title: string;  
  &nbsp;&nbsp;imageUrl?: string;  
  &nbsp;&nbsp;imageStoragePath?: string;  
  &nbsp;&nbsp;sourceUrl?: string;  
  &nbsp;&nbsp;prepTime?: string;  
  &nbsp;&nbsp;servings?: string;  
  &nbsp;&nbsp;budget?: 'Bajo' | 'Medio' | 'Alto';  
  &nbsp;&nbsp;difficulty?: number;  
  &nbsp;&nbsp;category: 'Vegetariano' | 'Vegano' | 'Carnes' | 'Repostería' | 'Cócteles' | 'Otro';  
  &nbsp;&nbsp;tags: string\[\];  
  &nbsp;&nbsp;views: number;  
  &nbsp;&nbsp;savedCount: number;  
  &nbsp;&nbsp;ratingAverage: number;  
  &nbsp;&nbsp;ratingsCount: number;  
  &nbsp;&nbsp;ingredientLists: Array\<{  
  &nbsp;&nbsp;&nbsp;&nbsp;portionName: string;  
  &nbsp;&nbsp;&nbsp;&nbsp;items: Array\<{ name: string; amount: string; }\>;  
  &nbsp;&nbsp;}\>;  
  &nbsp;&nbsp;instructions: string\[\];  
  &nbsp;&nbsp;chefNotes?: string;  
  &nbsp;&nbsp;createdAt: string;  
  &nbsp;&nbsp;updatedAt: string;  
  }  
* **Dinámica Social:** Subcolecciones `users/{uid}/following`, `users/{uid}/followers`, `users/{uid}/savedRecipes/{recipeId}` y `recipes/{recipeId}/ratings/{raterUid}` con control atómico de conteos e índices.

### 4.3. Búsqueda con Ámbitos, Modal de Filtros y Experiencia de Receta

* **Motor de Búsqueda con Prioridad:** Si no se filtra por un ámbito específico, el buscador entrega resultados segmentados por: 1\) Mis Recetas, 2\) Recetas Guardadas, 3\) Perfiles, 4\) Recetas comunitarias públicas.  
* **Modal Inferior de Filtros (*Bottom Sheet*):** Despliega todas las opciones juntas: categorías, dificultad (1 a 5), presupuesto (Bajo/Medio/Alto), tiempo de preparación (\<30m, 30-60m, \>60m) y calificación por estrellas.  
* **Instrucciones Ergonómicas:** Truncado con CSS `line-clamp: 3` y control interactivo *"Ver más..."* / *"Ver menos"* sin barras de scroll internas.  
* **Borrador Seguro:** Interceptación de salida en el formulario mediante `IonAlert` con opciones de *"Guardar Borrador"*, *"Descartar Cambios"* o *"Seguir Editando"*.

### 4.4. Herramientas Culinarias Avanzadas

* **Lista de Compras Dinámica:** Modal interactivo generado a partir de `ingredientLists`, con casillas de verificación para marcar compras en el supermercado, posibilidad de añadir artículos libres y persistencia en almacenamiento local.  
* **Exportación Multicanal:**  
  - WhatsApp: Formato de texto estilizado con viñetas y emojis.  
  - PDF / Impresión: Hoja de estilos limpia sin elementos de UI con llamada a `window.print()` / API nativa.  
  - Tarjeta Gráfica: Renderizado visual de imagen de la receta para compartir en redes.  
* **Transcripción de Foto con IA (Gemini Vision):** Captura fotográfica mediante `@capacitor/camera` enviada a Gemini 1.5/2.0 Flash con esquema JSON forzado (`responseSchema`), autocompletando de forma instantánea el formulario de la receta para revisión del usuario.

---

## 5\. Puntos Críticos y Mitigaciones

| Riesgo / Punto Ciego | Mitigación Acordada |
| :---- | :---- |
| **Riesgo de cobros en tarjeta por servicios Cloud** | Adopción estricta de **Firebase Spark Plan** y **Google AI Studio Free Tier**, haciendo imposible cualquier cobro ($0.00 garantizado sin tarjeta). |
| **Exposición de API Key de Gemini en el cliente** | Restricción estricta de la clave en Google Cloud Console únicamente a la `Generative Language API` con cuotas máximas diarias de control. |
| **Saturación de cuotas de lectura en Firestore (50k/día)** | Paginación estricta de 10 a 15 recetas (`limit(15)`) en explorador y perfiles públicos, con caché local activa. |
| **Colisión de navbar con botones del sistema en Android** | Aplicación universal de `env(safe-area-inset-bottom)` con márgenes dinámicos en el contenedor de la barra fija. |
| **Letra ilegible o fotos borrosas en el escaneo OCR** | El modelo rellena los campos que reconozca con certeza y sitúa al usuario directamente en el formulario para ajustes manuales antes de guardar. |

---

*Estado: **APROBADO** por el usuario. Especificación lista para el Plan de Implementación.*

&nbsp;