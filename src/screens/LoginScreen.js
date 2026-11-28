import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { appColors, radius } from '../constants/appColors';
import { Text, Space, Button, Input, ArrowIcon } from '../components';

export const LoginScreen = ({
  onNavigateToSignUp,
  onNavigateToForgotPassword,
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRemember, setIsRemember] = useState(true);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand mark */}
        <View style={styles.brandRow}>
          <View style={styles.brandBox}>
            <Text text="ev" size={15} weight="800" color={appColors.white} />
          </View>
          <Text text="evently" size={16} weight="700" color={appColors.text} />
        </View>

        <Space height={44} />

        <Text text="Good to see you." size={32} weight="800" color={appColors.text} style={styles.heading} />
        <Space height={8} />
        <Text
          text="Log in to pick up where you left off."
          size={15}
          color={appColors.textSecondary}
        />

        <Space height={36} />

        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@mail.com"
          type="email-address"
          allowClear
        />

        <Space height={18} />

        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          isPassword
        />

        <Space height={18} />

        <View style={styles.rowBetween}>
          <TouchableOpacity
            style={styles.rememberRow}
            onPress={() => setIsRemember(!isRemember)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, isRemember && styles.checkboxOn]}>
              {isRemember && <Text text="✓" size={11} weight="800" color={appColors.white} />}
            </View>
            <Text text="Remember me" size={14} color={appColors.text} />
          </TouchableOpacity>

          <Button
            type="link"
            text="Forgot password?"
            textColor={appColors.textSecondary}
            onPress={() => onNavigateToForgotPassword?.()}
          />
        </View>

        <Space height={32} />

        <Button
          text="Log in"
          onPress={() => onLoginSuccess?.()}
          icon={<ArrowIcon size={16} color={appColors.white} />}
        />

        <Space height={32} />

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text text="or" size={13} color={appColors.textLight} style={styles.dividerText} />
          <View style={styles.dividerLine} />
        </View>

        <Space height={24} />

        {/* Social: 2 nút ngang hàng */}
        <View style={styles.socialRow}>
          <TouchableOpacity style={styles.socialBtn} activeOpacity={0.75}>
            <Image source={require('../../img/logo_gg.png')} style={styles.socialIcon} resizeMode="contain" />
            <Text text="Google" size={14} weight="600" color={appColors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn} activeOpacity={0.75}>
            <Image source={require('../../img/logo_fb.png')} style={styles.socialIcon} resizeMode="contain" />
            <Text text="Facebook" size={14} weight="600" color={appColors.text} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text text="First time here? " size={14} color={appColors.textSecondary} />
        <TouchableOpacity onPress={onNavigateToSignUp} activeOpacity={0.6}>
          <Text text="Sign up free" size={14} weight="700" color={appColors.text} style={styles.underline} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.bg,
  },
  scrollContent: {
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: 24,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: appColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    letterSpacing: -1,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: appColors.gray2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: appColors.white,
  },
  checkboxOn: {
    backgroundColor: appColors.primary,
    borderColor: appColors.primary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: appColors.border,
  },
  dividerText: {
    marginHorizontal: 12,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialBtn: {
    flex: 1,
    height: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: appColors.border,
    backgroundColor: appColors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  socialIcon: {
    width: 20,
    height: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: appColors.border,
  },
  underline: {
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;
