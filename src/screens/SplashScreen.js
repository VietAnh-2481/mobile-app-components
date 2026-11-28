import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, StatusBar } from 'react-native';
import { appColors } from '../constants/appColors';
import { Text } from '../components';

export const SplashScreen = () => {
  const fade = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: false }).start();
    Animated.timing(progress, { toValue: 1, duration: 1800, useNativeDriver: false }).start();
  }, []);

  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <Animated.View style={[styles.center, { opacity: fade }]}>
        <View style={styles.markRow}>
          <Text text="evently" size={40} weight="800" color={appColors.white} style={styles.wordmark} />
          <View style={styles.markDot} />
        </View>
        <Text
          text="Good plans start here."
          size={14}
          color="#8E8E93"
          style={styles.tagline}
        />
      </Animated.View>

      <View style={styles.footer}>
        <View style={styles.track}>
          <Animated.View style={[styles.fill, { width: barWidth }]} />
        </View>
        <Text text="v1.0" size={11} color="#5A5A5E" style={styles.version} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.primary,
    justifyContent: 'center',
    paddingHorizontal: 36,
  },
  center: {
    alignItems: 'flex-start',
  },
  markRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  wordmark: {
    letterSpacing: -1.5,
  },
  markDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: appColors.accent,
    marginLeft: 4,
    marginBottom: 10,
  },
  tagline: {
    marginTop: 10,
  },
  footer: {
    position: 'absolute',
    left: 36,
    right: 36,
    bottom: 56,
  },
  track: {
    height: 2,
    backgroundColor: '#2A2A2D',
    borderRadius: 1,
    overflow: 'hidden',
  },
  fill: {
    height: 2,
    backgroundColor: appColors.white,
  },
  version: {
    marginTop: 12,
  },
});

export default SplashScreen;
