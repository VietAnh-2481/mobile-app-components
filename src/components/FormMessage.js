import React from 'react';
import { View, StyleSheet } from 'react-native';
import { appColors, radius } from '../constants/appColors';
import { Text } from './Text/Text';

const TONES = {
  error: { bg: appColors.dangerSoft, border: '#F6D3D4', dot: appColors.danger },
  info: { bg: appColors.surface, border: appColors.border, dot: appColors.textSecondary },
  success: { bg: '#EAF6F0', border: '#CDEBDC', dot: appColors.success },
  warning: { bg: appColors.accentSoft, border: '#FFD9C7', dot: appColors.accent },
};

/** Hộp thông báo nhỏ dùng trong form (lỗi API, mã OTP demo, trạng thái server...) */
export const FormMessage = ({ tone = 'error', text, style }) => {
  if (!text) return null;
  const t = TONES[tone] || TONES.error;
  return (
    <View style={[styles.box, { backgroundColor: t.bg, borderColor: t.border }, style]}>
      <View style={[styles.dot, { backgroundColor: t.dot }]} />
      <Text text={text} size={13} color={appColors.text} style={styles.text} />
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 6 },
  text: { flex: 1, lineHeight: 19 },
});

export default FormMessage;
