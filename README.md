# 📸 Cámara Test - App de Cámara con Captura de Video

Una aplicación React Native desarrollada con Expo que permite tomar fotos, grabar videos y capturar frames durante la grabación. Incluye una galería completa con navegación por deslizamiento y efectos visuales mejorados con NativeWind (Tailwind CSS).

![Expo](https://img.shields.io/badge/Expo-54.0-black?style=flat&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?style=flat&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=flat&logo=typescript&logoColor=white)
![NativeWind](https://img.shields.io/badge/NativeWind-4.2-38BDF8?style=flat&logo=tailwindcss&logoColor=white)

## ✨ Características

- 📷 **Captura de Fotos**: Toma fotos de alta calidad con la cámara frontal o trasera
- 🎥 **Grabación de Video**: Graba videos con audio
- 📸 **Captura Durante Grabación**: Toca la pantalla mientras grabas para capturar frames específicos
- 🎨 **Efectos Visuales**: Flash al capturar y animaciones de feedback
- 🖼️ **Galería Completa**: Visualiza todas tus fotos y videos
- 👆 **Navegación por Deslizamiento**: Desliza horizontalmente entre fotos y videos en la galería con contador de posición
- 🗑️ **Gestión de Medios**: Elimina fotos y videos fácilmente
- 🎯 **UI Moderna**: Interfaz diseñada con NativeWind (Tailwind CSS)

## 🚀 Instalación

### Prerrequisitos

- Node.js (v18 o superior)
- npm o yarn
- Expo CLI
- Android Studio (para Android) o Xcode (para iOS)

### Pasos

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/tu-usuario/camara-test.git
   cd camara-test
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar Android SDK** (solo para Android)
   
   Asegúrate de tener configurado el Android SDK. El archivo `android/local.properties` se genera automáticamente, pero si necesitas crearlo manualmente:
   
   ```properties
   sdk.dir=C\:\\Users\\TuUsuario\\AppData\\Local\\Android\\Sdk
   ```

4. **Iniciar el proyecto**
   ```bash
   npm start
   ```

5. **Ejecutar en dispositivo/emulador**
   ```bash
   # Android
   npm run android
   
   # iOS
   npm run ios
   ```

## 📱 Uso

### Tomar Fotos

1. Abre la app y selecciona el modo **Foto** 📷
2. Apunta la cámara al objeto deseado
3. Presiona el botón de captura (círculo blanco)
4. La foto se guardará automáticamente en la galería

### Grabar Videos

1. Selecciona el modo **Video** 🎥
2. Presiona el botón de captura para iniciar la grabación
3. El botón se volverá rojo mientras grabas
4. Presiona nuevamente para detener la grabación

### Capturar Frames Durante la Grabación

1. Inicia una grabación de video
2. Mientras grabas, **toca la pantalla** en el momento que quieras capturar
3. Verás un efecto de flash blanco cada vez que captures
4. Al finalizar la grabación, todas las capturas se guardarán automáticamente como fotos

### Navegar en la Galería

1. Ve a la pestaña **Galería**
2. Toca cualquier foto o video para verlo en pantalla completa
3. **Desliza hacia la izquierda** para ver la siguiente foto/video
4. **Desliza hacia la derecha** para ver la foto/video anterior
5. Verás un contador en la parte superior mostrando la posición actual (ej: "3 / 10")
6. Presiona "← Volver" para regresar a la vista de miniaturas

## 🏗️ Estructura del Proyecto

```
camara-test/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── CaptureFlash.tsx      # Efecto de flash al capturar
│   │   ├── CaptureFeedback.tsx   # Feedback animado de captura
│   │   └── VideoPlayer.tsx        # Reproductor de video
│   ├── screens/             # Pantallas principales
│   │   ├── CameraScreen.tsx       # Pantalla de cámara
│   │   └── GalleryScreen.tsx      # Pantalla de galería
│   ├── hooks/               # Hooks personalizados
│   │   └── useVideoCapture.ts     # Hook para captura de video
│   ├── utils/               # Utilidades
│   │   └── mediaStorage.ts        # Funciones de almacenamiento
│   └── types/               # Tipos TypeScript
│       └── index.ts              # Tipos compartidos
├── App.tsx                  # Componente principal
├── assets/                  # Recursos (iconos, imágenes)
├── global.css              # Estilos globales de Tailwind
└── ...
```

## 🛠️ Tecnologías Utilizadas

- **React Native** - Framework de desarrollo móvil
- **Expo** - Plataforma para desarrollo React Native
- **TypeScript** - Tipado estático
- **NativeWind** - Tailwind CSS para React Native
- **expo-camera** - Acceso a la cámara
- **expo-video-thumbnails** - Extracción de frames de video
- **expo-media-library** - Gestión de medios
- **expo-video** - Reproducción de video

## 📚 Documentación Adicional

- [Guía de Captura Durante Grabación](./CAPTURA-DURANTE-GRABACION.md) - Documentación técnica sobre la captura de frames
- [Estructura del Proyecto](./ESTRUCTURA-PROYECTO.md) - Detalles de la arquitectura
- [Guía de Video Thumbnails](./expo-video-thumbnails-guide.md) - Uso de expo-video-thumbnails

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm start              # Inicia el servidor de desarrollo
npm run android        # Ejecuta en Android
npm run ios            # Ejecuta en iOS
npm run web            # Ejecuta en navegador web

# Builds
npm run build:android:apk     # Build APK para Android
npm run build:android:aab    # Build AAB para Android
npm run build:ios            # Build para iOS
npm run build:all            # Build para todas las plataformas
```

## 📋 Requisitos del Sistema

- **Android**: Android 7.0 (API 24) o superior
- **iOS**: iOS 13.0 o superior
- **Node.js**: v18 o superior
- **Expo SDK**: 54.0

## 🎨 Características de Diseño

- **NativeWind (Tailwind CSS)**: Estilos modernos y consistentes
- **Animaciones Suaves**: Efectos de flash y feedback visual
- **UI Responsive**: Adaptable a diferentes tamaños de pantalla
- **Tema Oscuro**: Interfaz oscura para mejor experiencia visual

## 🔐 Permisos Requeridos

La aplicación requiere los siguientes permisos:

- **Cámara**: Para tomar fotos y grabar videos
- **Micrófono**: Para grabar audio en los videos
- **Almacenamiento**: Para guardar y acceder a fotos y videos

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está licenciado bajo la licencia BSD Zero Clause (0BSD). Ver el archivo [LICENSE](./LICENSE) para más detalles.

## 👤 Autor

**Isaac Montilla**

- GitHub: [@tu-usuario](https://github.com/tu-usuario)

## 🙏 Agradecimientos

- Expo por la excelente plataforma de desarrollo
- NativeWind por hacer Tailwind CSS disponible en React Native
- La comunidad de React Native por el constante apoyo

## 📞 Soporte

Si encuentras algún problema o tienes sugerencias, por favor abre un [issue](https://github.com/tu-usuario/camara-test/issues).

---

⭐ Si te gusta este proyecto, no olvides darle una estrella en GitHub!

