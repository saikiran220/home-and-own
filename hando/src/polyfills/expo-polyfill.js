/**
 * Expo Polyfill for React Native CLI projects
 * This file provides minimal polyfills for Expo modules that may be referenced
 * by dependencies but aren't needed in a React Native CLI project.
 */

// Polyfill for process.env.EXPO_OS
if (typeof global !== 'undefined') {
  // Create a minimal process object if it doesn't exist
  if (typeof global.process === 'undefined') {
    const { Platform } = require('react-native');
    global.process = {
      env: {
        EXPO_OS: Platform.OS,
        NODE_ENV: __DEV__ ? 'development' : 'production',
      },
    };
  } else if (!global.process.env) {
    const { Platform } = require('react-native');
    global.process.env = {
      EXPO_OS: Platform.OS,
      NODE_ENV: __DEV__ ? 'development' : 'production',
    };
  } else if (!global.process.env.EXPO_OS) {
    const { Platform } = require('react-native');
    global.process.env.EXPO_OS = Platform.OS;
  }
}

// Polyfill for EXNativeModulesProxy
if (typeof global !== 'undefined') {
  // Mock NativeModulesProxy to prevent warnings
  if (!global.__EXNativeModulesProxy) {
    global.__EXNativeModulesProxy = {
      modulesConstants: {},
      callMethod: () => Promise.resolve(null),
    };
  }
}

// Suppress console warnings for missing Expo modules
const originalWarn = console.warn;
console.warn = function (...args) {
  const message = args[0];
  if (
    typeof message === 'string' &&
    (message.includes('EXNativeModulesProxy') ||
      message.includes('expo-modules-core') ||
      message.includes('process.env.EXPO_OS'))
  ) {
    // Suppress these specific warnings
    return;
  }
  originalWarn.apply(console, args);
};

