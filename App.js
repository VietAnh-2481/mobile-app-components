import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, BackHandler } from 'react-native';
import SplashScreen from './src/screens/SplashScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import VerificationScreen from './src/screens/VerificationScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import HomeScreen from './src/screens/HomeScreen';
import MenuScreen from './src/screens/MenuScreen';
import EventDetailScreen from './src/screens/EventDetailScreen';
import MapViewScreen from './src/screens/MapViewScreen';
import BookingScreen from './src/screens/BookingScreen';
import TicketScreen from './src/screens/TicketScreen';
import MyEventsScreen from './src/screens/MyEventsScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import { AppProvider } from './src/context/AppContext';
import { SwipeBack } from './src/components/SwipeBack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Màn gốc: không có màn nào phía trước để quay lại
const ROOT_SCREENS = ['splash', 'onboarding', 'login', 'home'];

export default function App() {
  // Ngăn xếp màn hình: phần tử cuối là màn đang hiển thị
  const [stack, setStack] = useState(['splash']);
  // Thông tin cho màn xác thực OTP: email, mục đích (verify | reset), mã demo từ server
  const [otp, setOtp] = useState({ email: '', purpose: 'verify', devCode: null });
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [myEventsTab, setMyEventsTab] = useState('tickets');

  const currentScreen = stack[stack.length - 1];

  // Mở màn mới, giữ lịch sử để có thể quay lại
  const navigate = useCallback((screen) => {
    setStack((prev) => (prev[prev.length - 1] === screen ? prev : [...prev, screen]));
  }, []);

  // Quay lại màn trước; nếu không có lịch sử thì về `fallback`
  const goBack = useCallback((fallback = 'home') => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : [fallback]));
  }, []);

  // Xoá lịch sử và bắt đầu lại từ một màn (sau đăng nhập / đăng xuất)
  const resetTo = useCallback((screen) => setStack([screen]), []);

  // Quay về một màn đã có trong lịch sử (vd: Home), nếu chưa có thì reset về màn đó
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
      return false; // Đang ở màn gốc (Login / Home) → cho phép thoát app
    });
    return () => sub.remove();
  }, [stack, currentScreen, goBack]);

  const openMyEvents = (tab) => {
    setMyEventsTab(tab);
    navigate('myEvents');
  };

  const openEvent = (event) => {
    setSelectedEvent(event);
    navigate('eventDetail');
  };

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
            onLoginSuccess={() => resetTo('home')}
          />
        );
      case 'signup':
        return (
          <SignUpScreen
            onNavigateToLogin={() => backTo('login')}
            onSignUpSuccess={(email, devCode) => {
              setOtp({ email, purpose: 'verify', devCode });
              navigate('verification');
            }}
          />
        );
      case 'resetPassword':
        return (
          <ResetPasswordScreen
            onNavigateBack={() => goBack('login')}
            onSubmitSuccess={(email, devCode) => {
              setOtp({ email, purpose: 'reset', devCode });
              navigate('verification');
            }}
          />
        );
      case 'verification':
        return (
          <VerificationScreen
            key={`${otp.email}-${otp.purpose}`}
            email={otp.email}
            purpose={otp.purpose}
            devCode={otp.devCode}
            onNavigateBack={() => goBack('login')}
            onVerifySuccess={() => resetTo('home')}
          />
        );
      case 'home':
        return (
          <HomeScreen
            onOpenDrawer={() => navigate('menu')}
            onNotificationPress={() => navigate('notifications')}
            onOpenMyEvents={() => openMyEvents('tickets')}
            onEventPress={openEvent}
            onNavigateToMap={() => navigate('mapView')}
          />
        );
      case 'eventDetail':
        return (
          <EventDetailScreen
            event={selectedEvent}
            onNavigateBack={() => goBack('home')}
            onBookTicket={(event) => {
              setSelectedEvent(event);
              navigate('booking');
            }}
          />
        );
      case 'mapView':
        return (
          <MapViewScreen
            onNavigateBack={() => goBack('home')}
            onNavigateHome={() => backTo('home')}
            onOpenProfile={() => navigate('menu')}
            onOpenMyEvents={() => openMyEvents('tickets')}
            onEventPress={openEvent}
          />
        );
      case 'menu':
        return (
          <MenuScreen
            onNavigateBack={() => goBack('home')}
            onNavigateTo={(screen) => {
              if (screen === 'logout') resetTo('login');
              else if (screen === 'bookmarks') openMyEvents('saved');
              else if (screen === 'calender') openMyEvents('tickets');
              else console.log('Navigate to:', screen);
            }}
          />
        );
      case 'booking':
        return (
          <BookingScreen
            event={selectedEvent}
            onNavigateBack={() => goBack('home')}
            onConfirm={(ticket) => {
              setSelectedTicket(ticket);
              // Thay màn Booking bằng màn Ticket để Back không quay lại form thanh toán
              setStack((prev) => [...prev.slice(0, -1), 'ticket']);
            }}
          />
        );
      case 'ticket':
        return (
          <TicketScreen
            ticket={selectedTicket}
            onNavigateBack={() => goBack('home')}
            onDone={() => backTo('home')}
            onViewAll={() => {
              setMyEventsTab('tickets');
              setStack(['home', 'myEvents']);
            }}
          />
        );
      case 'myEvents':
        return (
          <MyEventsScreen
            key={myEventsTab}
            initialTab={myEventsTab}
            onOpenEvent={openEvent}
            onOpenTicket={(ticket) => {
              setSelectedTicket(ticket);
              navigate('ticket');
            }}
            onExplore={() => backTo('home')}
            onTabPress={(key) => {
              if (key === 'explore') backTo('home');
              if (key === 'map') navigate('mapView');
              if (key === 'profile') navigate('menu');
            }}
          />
        );
      case 'notifications':
        return <NotificationsScreen onNavigateBack={() => goBack('home')} onOpenEvent={openEvent} />;
      default:
        return null;
    }
  };

  const canSwipeBack = stack.length > 1 && !ROOT_SCREENS.includes(currentScreen);

  return (
    <SafeAreaProvider>
    <AppProvider>
    <View style={styles.container}>
      <SwipeBack key={currentScreen} enabled={canSwipeBack} onBack={() => goBack('home')}>
        {renderScreen()}
      </SwipeBack>
    </View>
    </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
