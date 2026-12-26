// Expo Router root layout
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { TOKENS } from '@/theme/tokens';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: TOKENS.paper },
          headerTintColor: TOKENS.ink,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: TOKENS.ivory },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'GATESYNC Mobile' }} />
        <Stack.Screen name="visitor/register" options={{ title: 'Visit Registration' }} />
        <Stack.Screen name="visitor/pass" options={{ title: 'Digital Passport' }} />
        <Stack.Screen name="visitor/journey" options={{ title: 'NextStep Journey' }} />
        <Stack.Screen name="visitor/checklist" options={{ title: 'Lab Safety Checklist' }} />
        <Stack.Screen name="host/requests" options={{ title: 'Host Approval Inbox' }} />
        <Stack.Screen name="security/scan" options={{ title: 'Security QR / NFC Scanner' }} />
        <Stack.Screen name="lab/assets" options={{ title: 'Lab Equipment & Returns' }} />
        <Stack.Screen name="admin/overview" options={{ title: 'Admin Command Summary' }} />
      </Stack>
    </>
  );
}
