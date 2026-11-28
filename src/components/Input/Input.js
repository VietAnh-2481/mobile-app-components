import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Text as RNText,
  Image,
} from 'react-native';
import { appColors, radius } from '../../constants/appColors';

export const Input = ({
  value,
  onChangeText,
  placeholder,
  label,
  isPassword = false,
  allowClear = false,
  type,
  prefix,
  suffix,
  placeholderTextColor = appColors.textLight,
  style,
  inputStyle,
}) => {
  const [isShowPassword, setIsShowPassword] = useState(isPassword);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View>
      {label ? <RNText style={styles.label}>{label}</RNText> : null}
      <View style={[styles.container, isFocused && styles.containerFocused, style]}>
        {prefix ? <View style={styles.prefix}>{prefix}</View> : null}
        <TextInput
          style={[styles.input, inputStyle]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor}
          secureTextEntry={isShowPassword}
          keyboardType={type || 'default'}
          autoCapitalize="none"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          cursorColor={appColors.primary}
          selectionColor={appColors.primary}
        />
        {suffix ? suffix : null}
        {isPassword ? (
          <TouchableOpacity
            onPress={() => setIsShowPassword(!isShowPassword)}
            style={styles.eyeBtn}
          >
            <Image
              source={
                isShowPassword
                  ? require('../../../img/Hidden_icon.png')
                  : require('../../../img/Visibility_icon.png')
              }
              style={styles.eyeIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        ) : value && allowClear ? (
          <TouchableOpacity onPress={() => onChangeText('')} style={styles.clearBtn}>
            <View style={styles.clearCircle}>
              <RNText style={styles.clearText}>✕</RNText>
            </View>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: appColors.text,
    marginBottom: 8,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: appColors.surface,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    height: 54,
    backgroundColor: appColors.surface,
  },
  containerFocused: {
    borderColor: appColors.primary,
    backgroundColor: appColors.white,
  },
  prefix: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: appColors.text,
    height: '100%',
  },
  eyeBtn: {
    padding: 6,
  },
  eyeIcon: {
    width: 18,
    height: 18,
    tintColor: appColors.textSecondary,
  },
  clearBtn: {
    padding: 6,
  },
  clearCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: appColors.gray2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    fontSize: 9,
    color: appColors.white,
    fontWeight: '700',
  },
});

export default Input;
