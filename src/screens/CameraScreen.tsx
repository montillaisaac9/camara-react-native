import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Pressable, ActivityIndicator } from 'react-native';
import { CameraView, CameraType, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { CaptureFlash } from '../components/CaptureFlash';
import { CaptureFeedback } from '../components/CaptureFeedback';

interface CameraScreenProps {
  cameraRef: React.RefObject<CameraView | null>;
  cameraType: CameraType;
  cameraMode: 'picture' | 'video';
  isRecording: boolean;
  isLoading: boolean;
  showCaptureFeedback: boolean;
  onToggleCamera: () => void;
  onModeChange: (mode: 'picture' | 'video') => void;
  onTakePhoto: () => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onCaptureFrame: () => void;
  onCaptureFeedbackHide: () => void;
  cameraPermission: ReturnType<typeof useCameraPermissions>[0];
  microphonePermission: ReturnType<typeof useMicrophonePermissions>[0];
  requestCameraPermission: ReturnType<typeof useCameraPermissions>[1];
  requestMicrophonePermission: ReturnType<typeof useMicrophonePermissions>[1];
}

export const CameraScreen: React.FC<CameraScreenProps> = ({
  cameraRef,
  cameraType,
  cameraMode,
  isRecording,
  isLoading,
  showCaptureFeedback,
  onToggleCamera,
  onModeChange,
  onTakePhoto,
  onStartRecording,
  onStopRecording,
  onCaptureFrame,
  onCaptureFeedbackHide,
  cameraPermission,
  microphonePermission,
  requestCameraPermission,
  requestMicrophonePermission,
}) => {
  // Solicitar permisos automáticamente si no están concedidos
  useEffect(() => {
    const requestPermissions = async () => {
      if (cameraPermission === null || !cameraPermission.granted) {
        await requestCameraPermission();
      }
      if (microphonePermission === null || !microphonePermission.granted) {
        await requestMicrophonePermission();
      }
    };
    
    requestPermissions();
  }, [cameraPermission, microphonePermission, requestCameraPermission, requestMicrophonePermission]);

  const hasPermissions = cameraPermission?.granted && microphonePermission?.granted;
  const isPermissionDenied = cameraPermission?.status === 'denied' || microphonePermission?.status === 'denied';

  if (!hasPermissions) {
    return (
      <View className="flex-1 items-center justify-center p-5 bg-black">
        {cameraPermission === null || microphonePermission === null ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : isPermissionDenied ? (
          <>
            <Text className="text-white text-base text-center mb-4">
              Los permisos fueron denegados
            </Text>
            <Text className="text-gray-400 text-sm text-center mb-8">
              Por favor, ve a Configuración y permite el acceso a la cámara y micrófono
            </Text>
          </>
        ) : (
          <>
            <Text className="text-white text-base text-center mb-8">
              Necesitas permisos de cámara y micrófono para usar esta función
            </Text>
            <TouchableOpacity
              className="bg-blue-500 px-8 py-4 rounded-lg"
              onPress={async () => {
                await requestCameraPermission();
                await requestMicrophonePermission();
              }}
            >
              <Text className="text-white text-lg font-semibold">Conceder Permisos</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    );
  }

  return (
    <View className="flex-1 relative">
      <View className="flex-1">
        <Pressable
          className="flex-1"
          onPress={() => {
            if (isRecording) {
              onCaptureFrame();
            }
          }}
        >
          <CameraView
            ref={cameraRef}
            style={{ flex: 1 }}
            facing={cameraType}
            mode={cameraMode}
          />
        </Pressable>
      </View>

      {/* Flash effect */}
      <CaptureFlash visible={showCaptureFeedback} />

      {/* Recording indicator */}
      {isRecording && (
        <View className="absolute top-20 left-0 right-0 flex-row items-center justify-center bg-red-500/80 py-2.5">
          <View className="w-3 h-3 rounded-full bg-white mr-2.5" />
          <Text className="text-white text-sm font-semibold">
            Grabando... Toca la pantalla para capturar 📸
          </Text>
        </View>
      )}

      {/* Capture feedback */}
      <CaptureFeedback visible={showCaptureFeedback} onHide={onCaptureFeedbackHide} />

      {/* Camera controls */}
      <View className="absolute bottom-0 left-0 right-0 bg-transparent pb-10 px-5 items-center">
        {/* Mode selector */}
        <View className="flex-row bg-black/60 rounded-full p-1 mb-5">
          <TouchableOpacity
            className={`px-6 py-2.5 rounded-full ${
              cameraMode === 'picture' ? 'bg-blue-500' : ''
            }`}
            onPress={() => onModeChange('picture')}
          >
            <Text className={`text-white text-base font-medium ${cameraMode === 'picture' ? 'font-semibold' : ''}`}>
              📷 Foto
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`px-6 py-2.5 rounded-full ${
              cameraMode === 'video' ? 'bg-blue-500' : ''
            }`}
            onPress={() => onModeChange('video')}
          >
            <Text className={`text-white text-base font-medium ${cameraMode === 'video' ? 'font-semibold' : ''}`}>
              🎥 Video
            </Text>
          </TouchableOpacity>
        </View>

        {/* Toggle camera button */}
        <TouchableOpacity
          className="absolute top-5 right-5 bg-black/60 w-12 h-12 rounded-full items-center justify-center"
          onPress={onToggleCamera}
        >
          <Text className="text-white text-2xl">🔄</Text>
        </TouchableOpacity>

        {/* Capture button */}
        <TouchableOpacity
          className={`w-20 h-20 rounded-full border-[6px] items-center justify-center ${
            isRecording
              ? 'bg-red-500 border-white'
              : 'bg-white border-blue-500'
          }`}
          onPress={() => {
            if (cameraMode === 'picture') {
              onTakePhoto();
            } else {
              if (isRecording) {
                onStopRecording();
              } else {
                onStartRecording();
              }
            }
          }}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <View className="w-[60px] h-[60px] rounded-full bg-red-500" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};
