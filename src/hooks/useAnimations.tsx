import { useEffect } from 'react';
import { useSharedValue, withSpring, withTiming, useAnimatedStyle } from 'react-native-reanimated';
import { useApp } from './useApp';

export const useAnimations = () => {
  const { animations: animationsEnabled } = useApp();

  // Fade animation
  const useFadeIn = (duration = 300) => {
    const opacity = useSharedValue(0);

    useEffect(() => {
      if (animationsEnabled) {
        opacity.value = withTiming(1, { duration });
      } else {
        opacity.value = 1;
      }
    }, [animationsEnabled]);

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: opacity.value
    }));

    return animatedStyle;
  };

  // Scale animation
  const useScaleIn = (duration = 300) => {
    const scale = useSharedValue(0);

    useEffect(() => {
      if (animationsEnabled) {
        scale.value = withSpring(1, {
          damping: 10,
          stiffness: 100
        });
      } else {
        scale.value = 1;
      }
    }, [animationsEnabled]);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }]
    }));

    return animatedStyle;
  };

  // Slide animation
  const useSlideIn = (direction: 'left' | 'right' | 'top' | 'bottom' = 'left', duration = 300) => {
    const translateX = useSharedValue(
      direction === 'left' ? -100 : direction === 'right' ? 100 : 0
    );
    const translateY = useSharedValue(
      direction === 'top' ? -100 : direction === 'bottom' ? 100 : 0
    );

    useEffect(() => {
      if (animationsEnabled) {
        translateX.value = withTiming(0, { duration });
        translateY.value = withTiming(0, { duration });
      } else {
        translateX.value = 0;
        translateY.value = 0;
      }
    }, [animationsEnabled]);

    const animatedStyle = useAnimatedStyle(() => {
      const transform: any[] = [];
      
      if (direction === 'left' || direction === 'right') {
        transform.push({ translateX: translateX.value });
      }
      
      if (direction === 'top' || direction === 'bottom') {
        transform.push({ translateY: translateY.value });
      }

      return { transform };
    });

    return animatedStyle;
  };

  return {
    useFadeIn,
    useScaleIn,
    useSlideIn,
    animationsEnabled
  };
};