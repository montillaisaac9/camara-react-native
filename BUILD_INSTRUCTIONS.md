# Guía de Compilación - camara-test

Esta guía explica cómo compilar APK para Android y aplicaciones para iOS.

## 📱 Para Android (APK)

### Opción 1: EAS Build (En la Nube - Recomendado)

La forma más fácil es usar EAS Build que compila en la nube de Expo:

#### 1. Asegúrate de estar autenticado:
```bash
npx eas login
```

#### 2. Compilar APK para testing/distribución interna:
```bash
npm run build:android:apk
```
O directamente:
```bash
eas build --platform android --profile preview
```

#### 3. Compilar AAB para Google Play Store:
```bash
npm run build:android:aab
```
O directamente:
```bash
eas build --platform android --profile production-aab
```

**Nota**: El AAB (Android App Bundle) es el formato requerido por Google Play Store, mientras que el APK es útil para instalación directa en dispositivos.

### Opción 2: EAS Build Local

⚠️ **LIMITACIÓN**: EAS Build local **NO funciona en Windows**, solo en macOS o Linux.

Si estás en macOS o Linux y quieres compilar localmente:

```bash
npm run build:android:local
```

**Requisitos para EAS Build local**:
- macOS o Linux (no Windows)
- Android SDK configurado
- Java JDK 11 o superior
- Al menos 8GB de RAM disponible

### Opción 3: Compilación Directa con Gradle (Windows/Linux/macOS)

Si estás en **Windows** (o prefieres usar Gradle directamente), esta es la mejor opción:

#### Compilar APK de Debug (para testing):

```bash
npm run build:android:gradle:debug
```

El APK estará en: `android/app/build/outputs/apk/debug/app-debug.apk`

#### Compilar APK de Release (firmado, para distribución):

```bash
npm run build:android:gradle:release
```

El APK estará en: `android/app/build/outputs/apk/release/app-release.apk`

**⚠️ Importante para Release**: Para release necesitas configurar una clave de firma. Puedes usar:
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

Luego actualiza `android/app/build.gradle` con la configuración de la clave.

### Opción 4: Compilación Manual con Gradle (Sin EAS)

Si prefieres compilar directamente con Gradle:

#### 1. Generar los archivos nativos (si no existen):
```bash
npx expo prebuild
```

#### 2. Compilar APK de debug:
```bash
cd android
.\gradlew assembleDebug
```

El APK estará en: `android/app/build/outputs/apk/debug/app-debug.apk`

#### 3. Compilar APK de release (firmado):
```bash
cd android
.\gradlew assembleRelease
```

**⚠️ Importante**: Para release necesitas configurar una clave de firma. Puedes usar:
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

Luego actualiza `android/app/build.gradle` con la configuración de la clave.

---

## 🍎 Para iOS

### Opción 1: EAS Build (En la Nube - Recomendado)

#### 1. Asegúrate de estar autenticado:
```bash
npx eas login
```

#### 2. Compilar para iOS:
```bash
npm run build:ios
```
O directamente:
```bash
eas build --platform ios --profile preview
```

**Nota**: Para subir a App Store, usa el perfil `production`.

### Opción 2: EAS Build Local (Solo macOS)

Solo funciona en macOS con Xcode instalado:

```bash
npm run build:ios:local
```

### Opción 3: Compilación con Xcode (Solo macOS)

#### 1. Generar los archivos nativos:
```bash
npx expo prebuild
```

#### 2. Abrir en Xcode:
```bash
cd ios
open camara-test.xcworkspace
```

#### 3. En Xcode:
- Selecciona el dispositivo destino o simulador
- Product → Archive (para distribución)
- O Product → Run (para probar)

**⚠️ Requisitos para iOS**:
- macOS (no funciona en Windows)
- Xcode instalado
- Cuenta de desarrollador de Apple ($99/año para distribución)

---

## 🔄 Compilar Ambos (Android + iOS)

```bash
npm run build:all
```

---

## 📥 Descargar Builds

Después de compilar con EAS Build, puedes:

1. Ver los builds en: https://expo.dev/accounts/[tu-usuario]/projects/camara-test/builds
2. Descargar desde el terminal después de que termine la compilación
3. Usar QR code para descargar directamente en el dispositivo

---

## 📋 Resumen de Comandos

| Acción | Comando |
|--------|---------|
| APK Android (nube) | `npm run build:android:apk` |
| AAB Android (Play Store) | `npm run build:android:aab` |
| APK Android (local, macOS/Linux) | `npm run build:android:local` |
| APK Android Debug (Gradle, Windows) | `npm run build:android:gradle:debug` |
| APK Android Release (Gradle, Windows) | `npm run build:android:gradle:release` |
| iOS (nube) | `npm run build:ios` |
| iOS (local, macOS) | `npm run build:ios:local` |
| Ambos | `npm run build:all` |

---

## ⚙️ Configuración de Builds

Los perfiles de build están configurados en `eas.json`:

- **preview**: APK para testing (Android)
- **production**: APK de producción
- **production-aab**: AAB para Google Play Store

---

## 🐛 Solución de Problemas

### Error: "Not authenticated"
```bash
npx eas login
```

### Error: "SDK location not found" (Android)
Ya está resuelto con el archivo `android/local.properties`.

### Build falla en iOS
- Asegúrate de tener una cuenta de Apple Developer
- Verifica que el bundle identifier sea único
- Revisa los certificados en Apple Developer Portal

---

## 📚 Recursos

- [Documentación EAS Build](https://docs.expo.dev/build/introduction/)
- [Configuración de Android](https://docs.expo.dev/build-reference/android-builds/)
- [Configuración de iOS](https://docs.expo.dev/build-reference/ios-builds/)

