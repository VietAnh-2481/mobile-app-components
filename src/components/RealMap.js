import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  useEffect,
} from 'react';
import {
  Animated,
  Dimensions,
  Image,
  PanResponder,

  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { appColors } from '../constants/appColors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Kích thước canvas bản đồ rộng hơn màn hình để người dùng có thể kéo lướt tự do
const MAP_WIDTH = SCREEN_WIDTH * 1.8;
const MAP_HEIGHT = SCREEN_HEIGHT * 1.6;

export const RealMap = forwardRef(
  (
    {
      events = [],
      selectedEvent,
      onSelectEvent,
      style,
    },
    ref
  ) => {
    const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
    const scale = useRef(new Animated.Value(1)).current;
    const currentScale = useRef(1);
    const panOffset = useRef({ x: 0, y: 0 });

    const maxPanX = (MAP_WIDTH - SCREEN_WIDTH) / 2;
    const maxPanY = (MAP_HEIGHT - SCREEN_HEIGHT) / 2;

    // Giới hạn toạ độ kéo để không bị trôi khỏi khung bản đồ
    const clampOffset = (x, y) => {
      const boundX = maxPanX * currentScale.current;
      const boundY = maxPanY * currentScale.current;
      return {
        x: Math.max(-boundX, Math.min(boundX, x)),
        y: Math.max(-boundY, Math.min(boundY, y)),
      };
    };

    // PanResponder hỗ trợ vuốt kéo bản đồ mượt mà trên cả Mobile và Web
    const panResponder = useRef(
      PanResponder.create({
        // Không giành quyền chạm ngay khi chạm xuống → ghim (pin) vẫn nhận được tap
        onStartShouldSetPanResponder: () => false,
        // Chỉ bắt đầu kéo bản đồ khi ngón tay thực sự di chuyển đủ xa
        onMoveShouldSetPanResponder: (_, gestureState) =>
          Math.abs(gestureState.dx) > 10 || Math.abs(gestureState.dy) > 10,
        // Không nhường lại cử chỉ giữa chừng khi đang kéo
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          pan.setOffset(panOffset.current);
          pan.setValue({ x: 0, y: 0 });
        },
        onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
          useNativeDriver: false,
        }),
        onPanResponderRelease: () => {
          pan.flattenOffset();
          // @ts-ignore
          const currentX = pan.x._value;
          // @ts-ignore
          const currentY = pan.y._value;
          const clamped = clampOffset(currentX, currentY);
          panOffset.current = clamped;

          Animated.spring(pan, {
            toValue: clamped,
            friction: 7,
            tension: 40,
            useNativeDriver: false,
          }).start();
        },
      })
    ).current;

    // Cung cấp các hàm điều khiển từ bên ngoài (zoom in, zoom out, center, animateToEvent)
    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const nextScale = Math.min(2.2, currentScale.current + 0.35);
        currentScale.current = nextScale;
        Animated.spring(scale, {
          toValue: nextScale,
          friction: 6,
          useNativeDriver: false,
        }).start();
      },
      zoomOut: () => {
        const nextScale = Math.max(0.95, currentScale.current - 0.35);
        currentScale.current = nextScale;
        Animated.spring(scale, {
          toValue: nextScale,
          friction: 6,
          useNativeDriver: false,
        }).start();
      },
      recenter: () => {
        currentScale.current = 1;
        panOffset.current = { x: 0, y: 0 };
        Animated.parallel([
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            friction: 7,
            useNativeDriver: false,
          }),
          Animated.spring(scale, {
            toValue: 1,
            friction: 7,
            useNativeDriver: false,
          }),
        ]).start();
      },
      animateToEvent: (event) => {
        if (!event) return;
        const targetX = -(event.posX - 0.5) * (MAP_WIDTH - SCREEN_WIDTH);
        const targetY = -(event.posY - 0.5) * (MAP_HEIGHT - SCREEN_HEIGHT);
        const clamped = clampOffset(targetX, targetY);
        panOffset.current = clamped;

        Animated.spring(pan, {
          toValue: clamped,
          friction: 7,
          tension: 40,
          useNativeDriver: false,
        }).start();
      },
      animateToRegion: () => {
        // Tương thích ngược với interface MapView
      },
    }));

    // Vẽ icon bên trong marker theo danh mục
    const renderMarkerIcon = (event) => {
      const iconTintColor = '#FFFFFF';
      switch (event.categoryId) {
        case '1': // Sports
          return (
            <Image
              source={require('../../img/ball_icon.png')}
              style={{ width: 17, height: 17, tintColor: iconTintColor }}
              resizeMode="contain"
            />
          );
        case '2': // Music
          return (
            <Image
              source={require('../../img/music_icon.png')}
              style={{ width: 17, height: 17, tintColor: iconTintColor }}
              resizeMode="contain"
            />
          );
        case '3': // Food
          return (
            <Image
              source={require('../../img/food_icon.png')}
              style={{ width: 17, height: 17, tintColor: iconTintColor }}
              resizeMode="contain"
            />
          );
        case '4': // Art
        default:
          return (
            <View style={styles.artIconBox}>
              <View style={styles.artPaletteWhite}>
                <View style={styles.artHoleWhite} />
              </View>
            </View>
          );
      }
    };

    return (
      <View style={[styles.container, style]}>
        {/* Nền bản đồ trực tiếp phủ kín màn hình, đảm bảo không bao giờ bị trắng */}
        <Image
          source={require('../../img/map_background.jpg')}
          style={StyleSheet.absoluteFillObject}
          resizeMode="cover"
        />

        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.mapCanvas,
            {
              transform: [
                { translateX: pan.x },
                { translateY: pan.y },
                { scale: scale },
              ],
            },
          ]}
        >
          {/* Lớp bản đồ tương tác có kích thước cụ thể để vuốt kéo mượt mà */}
          <Image
            source={require('../../img/map_background.jpg')}
            style={styles.mapImage}
            resizeMode="cover"
          />

          {/* Render các Pin Marker dạng ghim bo tròn có đuôi nhọn chuẩn Figma */}
          {events.map((event) => {
            const isSelected = selectedEvent?.id === event.id;
            const pinColor = isSelected ? appColors.accent : appColors.primary;
            const left = event.posX * MAP_WIDTH - 20;
            const top = event.posY * MAP_HEIGHT - 44;

            return (
              <TouchableOpacity
                key={event.id}
                activeOpacity={0.88}
                onPress={() => onSelectEvent?.(event)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={[
                  styles.pinContainer,
                  {
                    left,
                    top,
                    zIndex: isSelected ? 99 : 10,
                    transform: [{ scale: isSelected ? 1.2 : 1.0 }],
                  },
                ]}
              >
                {/* Đầu ghim bo góc mềm mại */}
                <View style={[styles.pinHead, { backgroundColor: pinColor }]}>
                  {renderMarkerIcon(event)}
                </View>

                {/* Đuôi ghim nhọn chỉ xuống đúng toạ độ */}
                <View style={[styles.pinTail, { borderTopColor: pinColor }]} />

                {/* Vòng sáng viền khi đang được chọn */}
                {isSelected && (
                  <View
                    style={[
                      styles.selectedRing,
                      { borderColor: pinColor },
                    ]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </Animated.View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  mapCanvas: {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    left: (SCREEN_WIDTH - MAP_WIDTH) / 2,
    top: (SCREEN_HEIGHT - MAP_HEIGHT) / 2,
    position: 'absolute',
  },
  mapImage: {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
  },
  // Cụm Marker ghim nổi
  pinContainer: {
    position: 'absolute',
    alignItems: 'center',
    width: 44,
    height: 48,
  },
  pinHead: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
  selectedRing: {
    position: 'absolute',
    top: -4,
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    opacity: 0.35,
  },
  artIconBox: {
    width: 17,
    height: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  artPaletteWhite: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    borderWidth: 1.8,
    borderColor: '#FFFFFF',
    padding: 2,
  },
  artHoleWhite: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
});

export default RealMap;
