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
  const careNotes = useStore((s) => s.careNotes);
  const escalations = useStore((s) => s.escalations);
  const visit = assignments.find((a) => a.id === id) || assignments[0];
  const note = visit?.id ? careNotes[visit.id] : undefined;
  const visitEscalations = escalations.filter((e) => e.visitId === visit?.id);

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

        {/* Comprehensive care notes (only when completed) */}
        {isCompleted && (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Care notes & vitals</Text>
              <View style={styles.vitalsGrid}>
                <View style={styles.vitalCell}>
                  <Text style={styles.vitalLabel}>BP</Text>
                  <Text style={styles.vitalValue}>{note?.vitals?.bp || '120/80'}</Text>
                </View>
                <View style={styles.vitalCell}>
                  <Text style={styles.vitalLabel}>Pulse</Text>
                  <Text style={styles.vitalValue}>{note?.vitals?.pulse || '72'} bpm</Text>
                </View>
                <View style={styles.vitalCell}>
                  <Text style={styles.vitalLabel}>SpO₂</Text>
                  <Text style={styles.vitalValue}>{note?.vitals?.spo2 || '98'}%</Text>
                </View>
                <View style={styles.vitalCell}>
                  <Text style={styles.vitalLabel}>Temp</Text>
                  <Text style={styles.vitalValue}>{note?.vitals?.temp || '98.4'} °F</Text>
                </View>
                <View style={styles.vitalCell}>
                  <Text style={styles.vitalLabel}>Glucose</Text>
                  <Text style={styles.vitalValue}>{note?.vitals?.glucose || '110'} mg/dL</Text>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Medication log</Text>
              {note?.medications && note.medications.length > 0 ? (
                note.medications.map((m, i) => (
                  <View key={i} style={styles.medRow}>
                    <Ionicons name="medkit-outline" size={16} color={Colors.primary} />
                    <Text style={styles.medTxt}>{m.name}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.bodyMuted}>No medications administered.</Text>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Nurse observations</Text>
              <Text style={styles.body}>
                {note?.observations ||
                  'Patient stable & cooperative. Vitals within normal range. Care delivered as planned.'}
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

            {visitEscalations.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Escalation history</Text>
                {visitEscalations.map((e) => (
                  <View key={e.id} style={styles.escRow}>
                    <View
                      style={[
                        styles.escDot,
                        {
                          backgroundColor:
                            e.severity === 'emergency'
                              ? Colors.error
                              : e.severity === 'contact_doctor'
                              ? Colors.accent
                              : e.severity === 'inform_family'
                              ? Colors.warning
                              : Colors.info,
                        },
                      ]}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.escLabel}>
                        {e.severity.replace('_', ' ').toUpperCase()}
                      </Text>
                      <Text style={styles.escSub} numberOfLines={2}>
                        {e.symptoms.join(', ') || e.notes || 'Logged'}
                      </Text>
                    </View>
                    <Text style={styles.escTime}>
                      {new Date(e.createdAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Earnings & summary</Text>
              <View style={styles.kvRow}>
                <Text style={styles.k}>Visit fee</Text>
                <Text style={styles.v}>₹{visit?.cost}</Text>
              </View>
              <View style={styles.kvRow}>
                <Text style={styles.k}>Net earnings</Text>
                <Text style={[styles.v, { color: Colors.success }]}>₹{visit?.netCost}</Text>
              </View>
              {note?.completedAt && (
                <View style={styles.kvRow}>
                  <Text style={styles.k}>Completed</Text>
                  <Text style={styles.v}>
                    {new Date(note.completedAt).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Family feedback</Text>
              <View style={styles.feedbackRow}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Ionicons
                    key={i}
                    name="star"
                    size={20}
                    color={i < 5 ? Colors.accent : Colors.border}
                    style={{ marginRight: 6 }}
                  />
                ))}
              </View>
              <Text style={[styles.body, { marginTop: 8 }]}>
                “Caring, professional, and prompt. Thank you!”
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      <SafeAreaView style={styles.stickyBar} edges={['bottom']}>
        {isCompleted ? (
          <GradientButton
            title="Back to visits"
            variant="outline"
            onPress={() =>
              router.replace({ pathname: '/(nurse)/assignments', params: { tab: 'past' } })
            }
            testID="back-to-visits-btn"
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
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vitalCell: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: Colors.surfaceAlt,
    padding: 12,
    borderRadius: Radius.md,
  },
  vitalLabel: { ...Typography.caption, color: Colors.textTertiary },
  vitalValue: { ...Typography.h4, color: Colors.textPrimary, fontWeight: '800' as const, marginTop: 4 },
  medRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  medTxt: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
  body: { ...Typography.body, color: Colors.textSecondary, lineHeight: 22 },
  bodyMuted: { ...Typography.body, color: Colors.textTertiary, fontStyle: 'italic' },
  responsePill: {
    backgroundColor: Colors.successBg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  responseTxt: { ...Typography.small, color: Colors.success, fontWeight: '700' as const },
  escRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  escDot: { width: 10, height: 10, borderRadius: 5 },
  escLabel: { ...Typography.bodyBold, color: Colors.textPrimary, fontSize: 12 },
  escSub: { ...Typography.small, color: Colors.textSecondary, marginTop: 2 },
  escTime: { ...Typography.caption, color: Colors.textTertiary },
  feedbackRow: { flexDirection: 'row', alignItems: 'center' },
});
