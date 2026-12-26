// Expo Router route: /visitor/checklist
import { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mobileApi, useActiveVisitId, restoreMobileSession } from '@/lib/api';
import { TOKENS } from '@/theme/tokens';

export default function MobileVisitorChecklistScreen() {
  const visitId = useActiveVisitId();
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => { setMsg(null); void restoreMobileSession().catch(e => setMsg(String(e))); }, [visitId]);

  const acknowledge = async () => {
    if (!visitId) { setMsg('Register or sign in first.'); return; }
    try {
      await mobileApi(`/api/v1/visits/${visitId}/checklist`, 'visitor', {
        method: 'POST',
        body: JSON.stringify({ items_acknowledged: ['PPE', 'ESD', 'Laser Safety'] }),
      });
      setMsg('Safety checklist acknowledged and recorded.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Unable to save checklist.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Mechatronics Lab 204 Safety Checklist</Text>
        <Text style={styles.item}>• Closed-toe footwear &amp; ESD strap worn</Text>
        <Text style={styles.item}>• Emergency eyewash &amp; laser boundary briefed</Text>
        <Text style={styles.item}>• No unauthorized external media connected</Text>
        <TouchableOpacity style={styles.btn} onPress={() => void acknowledge()}>
          <Text style={styles.btnText}>Confirm &amp; Record</Text>
        </TouchableOpacity>
        {msg && <Text style={styles.msg}>{msg}</Text>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  card: { backgroundColor: TOKENS.paper, borderRadius: 14, padding: 16, gap: 10 },
  title: { fontSize: 16, fontWeight: '700', color: TOKENS.ink },
  item: { fontSize: 13, color: TOKENS.slate },
  btn: { backgroundColor: TOKENS.teal, borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 6 },
  btnText: { color: TOKENS.paper, fontWeight: '600' },
  msg: { fontSize: 13, color: TOKENS.teal, marginTop: 4 },
});
