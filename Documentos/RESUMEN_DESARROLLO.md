# Resumen del Desarrollo: Aplicación "Recetas Perfectas" (Android, iOS y Web)

---

## 1. Visión General del Proyecto
**Recetas Perfectas** es un recetario culinario digital interactivo y multiplataforma diseñado para funcionar en dispositivos móviles (**Android e iOS**) y en el **navegador web**. Permite a los usuarios explorar, buscar, filtrar por categorías y dificultad, gestionar favoritos en tiempo real, personalizar temas visuales y crear/editar recetas completas con captura de fotos, ingredientes estructurados e instrucciones dinámicas.

---

## 2. Stack Tecnológico y Arquitectura

| Capa / Módulo | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Framework Frontend** | React 19 + TypeScript + Vite | Desarrollo modular, tipado estricto y recarga ultrarrápida en desarrollo. |
| **Componentes UI** | Ionic 8 (`@ionic/react`) + CSS Custom | Componentes móviles, navegación fluida y diseño adaptativo. |
| **Runtime Nativo** | Capacitor 8 (`@capacitor/core`, `@capacitor/cli`) | Empaquetado y puente nativo para Android e iOS. |
| **Plataformas Nativas** | Android (`@capacitor/android`) e iOS (`@capacitor/ios`) | Proyectos nativos listos con permisos en `AndroidManifest.xml` e `Info.plist`. |
| **Cámara y Multimedia** | `@capacitor/camera` + `@ionic/pwa-elements` | Captura y selección de fotos unificada en móvil y web con compresión automática en cliente (máx 1280px al 80%). |
| **Persistencia** | Híbrida / Offline-First (`localStorage` + Firebase SDK) | Funciona al 100% sin conexión localmente y admite sincronización opcional con Cloud Firestore, Storage y Auth. |
| **Tipografía y Estilo** | Google Fonts *'Literata'* + Variables CSS | Identidad visual artesanal y editorial culinaria. |

---

## 3. Modelo de Dominio y Reglas de Negocio Implementadas

Basado en la especificación formal del documento de lógica de negocio:

1. **Entidad Principal `Recipe`**:
   - `id`, `title`, `imageUrl`, `prepTime` (formato reloj digital `H:MM`), `servings` (aumentador numérico), `budget` (*Bajo*, *Medio*, *Alto*), `rating` (1 a 5 estrellas), `difficulty` (1 a 5 gorros de chef), `category`, `tags`, `isFavorite`, `views`, `ingredientLists`, `instructions`, `chefNotes`, `createdAt`, `updatedAt`.
2. **Autocálculo de Tags (Regla 3.1.3)**:
   - Incluye siempre la categoría y añade automáticamente la etiqueta `'Bajo Presupuesto'` si `budget === 'Bajo'`.
3. **Búsqueda y Filtrado Reactivo con Operador `AND` (Regla 3.2)**:
   - Búsqueda textual parcial e insensible a mayúsculas sobre el título combinada con chips toggleables:
     - `'Dificultad'`: `difficulty <= 2`.
     - `'Bajo Presupuesto'`: `budget === 'Bajo'`.
     - Categorías: `'Vegetariano'`, `'Vegano'`, `'Carnes'`, `'Repostería'`, `'Cócteles'`, `'Otro'`.
4. **Gestión de Favoritos en Tiempo Real (Regla 3.3)**:
   - Toggle reactivo desde tarjetas y vistas de detalle, con badge numérico dinámico en la barra inferior (se oculta automáticamente si el conteo es 0).
5. **Métrica de Visualizaciones (`views`)**:
   - Incremento acumulativo cada vez que se abre la vista de detalle de una receta.
6. **Estructura Dinámica de Ingredientes y Pasos**:
   - Soporte para múltiples listas de porciones/variantes.
   - Numeración circular y reindexación automática (base 1) al eliminar pasos intermedios.

---

## 4. Evolución de la Interfaz y Mejoras Implementadas

A partir de los prototipos visuales y las rondas de refinamiento, se implementaron las siguientes características personalizadas:

### 4.1. Barra de Navegación Inferior Móvil (Bottom Navigation Bar)
- Trasladada a la parte inferior fija de la pantalla, estilo app nativa (iOS / Android), eliminando encabezados ruidosos.
- 4 accesos directos rápidos:
  - 🏠 **Inicio**: Catálogo, hero, buscador y chips.
  - ❤️ **Favoritos**: Filtro reactivo y estado vacío guiado (*empty state*).
  - ➕ **Agregar Receta**: Botón circular destacado central.
  - 🎨 **Temas**: Selector modal de estilos visuales.

