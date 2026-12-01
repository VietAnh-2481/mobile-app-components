import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  StatusBar,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { appColors, radius } from '../constants/appColors';
import { Text, Space, Button, Input, BackButton, FormMessage } from '../components';
import { useApp } from '../context/AppContext';

export const ResetPasswordScreen = ({ onNavigateBack, onSubmitSuccess }) => {
  const [email, setEmail] = useState('');
  const isValid = /\S+@\S+\.\S+/.test(email);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { requestReset } = useApp();

  const handleSend = async () => {
    if (!isValid) {
      setError('Please enter a valid email.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { devCode } = await requestReset(email);
      onSubmitSuccess?.(email.trim().toLowerCase(), devCode);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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

          <View style={styles.center}>
            {/* Icon khoá trong vòng tròn đồng tâm */}
            <View style={styles.ringOuter}>
              <View style={styles.ringInner}>
                <Image
                  source={require('../../img/Password_icon.png')}
                  style={styles.lockIcon}
                  resizeMode="contain"
                />
              </View>
            </View>

            <Space height={28} />
            <Text text="Locked out?" size={28} weight="800" color={appColors.text} style={styles.heading} />
            <Space height={10} />
            <Text
              text={"It happens. Type the email you signed up with\nand we'll send you a 4-digit code."}
              size={15}
              color={appColors.textSecondary}
              style={styles.desc}
            />
          </View>

          <Space height={36} />

          <Input
            label="Email address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@mail.com"
            type="email-address"
            allowClear
          />

          <Space height={24} />

          <FormMessage text={error} style={{ marginBottom: 14 }} />

          <Button text="Send me a code" onPress={handleSend} loading={loading} />

          <Space height={16} />

          <View style={styles.hint}>
            <View style={[styles.hintDot, isValid && { backgroundColor: appColors.success }]} />
            <Text
              text={isValid ? 'Looks good — ready to send' : 'Check your spam folder if nothing arrives'}
              size={12}
              color={appColors.textSecondary}
            />
          </View>

          <Space height={40} />

          <Button type="link" text="I remember it now" textColor={appColors.text} onPress={onNavigateBack} />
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
  center: {
    alignItems: 'center',
    marginTop: 32,
  },
  ringOuter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    borderColor: appColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    width: 76,
    height: 76,
    borderRadius: radius.lg + 4,
    backgroundColor: appColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockIcon: {
    width: 30,
    height: 30,
    tintColor: appColors.white,
  },
  heading: {
    letterSpacing: -0.8,
    textAlign: 'center',
  },
  desc: {
    textAlign: 'center',
    lineHeight: 22,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  hintDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: appColors.gray2,
  },
});

export default ResetPasswordScreen;
