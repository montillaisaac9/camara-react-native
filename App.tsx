import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, Alert, AppState } from 'react-native';
import { CameraView, CameraType, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { StatusBar } from 'expo-status-bar';

import { ViewMode, MediaItem } from './src/types';
import { saveMediaToStorage, loadMediaFromStorage, removeMediaFromStorage } from './src/utils/mediaStorage';
import { useVideoCapture } from './src/hooks/useVideoCapture';
import { CameraScreen } from './src/screens/CameraScreen';
import { GalleryScreen, GalleryScreenRef } from './src/screens/GalleryScreen';
import * as VideoThumbnails from 'expo-video-thumbnails';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('camera');
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const [cameraMode, setCameraMode] = useState<'picture' | 'video'>('picture');
  const [isRecording, setIsRecording] = useState(false);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const galleryScreenRef = useRef<GalleryScreenRef>(null);

  const {
    showCaptureFeedback,
    startRecording: startCaptureRecording,
    captureFrameDuringRecording,
    extractCapturedFrames,
    stopRecording: stopCaptureRecording,
  } = useVideoCapture();

  // Cargar media cuando se entra a la galería
  useEffect(() => {
    if (viewMode === 'gallery') {
      loadMedia();
    } else {
      // Si cambia a cámara, pausar videos y deseleccionar media
      if (galleryScreenRef.current) {
        galleryScreenRef.current.pauseAllVideos();
      }
      setSelectedMedia(null);
    }
  }, [viewMode]);

  // Pausar videos cuando la app va al background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        // Pausar todos los videos cuando la app va al background
        if (galleryScreenRef.current) {
          galleryScreenRef.current.pauseAllVideos();
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Solicitar permisos al iniciar
  useEffect(() => {
    const requestPermissions = async () => {
      if (cameraPermission === null) {
        await requestCameraPermission();
      }
      if (microphonePermission === null) {
        await requestMicrophonePermission();
      }
    };
    
    requestPermissions();
  }, [cameraPermission, microphonePermission, requestCameraPermission, requestMicrophonePermission]);

  const takePhoto = async () => {
    if (!cameraRef.current) {
      Alert.alert('Error', 'Necesitas permisos de cámara');
      return;
    }

    try {
      setIsLoading(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
      });

      if (photo) {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status === 'granted') {
          const asset = await MediaLibrary.createAssetAsync(photo.uri);
          await saveMediaToStorage(asset.id);

          Alert.alert('Éxito', 'Foto guardada');
          if (viewMode === 'gallery') {
            await loadMedia();
          }
        }
      }
    } catch (error: any) {
      console.error('Error al tomar foto:', error);
      Alert.alert('Error', 'No se pudo tomar la foto');
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    if (!cameraRef.current) {
      Alert.alert('Error', 'Necesitas permisos de cámara y micrófono');
      return;
    }

    try {
      startCaptureRecording();
      setIsRecording(true);

      const video = await cameraRef.current.recordAsync();
      if (video) {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status === 'granted') {
          const asset = await MediaLibrary.createAssetAsync(video.uri);
          await saveMediaToStorage(asset.id);

          // Extraer los frames capturados durante la grabación
          await extractCapturedFrames(video.uri);

          Alert.alert('Éxito', 'Video guardado');
          if (viewMode === 'gallery') {
            await loadMedia();
          }
        }
      }
      setIsRecording(false);
      stopCaptureRecording();
    } catch (error: any) {
      console.error('Error al grabar:', error);
      Alert.alert('Error', 'No se pudo grabar el video');
      setIsRecording(false);
      stopCaptureRecording();
    }
  };

  const stopRecording = () => {
    if (cameraRef.current) {
      cameraRef.current.stopRecording();
      setIsRecording(false);
    }
  };

  const loadMedia = async () => {
    try {
      setIsLoading(true);
      const items = await loadMediaFromStorage();
      setMediaItems(items);
    } catch (error: any) {
      console.error('Error al cargar medios:', error);
      setMediaItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteMedia = async (item: MediaItem) => {
    Alert.alert(
      'Eliminar',
      `¿Eliminar este ${item.mediaType === 'video' ? 'video' : 'foto'}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await MediaLibrary.deleteAssetsAsync([item.id]);
              await removeMediaFromStorage(item.id);
              await loadMedia();
              if (selectedMedia?.id === item.id) {
                setSelectedMedia(null);
              }
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar');
            }
          },
        },
      ]
    );
  };

  const captureVideoFrame = async (videoUri: string, time: number = 2000) => {
    try {
      setIsLoading(true);
      const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
        time: time,
        quality: 0.9,
      });

      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        const asset = await MediaLibrary.createAssetAsync(uri);
        await saveMediaToStorage(asset.id);

        Alert.alert('Éxito', 'Captura guardada como foto 📷');
        if (viewMode === 'gallery') {
          await loadMedia();
        }
      } else {
        Alert.alert('Error', 'Necesitas permisos para guardar la captura');
      }
    } catch (error: any) {
      console.error('Error al capturar frame:', error);
      Alert.alert('Error', 'No se pudo tomar la captura del video');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCaptureFeedbackHide = () => {
    // No necesitamos hacer nada, el componente maneja su propio estado
  };

  return (
    <View className="flex-1 bg-black">
      <StatusBar style="light" />

      {/* Navigation Bar */}
      <View className="flex-row bg-gray-900 pt-12 pb-2.5 px-5 border-b border-gray-800">
        <TouchableOpacity
          className={`flex-1 py-3 items-center rounded-lg mx-1 ${
            viewMode === 'camera' ? 'bg-blue-500' : ''
          }`}
          onPress={() => setViewMode('camera')}
        >
          <Text
            className={`text-base font-medium ${
              viewMode === 'camera' ? 'text-white font-semibold' : 'text-gray-400'
            }`}
          >
            Cámara
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 py-3 items-center rounded-lg mx-1 ${
            viewMode === 'gallery' ? 'bg-blue-500' : ''
          }`}
          onPress={() => setViewMode('gallery')}
        >
          <Text
            className={`text-base font-medium ${
              viewMode === 'gallery' ? 'text-white font-semibold' : 'text-gray-400'
            }`}
          >
            Galería
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      {viewMode === 'camera' ? (
        <CameraScreen
          cameraRef={cameraRef}
          cameraType={cameraType}
          cameraMode={cameraMode}
          isRecording={isRecording}
          isLoading={isLoading}
          showCaptureFeedback={showCaptureFeedback}
          onToggleCamera={() => setCameraType(cameraType === 'back' ? 'front' : 'back')}
          onModeChange={setCameraMode}
          onTakePhoto={takePhoto}
          onStartRecording={startRecording}
          onStopRecording={stopRecording}
          onCaptureFrame={captureFrameDuringRecording}
          onCaptureFeedbackHide={handleCaptureFeedbackHide}
          cameraPermission={cameraPermission}
          microphonePermission={microphonePermission}
          requestCameraPermission={requestCameraPermission}
          requestMicrophonePermission={requestMicrophonePermission}
        />
      ) : (
        <GalleryScreen
          ref={galleryScreenRef}
          mediaItems={mediaItems}
          selectedMedia={selectedMedia}
          isLoading={isLoading}
          onSelectMedia={setSelectedMedia}
          onBack={() => {
            setSelectedMedia(null);
          }}
          onDelete={deleteMedia}
          onRefresh={loadMedia}
          onCaptureFromVideo={captureVideoFrame}
        />
      )}
    </View>
  );
}
