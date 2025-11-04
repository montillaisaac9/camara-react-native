# 📸 Documentación: Captura de Frames Durante la Grabación de Video

## 🎯 Objetivo

Implementar la funcionalidad de capturar frames (fotos) mientras se está grabando un video, permitiendo al usuario tocar la pantalla durante la grabación para capturar momentos específicos que se guardarán como fotos independientes.

---

## 🔍 Problema Inicial

### Limitación Técnica

El error `Failed to capture image` ocurría porque **`takePictureAsync()` de `expo-camera` no puede ejecutarse mientras se está grabando un video**. Esta es una limitación del sistema de cámaras en Android/iOS:

- La cámara solo puede estar en un modo a la vez: **foto** o **video**
- No es posible capturar una foto mientras se graba un video simultáneamente
- Intentar hacerlo genera el error: `[Error: Failed to capture image]`

---

## ✅ Solución Implementada

### Estrategia: "Captura Diferida"

En lugar de intentar capturar fotos durante la grabación, implementamos un sistema que:

1. **Registra los momentos** cuando el usuario toca la pantalla durante la grabación
2. **Extrae los frames** del video después de que termine la grabación
3. **Guarda las capturas** como fotos independientes en la galería

### Ventajas de esta Solución

- ✅ **No interrumpe la grabación**: El video se graba sin interrupciones
- ✅ **Funciona de forma confiable**: No depende de APIs que no están disponibles
- ✅ **Múltiples capturas**: Permite capturar varios frames durante la misma grabación
- ✅ **Alta calidad**: Las capturas se extraen con calidad 0.9 (90%)
- ✅ **Automático**: Las capturas se procesan y guardan automáticamente al finalizar

---

## 📚 Documentación del Código

### 1. Estados y Referencias

```typescript
// Referencias para rastrear el tiempo de grabación
const recordingStartTimeRef = useRef<number | null>(null);  // Timestamp del inicio de la grabación
const captureTimesRef = useRef<number[]>([]);                // Array de tiempos cuando se tocó la pantalla
const currentVideoUriRef = useRef<string | null>(null);       // URI del video actual (no usado actualmente)

// Estado para feedback visual
const [showCaptureFeedback, setShowCaptureFeedback] = useState(false);
```

**Explicación:**
- `recordingStartTimeRef`: Guarda el momento exacto (timestamp) cuando comienza la grabación
- `captureTimesRef`: Array que almacena los tiempos transcurridos (en milisegundos) desde el inicio de la grabación cuando el usuario toca la pantalla
- `showCaptureFeedback`: Controla la visualización del mensaje "📸 Captura guardada!"

---

### 2. Función: `captureFrameDuringRecording()`

```typescript
const captureFrameDuringRecording = () => {
  if (!isRecording || !recordingStartTimeRef.current) {
    return;
  }

  // Calcular el tiempo transcurrido desde el inicio de la grabación
  const elapsedTime = Date.now() - recordingStartTimeRef.current;
  
  // Guardar el tiempo para extraer el frame después
  captureTimesRef.current.push(elapsedTime);

  // Mostrar feedback visual breve
  setShowCaptureFeedback(true);
  setTimeout(() => {
    setShowCaptureFeedback(false);
  }, 1000);
};
```

**¿Qué hace?**
- Se ejecuta cuando el usuario toca la pantalla durante la grabación
- Calcula cuántos milisegundos han transcurrido desde que comenzó la grabación
- Guarda ese tiempo en el array `captureTimesRef.current`
- Muestra un feedback visual durante 1 segundo

**Flujo:**
1. Usuario toca la pantalla → `onPress` del `Pressable`
2. Se verifica que la grabación esté activa
3. Se calcula: `tiempo actual - tiempo de inicio = tiempo transcurrido`
4. Se guarda el tiempo transcurrido
5. Se muestra feedback visual

---

### 3. Función: `extractCapturedFrames()`

```typescript
const extractCapturedFrames = async (videoUri: string) => {
  if (captureTimesRef.current.length === 0) {
    return; // No hay capturas para procesar
  }

  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      return;
    }

    // Extraer cada frame capturado
    for (const captureTime of captureTimesRef.current) {
      try {
        // Usar expo-video-thumbnails para extraer el frame en el tiempo específico
        const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
          time: captureTime, // Tiempo en milisegundos
          quality: 0.9,      // Alta calidad (90%)
        });

        // Guardar la captura como foto en la galería
        const asset = await MediaLibrary.createAssetAsync(uri);
        
        // Guardar en AsyncStorage para que aparezca en la galería de la app
        const savedMedia = await AsyncStorage.getItem(SAVED_MEDIA_KEY);
        const mediaList: string[] = savedMedia ? JSON.parse(savedMedia) : [];
        mediaList.push(asset.id);
        await AsyncStorage.setItem(SAVED_MEDIA_KEY, JSON.stringify(mediaList));
      } catch (error) {
        console.error('Error al extraer frame:', error);
      }
    }

    // Limpiar los tiempos de captura para la próxima grabación
    captureTimesRef.current = [];
  } catch (error) {
    console.error('Error al extraer frames capturados:', error);
  }
};
```

