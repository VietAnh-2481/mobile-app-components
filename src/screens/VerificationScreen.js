import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { appColors, radius } from '../constants/appColors';
import { Text, Space, Button, BackButton, Input, FormMessage } from '../components';
import { useApp } from '../context/AppContext';

const CODE_LENGTH = 4;

export const VerificationScreen = ({
  email = 'vietanh2481@gmail.com',
  purpose = 'verify', // 'verify' (đăng ký) | 'reset' (quên mật khẩu)
  devCode: initialDevCode,
  onNavigateBack,
  onVerifySuccess,
}) => {
  const { verifyCode, resendCode } = useApp();
  const [devCode, setDevCode] = useState(initialDevCode);
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isReset = purpose === 'reset';
  const [code, setCode] = useState(Array(CODE_LENGTH).fill(''));
  const [timer, setTimer] = useState(30);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    if (timer <= 0) return undefined;
    const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  useEffect(() => {
    const t = setTimeout(() => inputRefs[0]?.current?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  const focusAt = (i) => {
    inputRefs[i]?.current?.focus();
    setFocusedIndex(i);
  };

  const handleCodeChange = (text, index) => {
    const clean = text.replace(/[^0-9]/g, '');
    const next = [...code];

    // Dán cả mã OTP
    if (clean.length > 1) {
      const chars = clean.split('').slice(0, CODE_LENGTH);
      chars.forEach((c, i) => {
        if (index + i < CODE_LENGTH) next[index + i] = c;
      });
      setCode(next);
      focusAt(Math.min(index + chars.length, CODE_LENGTH - 1));
      return;
    }

    next[index] = clean;
    setCode(next);
    if (clean && index < CODE_LENGTH - 1) focusAt(index + 1);
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      const next = [...code];
      next[index - 1] = '';
      setCode(next);
      focusAt(index - 1);
    }
  };

  const handleResend = async () => {
    if (timer !== 0) return;
    setError('');
    try {
      const res = await resendCode(email, purpose);
      setDevCode(res.devCode);
      setTimer(30);
      setCode(Array(CODE_LENGTH).fill(''));
      focusAt(0);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConfirm = async () => {
    if (isReset && newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await verifyCode(email, code.join(''), purpose, isReset ? newPassword : undefined);
      onVerifySuccess?.();
    } catch (err) {
      setError(err.message);
      setCode(Array(CODE_LENGTH).fill(''));
      focusAt(0);
    } finally {
      setLoading(false);
    }
  };

  const isFilledAll = code.every((d) => d !== '');
  const formattedTimer = `0:${timer < 10 ? `0${timer}` : timer}`;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <BackButton onPress={onNavigateBack} />

          <Space height={32} />

          <Text text="Almost there" size={30} weight="800" color={appColors.text} style={styles.heading} />
          <Space height={10} />
          <Text text="Type the code we just emailed to" size={15} color={appColors.textSecondary} />
          <View style={styles.emailPill}>
            <Text text={email || 'vietanh2481@gmail.com'} size={14} weight="600" color={appColors.text} />
          </View>

          <Space height={40} />

          {/* OTP dạng gạch chân lớn */}
          <View style={styles.otpRow}>
            {code.map((digit, index) => {
              const isFocused = focusedIndex === index;
              const isFilled = Boolean(digit);
              return (
                <TouchableOpacity
                  key={index}
                  activeOpacity={1}
                  onPress={() => focusAt(index)}
                  style={styles.otpCell}
                >
                  <TextInput
                    ref={inputRefs[index]}
                    style={styles.otpInput}
                    keyboardType="number-pad"
                    maxLength={index === 0 ? CODE_LENGTH : 1}
                    value={digit}
                    onChangeText={(t) => handleCodeChange(t, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    onFocus={() => setFocusedIndex(index)}
                    selectTextOnFocus
                    textAlign="center"
                    cursorColor={appColors.primary}
                    selectionColor={appColors.primary}
                  />
                  <View
                    style={[
                      styles.otpLine,
                      isFilled && styles.otpLineFilled,
                      isFocused && styles.otpLineFocused,
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {isReset && (
            <View style={{ marginTop: 28 }}>
              <Input
                label="New password"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="At least 6 characters"
                isPassword
              />
            </View>
          )}

          <Space height={24} />

          {/* Chưa có dịch vụ gửi email thật → hiện mã do server tạo để demo */}
          {devCode ? (
            <FormMessage tone="info" text={`Demo mode: your code is ${devCode} (also printed in the server log).`} style={{ marginBottom: 12 }} />
          ) : null}
          <FormMessage text={error} style={{ marginBottom: 12 }} />

          <Button
            text={isReset ? 'Reset password' : 'Confirm'}
            onPress={handleConfirm}
            loading={loading}
            disabled={!isFilledAll}
          />

          <Space height={24} />

          <View style={styles.resendRow}>
            <Text text="No email yet?" size={14} color={appColors.textSecondary} />
            {timer > 0 ? (
              <View style={styles.timerChip}>
                <View style={styles.timerDot} />
                <Text text={`Resend in ${formattedTimer}`} size={13} weight="600" color={appColors.text} />
              </View>
            ) : (
              <TouchableOpacity onPress={handleResend} activeOpacity={0.7} style={styles.resendBtn}>
                <Text text="Send again" size={13} weight="700" color={appColors.white} />
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  heading: {
    letterSpacing: -0.8,
  },
  emailPill: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: appColors.surface,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  otpCell: {
    flex: 1,
    height: 72,
    justifyContent: 'flex-end',
  },
  otpInput: {
    flex: 1,
    fontSize: 36,
    fontWeight: '700',
    color: appColors.text,
    textAlign: 'center',
  },
  otpLine: {
    height: 2,
    borderRadius: 1,
    backgroundColor: appColors.gray,
  },
  otpLineFilled: {
    backgroundColor: appColors.primary,
  },
  otpLineFocused: {
    height: 3,
    backgroundColor: appColors.accent,
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: appColors.border,
    backgroundColor: appColors.white,
  },
  timerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: appColors.accent,
  },
  resendBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: appColors.primary,
  },
});

export default VerificationScreen;
