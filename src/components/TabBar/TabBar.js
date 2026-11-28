import React from 'react';
import { View, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appColors, radius } from '../../constants/appColors';
import { Text } from '../Text/Text';
import { PlusIcon } from '../Icons';

const TABS = [
  { key: 'explore', label: 'Explore', icon: require('../../../img/compass.png') },
  { key: 'events', label: 'Events', icon: require('../../../img/Calendar.png') },
  { key: 'add', label: '', icon: null },
  { key: 'map', label: 'Map', icon: require('../../../img/Location.png') },
  { key: 'profile', label: 'Profile', icon: require('../../../img/Profile.png') },
];

/**
 * Thanh điều hướng dạng "viên thuốc" nổi màu đen.
 * Tab đang chọn hiển thị nền trắng + nhãn, các tab khác chỉ có icon.
 */
export const TabBar = ({ active = 'explore', onTabPress }) => {
  const insets = useSafeAreaInsets();
  return (
  <View style={[styles.wrapper, { bottom: insets.bottom + 10 }]} pointerEvents="box-none">
    <View style={styles.bar}>
      {TABS.map((tab) => {
        if (tab.key === 'add') {
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.addBtn}
              activeOpacity={0.85}
              onPress={() => onTabPress?.(tab.key)}
            >
              <PlusIcon size={16} color={appColors.primary} />
            </TouchableOpacity>
          );
        }
        const isActive = active === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, isActive && styles.tabActive]}
            activeOpacity={0.8}
            onPress={() => onTabPress?.(tab.key)}
          >
            <Image
              source={tab.icon}
              style={[styles.icon, { tintColor: isActive ? appColors.primary : '#8E8E93' }]}
              resizeMode="contain"
            />
            {isActive ? (
              <Text text={tab.label} size={12} weight="700" color={appColors.primary} />
            ) : null}
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 999,
    elevation: 30,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: appColors.primary,
    borderRadius: radius.pill,
    padding: 6,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 12,
  },
  tab: {
    height: 46,
    minWidth: 46,
    borderRadius: radius.pill,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabActive: {
    backgroundColor: appColors.white,
    paddingHorizontal: 16,
  },
  icon: {
    width: 19,
    height: 19,
  },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: appColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 2,
  },
});

export default TabBar;
