// Expo Router route: /visitor/register
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { registerMobileVisitor, resumeMobileVisitor } from '@/lib/api';
import { TOKENS } from '@/theme/tokens';

export default function MobileVisitorRegisterScreen() {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [purpose, setPurpose] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim() || !org.trim() || !purpose.trim()) {
      setStatusMsg('Please fill in name, organization, and purpose.');
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await registerMobileVisitor({
          visitor_name: name.trim(),
          organization: org.trim(),
          host_user_id: 'usr-hst-01',
          purpose: purpose.trim(),
          zone: 'Block C · Mechatronics Lab 204',
          scheduled_window: 'Today, 15:00 – 18:00 IST',
          language: 'en',
      });
      setStatusMsg(`Submitted! Visit ID: ${res.visit.id} (Pending Host Approval). Private sign-in code: ${res.resume_code}`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Returning visitor: private sign-in code</Text>
        <TextInput style={styles.input} value={code} onChangeText={setCode} secureTextEntry />
        <TouchableOpacity style={styles.btn} onPress={() => { void resumeMobileVisitor(code).then(() => setStatusMsg('Visitor restored. Open your passport.')).catch(e => setStatusMsg(String(e))); }}>
          <Text style={styles.btnText}>Restore Visitor</Text>
        </TouchableOpacity>
        <Text style={styles.label}>Full Name *</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Kiran Shetty" />

        <Text style={styles.label}>Organization *</Text>
        <TextInput style={styles.input} value={org} onChangeText={setOrg} placeholder="e.g. Deccan Robotics" />

        <Text style={styles.label}>Purpose *</Text>
        <TextInput
          style={[styles.input, { height: 84, textAlignVertical: 'top' }]}
          multiline
          value={purpose}
          onChangeText={setPurpose}
          placeholder="Describe your visit..."
        />

        <TouchableOpacity style={styles.btn} onPress={() => void submit()} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Submitting...' : 'Submit Registration'}</Text>
        </TouchableOpacity>

        {statusMsg && <Text style={styles.msg}>{statusMsg}</Text>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  card: { backgroundColor: TOKENS.paper, borderRadius: 14, padding: 16, gap: 10 },
  label: { fontSize: 12, fontWeight: '600', color: TOKENS.slate },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(23,43,58,0.2)',
    borderRadius: 10,
    padding: 10,
    backgroundColor: TOKENS.ivory,
    color: TOKENS.ink,
  },
  btn: { backgroundColor: TOKENS.teal, borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 6 },
  btnText: { color: TOKENS.paper, fontWeight: '600', fontSize: 14 },
  msg: { marginTop: 6, fontSize: 13, color: TOKENS.ink },
});
