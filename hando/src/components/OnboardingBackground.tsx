import React, { useState, useEffect } from 'react';
// @ts-ignore - React Native types exist but TypeScript language server cache issue
import { View, StyleSheet, Dimensions } from 'react-native';
import OnboardingImg from '../screens/assets/onboarding/onboardingimg.svg';

const OnboardingBackground: React.FC = () => {
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }: { window: { width: number; height: number; scale: number; fontScale: number } }) => {
      setDimensions(window);
    });

    return () => subscription?.remove();
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <OnboardingImg 
        width={dimensions.width} 
        height={dimensions.height} 
        preserveAspectRatio="xMidYMid slice"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  background: {
    width: '100%',
    height: '100%',
  },
});

export default OnboardingBackground;
