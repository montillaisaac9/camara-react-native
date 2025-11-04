import React, { useEffect } from 'react';
import { Animated, Text, View, StyleSheet } from 'react-native';

interface CaptureFeedbackProps {
  visible: boolean;
  onHide?: () => void;
}

export const CaptureFeedback: React.FC<CaptureFeedbackProps> = ({ visible, onHide }) => {
  const scale = React.useRef(new Animated.Value(0)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Animación de entrada con escala y opacidad
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      // Ocultar después de 1 segundo
      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 0.8,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start(() => {
          onHide?.();
        });
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [visible, scale, opacity, onHide]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          transform: [{ scale }],
        },
      ]}
    >
      <View style={styles.feedbackBox}>
        <Text style={styles.feedbackText}>📸 Captura guardada!</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 150,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackBox: {
    backgroundColor: 'rgba(0, 122, 255, 0.9)',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  feedbackText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
