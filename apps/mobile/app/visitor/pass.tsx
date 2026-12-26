// Expo Router route: /visitor/pass
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { mobileApi, useActiveVisitId, restoreMobileSession } from '@/lib/api';
import { TOKENS } from '@/theme/tokens';

interface VisitDetail {
  id: string;
  visitor_name: string;
  zone: string;
  scheduled_window: string;
  status: string;
  pass_token?: string | null;
}

export default function MobileVisitorPassScreen() {
  const visitId = useActiveVisitId();
  const [visit, setVisit] = useState<VisitDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setError(null);
    setVisit(null);
    void restoreMobileSession().catch(e => { if (active) setError(String(e)); });
    if (!visitId) { setError('No active visit. Register or sign in first.'); return; }
    mobileApi<VisitDetail>(`/api/v1/visits/${visitId}`, 'visitor')
      .then(value => { if (active) setVisit(value); })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : 'Unable to load pass'); });
    return () => { active = false; };
  }, [visitId]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : !visit ? (
        <Text style={styles.muted}>Loading Digital Passport...</Text>
      ) : (
        <View style={styles.card}>
          <View style={styles.banner}>
            <Text style={styles.kicker}>UNIVERSAL DIGITAL PASSPORT</Text>
            <Text style={styles.token}>{visit.pass_token ?? 'PENDING APPROVAL'}</Text>
          </View>
          <View style={styles.body}>
            <Text style={styles.row}>Visitor: {visit.visitor_name}</Text>
            <Text style={styles.row}>Zone: {visit.zone}</Text>
            <Text style={styles.row}>Window: {visit.scheduled_window}</Text>
            <Text style={styles.row}>Status: {visit.status}</Text>
            <Text style={styles.note}>Opaque token only · Zero PII embedded · Revalidated server-side.</Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  card: { backgroundColor: TOKENS.paper, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(23,43,58,0.12)' },
  banner: { backgroundColor: TOKENS.deepBlue, padding: 16 },
  kicker: { color: TOKENS.nile, fontSize: 11, fontWeight: '700' },
  token: { color: TOKENS.lemon, fontSize: 18, fontWeight: '700', marginTop: 4 },
  body: { padding: 16, gap: 8 },
  row: { color: TOKENS.ink, fontSize: 14, fontWeight: '500' },
  note: { color: TOKENS.slate, fontSize: 12, marginTop: 6 },
  muted: { color: TOKENS.slate },
  error: { color: TOKENS.danger },
});
