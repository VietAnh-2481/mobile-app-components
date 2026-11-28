import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, BackHandler } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SplashScreen from './src/screens/SplashScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import LoginScreen from './src/screens/LoginScreen';
import { SwipeBack } from './src/components/SwipeBack';

// Màn gốc: không có màn nào phía trước để quay lại
const ROOT_SCREENS = ['splash', 'onboarding', 'login'];

export default function App() {
  // Ngăn xếp màn hình: phần tử cuối là màn đang hiển thị
  const [stack, setStack] = useState(['splash']);
  const currentScreen = stack[stack.length - 1];

  const goBack = useCallback((fallback = 'login') => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : [fallback]));
  }, []);

  const resetTo = useCallback((screen) => setStack([screen]), []);

  useEffect(() => {
    const timer = setTimeout(() => resetTo('onboarding'), 2000);
    return () => clearTimeout(timer);
  }, [resetTo]);

  // Nút Back cứng trên Android: quay lại màn trước thay vì thoát app
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (currentScreen === 'splash') return true;
      if (stack.length > 1) {
        goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack, currentScreen, goBack]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen />;
      case 'onboarding':
        return <OnboardingScreen onFinish={() => resetTo('login')} />;
      case 'login':
        return (
          <LoginScreen
            onNavigateToSignUp={() => console.log('TODO: Sign up screen')}
            onNavigateToForgotPassword={() => console.log('TODO: Reset password screen')}
            onLoginSuccess={() => console.log('TODO: Home screen')}
          />
        );
      default:
        return null;
    }
  };

  const canSwipeBack = stack.length > 1 && !ROOT_SCREENS.includes(currentScreen);

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <SwipeBack key={currentScreen} enabled={canSwipeBack} onBack={() => goBack('login')}>
          {renderScreen()}
        </SwipeBack>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
