import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { appColors, radius } from '../../constants/appColors';

/**
 * type: 'primary' (nền đen) | 'outline' (viền xám) | 'ghost' (nền xám nhạt) | 'link'
 */
export const Button = ({
  text,
  onPress,
  color,
  textColor,
  type = 'primary',
  style,
  textStyle,
  icon,
  iconFlex = 'right',
  loading = false,
  disabled = false,
}) => {
  if (type === 'link') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        style={[styles.linkBtn, style]}
        activeOpacity={0.6}
      >
        <Text style={[styles.linkText, { color: textColor || appColors.text }, textStyle]}>
          {text}
        </Text>
      </TouchableOpacity>
    );
  }

  const variant = {
    primary: { bg: appColors.primary, fg: appColors.white, border: appColors.primary },
    outline: { bg: appColors.white, fg: appColors.text, border: appColors.gray },
    ghost: { bg: appColors.surface, fg: appColors.text, border: appColors.surface },
  }[type] || { bg: appColors.primary, fg: appColors.white, border: appColors.primary };

  const bg = color || variant.bg;
  const fg = textColor || variant.fg;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.container,
        { backgroundColor: bg, borderColor: color || variant.border },
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && iconFlex === 'left' ? icon : null}
          <Text style={[styles.text, { color: fg }, textStyle]}>{text}</Text>
          {icon && iconFlex === 'right' ? icon : null}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 54,
    paddingHorizontal: 24,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  disabled: {
    opacity: 0.35,
  },
  text: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  linkBtn: {
    paddingVertical: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default Button;
