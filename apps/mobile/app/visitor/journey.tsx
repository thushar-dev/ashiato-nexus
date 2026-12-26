// Expo Router route: /visitor/journey
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { mobileApi, useActiveVisitId, restoreMobileSession } from '@/lib/api';
import { TOKENS } from '@/theme/tokens';

interface NextStep {
  key: string;
  title: string;
  detail: string;
  state: string;
}

export default function MobileVisitorJourneyScreen() {
  const visitId = useActiveVisitId();
  const [steps, setSteps] = useState<NextStep[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setError(null);
    setSteps([]);
    void restoreMobileSession().catch(e => { if (active) setError(String(e)); });
    if (!visitId) { setError('No active visit. Register or sign in first.'); return; }
    mobileApi<{ next_steps: NextStep[] }>(`/api/v1/visits/${visitId}`, 'visitor')
      .then((res) => { if (active) setSteps(res.next_steps); })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : 'Unable to load journey'); });
    return () => { active = false; };
  }, [visitId]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        steps.map((s, idx) => (
          <View key={s.key} style={styles.card}>
            <Text style={styles.title}>
              {idx + 1}. {s.title} ({s.state.toUpperCase()})
            </Text>
            <Text style={styles.detail}>{s.detail}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10 },
  card: { backgroundColor: TOKENS.paper, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: 'rgba(23,43,58,0.12)' },
  title: { color: TOKENS.ink, fontSize: 14, fontWeight: '600' },
  detail: { color: TOKENS.slate, fontSize: 12, marginTop: 4 },
  error: { color: TOKENS.danger },
});
