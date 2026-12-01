import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { appColors, radius } from '../constants/appColors';
import { Text, Space, Button, Input, BackButton, FormMessage } from '../components';
import { useApp } from '../context/AppContext';

// Đánh giá độ mạnh mật khẩu đơn giản: 0 - 4
const getStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd)) score += 1;
  if (/[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
  return score;
};

const STRENGTH_LABEL = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

export const SignUpScreen = ({ onNavigateToLogin, onSignUpSuccess }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useApp();

  const handleSubmit = async () => {
    if (fullName.trim().length < 2) return setError('Please enter your full name.');
    if (!/\S+@\S+\.\S+/.test(email)) return setError('Please enter a valid email.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirmPassword) return setError("Passwords don't match.");
    if (!agree) return setError('Please accept the Terms and Privacy Policy.');
    setError('');
    setLoading(true);
    try {
      const { devCode } = await register(fullName, email, password);
      onSignUpSuccess?.(email.trim().toLowerCase(), devCode);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const strength = getStrength(password);
  const mismatch = confirmPassword.length > 0 && confirmPassword !== password;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topRow}>
          <BackButton onPress={onNavigateToLogin} />
          <Text text="Step 1 of 2" size={13} weight="600" color={appColors.textLight} />
        </View>

        <Space height={28} />

        <Text text={'Join the\ncrowd.'} size={32} weight="800" color={appColors.text} style={styles.heading} />
        <Space height={8} />
        <Text text="Pick up tickets and save events in seconds." size={15} color={appColors.textSecondary} />

        <Space height={32} />

        <Input label="Full name" value={fullName} onChangeText={setFullName} placeholder="Nguyễn Việt Anh" />
        <Space height={18} />
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@mail.com"
          type="email-address"
          allowClear
        />
        <Space height={18} />
        <Input label="Password" value={password} onChangeText={setPassword} placeholder="At least 8 characters" isPassword />

        {/* Thanh độ mạnh mật khẩu */}
        {password.length > 0 && (
          <View style={styles.strengthRow}>
            <View style={styles.strengthBars}>
              {[0, 1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.strengthBar,
                    i < strength && {
                      backgroundColor: strength >= 3 ? appColors.success : appColors.accent,
                    },
                  ]}
                />
              ))}
            </View>
            <Text text={STRENGTH_LABEL[strength]} size={12} weight="600" color={appColors.textSecondary} />
          </View>
        )}

        <Space height={18} />
        <Input
          label="Confirm password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Repeat password"
          isPassword
          style={mismatch ? styles.inputError : undefined}
        />
        {mismatch && (
          <Text text="Passwords don't match" size={12} color={appColors.danger} style={styles.errorText} />
        )}

        <Space height={20} />

        <TouchableOpacity style={styles.agreeRow} onPress={() => setAgree(!agree)} activeOpacity={0.7}>
          <View style={[styles.checkbox, agree && styles.checkboxOn]}>
            {agree && <Text text="✓" size={11} weight="800" color={appColors.white} />}
          </View>
          <Text size={13} color={appColors.textSecondary} style={{ flex: 1 }}>
            I agree to the <Text text="Terms" size={13} weight="700" color={appColors.text} /> and{' '}
            <Text text="Privacy Policy" size={13} weight="700" color={appColors.text} />
          </Text>
        </TouchableOpacity>

        <Space height={24} />

        <FormMessage text={error} style={{ marginBottom: 14 }} />

        <Button text="Continue" onPress={handleSubmit} loading={loading} />

        <Space height={20} />

        <View style={styles.socialRow}>
          <TouchableOpacity style={styles.socialBtn} activeOpacity={0.75}>
            <Image source={require('../../img/logo_gg.png')} style={styles.socialIcon} resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn} activeOpacity={0.75}>
            <Image source={require('../../img/logo_fb.png')} style={styles.socialIcon} resizeMode="contain" />
          </TouchableOpacity>
        </View>

        <Space height={28} />

        <View style={styles.bottomRow}>
          <Text text="Have an account? " size={14} color={appColors.textSecondary} />
          <TouchableOpacity onPress={onNavigateToLogin} activeOpacity={0.6}>
            <Text text="Log in" size={14} weight="700" color={appColors.text} style={styles.underline} />
          </TouchableOpacity>
        </View>
      </ScrollView>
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
    paddingBottom: 32,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heading: {
    lineHeight: 38,
    letterSpacing: -1,
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 10,
  },
  strengthBars: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: appColors.gray,
  },
  inputError: {
    borderColor: appColors.danger,
  },
  errorText: {
    marginTop: 6,
  },
  agreeRow: {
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
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
  },
  socialBtn: {
    width: 64,
    height: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: appColors.border,
    backgroundColor: appColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIcon: {
    width: 22,
    height: 22,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  underline: {
    textDecorationLine: 'underline',
  },
});

export default SignUpScreen;
