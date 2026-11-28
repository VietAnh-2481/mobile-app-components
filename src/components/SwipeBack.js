import React, { useRef } from 'react';
import { Animated, Dimensions, PanResponder, StyleSheet, View } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
// Vùng mép trái nhận cử chỉ vuốt — giữ < 20px để không che nút ‹ (bắt đầu từ x = 20)
const EDGE_WIDTH = 16;
const TRIGGER = SCREEN_WIDTH * 0.28; // Vuốt quá ngưỡng này thì quay lại

/**
 * Bọc một màn hình, cho phép vuốt từ mép trái sang phải để quay lại
 * (giống cử chỉ back của iOS / Android gesture navigation).
 */
export const SwipeBack = ({ enabled = true, onBack, children }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  const reset = () =>
    Animated.spring(translateX, { toValue: 0, friction: 8, useNativeDriver: true }).start();

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => g.dx > 4 && Math.abs(g.dy) < Math.abs(g.dx),
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => translateX.setValue(Math.max(0, g.dx)),
      onPanResponderRelease: (_, g) => {
        if (g.dx > TRIGGER || g.vx > 0.8) {
          Animated.timing(translateX, {
            toValue: SCREEN_WIDTH,
            duration: 180,
            useNativeDriver: true,
          }).start(() => {
            onBackRef.current?.();
            translateX.setValue(0);
          });
        } else {
          reset();
        }
      },
      onPanResponderTerminate: reset,
    })
  ).current;

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.root, { transform: [{ translateX }] }]}>{children}</Animated.View>
      {enabled && <View style={styles.edge} {...responder.panHandlers} />}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#111111',
  },
  edge: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: EDGE_WIDTH,
    zIndex: 9999,
    elevation: 50,
  },
});

export default SwipeBack;
