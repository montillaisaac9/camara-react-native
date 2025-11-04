# 📸 Generar Capturas de Video en Expo con `expo-video-thumbnails`

## 🧩 Descripción General

Esta guía explica cómo **extraer un frame (imagen) de un video** usando la librería [`expo-video-thumbnails`](https://docs.expo.dev/versions/latest/sdk/video-thumbnails/).  
Es la **forma más sencilla y multiplataforma** (Android, iOS y Web con soporte limitado) para **obtener imágenes tipo “foto”** de un archivo de video, sin necesidad de capturar la pantalla ni renderizar el video manualmente.

Ideal para aplicaciones que necesitan:
- Generar miniaturas (thumbnails) de videos.
- Tomar capturas tipo foto desde un clip.
- Mostrar vistas previas en galerías o reproductores personalizados.

---

## ⚙️ Requisitos Previos

Asegúrate de tener:
- Un proyecto Expo gestionado (`expo` o `expo-router`).
- Node.js y npm/yarn instalados.
- El SDK de Expo actualizado (SDK 50 o superior recomendado).

Verifica tu versión:
```bash
npx expo --version
```

---

## 📦 Instalación

Ejecuta el siguiente comando en la raíz de tu proyecto:

```bash
npx expo install expo-video-thumbnails
```

Esto instalará automáticamente la versión compatible con tu SDK actual.

---

## 💡 Uso Básico

Crea o edita un componente, por ejemplo `VideoThumbnailExample.js`:

```jsx
import React, { useState } from 'react';
import { View, Image, Button, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import * as VideoThumbnails from 'expo-video-thumbnails';

export default function VideoThumbnailExample() {
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateThumbnail = async () => {
    try {
      setLoading(true);
      const videoUri = 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4'; // Reemplázalo por tu fuente
      const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
        time: 1500, // Tiempo en milisegundos (1.5 segundos)
      });
      setThumbnail(uri);
    } catch (e) {
      Alert.alert('Error', 'No se pudo generar la miniatura.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Button title="Generar Miniatura" onPress={generateThumbnail} />
      {loading && <ActivityIndicator size="large" />}
      {thumbnail && (
        <Image
          source={{ uri: thumbnail }}
          style={styles.image}
          resizeMode="cover"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  image: { width: 300, height: 200, borderRadius: 12, marginTop: 20 },
});
```

---

## 🧠 Parámetros Útiles

| Propiedad | Tipo | Descripción |
|------------|------|--------------|
| `sourceFilename` | `string` | Ruta o URL del video. |
| `time` | `number` | Tiempo (en milisegundos) desde el inicio del video para capturar el frame. |
| `quality` | `number` | Calidad de la imagen generada (0–1). Ejemplo: `0.8` para alta calidad. |

Ejemplo avanzado:

```js
const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
  time: 5000,
  quality: 0.8,
});
```

---

## 📱 Compatibilidad

| Plataforma | Soportado | Notas |
|-------------|------------|-------|
| ✅ Android | Sí | Completo |
| ✅ iOS | Sí | Completo |
| ⚠️ Web | Parcial | Requiere archivos locales o CORS habilitado |
| ❌ Windows / macOS | No oficial | Puede requerir módulos nativos adicionales |

---

## 🧹 Manejo de Errores Comunes

| Error | Causa | Solución |
|-------|--------|-----------|
| `Error: Failed to extract thumbnail` | URI no válida o sin permisos | Verifica que la ruta del video exista o prueba con un video remoto |
| `Permission denied` | El archivo local no está accesible | Usa `expo-document-picker` o `expo-media-library` para obtener acceso |
| Imagen vacía o negra | Momento de captura fuera de rango | Ajusta el valor `time` a un punto válido del video |

---

## 💾 Guardar la Miniatura

Si deseas almacenar la miniatura en el dispositivo:

```js
import * as MediaLibrary from 'expo-media-library';

const saveThumbnail = async (uri) => {
  const { status } = await MediaLibrary.requestPermissionsAsync();
  if (status === 'granted') {
    await MediaLibrary.createAssetAsync(uri);
    Alert.alert('Miniatura guardada en galería 📷');
  }
};
```

---

## ⚡ Integración con tu App

Puedes integrar esta función en:

- 🖼️ **Pantallas de lista o galería:** para mostrar una vista previa del video.
- 🎬 **Pantallas de detalle:** al cargar un video, genera automáticamente la miniatura.
- 💾 **Subidas de video:** genera y guarda la miniatura junto con los metadatos.

Ejemplo al subir un video:
```js
const handleUpload = async (videoUri) => {
  const { uri: thumbnail } = await VideoThumbnails.getThumbnailAsync(videoUri, { time: 2000 });
  uploadToServer(videoUri, thumbnail);
};
```

---

## 🧩 Recomendaciones Finales

- Usa `try/catch` siempre para manejar errores nativos.
- Evita ejecutar `getThumbnailAsync` en el render inicial; hazlo tras una acción del usuario.
- Para videos locales, asegúrate de tener permisos de almacenamiento (`expo-media-library`).
- Mantén los archivos temporales limpios si generas muchas miniaturas (usando `FileSystem.deleteAsync()`).

---

## 📚 Recursos

- [Documentación oficial de expo-video-thumbnails](https://docs.expo.dev/versions/latest/sdk/video-thumbnails/)
- [Expo Media Library](https://docs.expo.dev/versions/latest/sdk/media-library/)
- [Expo File System](https://docs.expo.dev/versions/latest/sdk/filesystem/)

---

> ✨ **Autor:** Isaac Montilla  
> 📅 **Última actualización:** Noviembre 2025  
> 🧠 **Propósito:** Facilitar la captura de frames tipo “foto” desde videos en una app Expo multiplataforma.
