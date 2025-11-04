import { useRef, useState } from 'react';
import * as VideoThumbnails from 'expo-video-thumbnails';
import * as MediaLibrary from 'expo-media-library';
import { saveMediaToStorage } from '../utils/mediaStorage';

export const useVideoCapture = () => {
  const recordingStartTimeRef = useRef<number | null>(null);
  const captureTimesRef = useRef<number[]>([]);
  const [showCaptureFeedback, setShowCaptureFeedback] = useState(false);

  const startRecording = () => {
    captureTimesRef.current = [];
    recordingStartTimeRef.current = Date.now();
  };

  const captureFrameDuringRecording = () => {
    if (!recordingStartTimeRef.current) {
      return;
    }

    const elapsedTime = Date.now() - recordingStartTimeRef.current;
    captureTimesRef.current.push(elapsedTime);

    // Mostrar feedback visual
    setShowCaptureFeedback(true);
    setTimeout(() => {
      setShowCaptureFeedback(false);
    }, 1000);
  };

  const extractCapturedFrames = async (videoUri: string): Promise<void> => {
    if (captureTimesRef.current.length === 0) {
      return;
    }

    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        return;
      }

      for (const captureTime of captureTimesRef.current) {
        try {
          const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
            time: captureTime,
            quality: 0.9,
          });

          const asset = await MediaLibrary.createAssetAsync(uri);
          await saveMediaToStorage(asset.id);
        } catch (error) {
          console.error('Error al extraer frame:', error);
        }
      }

      captureTimesRef.current = [];
    } catch (error) {
      console.error('Error al extraer frames capturados:', error);
    }
  };

  const stopRecording = () => {
    recordingStartTimeRef.current = null;
  };

  return {
    showCaptureFeedback,
    startRecording,
    captureFrameDuringRecording,
    extractCapturedFrames,
    stopRecording,
  };
};

