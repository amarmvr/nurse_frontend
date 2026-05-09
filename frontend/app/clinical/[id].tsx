import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
// SafeAreaView reused for sticky bar bottom inset
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Header } from '../../components/Header';
import { GradientButton } from '../../components/GradientButton';
import { InputField } from '../../components/InputField';
import { OfflineBanner } from '../../components/OfflineBanner';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../constants/theme';
import { useStore } from '../../store';

const STEPS = ['Pre-visit', 'During visit', 'Post-visit'] as const;

export default function ClinicalDocumentation() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const completeVisit = useStore((s) => s.completeVisit);
  const [step, setStep] = useState(0);

  // Pre-visit
  const [consent, setConsent] = useState(false);
  const [identity, setIdentity] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [kit, setKit] = useState(false);

  // Vitals
  const [bp, setBp] = useState('120/80');
  const [pulse, setPulse] = useState('72');
  const [temp, setTemp] = useState('98.4');
  const [spo2, setSpo2] = useState('98');
  const [glucose, setGlucose] = useState('110');

  // Medication
  const [meds, setMeds] = useState('Metformin 500mg – 1 tab post breakfast\nAtorvastatin 10mg – 1 tab night');

  // Post-visit
  const [obs, setObs] = useState('');
  const [response, setResponse] = useState('Stable & cooperative');
  const [followUp, setFollowUp] = useState(false);

  const preReady = consent && identity && emergency && kit;

  const next = () => {
    if (step === 0 && !preReady) {
      Alert.alert('Complete the checklist before proceeding');
      return;
    }
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    completeVisit(id || '', {
      bookingId: id || '',
      vitals: { bp, pulse, temp, spo2, glucose },
      medications: meds.split('\n').filter((l) => l.trim()).map((line) => ({ name: line, dose: '', time: '' })),
      observations: obs || `Patient ${response.toLowerCase()}. Vitals stable. Care delivered as planned.`,
      followUp,
      patientResponse: response,
      completedAt: new Date().toISOString(),
    });
    router.replace({ pathname: '/visit-success/[id]', params: { id: id || '' } });
  };

  return (
    <SafeAreaView style={styles.safe} testID="clinical-doc" edges={['top']}>
      <OfflineBanner />
      <Header title="Clinical Documentation" subtitle={STEPS[step]} rightIcon="warning-outline" onRightPress={() => router.push({ pathname: '/escalation/[id]', params: { id: id || '' } })} />

      {/* Step indicator */}
      <View style={styles.steps}>
        {STEPS.map((s, i) => (
          <View key={s} style={styles.stepWrap}>
            <View
              style={[
                styles.stepDot,
                {
                  backgroundColor: i <= step ? Colors.primary : Colors.surface,
                  borderColor: i <= step ? Colors.primary : Colors.border,
                },
              ]}
            >
              {i < step ? (
                <Ionicons name="checkmark" size={12} color="#fff" />
              ) : (
                <Text style={[styles.stepNum, { color: i <= step ? '#fff' : Colors.textTertiary }]}>
                  {i + 1}
                </Text>
              )}
            </View>
            <Text style={[styles.stepLabel, i === step && { color: Colors.primary, fontWeight: '700' }]}>
              {s}
            </Text>
          </View>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 140 }}>
        {step === 0 && (
          <View>
            <Text style={styles.sec}>Pre-visit checklist</Text>
            {[
              { key: 'consent', value: consent, set: setConsent, label: 'Patient consent confirmed', icon: 'document-text-outline' },
              { key: 'identity', value: identity, set: setIdentity, label: 'Patient identity verified', icon: 'person-circle-outline' },
              { key: 'emergency', value: emergency, set: setEmergency, label: 'Emergency contact validated', icon: 'call-outline' },
              { key: 'kit', value: kit, set: setKit, label: 'Required kit prepared', icon: 'medkit-outline' },
            ].map((item) => (
              <TouchableOpacity
                key={item.key}
                style={[styles.checkRow, item.value && styles.checkRowActive]}
                onPress={() => item.set(!item.value)}
                testID={`check-${item.key}`}
              >
                <View style={[styles.checkBox, item.value && { backgroundColor: Colors.primary, borderColor: Colors.primary }]}>
                  {item.value && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
                <Ionicons name={item.icon as any} size={20} color={Colors.primary} style={{ marginHorizontal: 12 }} />
                <Text style={styles.checkLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === 1 && (
          <View>
            <Text style={styles.sec}>Vitals</Text>
            <View style={styles.grid}>
              <View style={styles.gridItem}>
                <InputField label="Blood pressure" value={bp} onChangeText={setBp} placeholder="120/80" testID="vital-bp" />
              </View>
              <View style={styles.gridItem}>
                <InputField label="Pulse (bpm)" value={pulse} onChangeText={setPulse} keyboardType="numeric" testID="vital-pulse" />
              </View>
              <View style={styles.gridItem}>
                <InputField label="Temp (°F)" value={temp} onChangeText={setTemp} keyboardType="numeric" testID="vital-temp" />
              </View>
              <View style={styles.gridItem}>
                <InputField label="SpO₂ (%)" value={spo2} onChangeText={setSpo2} keyboardType="numeric" testID="vital-spo2" />
              </View>
            </View>
            <InputField label="Blood glucose (mg/dL)" value={glucose} onChangeText={setGlucose} keyboardType="numeric" testID="vital-glucose" />

            <Text style={styles.sec}>Medication administered</Text>
            <InputField
              label="List of medications & dosage"
              value={meds}
              onChangeText={setMeds}
              multiline
              numberOfLines={4}
              style={{ minHeight: 100, textAlignVertical: 'top' }}
              testID="medications"
            />
          </View>
        )}

        {step === 2 && (
          <View>
            <Text style={styles.sec}>Patient response</Text>
            <View style={styles.respRow}>
              {['Stable & cooperative', 'Stable but anxious', 'Needs attention'].map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.respChip, response === r && styles.respChipActive]}
                  onPress={() => setResponse(r)}
                  testID={`response-${r.split(' ')[0]}`}
                >
                  <Text style={[styles.respTxt, response === r && { color: '#fff' }]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <InputField
              label="Observations & care provided"
              value={obs}
              onChangeText={setObs}
              placeholder="Describe care delivered, observations, instructions given to family…"
              multiline
              numberOfLines={5}
              style={{ minHeight: 120, textAlignVertical: 'top' }}
              testID="observations"
            />

            <TouchableOpacity
              style={[styles.followUp, followUp && styles.followUpActive]}
              onPress={() => setFollowUp(!followUp)}
              testID="follow-up-toggle"
            >
              <View style={[styles.checkBox, followUp && { backgroundColor: Colors.primary, borderColor: Colors.primary }]}>
                {followUp && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.checkLabel}>Follow-up required</Text>
                <Text style={styles.followUpSub}>Schedule a visit within 3 days</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.summary}>
              <View style={[styles.iconBubble, { backgroundColor: Colors.successBg }]}>
                <MaterialCommunityIcons name="clipboard-check" size={20} color={Colors.success} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.summaryTitle}>Visit summary</Text>
                <Text style={styles.summaryTxt}>
                  Vitals: BP {bp} · Pulse {pulse} · Temp {temp}°F · SpO₂ {spo2}%
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <SafeAreaView style={styles.stickyBar} edges={['bottom']}>
        {step > 0 && (
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setStep(step - 1)}
            testID="step-back-btn"
          >
            <Text style={styles.backTxt}>Back</Text>
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }}>
          <GradientButton
            title={step === 2 ? 'Complete visit' : 'Next'}
            onPress={next}
            testID="step-next-btn"
          />
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },
  steps: { flexDirection: 'row', paddingHorizontal: Spacing.lg, marginTop: 8, marginBottom: 12, justifyContent: 'space-between' },
  stepWrap: { alignItems: 'center', flex: 1 },
  stepDot: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  stepNum: { ...Typography.caption, fontSize: 10 },
  stepLabel: { ...Typography.caption, color: Colors.textTertiary, marginTop: 4 },
  sec: { ...Typography.h4, color: Colors.textPrimary, marginTop: 12, marginBottom: 12 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  checkRowActive: { borderColor: Colors.primary, backgroundColor: '#EFF6FF' },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkLabel: { ...Typography.body, color: Colors.textPrimary, flex: 1, fontWeight: '600' as const },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridItem: { flex: 1, minWidth: '47%' },
  respRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  respChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  respChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  respTxt: { ...Typography.small, color: Colors.textPrimary, fontWeight: '600' as const },
  followUp: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 14,
    borderRadius: Radius.lg,
    marginTop: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  followUpActive: { borderColor: Colors.primary, backgroundColor: '#EFF6FF' },
  followUpSub: { ...Typography.small, color: Colors.textSecondary, marginTop: 2 },
  summary: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.successBg, padding: 14, borderRadius: Radius.lg, marginTop: 16 },
  iconBubble: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  summaryTitle: { ...Typography.bodyBold, color: Colors.success },
  summaryTxt: { ...Typography.small, color: Colors.success, marginTop: 2 },
  stickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    gap: 12,
  },
  backBtn: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTxt: { ...Typography.bodyBold, color: Colors.textPrimary },
});
