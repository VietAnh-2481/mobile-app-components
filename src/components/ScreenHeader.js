import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appColors } from '../constants/appColors';
import { Text } from './Text/Text';
import { BackButton } from './BackButton';

/** Header chuẩn: nút quay lại · tiêu đề giữa · vùng phải (tuỳ chọn) */
export const ScreenHeader = ({ title, onBack, right, style }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }, style]}>
      {onBack ? <BackButton onPress={onBack} /> : <View style={styles.side} />}
      <Text text={title} size={17} weight="700" color={appColors.text} />
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  side: {
    minWidth: 44,
    height: 44,
    justifyContent: 'center',
  },
  right: {
    alignItems: 'flex-end',
  },
});

export default ScreenHeader;