**¿Qué hace?**
- Se ejecuta automáticamente después de que termine la grabación
- Itera sobre todos los tiempos guardados en `captureTimesRef.current`
- Para cada tiempo, usa `expo-video-thumbnails` para extraer el frame del video en ese momento específico
- Guarda cada frame como una foto independiente en la galería
- Actualiza AsyncStorage para que las fotos aparezcan en la galería de la app

**Parámetros importantes:**
- `videoUri`: La ruta/URI del video grabado
- `time`: El tiempo en milisegundos desde el inicio del video (ej: 2000 = 2 segundos)
- `quality`: Calidad de la imagen (0-1), usamos 0.9 para alta calidad

---

### 4. Función: `startRecording()` (Modificada)

```typescript
const startRecording = async () => {
  if (!cameraRef.current || !hasPermissions) {
    Alert.alert('Error', 'Necesitas permisos de cámara y micrófono');
    return;
  }

  try {
    // ⭐ PASO 1: Limpiar capturas anteriores y preparar el cronómetro
    captureTimesRef.current = [];
    recordingStartTimeRef.current = Date.now(); // Guardar el momento de inicio
    setIsRecording(true);
    
    // ⭐ PASO 2: Iniciar la grabación
    const video = await cameraRef.current.recordAsync();
    
    if (video) {
      currentVideoUriRef.current = video.uri;
      
      // ⭐ PASO 3: Guardar el video en la galería
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        const asset = await MediaLibrary.createAssetAsync(video.uri);
        
        // Guardar en AsyncStorage
        const savedMedia = await AsyncStorage.getItem(SAVED_MEDIA_KEY);
        const mediaList: string[] = savedMedia ? JSON.parse(savedMedia) : [];
        mediaList.push(asset.id);
        await AsyncStorage.setItem(SAVED_MEDIA_KEY, JSON.stringify(mediaList));

        // ⭐ PASO 4: Extraer los frames capturados durante la grabación
        await extractCapturedFrames(video.uri);

        Alert.alert('Éxito', 'Video guardado');
        if (viewMode === 'gallery') {
          await loadMedia();
        }
      }
    }
    
    // ⭐ PASO 5: Limpiar referencias
    setIsRecording(false);
    recordingStartTimeRef.current = null;
    currentVideoUriRef.current = null;
  } catch (error: any) {
    console.error('Error al grabar:', error);
    Alert.alert('Error', 'No se pudo grabar el video');
    setIsRecording(false);
    recordingStartTimeRef.current = null;
    currentVideoUriRef.current = null;
  }
};
```

**Flujo paso a paso:**
1. **Preparación**: Limpia capturas anteriores y guarda el timestamp de inicio
2. **Grabación**: Inicia la grabación del video
3. **Guardado del video**: Guarda el video en la galería
4. **Extracción de frames**: Procesa todas las capturas tocadas durante la grabación
5. **Limpieza**: Limpia las referencias para la próxima grabación

---

### 5. Interfaz de Usuario: Pressable

```typescript
<Pressable
  style={styles.cameraPressable}
  onPress={() => {
    // Si está grabando, capturar frame al tocar la pantalla
    if (isRecording) {
      captureFrameDuringRecording();
    }
  }}
>
  <CameraView
    ref={cameraRef}
    style={styles.camera}
    facing={cameraType}
    mode={cameraMode}
  />
</Pressable>
```

**Explicación:**
- El `Pressable` envuelve el `CameraView` para detectar toques en la pantalla
- Solo ejecuta `captureFrameDuringRecording()` si `isRecording` es `true`
- No interfiere con la grabación ni con otros controles

---

### 6. Feedback Visual

```typescript
{isRecording && (
  <View style={styles.recordingIndicator}>
    <View style={styles.recordingDot} />
    <Text style={styles.recordingText}>
      Grabando... Toca la pantalla para capturar 📸
    </Text>
  </View>
)}

{showCaptureFeedback && (
  <View style={styles.captureFeedback}>
    <Text style={styles.captureFeedbackText}>📸 Captura guardada!</Text>
  </View>
)}
```

**Elementos:**
- **Indicador de grabación**: Muestra "Grabando..." con instrucciones
- **Feedback de captura**: Muestra "📸 Captura guardada!" durante 1 segundo cuando se toca la pantalla

---

## 🔄 Flujo Completo de Funcionamiento

