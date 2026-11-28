import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { appColors } from '../constants/appColors';
import { ChevronIcon } from './Icons';

export const BackButton = ({ onPress, dark = false, style }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    style={[styles.btn, dark ? styles.dark : styles.light, style]}
  >
    <ChevronIcon direction="left" size={16} color={dark ? appColors.white : appColors.text} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  btn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  light: {
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
  },
  dark: {
    backgroundColor: 'rgba(17,17,17,0.45)',
  },
});

export default BackButton;
