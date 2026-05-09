import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { Header } from '../../components/Header';
import { StatusBadge } from '../../components/StatusBadge';
import { OfflineBanner } from '../../components/OfflineBanner';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../constants/theme';
import { useStore } from '../../store';

export default function VisitDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookings = useStore((s) => s.bookings);
  const careNotes = useStore((s) => s.careNotes);
  const booking = bookings.find((b) => b.id === id) || bookings[0];
  const note = booking?.id ? careNotes[booking.id] : undefined;

  const isCompleted = booking?.status === 'completed';
  const vitals = note?.vitals || { bp: '120/80', pulse: '72', temp: '98.4', spo2: '98', glucose: '110' };

  return (
    <SafeAreaView style={styles.safe} testID="visit-details" edges={['top']}>
      <OfflineBanner />
      <Header title="Visit Details" />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 60 }}>
        {/* Header card */}
        <View style={styles.headerCard}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{booking?.careTitle}</Text>
              <Text style={styles.sub}>
                {new Date(booking?.date || Date.now()).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: '2-digit',
                  month: 'short',
                })}{' '}
                · {booking?.slot}
              </Text>
            </View>
            <StatusBadge status={booking?.status as any} />
          </View>
          <View style={styles.divider} />
          <View style={styles.nurseRow}>
            <Image source={{ uri: booking?.nurseAvatar }} style={styles.avatar} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.nurseName}>{booking?.nurseName}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <FontAwesome5 name="star" size={11} color={Colors.accent} solid />
                <Text style={styles.smallTxt}>4.9 · 187 reviews</Text>
              </View>
            </View>
            {!isCompleted && (
              <TouchableOpacity style={styles.callBtn}>
                <Ionicons name="call" size={18} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service location</Text>
          <View style={styles.row}>
            <Ionicons name="location" size={18} color={Colors.primary} />
            <Text style={[styles.body, { marginLeft: 8, flex: 1 }]}>{booking?.address}</Text>
          </View>
        </View>

        {/* Notes */}
        {booking?.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Special instructions</Text>
            <Text style={styles.body}>{booking.notes}</Text>
          </View>
        )}

        {/* Care notes (if completed) */}
        {isCompleted && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Care notes</Text>
            <View style={styles.vitalRow}>
              <View style={styles.vital}>
                <Text style={styles.vitalLabel}>BP</Text>
                <Text style={styles.vitalValue}>{vitals.bp}</Text>
              </View>
              <View style={styles.vital}>
                <Text style={styles.vitalLabel}>Pulse</Text>
                <Text style={styles.vitalValue}>{vitals.pulse} bpm</Text>
              </View>
              <View style={styles.vital}>
                <Text style={styles.vitalLabel}>SpO₂</Text>
                <Text style={styles.vitalValue}>{vitals.spo2}%</Text>
              </View>
              <View style={styles.vital}>
                <Text style={styles.vitalLabel}>Temp</Text>
                <Text style={styles.vitalValue}>{vitals.temp} °F</Text>
              </View>
            </View>
            {note?.medications && note.medications.length > 0 && (
              <View style={{ marginTop: 12 }}>
                <Text style={styles.smallSec}>Medications administered</Text>
                {note.medications.map((m, i) => (
                  <Text key={i} style={[styles.body, { marginTop: 4 }]}>
                    • {m.name}
                  </Text>
                ))}
              </View>
            )}
            <Text style={[styles.body, { marginTop: 12 }]}>
              {note?.observations ||
                'Patient stable. Wound dressing changed; suture site healing well, no signs of infection. Advised continued antibiotics and follow-up in 3 days.'}
            </Text>
            {note?.patientResponse && (
              <View style={styles.responsePill}>
                <Text style={styles.responseTxt}>Patient: {note.patientResponse}</Text>
              </View>
            )}
            {note?.followUp && (
              <View style={[styles.responsePill, { backgroundColor: Colors.warningBg }]}>
                <Text style={[styles.responseTxt, { color: Colors.warning }]}>
                  Follow-up scheduled within 3 days
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Cost */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment summary</Text>
          <View style={styles.payRow}>
            <Text style={styles.body}>Subtotal</Text>
            <Text style={styles.bodyBold}>₹{booking?.cost}</Text>
          </View>
          <View style={styles.payRow}>
            <Text style={[styles.body, { color: Colors.accent }]}>BPL subsidy</Text>
            <Text style={[styles.bodyBold, { color: Colors.accent }]}>−₹{booking?.subsidy}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalL}>Total paid</Text>
            <Text style={styles.totalR}>₹{booking?.netCost}</Text>
          </View>
        </View>

        {/* Rating prompt */}
        {isCompleted && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rate your experience</Text>
            <View style={styles.starRow}>
              {Array.from({ length: 5 }).map((_, i) => (
                <TouchableOpacity key={i} testID={`star-${i + 1}`}>
                  <FontAwesome5
                    name="star"
                    size={32}
                    color={i < 5 ? Colors.accent : Colors.border}
                    solid
                    style={{ marginRight: 8 }}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },
  headerCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: 16, ...Shadows.card },
  row: { flexDirection: 'row', alignItems: 'center' },
  title: { ...Typography.h3, color: Colors.textPrimary },
  sub: { ...Typography.small, color: Colors.textSecondary, marginTop: 4 },
  divider: { height: 1, backgroundColor: Colors.divider, marginVertical: 14 },
  nurseRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  nurseName: { ...Typography.bodyBold, color: Colors.textPrimary },
  smallTxt: { ...Typography.small, color: Colors.textSecondary },
  callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: 16,
    marginTop: 12,
    ...Shadows.card,
  },
  sectionTitle: { ...Typography.h4, color: Colors.textPrimary, marginBottom: 8 },
  body: { ...Typography.body, color: Colors.textSecondary, lineHeight: 22 },
  bodyBold: { ...Typography.bodyBold, color: Colors.textPrimary },
  vitalRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vital: { flex: 1, minWidth: '45%', backgroundColor: Colors.surfaceAlt, padding: 12, borderRadius: Radius.md },
  vitalLabel: { ...Typography.caption, color: Colors.textTertiary },
  vitalValue: { ...Typography.h4, color: Colors.textPrimary, fontWeight: '800' as const, marginTop: 4 },
  payRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  totalL: { ...Typography.h4, color: Colors.textPrimary },
  totalR: { ...Typography.h3, color: Colors.primary, fontWeight: '800' as const },
  starRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  smallSec: { ...Typography.caption, color: Colors.textTertiary, fontWeight: '700' as const, textTransform: 'uppercase' as const, letterSpacing: 0.5 },
  responsePill: { backgroundColor: Colors.successBg, paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.pill, alignSelf: 'flex-start', marginTop: 10 },
  responseTxt: { ...Typography.small, color: Colors.success, fontWeight: '700' as const },
});