### 4.2. Sistema de 4 Temas con Degradados de Fondo Visibles
Fondo continuo y fijo (`background-attachment: fixed`) con degradados de dos tonos claros a oscuros:
- **Vanilla**: Crema cálido (`#FCFAF6`) a beige canela tostado (`#E5D5C0`).
- **Sage**: Blanco menta suave (`#F6FAF6`) a verde salvia medio visible (`#BDD7C2`).
- **Ocean**: Azul hielo claro (`#F3F8FA`) a petróleo cerúleo visible (`#B2D3E0`).
- **Rose**: Rosa suave claro (`#FCF5F6`) a arcilla borgoña suave visible (`#E2B9C0`).

### 4.3. Entrada de Tiempo Formato Reloj Digital (`HH:MM`)
- Componente `DigitalClockPicker`: Impide escribir textos libres ("1 hora y 20 minutos") y fuerza el ingreso en formato digital estricto (ej. `1:20`, `0:45`), con botones de ajuste rápido de horas y minutos.

### 4.4. Aumentador de Porciones (`- 4 +`)
- Componente `PortionStepper`: Botones táctiles `−` y `+` para modificar las porciones (1 a 50) de manera intuitiva sin teclado.

### 4.5. Fila de Ingredientes Estructurada en 3 Columnas
- **Columna 1 (Nombre)**: Validación estricta que solo admite letras y espacios.
- **Columna 2 (Cantidad)**: Validación que solo admite números y decimales.
- **Columna 3 (Unidad)**: Selector desplegable con opciones (`g`, `kg`, `ml`, `l`, `taza`, `cda`, `cdta`, `unidad`, `al gusto`).
- **Regla "Al gusto"**: Al seleccionar *"al gusto"*, la columna de cantidad numérica se desactiva y atenúa automáticamente.

### 4.6. Ergonomía en Formulario: Cabecera Limpia y Botones Inferiores
- En la parte superior de *Crear/Editar Receta* solo aparece el título central limpio sin botones de distracción.
- Las opciones de **Cancelar** y **Guardar Receta** se ubican de forma exclusiva en la barra de acción inferior ergonómica fija.

### 4.7. Editor y Recortador de Fotos
- Configuración de `allowEditing: true` para recortador nativo móvil.
- Modal integrado `ImageEditorModal` para recortar en proporciones (16:10 o 1:1), hacer zoom interactivo y rotar la foto 90° antes de guardarla.

### 4.8. Restauración Automática de Scroll (`ScrollToTop`)
- Componente global que resetea automáticamente la posición de scroll a la parte superior `(0, 0)` cada vez que el usuario cambia de pantalla o navega a una nueva ruta.

---

## 5. Calidad y Verificación del Código

- **Pruebas Unitarias Automatizadas**: Ejecutadas con el test runner nativo de Node.js en `src/services/recipeLogic.test.ts`, cubriendo al 100% las reglas de cálculo de tags, filtros AND, validaciones y chips especiales (5/5 tests pasados).
- **Compilación de Producción**: `tsc -b && vite build` finalizado con 0 errores de tipado o empaquetado.
- **Sincronización Capacitor**: `npx cap sync` ejecutado con éxito para Android e iOS.

---

## 6. Control de Versiones y Repositorio en GitHub

- **Nombre del repositorio**: `App-Recetas`
- **Visibilidad**: **Privado** 🔒
- **URL**: [https://github.com/GissellaAguilar/App-Recetas](https://github.com/GissellaAguilar/App-Recetas)
- **Rama**: `main`
- Incluye el código fuente completo, archivos nativos de Capacitor, esquemas de permisos, documentación y `.gitignore` optimizado.

---

## 7. Instrucciones para Ejecutar y Compilar

### Modo Desarrollo Web (Navegador)
```bash
cd recetas-app
npm run dev
```
Acceder a `http://localhost:5173`.

### Ejecutar Pruebas
```bash
cd recetas-app
npm run test
```

### Abrir en Android Studio
```bash
cd recetas-app
npx cap open android
```

### Abrir en Xcode (iOS)
```bash
cd recetas-app
npx cap open ios
```
