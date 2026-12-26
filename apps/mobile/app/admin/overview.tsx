// Expo Router route: /admin/overview
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { mobileApi } from '@/lib/api';
import { TOKENS } from '@/theme/tokens';

interface Briefing {
  summary: string;
  facts: string[];
  provider_mode: string;
}

export default function MobileAdminOverviewScreen() {
  const [briefing, setBriefing] = useState<Briefing | null>(null);

  useEffect(() => {
    mobileApi<Briefing>('/api/v1/ai/briefings', 'admin', {
      method: 'POST',
      body: JSON.stringify({ force_refresh: false }),
    })
      .then(setBriefing)
      .catch(() => {});
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.kicker}>MORNING BRIEFING ({briefing?.provider_mode ?? 'loading'})</Text>
        <Text style={styles.summary}>{briefing?.summary ?? 'Loading executive summary...'}</Text>
        {briefing?.facts.map((f) => (
          <Text key={f} style={styles.fact}>• {f}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  card: { backgroundColor: TOKENS.paper, borderRadius: 14, padding: 16, gap: 8 },
  kicker: { fontSize: 11, fontWeight: '700', color: TOKENS.teal },
  summary: { fontSize: 14, color: TOKENS.ink, lineHeight: 20 },
  fact: { fontSize: 12, color: TOKENS.slate },
});
