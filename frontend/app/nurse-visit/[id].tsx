import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
// SafeAreaView reused for sticky bar bottom inset
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Header } from '../../components/Header';
import { GradientButton } from '../../components/GradientButton';
import { VisitTimeline } from '../../components/VisitTimeline';
import { OfflineBanner } from '../../components/OfflineBanner';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../constants/theme';
import { useStore } from '../../store';

export default function NurseVisitDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const assignments = useStore((s) => s.assignments);
  const startVisit = useStore((s) => s.startVisit);
  const visit = assignments.find((a) => a.id === id) || assignments[0];

  const isActive = visit?.status === 'active';
  const isCompleted = visit?.status === 'completed';

  const steps = [
    { key: 'accepted', label: 'Visit accepted', time: 'Yesterday', done: true },
    { key: 'enroute', label: 'En-route to patient', time: isActive || isCompleted ? '10:00 AM' : undefined, done: isActive || isCompleted, active: !isActive && !isCompleted },
    { key: 'started', label: 'Visit started', time: isActive || isCompleted ? '10:30 AM' : undefined, done: isActive || isCompleted, active: isActive && !isCompleted },
    { key: 'documented', label: 'Care documentation', time: isCompleted ? '11:15 AM' : undefined, done: isCompleted, active: isActive },
    { key: 'completed', label: 'Visit completed', time: isCompleted ? '11:30 AM' : undefined, done: isCompleted },
  ];

  return (
    <SafeAreaView style={styles.safe} testID="nurse-visit-details" edges={['top']}>
      <OfflineBanner />
      <Header title="Visit Details" />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 140 }}>
        {/* Patient card */}
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.avatarBox, { backgroundColor: Colors.infoBg }]}>
              <Ionicons name="person" size={26} color={Colors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.title}>{visit?.careTitle}</Text>
              <Text style={styles.sub}>
                {new Date(visit?.date || Date.now()).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: '2-digit',
                  month: 'short',
                })}{' '}
                · {visit?.slot} · {visit?.duration}h
              </Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.detailRow}>
            <Ionicons name="location" size={16} color={Colors.primary} />
            <Text style={styles.detailTxt}>{visit?.address}</Text>
          </View>
          {visit?.notes && (
            <View style={styles.notesBox}>
              <MaterialCommunityIcons name="alert-circle-outline" size={16} color={Colors.warning} />
              <Text style={styles.notesTxt}>{visit.notes}</Text>
            </View>
          )}
        </View>

        {/* Earnings preview */}
        <View style={styles.earnCard}>
          <View>
            <Text style={styles.earnLabel}>Earnings for this visit</Text>
            <Text style={styles.earnValue}>₹{visit?.netCost}</Text>
          </View>
          <MaterialCommunityIcons name="cash-multiple" size={36} color={Colors.success} />
        </View>

        {/* Timeline */}
        <View style={styles.timelineCard}>
          <Text style={styles.cardTitle}>Visit timeline</Text>
          <VisitTimeline steps={steps} />
        </View>

        {/* Patient details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Patient details</Text>
          <View style={styles.kvRow}>
            <Text style={styles.k}>Name</Text>
            <Text style={styles.v}>{visit?.careTitle.split('–')[1]?.trim() || 'Patient'}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.k}>Age</Text>
            <Text style={styles.v}>68 yrs</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.k}>Conditions</Text>
            <Text style={styles.v}>Diabetes, Hypertension</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.k}>Allergies</Text>
            <Text style={styles.v}>Penicillin</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.k}>Emergency</Text>
            <Text style={styles.v}>+91 98xxx xxxxx</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.reportBtn}
          onPress={() => router.push({ pathname: '/escalation/[id]', params: { id: visit?.id } })}
          testID="escalate-btn"
        >
          <Ionicons name="warning-outline" size={18} color={Colors.error} />
          <Text style={styles.reportTxt}>Escalate / Report issue</Text>
        </TouchableOpacity>
      </ScrollView>

      <SafeAreaView style={styles.stickyBar} edges={['bottom']}>
        {isCompleted ? (
          <GradientButton
            title="View care notes"
            onPress={() => router.push({ pathname: '/clinical/[id]', params: { id: visit?.id } })}
          />
        ) : isActive ? (
          <GradientButton
            title="Continue documentation"
            onPress={() => router.push({ pathname: '/clinical/[id]', params: { id: visit?.id } })}
            testID="continue-doc-btn"
          />
        ) : (
          <GradientButton
            title="Start visit"
            onPress={() => {
              startVisit(visit.id);
              router.push({ pathname: '/clinical/[id]', params: { id: visit?.id } });
            }}
            testID="start-visit-btn"
          />
        )}
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: 16, marginBottom: 12, ...Shadows.card },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatarBox: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title: { ...Typography.h4, color: Colors.textPrimary },
  sub: { ...Typography.small, color: Colors.textSecondary, marginTop: 2 },
  divider: { height: 1, backgroundColor: Colors.divider, marginVertical: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailTxt: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
  notesBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.warningBg,
    padding: 10,
    borderRadius: Radius.md,
    marginTop: 10,
  },
  notesTxt: { ...Typography.small, color: Colors.warning, flex: 1 },
  earnCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.successBg,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 12,
  },
  earnLabel: { ...Typography.caption, color: Colors.success },
  earnValue: { ...Typography.h2, color: Colors.success, fontWeight: '800' as const, marginTop: 2 },
  timelineCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: 16, marginBottom: 12, ...Shadows.card },
  cardTitle: { ...Typography.h4, color: Colors.textPrimary, marginBottom: 8 },
  kvRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  k: { ...Typography.body, color: Colors.textSecondary },
  v: { ...Typography.bodyBold, color: Colors.textPrimary },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.errorBg,
    padding: 14,
    borderRadius: Radius.md,
    marginTop: 8,
  },
  reportTxt: { ...Typography.bodyBold, color: Colors.error },
  stickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
});
