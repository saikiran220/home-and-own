import React from 'react';
// @ts-ignore - React Native types exist but TypeScript language server cache issue
import { View } from 'react-native';
import MainLogoWhite from '../screens/assets/onboarding/mainLogo_white.svg';

interface LogoWhiteProps {
  width?: number;
  height?: number;
}

const LogoWhite: React.FC<LogoWhiteProps> = ({ width = 86, height = 32 }) => {
  return (
    <View style={{ width, height }}>
      <MainLogoWhite width={width} height={height} />
    </View>
  );
};

export default LogoWhite;

