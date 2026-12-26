// Expo Router route: /lab/assets
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mobileApi } from '@/lib/api';
import { TOKENS } from '@/theme/tokens';

interface Asset {
  id: string;
  name: string;
  lab: string;
  availability: string;
  condition: string;
}

export default function MobileLabAssetsScreen() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    mobileApi<Asset[]>('/api/v1/assets', 'lab').then(setAssets).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const markGoodReturn = async (id: string) => {
    await mobileApi(`/api/v1/assets/${id}/return`, 'lab', {
      method: 'POST',
      body: JSON.stringify({ condition: 'Good', notes: 'Returned via mobile lab inspection.' }),
    });
    setMsg(`Returned ${id} in Good condition.`);
    load();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {msg && <Text style={styles.msg}>{msg}</Text>}
      {assets.map((a) => (
        <View key={a.id} style={styles.card}>
          <Text style={styles.title}>{a.id} · {a.name}</Text>
          <Text style={styles.sub}>{a.lab} · {a.availability} · Cond: {a.condition}</Text>
          {a.availability === 'Checked Out' && (
            <TouchableOpacity style={styles.btn} onPress={() => void markGoodReturn(a.id)}>
              <Text style={styles.btnText}>Record Return (Good)</Text>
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
