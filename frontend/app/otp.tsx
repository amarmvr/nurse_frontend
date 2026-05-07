import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Header } from '../components/Header';
import { OTPInput } from '../components/OTPInput';
import { GradientButton } from '../components/GradientButton';
import { Colors, Spacing, Typography } from '../constants/theme';
import { useStore } from '../store';

export default function OtpScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [otp, setOtp] = useState('');
  const [seconds, setSeconds] = useState(30);
  const [error, setError] = useState('');
  const login = useStore((s) => s.login);
  const role = useStore((s) => s.role);

  useEffect(() => {
    if (seconds === 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const verify = () => {
    if (otp.length !== 4) {
      setError('Please enter the 4-digit OTP');
      return;
    }
    setError('');
    login(phone || '9999999999');
    router.replace(role === 'family' ? '/(family)/dashboard' : '/(nurse)/dashboard');
  };

  return (
    <SafeAreaView style={styles.safe} testID="otp-screen">
      <Header title="Verify mobile" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, padding: Spacing.lg }}
      >
        <Text style={styles.title}>Enter verification code</Text>
        <Text style={styles.sub}>
          We have sent a 4-digit code to{' '}
          <Text style={{ fontWeight: '700', color: Colors.textPrimary }}>+91 {phone}</Text>
        </Text>

        <View style={{ marginTop: 40 }}>
          <OTPInput value={otp} onChange={setOtp} length={4} />
          {error ? <Text style={styles.err}>{error}</Text> : null}
          <Text style={styles.hint}>Use 1234 for demo</Text>
        </View>

        <View style={styles.resendRow}>
          <Text style={styles.resendTxt}>Didn’t receive the OTP? </Text>
          {seconds > 0 ? (
            <Text style={styles.timer}>Resend in {seconds}s</Text>
          ) : (
            <TouchableOpacity onPress={() => setSeconds(30)} testID="otp-resend">
              <Text style={[styles.timer, { color: Colors.primary }]}>Resend</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{ flex: 1 }} />
        <GradientButton title="Verify & Continue" onPress={verify} testID="otp-verify" />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },
  title: { ...Typography.h2, color: Colors.textPrimary, marginTop: 8 },
  sub: { ...Typography.body, color: Colors.textSecondary, marginTop: 8 },
  err: { ...Typography.small, color: Colors.error, marginTop: 12 },
  hint: { ...Typography.small, color: Colors.textTertiary, marginTop: 8, fontStyle: 'italic' },
  resendRow: { flexDirection: 'row', alignItems: 'center', marginTop: 24 },
  resendTxt: { ...Typography.small, color: Colors.textSecondary },
  timer: { ...Typography.small, color: Colors.textTertiary, fontWeight: '700' as const },
});