```
1. Usuario inicia grabación
   ↓
   ┌─────────────────────────────┐
   │ recordingStartTimeRef = Date.now() │
   │ captureTimesRef = []               │
   └─────────────────────────────┘
   ↓
2. Usuario graba video
   ↓
3. Usuario toca la pantalla (momento deseado)
   ↓
   ┌─────────────────────────────┐
   │ elapsedTime = Date.now() - recordingStartTimeRef │
   │ captureTimesRef.push(elapsedTime) │
   │ Muestra feedback visual           │
   └─────────────────────────────┘
   ↓
4. Usuario puede tocar más veces (múltiples capturas)
   ↓
5. Usuario detiene la grabación
   ↓
   ┌─────────────────────────────┐
   │ Video guardado en galería        │
   │ extractCapturedFrames(videoUri) │
   │   ↓                            │
   │ Para cada captureTime:          │
   │   - Extrae frame del video      │
   │   - Guarda como foto            │
   └─────────────────────────────┘
   ↓
6. Video y fotos aparecen en la galería
```

---

## 📦 Dependencias Utilizadas

### Librerías Principales

1. **`expo-video-thumbnails`**
   - Extrae frames de videos en tiempos específicos
   - Instalación: `npx expo install expo-video-thumbnails`
   - Documentación: https://docs.expo.dev/versions/latest/sdk/video-thumbnails/

2. **`expo-camera`**
   - Maneja la grabación de video
   - Ya estaba instalado en el proyecto

3. **`expo-media-library`**
   - Guarda videos y fotos en la galería del dispositivo
   - Ya estaba instalado en el proyecto

---

## 🎨 Ejemplo de Uso

### Escenario: Usuario graba un video de 10 segundos

1. **Tiempo 0s**: Usuario inicia la grabación
   - `recordingStartTimeRef = 1234567890000` (timestamp)

2. **Tiempo 2s**: Usuario toca la pantalla
   - `elapsedTime = 2000 ms`
   - `captureTimesRef = [2000]`

3. **Tiempo 5s**: Usuario toca la pantalla de nuevo
   - `elapsedTime = 5000 ms`
   - `captureTimesRef = [2000, 5000]`

4. **Tiempo 8s**: Usuario toca la pantalla otra vez
   - `elapsedTime = 8000 ms`
   - `captureTimesRef = [2000, 5000, 8000]`

5. **Tiempo 10s**: Usuario detiene la grabación
   - Video guardado
   - Se extraen 3 frames:
     - Frame en 2 segundos → Foto 1
     - Frame en 5 segundos → Foto 2
     - Frame en 8 segundos → Foto 3

**Resultado:**
- 1 video de 10 segundos
- 3 fotos independientes (en los momentos 2s, 5s, 8s)

---

## ⚠️ Consideraciones Importantes

### Limitaciones

1. **Precisión del tiempo**: El tiempo se calcula desde el inicio de la grabación usando `Date.now()`. La precisión depende de la sincronización del sistema.

2. **Procesamiento asíncrono**: Las capturas se procesan después de terminar la grabación, por lo que puede haber un pequeño delay antes de ver las fotos en la galería.

3. **Múltiples capturas**: Si el usuario toca muchas veces muy rápido, se procesarán todas las capturas, lo que puede tomar tiempo.

### Mejoras Futuras Posibles

- Mostrar un indicador de progreso mientras se procesan las capturas
- Permitir al usuario seleccionar qué capturas guardar
- Agregar un preview de las capturas antes de guardarlas
- Optimizar el procesamiento para múltiples capturas

---

## 🐛 Solución de Problemas

### Problema: Las capturas no aparecen en la galería

**Solución:**
- Verificar que `expo-video-thumbnails` esté instalado correctamente
- Verificar permisos de galería
- Revisar los logs de consola para errores

### Problema: Los tiempos de captura no son precisos

**Solución:**
- Esto puede ocurrir si el dispositivo tiene problemas de rendimiento
- Los tiempos se calculan con `Date.now()`, que es preciso en la mayoría de casos

---

## 📝 Resumen Técnico

**Tecnología utilizada:**
- React Native con Expo
- TypeScript
- `expo-video-thumbnails` para extracción de frames
- `expo-media-library` para guardado de archivos
- `AsyncStorage` para persistencia de datos

**Patrón de diseño:**
- **Deferred Execution**: Ejecución diferida de operaciones
- **Event-driven**: Basado en eventos del usuario
- **State Management**: Uso de refs para datos no reactivos

---

## ✨ Conclusión

Esta implementación resuelve el problema de capturar frames durante la grabación de video de manera elegante y confiable, trabajando alrededor de las limitaciones de la API de la cámara y utilizando las herramientas disponibles de Expo.

**Autor:** Implementado siguiendo las mejores prácticas de React Native y Expo  
**Fecha:** 2025  
**Versión:** 1.0

