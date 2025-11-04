import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';

interface VideoPlayerProps {
  uri: string;
  fullScreen?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  showControls?: boolean;
}

export interface VideoPlayerRef {
  pause: () => void;
  play: () => void;
  getPlayer: () => any;
}

export const VideoPlayer = forwardRef<VideoPlayerRef, VideoPlayerProps>(({
  uri,
  fullScreen = false,
  autoPlay = false,
  loop = false,
  muted = false,
  showControls = true,
}, ref) => {
  const isMountedRef = useRef(true);
  const playerRef = useRef<any>(null);
  
  const player = useVideoPlayer(uri, (player) => {
    if (player && isMountedRef.current) {
      player.loop = loop;
      player.muted = muted;
      playerRef.current = player;
      
      if (autoPlay) {
        player.play();
      }
    }
  });

  useImperativeHandle(ref, () => ({
    pause: () => {
      if (playerRef.current) {
        try {
          playerRef.current.pause();
        } catch (error) {
          console.log('Error al pausar video:', error);
        }
      }
    },
    play: () => {
      if (playerRef.current) {
        try {
          playerRef.current.play();
        } catch (error) {
          console.log('Error al reproducir video:', error);
        }
      }
    },
    getPlayer: () => playerRef.current,
  }));

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  if (!player) {
    return (
      <View style={[styles.loadingContainer, fullScreen && styles.fullScreen]}>
        <ActivityIndicator size={fullScreen ? 'large' : 'small'} color="#fff" />
      </View>
    );
  }

  return (
    // @ts-ignore
    <VideoView
      player={player}
      style={fullScreen ? styles.fullScreen : styles.thumbnail}
      contentFit={fullScreen ? 'contain' : 'cover'}
      nativeControls={showControls}
    />
  );
});

VideoPlayer.displayName = 'VideoPlayer';

const styles = StyleSheet.create({
  loadingContainer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  fullScreen: {
    flex: 1,
    width: '100%',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
});
