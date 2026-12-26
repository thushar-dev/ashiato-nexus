// Expo Router route: /security/scan
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { mobileApi } from '@/lib/api';
import { TOKENS } from '@/theme/tokens';

interface VerifyResult {
  token: string;
  verdict: string;
  reason: string;
  visitor_name?: string | null;
}

export default function MobileSecurityScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [token, setToken] = useState('GS-OPQ-77109');
  const [result, setResult] = useState<VerifyResult | null>(null);

  const verify = async (target: string, simulated: boolean) => {
    const res = await mobileApi<VerifyResult>('/api/v1/passes/verify', 'security', {
      method: 'POST',
      body: JSON.stringify({ token: target.trim(), method: 'qr', zone: 'Mobile Gate', simulated }),
    });
    setResult(res);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.scannerBox}>
        {permission?.granted ? (
          <CameraView
            style={styles.camera}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              if (data) void verify(data, false);
            }}
          />
        ) : (
          <TouchableOpacity style={styles.permBtn} onPress={() => void requestPermission()}>
            <Text style={styles.btnText}>Enable Camera QR Scanner</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Manual Pass Token Fallback</Text>
        <TextInput style={styles.input} value={token} onChangeText={setToken} />
        <TouchableOpacity style={styles.btn} onPress={() => void verify(token, false)}>
          <Text style={styles.btnText}>Verify Token</Text>
        </TouchableOpacity>
      </View>

      {result && (
        <View style={styles.card}>
          <Text style={styles.verdict}>Verdict: {result.verdict}</Text>
          <Text style={styles.sub}>{result.reason}</Text>
          {result.visitor_name && <Text style={styles.sub}>Visitor: {result.visitor_name}</Text>}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  scannerBox: { height: 210, borderRadius: 14, overflow: 'hidden', backgroundColor: TOKENS.deepBlue, justifyContent: 'center', alignItems: 'center' },
  camera: { width: '100%', height: '100%' },
  permBtn: { backgroundColor: TOKENS.teal, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  card: { backgroundColor: TOKENS.paper, borderRadius: 12, padding: 14, gap: 8 },
  label: { fontSize: 12, fontWeight: '600', color: TOKENS.slate },
  input: { borderWidth: 1, borderColor: 'rgba(23,43,58,0.2)', borderRadius: 8, padding: 10, backgroundColor: TOKENS.ivory },
  btn: { backgroundColor: TOKENS.teal, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  btnText: { color: TOKENS.paper, fontWeight: '600' },
  verdict: { fontSize: 16, fontWeight: '700', color: TOKENS.ink },
  sub: { fontSize: 13, color: TOKENS.slate },
});
