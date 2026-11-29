import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, BackHandler } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SplashScreen from './src/screens/SplashScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import VerificationScreen from './src/screens/VerificationScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import { SwipeBack } from './src/components/SwipeBack';

// Màn gốc: không có màn nào phía trước để quay lại
const ROOT_SCREENS = ['splash', 'onboarding', 'login'];

export default function App() {
  // Ngăn xếp màn hình: phần tử cuối là màn đang hiển thị
  const [stack, setStack] = useState(['splash']);
  const [userEmail, setUserEmail] = useState('vietanh2481@gmail.com');
  const currentScreen = stack[stack.length - 1];

  const goBack = useCallback((fallback = 'login') => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : [fallback]));
  }, []);

  const navigate = useCallback((screen) => {
    setStack((prev) => (prev[prev.length - 1] === screen ? prev : [...prev, screen]));
  }, []);

  const resetTo = useCallback((screen) => setStack([screen]), []);

  // Quay về một màn đã có trong lịch sử, nếu chưa có thì reset về màn đó
  const backTo = useCallback((screen) => {
    setStack((prev) => {
      const idx = prev.lastIndexOf(screen);
      return idx >= 0 ? prev.slice(0, idx + 1) : [screen];
    });
  }, []);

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
            onNavigateToSignUp={() => navigate('signup')}
            onNavigateToForgotPassword={() => navigate('resetPassword')}
            onLoginSuccess={() => console.log('TODO: Home screen')}
          />
        );
      case 'signup':
        return (
          <SignUpScreen
            onNavigateToLogin={() => backTo('login')}
            onSignUpSuccess={(email) => {
              if (email) setUserEmail(email);
              navigate('verification');
            }}
          />
        );
      case 'resetPassword':
        return (
          <ResetPasswordScreen
            onNavigateBack={() => goBack('login')}
            onSubmitSuccess={(email) => {
              if (email) setUserEmail(email);
              navigate('verification');
            }}
          />
        );
      case 'verification':
        return (
          <VerificationScreen
            email={userEmail}
            onNavigateBack={() => goBack('login')}
            onVerifySuccess={() => console.log('TODO: Home screen')}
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
