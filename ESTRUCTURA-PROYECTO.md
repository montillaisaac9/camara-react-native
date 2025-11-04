# 📁 Estructura del Proyecto - Cámara Test

## 🎯 Cambios Implementados

### 1. **NativeWind (Tailwind CSS para React Native)**
- ✅ Instalado y configurado NativeWind
- ✅ Todos los estilos convertidos a clases de Tailwind
- ✅ Configuración completa de Babel y Metro

### 2. **Modularización de la App**
- ✅ Estructura de carpetas organizada
- ✅ Componentes separados y reutilizables
- ✅ Hooks personalizados
- ✅ Utilidades extraídas

### 3. **Mejoras Visuales**
- ✅ Efecto de flash cuando se captura
- ✅ Animación mejorada para feedback de captura
- ✅ UI más moderna y consistente

---

## 📂 Estructura de Carpetas

```
camara-test/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── CaptureFlash.tsx      # Efecto de flash al capturar
│   │   ├── CaptureFeedback.tsx   # Feedback animado de captura
│   │   └── VideoPlayer.tsx        # Reproductor de video reutilizable
│   │
│   ├── screens/             # Pantallas principales
│   │   ├── CameraScreen.tsx       # Pantalla de cámara
│   │   └── GalleryScreen.tsx       # Pantalla de galería
│   │
│   ├── hooks/               # Hooks personalizados
│   │   └── useVideoCapture.ts     # Hook para captura de video
│   │
│   ├── utils/               # Utilidades
│   │   └── mediaStorage.ts        # Funciones de almacenamiento
│   │
│   └── types/               # Tipos TypeScript
│       └── index.ts              # Tipos compartidos
│
├── App.tsx                  # Componente principal (refactorizado)
├── index.ts                 # Punto de entrada
├── global.css               # Estilos globales de Tailwind
├── tailwind.config.js       # Configuración de Tailwind
├── babel.config.js          # Configuración de Babel con NativeWind
├── metro.config.js          # Configuración de Metro con NativeWind
└── nativewind-env.d.ts      # Tipos de NativeWind para TypeScript
```

---

## 🧩 Componentes Principales

### **CaptureFlash.tsx**
Efecto de flash blanco cuando se captura una foto o frame.

**Características:**
- Animación de opacidad (fade in/out)
- Se muestra por 300ms
- No interfiere con la interacción del usuario

### **CaptureFeedback.tsx**
Feedback visual animado cuando se guarda una captura.

**Características:**
- Animación de escala y opacidad
- Mensaje "📸 Captura guardada!"
- Se oculta automáticamente después de 1 segundo

### **VideoPlayer.tsx**
Reproductor de video reutilizable.

**Props:**
- `uri`: URI del video
- `fullScreen`: Modo pantalla completa
- `autoPlay`: Reproducir automáticamente
- `loop`: Repetir video
- `muted`: Silenciar
- `showControls`: Mostrar controles nativos

### **CameraScreen.tsx**
Pantalla principal de la cámara.

**Funcionalidades:**
- Cambio entre modo foto/video
- Cambio de cámara frontal/trasera
- Captura de fotos
- Grabación de videos
- Captura de frames durante grabación
- Feedback visual con flash

### **GalleryScreen.tsx**
Pantalla de galería con todos los medios.

**Funcionalidades:**
- Vista de miniaturas en grid
- Vista detallada de foto/video
- Eliminación de medios
- Captura de frames desde videos
- Actualización de la lista

---

## 🎣 Hooks Personalizados

### **useVideoCapture**
Hook para manejar la captura de frames durante la grabación.

**Retorna:**
- `showCaptureFeedback`: Estado del feedback
- `startRecording()`: Inicia el cronómetro de grabación
- `captureFrameDuringRecording()`: Registra el tiempo de captura
- `extractCapturedFrames()`: Extrae frames del video
- `stopRecording()`: Detiene el cronómetro

---

## 🛠️ Utilidades

### **mediaStorage.ts**
Funciones para manejar el almacenamiento de medios.

**Funciones:**
- `saveMediaToStorage()`: Guarda un ID de media en AsyncStorage
- `loadMediaFromStorage()`: Carga todos los medios guardados
- `removeMediaFromStorage()`: Elimina un media de AsyncStorage

---

## 🎨 NativeWind (Tailwind CSS)

### Configuración

**tailwind.config.js:**
```javascript
content: [
  "./App.{js,jsx,ts,tsx}",
  "./src/**/*.{js,jsx,ts,tsx}",
]
```

**Uso:**
```tsx
<View className="flex-1 bg-black items-center justify-center">
  <Text className="text-white text-xl font-bold">Hola</Text>
</View>
```

### Clases Comunes Usadas

- Layout: `flex-1`, `items-center`, `justify-center`, `flex-row`
- Colores: `bg-black`, `text-white`, `bg-blue-500`
- Espaciado: `p-5`, `m-2`, `px-5`, `py-2`
- Tamaños: `w-20`, `h-20`, `text-xl`
- Bordes: `rounded-lg`, `border-[6px]`
- Opacidad: `bg-black/60`, `bg-red-500/90`

---

## 📦 Dependencias Agregadas

```json
{
  "nativewind": "^4.x",
  "tailwindcss": "^3.x"
}
```

---

## 🚀 Mejoras Implementadas

### 1. **Efecto Visual de Captura**
- **Flash blanco** que aparece al capturar (similar a cámara real)
- **Animación suave** de feedback
- **No interrumpe** la experiencia del usuario

### 2. **Código Modular**
- Componentes reutilizables
- Separación de responsabilidades
- Fácil mantenimiento
- Testing más sencillo

### 3. **Estilos con NativeWind**
- Código más limpio y legible
- Consistencia en el diseño
- Fácil de modificar y extender
- Mejor rendimiento

---

## 🔧 Comandos Útiles

```bash
# Iniciar el proyecto
npm start

# Ejecutar en Android
npm run android

# Ejecutar en iOS
npm run ios

# Limpiar cache
npm start -- --clear
```

---

## 📝 Notas Importantes

1. **NativeWind requiere configuración de Babel y Metro**
2. **Los estilos de Tailwind se compilan en tiempo de desarrollo**
3. **El archivo `global.css` debe importarse en el punto de entrada**
4. **Los tipos de TypeScript están configurados en `nativewind-env.d.ts`**

---

## ✨ Próximas Mejoras Posibles

- [ ] Agregar más animaciones
- [ ] Mejorar la transición entre pantallas
- [ ] Agregar filtros de cámara
- [ ] Mejorar la gestión de estado global
- [ ] Agregar tests unitarios

---

**Autor:** Isaac Montilla  
**Fecha:** 2025  
**Versión:** 2.0 (Refactorizada con NativeWind)

