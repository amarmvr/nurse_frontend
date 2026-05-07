import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Header } from '../components/Header';
import { OfflineBanner } from '../components/OfflineBanner';
import { Colors, Gradients, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { ABHA_RECORDS } from '../mock-data/abha';
import { useStore } from '../store';

export default function ABHAScreen() {
  const user = useStore((s) => s.user);
  return (
    <SafeAreaView style={styles.safe} testID="abha-screen" edges={['top']}>
      <OfflineBanner />
      <Header title="ABHA & Health Records" />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 40 }}>
        <LinearGradient
          colors={Gradients.primary as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <View style={styles.row}>
            <Ionicons name="shield-checkmark" size={24} color="#fff" />
            <Text style={styles.brand}>ABHA · Ayushman Bharat Health Account</Text>
          </View>
          <Text style={styles.id}>{user?.abhaId || '14-1234-5678-9012'}</Text>
          <Text style={styles.addr}>aarav@abha</Text>
          <View style={styles.qrPlaceholder}>
            <Ionicons name="qr-code" size={48} color="#fff" />
            <Text style={styles.qrTxt}>Show QR at hospitals</Text>
          </View>
        </LinearGradient>

        <Text style={styles.section}>Linked Records</Text>
        {ABHA_RECORDS.map((r) => (
          <View key={r.id} style={styles.recordRow}>
            <View style={styles.recordIcon}>
              <Ionicons name="document-text" size={20} color={Colors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.recordTitle}>{r.type}</Text>
              <Text style={styles.recordSub}>
                {r.hospital} · {r.doctor}
              </Text>
              <Text style={styles.recordDate}>
                {new Date(r.date).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
          </View>
        ))}

        <TouchableOpacity style={styles.linkBtn} testID="link-record-btn">
          <Ionicons name="add" size={18} color={Colors.primary} />
          <Text style={styles.linkBtnTxt}>Link new record</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },
  card: { borderRadius: Radius.xl, padding: 20, ...Shadows.floating },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brand: { ...Typography.bodyBold, color: '#fff', flex: 1 },
  id: { ...Typography.h2, color: '#fff', fontWeight: '800' as const, marginTop: 16, letterSpacing: 1 },
  addr: { ...Typography.body, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  qrPlaceholder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: 14,
    borderRadius: Radius.md,
    marginTop: 16,
  },
  qrTxt: { ...Typography.bodyBold, color: '#fff' },
  section: { ...Typography.h3, color: Colors.textPrimary, marginTop: 24, marginBottom: 12 },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 14,
    marginBottom: 8,
    ...Shadows.card,
  },
  recordIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.infoBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordTitle: { ...Typography.bodyBold, color: Colors.textPrimary },
  recordSub: { ...Typography.small, color: Colors.textSecondary, marginTop: 2 },
  recordDate: { ...Typography.caption, color: Colors.textTertiary, marginTop: 4 },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    gap: 8,
    marginTop: 8,
  },
  linkBtnTxt: { ...Typography.bodyBold, color: Colors.primary },
});
