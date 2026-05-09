import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GradientButton } from '../components/GradientButton';
import { Colors, Gradients, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { useStore } from '../store';

export default function PaymentSuccess() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookings = useStore((s) => s.bookings);
  const booking = bookings.find((b) => b.id === id) || bookings[0];

  const scale = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
    // Auto redirect to tracking after 6s if user does nothing
    const t = setTimeout(() => {
      if (booking?.id) {
        router.replace({ pathname: '/tracking/[id]', params: { id: booking.id } });
      }
    }, 6000);
    return () => clearTimeout(t);
  }, [scale, router, booking?.id]);

  return (
    <SafeAreaView style={styles.safe} testID="payment-success">
      <LinearGradient
        colors={Gradients.successCard as any}
        style={styles.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Animated.View style={[styles.checkWrap, { transform: [{ scale }] }]}>
          <Ionicons name="checkmark" size={56} color={Colors.success} />
        </Animated.View>
        <Text style={styles.title}>Payment successful!</Text>
        <Text style={styles.sub}>
          Booking confirmed. Redirecting to live tracking…
        </Text>
      </LinearGradient>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.l}>Booking ID</Text>
          <Text style={styles.r}>#{booking?.id?.toUpperCase()}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.l}>Amount paid</Text>
          <Text style={[styles.r, { color: Colors.success }]}>₹{booking?.netCost}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.l}>Method</Text>
          <Text style={styles.r}>{booking?.paymentMethod || 'UPI'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.l}>Subsidy applied</Text>
          <Text style={[styles.r, { color: Colors.accent }]}>−₹{booking?.subsidy}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <GradientButton
          title="Track Visit"
          onPress={() =>
            router.replace({ pathname: '/tracking/[id]', params: { id: booking?.id || '' } })
          }
          testID="track-visit-btn"
        />
        <GradientButton
          title="View Booking"
          variant="outline"
          onPress={() =>
            router.replace({ pathname: '/visit/[id]', params: { id: booking?.id || '' } })
          }
          testID="view-booking-btn"
        />
        <GradientButton
          title="Back to Home"
          variant="ghost"
          onPress={() => router.replace('/(family)/dashboard')}
          testID="success-home-btn"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },
  hero: { padding: 32, alignItems: 'center', paddingTop: 64, paddingBottom: 56 },
  checkWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.floating,
  },
  title: { ...Typography.h1, color: '#fff', marginTop: 24, fontWeight: '800' as const },
  sub: { ...Typography.body, color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginTop: 8 },
  card: {
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    borderRadius: Radius.xl,
    padding: 18,
    ...Shadows.card,
    marginTop: -28,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  l: { ...Typography.body, color: Colors.textSecondary },
  r: { ...Typography.bodyBold, color: Colors.textPrimary },
  actions: { padding: Spacing.lg, gap: 10 },
});
