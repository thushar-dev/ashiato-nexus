// Expo Router route: /host/requests
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '@/lib/api';
import { TOKENS } from '@/theme/tokens';

interface Visit {
  id: string;
  visitor_name: string;
  organization: string;
  zone: string;
  status: string;
}

export default function MobileHostRequestsScreen() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    mobileApi<Visit[]>('/api/v1/visits', 'host').then(setVisits).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (id: string) => {
    await mobileApi(`/api/v1/visits/${id}/approve`, 'host', {
      method: 'POST',
      body: JSON.stringify({ valid_hours: 8 }),
    });
    setMsg(`Approved ${id} and issued Digital Passport.`);
    load();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {msg && <Text style={styles.msg}>{msg}</Text>}
      {visits.map((v) => (
        <View key={v.id} style={styles.card}>
          <Text style={styles.title}>{v.visitor_name} · {v.organization}</Text>
          <Text style={styles.sub}>{v.zone} · Status: {v.status}</Text>
          {v.status === 'Pending' && (
            <TouchableOpacity style={styles.btn} onPress={() => void approve(v.id)}>
              <Text style={styles.btnText}>Approve &amp; Issue Pass</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10 },
  card: { backgroundColor: TOKENS.paper, borderRadius: 12, padding: 14, gap: 6 },
  title: { fontSize: 14, fontWeight: '600', color: TOKENS.ink },
  sub: { fontSize: 12, color: TOKENS.slate },
  btn: { backgroundColor: TOKENS.teal, borderRadius: 8, paddingVertical: 8, alignItems: 'center', marginTop: 4 },
  btnText: { color: TOKENS.paper, fontWeight: '600', fontSize: 12 },
  msg: { color: TOKENS.teal, fontSize: 13, fontWeight: '600' },
});
