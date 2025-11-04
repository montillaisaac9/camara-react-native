import React, { useEffect } from 'react';
import { Animated, View, StyleSheet } from 'react-native';

interface CaptureFlashProps {
  visible: boolean;
  onAnimationComplete?: () => void;
}

export const CaptureFlash: React.FC<CaptureFlashProps> = ({ visible, onAnimationComplete }) => {
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Animación de flash rápido
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onAnimationComplete?.();
      });
    }
  }, [visible, opacity, onAnimationComplete]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.flash,
        {
          opacity,
          zIndex: 1000,
        },
      ]}
      pointerEvents="none"
    />
  );
};

const styles = StyleSheet.create({
  flash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
  },
});
