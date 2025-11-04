import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, Image, ActivityIndicator, Dimensions } from 'react-native';
import { MediaItem } from '../types';
import { VideoPlayer, VideoPlayerRef } from '../components/VideoPlayer';

const { width } = Dimensions.get('window');
const itemWidth = (width - 30) / 2;

interface GalleryScreenProps {
  mediaItems: MediaItem[];
  selectedMedia: MediaItem | null;
  isLoading: boolean;
  onSelectMedia: (item: MediaItem) => void;
  onBack: () => void;
  onDelete: (item: MediaItem) => void;
  onRefresh: () => void;
  onCaptureFromVideo?: (uri: string) => void;
}

export interface GalleryScreenRef {
  pauseAllVideos: () => void;
}

export const GalleryScreen = forwardRef<GalleryScreenRef, GalleryScreenProps>(({
  mediaItems,
  selectedMedia,
  isLoading,
  onSelectMedia,
  onBack,
  onDelete,
  onRefresh,
  onCaptureFromVideo,
}, ref) => {
  const flatListRef = useRef<FlatList>(null);
  const selectedIndexRef = useRef<number>(0);
  const videoPlayersRef = useRef<Map<string, VideoPlayerRef>>(new Map());
  const currentVideoPlayerRef = useRef<VideoPlayerRef | null>(null);

  // Exponer método para pausar todos los videos
  useImperativeHandle(ref, () => ({
    pauseAllVideos: () => {
      // Pausar el video actual si existe
      if (currentVideoPlayerRef.current) {
        currentVideoPlayerRef.current.pause();
      }
      // Pausar todos los videos en el mapa
      videoPlayersRef.current.forEach((playerRef) => {
        if (playerRef) {
          playerRef.pause();
        }
      });
    },
  }));

  // Pausar todos los videos cuando se deselecciona un media
  useEffect(() => {
    if (!selectedMedia) {
      // Pausar todos los videos cuando se sale de la vista detallada
      videoPlayersRef.current.forEach((playerRef) => {
        if (playerRef) {
          playerRef.pause();
        }
      });
      currentVideoPlayerRef.current = null;
    }
  }, [selectedMedia]);

  // Encontrar el índice del media seleccionado
  useEffect(() => {
    if (selectedMedia && mediaItems.length > 0) {
      const index = mediaItems.findIndex(item => item.id === selectedMedia.id);
      if (index !== -1) {
        selectedIndexRef.current = index;
        // Scroll al item seleccionado cuando se abre
        setTimeout(() => {
          flatListRef.current?.scrollToIndex({ index, animated: false });
        }, 100);
      }
    }
  }, [selectedMedia, mediaItems]);

  // Manejar cambio de página al deslizar
  const handleScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    
    if (index >= 0 && index < mediaItems.length && mediaItems[index]) {
      const newItem = mediaItems[index];
      
      // Solo actualizar si es diferente al actual para evitar loops
      if (selectedMedia?.id !== newItem.id) {
        // Pausar el video anterior si existe
        if (currentVideoPlayerRef.current) {
          currentVideoPlayerRef.current.pause();
        }
        
        // Actualizar el video player actual si el nuevo item es un video
        const newPlayerRef = videoPlayersRef.current.get(newItem.id);
        if (newItem.mediaType === 'video' && newPlayerRef) {
          currentVideoPlayerRef.current = newPlayerRef;
        } else {
          currentVideoPlayerRef.current = null;
        }
        
        selectedIndexRef.current = index;
        onSelectMedia(newItem);
      }
    }
  };

  // Manejar errores al hacer scroll a un índice
  const handleScrollToIndexFailed = (info: { index: number; highestMeasuredFrameIndex: number; averageItemLength: number }) => {
    // Intentar scroll nuevamente después de un pequeño delay
    setTimeout(() => {
      if (flatListRef.current && info.index < mediaItems.length) {
        flatListRef.current.scrollToIndex({ index: info.index, animated: false });
      }
    }, 100);
  };

  // Manejar el inicio del scroll - pausar video actual
  const handleScrollBeginDrag = () => {
    if (currentVideoPlayerRef.current) {
      currentVideoPlayerRef.current.pause();
    }
  };

  // Manejar cuando un player está listo
  const handlePlayerReady = (itemId: string, playerRef: VideoPlayerRef) => {
    videoPlayersRef.current.set(itemId, playerRef);
    
    // Si es el item actual, guardarlo como referencia activa
    if (selectedMedia?.id === itemId) {
      currentVideoPlayerRef.current = playerRef;
    }
  };

  if (selectedMedia) {
    const currentIndex = mediaItems.findIndex(item => item.id === selectedMedia.id);
    const totalItems = mediaItems.length;
    const currentItemNumber = currentIndex + 1;

    return (
      <View className="flex-1 bg-black">
        {/* FlatList horizontal para navegación por deslizamiento */}
        <FlatList
          ref={flatListRef}
          data={mediaItems}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          onScrollBeginDrag={handleScrollBeginDrag}
          onScrollToIndexFailed={handleScrollToIndexFailed}
          scrollEventThrottle={16}
          getItemLayout={(data, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
          initialScrollIndex={currentIndex >= 0 ? currentIndex : 0}
          renderItem={({ item, index }) => {
            const isCurrentItem = item.id === selectedMedia.id;
            const playerKey = `video-${item.id}`;
            
            return (
              <View style={{ width, flex: 1 }}>
                {item.mediaType === 'video' ? (
                  <VideoPlayer
                    key={playerKey}
                    ref={(ref) => {
                      if (ref) {
                        handlePlayerReady(item.id, ref);
                        if (isCurrentItem) {
                          currentVideoPlayerRef.current = ref;
                        }
                      }
                    }}
                    uri={item.uri}
                    fullScreen
                    autoPlay={isCurrentItem}
                  />
                ) : (
                  <Image
                    source={{ uri: item.uri }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain"
                  />
                )}
              </View>
            );
          }}
        />

        {/* Contador de items */}
        {totalItems > 1 && (
          <View className="absolute top-16 left-0 right-0 items-center">
            <View className="bg-black/70 px-4 py-2 rounded-full">
              <Text className="text-white text-sm font-medium">
                {currentItemNumber} / {totalItems}
              </Text>
            </View>
          </View>
        )}

        {/* Controles superiores */}
        <View className="absolute top-12 left-0 right-0 flex-row justify-between items-center px-5">
          <TouchableOpacity
            className="bg-black/70 px-5 py-2.5 rounded-lg"
            onPress={() => {
              // Pausar video antes de volver
              if (currentVideoPlayerRef.current) {
                currentVideoPlayerRef.current.pause();
              }
              onBack();
            }}
          >
            <Text className="text-white text-base font-semibold">← Volver</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-red-500/90 px-5 py-2.5 rounded-lg"
            onPress={() => {
              // Pausar video antes de eliminar
              if (currentVideoPlayerRef.current) {
                currentVideoPlayerRef.current.pause();
              }
              onDelete(selectedMedia);
            }}
          >
            <Text className="text-white text-base font-semibold">🗑️ Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <View className="flex-row justify-between items-center p-5 border-b border-gray-800">
        <Text className="text-white text-2xl font-bold">Galería</Text>
        <TouchableOpacity
          className="bg-blue-500 px-5 py-2.5 rounded-lg"
          onPress={onRefresh}
          disabled={isLoading}
        >
          <Text className="text-white text-sm font-semibold">Actualizar</Text>
        </TouchableOpacity>
      </View>

      {isLoading && mediaItems.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#007AFF" />
          <Text className="text-white mt-2.5 text-base">Cargando...</Text>
        </View>
      ) : mediaItems.length === 0 ? (
        <View className="flex-1 items-center justify-center p-10">
          <Text className="text-white text-xl font-semibold mb-2.5 text-center">
            No hay medios guardados
          </Text>
          <Text className="text-gray-400 text-sm text-center">
            Toma fotos o graba videos desde la cámara
          </Text>
        </View>
      ) : (
        <FlatList
          data={mediaItems}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={({ item }) => (
            <View style={{ width: itemWidth, height: 200, margin: 5, position: 'relative' }}>
              <TouchableOpacity
                className="w-full h-full rounded-lg overflow-hidden bg-gray-900"
                onPress={() => onSelectMedia(item)}
              >
                {item.mediaType === 'video' ? (
                  <VideoPlayer uri={item.uri} showControls={false} muted />
                ) : (
                  <Image
                    source={{ uri: item.uri }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                )}
                <View className="absolute bottom-0 left-0 right-0 bg-black/70 p-2.5">
                  <Text className="text-white text-xs font-medium">
                    {item.mediaType === 'video'
                      ? item.duration
                        ? `${Math.round(item.duration)}s`
                        : 'Video'
                      : '📷 Foto'}
                  </Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                className="absolute top-2 right-2 bg-red-500/90 rounded-full w-7 h-7 items-center justify-center"
                onPress={() => onDelete(item)}
              >
                <Text className="text-white text-xl font-bold">×</Text>
              </TouchableOpacity>
            </View>
          )}
          contentContainerStyle={{ padding: 10 }}
        />
      )}
    </View>
  );
});

GalleryScreen.displayName = 'GalleryScreen';
