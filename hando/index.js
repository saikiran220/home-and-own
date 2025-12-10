/**
 * @format
 */

// Import Expo polyfills first to suppress warnings
import './src/polyfills/expo-polyfill';

// CRITICAL: Import gesture handler FIRST before anything else
// This must be the very first import to ensure proper initialization
import 'react-native-gesture-handler';

// CRITICAL: Import React Native core to ensure native bridge is initialized
// This must happen before any other React Native imports
import { AppRegistry } from 'react-native';

// Now import the App component after React Native is initialized
import App from './App';
import { name as appName } from './app.json';

// Register the app component
AppRegistry.registerComponent(appName, () => App);
