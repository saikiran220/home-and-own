/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

// CRITICAL: Import React Native core FIRST to ensure EventEmitter is available
// @ts-ignore - React Native types exist but TypeScript language server cache issue
import { StatusBar } from 'react-native';

// Import other dependencies after React Native is initialized
// These imports must happen after React Native core is loaded
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';
// @ts-ignore - react-native-vector-icons types
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AppNavigator from './src/navigation/AppNavigator';

function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider
        settings={{
          icon: (props) => <MaterialCommunityIcons {...props} />,
        }}
      >
        <SafeAreaProvider>
          <StatusBar barStyle="light-content" />
          <AppNavigator />
        </SafeAreaProvider>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}

export default App;
