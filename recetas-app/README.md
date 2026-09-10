# Recetas Perfectas 🍳📱

Aplicación móvil (Android / iOS) y Web para gestión de recetario culinario digital interactivo, construida con **Ionic + React + Capacitor** y **Firebase** (Firestore, Storage, Auth), diseñada fielmente de acuerdo a los requerimientos de diseño y especificaciones de negocio.

---

## 🌟 Características Implementadas

1. **Interfaz Visual Cuidada**:
   - Tipografía serif de alta leguibilidad **'Literata'** de Google Fonts.
   - 4 Esquemas de color intercambiables en caliente y persistidos en almacenamiento local:
     - **Vanilla** (Cálido y artesanal, tonos crema y café).
     - **Sage** (Verde salvia orgánico y fresco).
     - **Ocean** (Azul petróleo y gris nórdico).
     - **Rose** (Rosa vintage y arcilla suave).

2. **Dominio Culinario Completo**:
   - Listas de ingredientes estructuradas y multi-porción (ej. *"Para 2 personas"*, *"Masa"*, *"Relleno"*).
   - Pasos de preparación ordenados con numeración circular y reindexación automática.
   - Indicadores de dificultad (1 a 5 con gorros de chef) y calificación (estrellas).
   - Tiempos de preparación / cocción y número de porciones.
   - Notas y secretos del chef resaltadas en tarjeta de énfasis.

3. **Lógica de Negocio y Filtros Reactivos**:
   - Búsqueda textual sobre el título (case-insensitive).
   - Chips toggleables: categorías (`Vegetariano`, `Vegano`, `Carnes`, `Repostería`, `Cócteles`), `Bajo Presupuesto` y `Dificultad` (<= 2).
   - Conjunción lógica `AND` estricta entre búsqueda y chip activo.
   - Autocálculo de tags culinarios (incorpora categoría y `'Bajo Presupuesto'` automáticamente cuando el presupuesto es bajo).
   - Contador en tiempo real de favoritos con badge numérico dinámico en la barra superior.
   - Métrica de visualizaciones (`views`) incrementada al consultar una receta.

4. **Cámara Multiplataforma**:
   - Integración con `@capacitor/camera` y `@ionic/pwa-elements`.
   - Permite tomar fotos con la cámara o seleccionar de la galería tanto en Android/iOS como en navegador web de escritorio.
   - Compresión automática en cliente (máx 1280px a 80% de calidad) para optimizar memoria y cuota.

5. **Persistencia Híbrida / Offline-First**:
   - Funciona de inmediato sin necesidad de conexión ni configuración externa utilizando `localStorage` y catálogo semilla completo.
   - Soporte nativo para sincronizar con Cloud Firestore, Firebase Storage y Firebase Auth al configurar `.env`.

---

## 🚀 Cómo Ejecutar la Aplicación

### Modo Desarrollo Web (Navegador)
```bash
cd recetas-app
npm run dev
```
Abre tu navegador en `http://localhost:5173`.

### Ejecutar Pruebas Unitarias
```bash
npm run test
```

### Compilar para Producción y Sincronizar Nativo
```bash
npm run build
npx cap sync
```

### Ejecutar en Android (Android Studio / Dispositivo / Emulador)
```bash
npx cap open android
```

### Ejecutar en iOS (Xcode / Simulador)
```bash
npx cap open ios
```
