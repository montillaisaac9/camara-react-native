import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';
import { MediaItem, SAVED_MEDIA_KEY } from '../types';

export const saveMediaToStorage = async (assetId: string): Promise<void> => {
  const savedMedia = await AsyncStorage.getItem(SAVED_MEDIA_KEY);
  const mediaList: string[] = savedMedia ? JSON.parse(savedMedia) : [];
  mediaList.push(assetId);
  await AsyncStorage.setItem(SAVED_MEDIA_KEY, JSON.stringify(mediaList));
};

export const loadMediaFromStorage = async (): Promise<MediaItem[]> => {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      return [];
    }

    const savedMedia = await AsyncStorage.getItem(SAVED_MEDIA_KEY);
    const mediaIds: string[] = savedMedia ? JSON.parse(savedMedia) : [];

    if (mediaIds.length === 0) {
      return [];
    }

    const items: MediaItem[] = [];
    for (const id of mediaIds) {
      try {
        const asset = await MediaLibrary.getAssetInfoAsync(id);
        if (asset) {
          items.push({
            id: asset.id,
            uri: asset.uri,
            creationTime: asset.creationTime,
            mediaType: asset.mediaType === MediaLibrary.MediaType.video ? 'video' : 'photo',
            duration: asset.duration,
          });
        }
      } catch (e) {
        console.log(`Media ${id} ya no existe`);
      }
    }

    items.sort((a, b) => b.creationTime - a.creationTime);
    
    // Limpiar IDs que ya no existen
    const validIds = items.map(i => i.id);
    await AsyncStorage.setItem(SAVED_MEDIA_KEY, JSON.stringify(validIds));

    return items;
  } catch (error: any) {
    console.error('Error al cargar medios:', error);
    return [];
  }
};

export const removeMediaFromStorage = async (assetId: string): Promise<void> => {
  const savedMedia = await AsyncStorage.getItem(SAVED_MEDIA_KEY);
  const mediaList: string[] = savedMedia ? JSON.parse(savedMedia) : [];
  const updatedList = mediaList.filter(id => id !== assetId);
  await AsyncStorage.setItem(SAVED_MEDIA_KEY, JSON.stringify(updatedList));
};

