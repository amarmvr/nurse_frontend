import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Header } from '../../components/Header';
import { OfflineBanner } from '../../components/OfflineBanner';
import { EmptyState } from '../../components/EmptyState';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../constants/theme';
import { useStore } from '../../store';

export default function Assignments() {
  const router = useRouter();
  const [tab, setTab] = useState<'today' | 'requests'>('today');
  const assignments = useStore((s) => s.assignments);
  const newRequests = useStore((s) => s.newRequests);
  const accept = useStore((s) => s.acceptRequest);
  const decline = useStore((s) => s.declineRequest);

  const data = tab === 'today' ? assignments : newRequests;

  return (
    <SafeAreaView style={styles.safe} testID="assignments-screen" edges={['top']}>
      <OfflineBanner />
      <Header title="My Assignments" showBack={false} />
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'today' && styles.tabActive]}
          onPress={() => setTab('today')}
          testID="tab-today"
        >
          <Text style={[styles.tabTxt, tab === 'today' && { color: Colors.teal }]}>
            Today’s schedule
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'requests' && styles.tabActive]}
          onPress={() => setTab('requests')}
          testID="tab-requests"
        >
          <Text style={[styles.tabTxt, tab === 'requests' && { color: Colors.teal }]}>
            New requests {newRequests.length > 0 ? `(${newRequests.length})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {data.length === 0 ? (
        <EmptyState
          title={tab === 'today' ? 'All clear!' : 'No new requests'}
          description={tab === 'today' ? 'No visits scheduled today.' : 'You’re all caught up.'}
          icon="checkmark-circle-outline"
        />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <View style={styles.timeChip}>
                  <Text style={styles.timeChipTxt}>{item.slot}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.title}>{item.careTitle}</Text>
                  <Text style={styles.sub}>
                    {new Date(item.date).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      day: '2-digit',
                      month: 'short',
                    })}{' '}
                    · {item.duration}h
                  </Text>
                </View>
                <Text style={styles.amount}>₹{item.netCost}</Text>
              </View>
              <View style={styles.addressRow}>
                <Ionicons name="location-outline" size={14} color={Colors.textTertiary} />
                <Text style={styles.address} numberOfLines={1}>
                  {item.address}
                </Text>
              </View>
              {item.notes && (
                <View style={styles.notesRow}>
                  <MaterialCommunityIcons name="note-text-outline" size={14} color={Colors.warning} />
                  <Text style={styles.notes}>{item.notes}</Text>
                </View>
              )}
              <View style={styles.actions}>
                {tab === 'today' ? (
                  <>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: Colors.successBg }]}
                      onPress={() =>
                        Alert.alert('Calling patient', `Connecting to ${item.address}…`)
                      }
                      testID={`call-${item.id}`}
                    >
                      <Ionicons name="call" size={16} color={Colors.success} />
                      <Text style={[styles.actionTxt, { color: Colors.success }]}>Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: Colors.teal }]}
                      onPress={() =>
                        router.push({ pathname: '/nurse-visit/[id]', params: { id: item.id } })
                      }
                      testID={`view-${item.id}`}
                    >
                      <Ionicons name="arrow-forward" size={16} color="#fff" />
                      <Text style={[styles.actionTxt, { color: '#fff' }]}>View visit</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: Colors.errorBg }]}
                      onPress={() => decline(item.id)}
                      testID={`decline-${item.id}`}
                    >
                      <Ionicons name="close" size={16} color={Colors.error} />
                      <Text style={[styles.actionTxt, { color: Colors.error }]}>Decline</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: Colors.success }]}
                      onPress={() => {
                        accept(item.id);
                        Alert.alert('Accepted', 'Assignment moved to today’s schedule');
                      }}
                      testID={`accept-${item.id}`}
                    >
                      <Ionicons name="checkmark" size={16} color="#fff" />
                      <Text style={[styles.actionTxt, { color: '#fff' }]}>Accept</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },
  tabs: { flexDirection: 'row', marginHorizontal: Spacing.lg, marginVertical: 8, backgroundColor: Colors.surfaceAlt, borderRadius: Radius.lg, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: Radius.md },
  tabActive: { backgroundColor: Colors.surface },
  tabTxt: { ...Typography.small, color: Colors.textSecondary, fontWeight: '600' as const },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: 14, marginBottom: 12, ...Shadows.card },
  row: { flexDirection: 'row', alignItems: 'center' },
  timeChip: { backgroundColor: Colors.infoBg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.md },
  timeChipTxt: { ...Typography.small, color: Colors.primary, fontWeight: '700' as const },
  title: { ...Typography.bodyBold, color: Colors.textPrimary },
  sub: { ...Typography.small, color: Colors.textSecondary, marginTop: 2 },
  amount: { ...Typography.h4, color: Colors.success, fontWeight: '800' as const },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  address: { ...Typography.small, color: Colors.textTertiary, flex: 1 },
  notesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    backgroundColor: Colors.warningBg,
    padding: 8,
    borderRadius: Radius.sm,
  },
  notes: { ...Typography.small, color: Colors.warning, flex: 1 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 14 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: Radius.md,
    gap: 6,
  },
  actionTxt: { ...Typography.bodyBold, fontWeight: '700' as const },
});
