import React from 'react';
import { View, Text as RNText } from 'react-native';
import { appColors } from '../constants/appColors';

// Bộ icon nét mảnh vẽ bằng View — không phụ thuộc thư viện, đồng bộ phong cách tối giản

export const SearchIcon = ({ size = 18, color = appColors.text }) => (
  <View style={{ width: size, height: size }}>
    <View
      style={{
        width: size * 0.72,
        height: size * 0.72,
        borderRadius: size,
        borderWidth: 1.8,
        borderColor: color,
      }}
    />
    <View
      style={{
        position: 'absolute',
        width: size * 0.36,
        height: 1.8,
        backgroundColor: color,
        borderRadius: 1,
        right: -size * 0.02,
        bottom: size * 0.12,
        transform: [{ rotate: '45deg' }],
      }}
    />
  </View>
);

export const FilterIcon = ({ size = 18, color = appColors.white }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', gap: size * 0.18 }}>
    {[1, 0.7, 0.4].map((w, i) => (
      <View
        key={i}
        style={{
          width: size * w,
          height: 1.8,
          borderRadius: 1,
          backgroundColor: color,
          alignSelf: 'center',
        }}
      />
    ))}
  </View>
);

export const ChevronIcon = ({ size = 16, color = appColors.text, direction = 'right' }) => {
  const rotate = { right: '45deg', left: '-135deg', down: '135deg', up: '-45deg' }[direction];
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.5,
          height: size * 0.5,
          borderTopWidth: 1.8,
          borderRightWidth: 1.8,
          borderColor: color,
          transform: [{ rotate }],
          marginLeft: direction === 'right' ? -size * 0.15 : direction === 'left' ? size * 0.15 : 0,
        }}
      />
    </View>
  );
};

export const ArrowIcon = ({ size = 18, color = appColors.white, direction = 'right' }) => (
  <View
    style={{
      width: size,
      height: size,
      alignItems: 'center',
      justifyContent: 'center',
      transform: [{ rotate: direction === 'left' ? '180deg' : '0deg' }],
    }}
  >
    <View style={{ width: size * 0.8, height: 1.8, backgroundColor: color, borderRadius: 1 }} />
    <View
      style={{
        position: 'absolute',
        right: size * 0.1,
        width: size * 0.42,
        height: size * 0.42,
        borderTopWidth: 1.8,
        borderRightWidth: 1.8,
        borderColor: color,
        transform: [{ rotate: '45deg' }],
      }}
    />
  </View>
);

export const PlusIcon = ({ size = 18, color = appColors.white }) => (
  <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <View style={{ position: 'absolute', width: size, height: 2, backgroundColor: color, borderRadius: 1 }} />
    <View style={{ position: 'absolute', width: 2, height: size, backgroundColor: color, borderRadius: 1 }} />
  </View>
);

export const BookmarkIcon = ({ size = 16, color = appColors.text, filled = false }) => (
  <View style={{ width: size * 0.75, height: size, overflow: 'hidden' }}>
    <View
      style={{
        width: size * 0.75,
        height: size,
        borderWidth: 1.8,
        borderColor: color,
        borderTopLeftRadius: 2,
        borderTopRightRadius: 2,
        backgroundColor: filled ? color : 'transparent',
      }}
    />
    <View
      style={{
        position: 'absolute',
        bottom: -size * 0.28,
        left: size * 0.12,
        width: size * 0.5,
        height: size * 0.5,
        transform: [{ rotate: '45deg' }],
        backgroundColor: appColors.white,
        borderWidth: 1.8,
        borderColor: color,
      }}
    />
  </View>
);

export const HeartIcon = ({ size = 18, color = appColors.text, filled = false }) => (
  <RNText style={{ fontSize: size, color, lineHeight: size * 1.15 }}>{filled ? '♥' : '♡'}</RNText>
);

export const Dot = ({ size = 6, color = appColors.accent, style }) => (
  <View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }, style]} />
);
