import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, StatusBar, Platform, LogBox } from 'react-native';

LogBox.ignoreLogs([
  'Error syncing selected apps', // Ignora erro do módulo nativo ausente (FloatingWidget)
]);
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { request, PERMISSIONS } from 'react-native-permissions';
import SmartWebView from './src/components/SmartWebView';
import PermissionModal from './src/components/PermissionModal';
import SplashScreen from './src/components/SplashScreen';

enum AppState {
  PERMISSION_MODAL,
  SPLASH,
  WEBVIEW,
}

const App = () => {
  const [currentStep, setCurrentStep] = useState<AppState>(AppState.PERMISSION_MODAL);

  const handleAllowLocation = async () => {
    try {
      const permission = Platform.select({
        android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
        ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
      });

      if (permission) {
        await request(permission);
      }

      setCurrentStep(AppState.SPLASH);
    } catch (error) {
      console.error('Erro ao solicitar permissão:', error);
      setCurrentStep(AppState.SPLASH);
    }
  };

  const handleSplashFinish = () => {
    setCurrentStep(AppState.WEBVIEW);
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="#001a00"
          hidden={currentStep === AppState.WEBVIEW}
        />

        {currentStep === AppState.PERMISSION_MODAL && (
          <PermissionModal visible={true} onAllow={handleAllowLocation} />
        )}

        {currentStep === AppState.SPLASH && (
          <SplashScreen onFinish={handleSplashFinish} />
        )}

        {currentStep === AppState.WEBVIEW && (
          <SmartWebView url="https://app.letswatch.com.br/player" />
        )}
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001a00',
  },
});

export default App;
