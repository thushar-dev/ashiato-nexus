// Expo Router route: /
import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { TOKENS } from '@/theme/tokens';

const ENTRY_ITEMS = [
  { title: 'Visitor · Register Visit', subtitle: 'EN / KN / HI multilingual form', href: '/visitor/register' as const },
  { title: 'Visitor · Digital Passport', subtitle: 'Opaque QR pass & validity window', href: '/visitor/pass' as const },
  { title: 'Visitor · NextStep Journey', subtitle: 'Backend-driven visit milestones', href: '/visitor/journey' as const },
  { title: 'Visitor · Lab Safety Checklist', subtitle: 'Required PPE acknowledgement', href: '/visitor/checklist' as const },
  { title: 'Host · Approval Inbox', subtitle: 'Approve or reject incoming requests', href: '/host/requests' as const },
  { title: 'Security · QR / NFC Scanner', subtitle: 'Verify pass & check-in/out', href: '/security/scan' as const },
  { title: 'Lab Manager · Assets & Returns', subtitle: 'Inspect & record equipment condition', href: '/lab/assets' as const },
  { title: 'Admin · Executive Summary', subtitle: 'Live campus KPIs & AI briefing', href: '/admin/overview' as const },
];

export default function MobileHomeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>HYPERION 2026 · PS 1.2</Text>
        <Text style={styles.title}>GATESYNC Mobile</Text>
        <Text style={styles.subtitle}>
          One identity. One guided visit. Connected assets. Sharing the FastAPI backend with the web platform.
        </Text>
      </View>

      <View style={styles.grid}>
        {ENTRY_ITEMS.map((item) => (
          <Link key={item.href} href={item.href} asChild>
            <TouchableOpacity style={styles.card} activeOpacity={0.85}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSub}>{item.subtitle}</Text>
            </TouchableOpacity>
          </Link>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16 },
  hero: {
    backgroundColor: TOKENS.deepBlue,
    borderRadius: 16,
    padding: 18,
    gap: 6,
  },
  kicker: { color: TOKENS.nile, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: TOKENS.paper, fontSize: 24, fontWeight: '700' },
  subtitle: { color: TOKENS.nile, fontSize: 13, lineHeight: 19 },
  grid: { gap: 10 },
  card: {
    backgroundColor: TOKENS.paper,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(23,43,58,0.12)',
  },
  cardTitle: { color: TOKENS.ink, fontSize: 15, fontWeight: '600' },
  cardSub: { color: TOKENS.slate, fontSize: 12, marginTop: 3 },
});
