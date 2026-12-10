import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Button from '../components/Button';
import { PageHeader, ui } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  const confirmSignOut = () => {
    if (Platform.OS === 'web') {
      if (globalThis.confirm('Yakin ingin keluar dari akunmu?')) signOut();
      return;
    }
    Alert.alert('Keluar dari akun?', 'Yakin ingin keluar dari akunmu?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: signOut },
    ]);
  };

  const initials = (user?.name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase()).join('');

  return (
    <Screen>
      <PageHeader
        eyebrow="Akun"
        title="Profil saya"
        subtitle={user?.role === 'mentor' ? 'Akun mentor untuk mengelola tempat belajar milikmu.' : 'Informasi akun untuk perjalanan belajarmu.'}
      />
      <Card style={styles.identity}>
        {initials ? <View style={styles.avatar}><Text style={styles.initials}>{initials}</Text></View> : null}
        <View style={styles.identityText}>
          <Text style={ui.meta}>Halo,</Text>
          <Text accessibilityRole="header" style={ui.section}>{user?.name ?? 'Nama belum tersedia'}</Text>
        </View>
      </Card>

      <Text accessibilityRole="header" style={[ui.section, styles.section]}>Detail akun</Text>
      <Card style={styles.details}>
        <View style={styles.field}>
          <Text style={ui.meta}>Nama lengkap</Text>
          <Text selectable style={[ui.body, styles.value]}>{user?.name ?? 'Belum tersedia'}</Text>
        </View>
        <View style={ui.divider} />
        <View style={styles.field}>
          <Text style={ui.meta}>Email</Text>
          <Text selectable style={[ui.body, styles.value]}>{user?.email ?? 'Belum tersedia'}</Text>
        </View>
        <View style={ui.divider} />
        <View style={styles.field}>
          <Text style={ui.meta}>{user?.role === 'mentor' ? 'Peran akun' : 'ID siswa'}</Text>
          <Text selectable style={[ui.body, styles.value]}>{user?.role === 'mentor' ? 'Mentor' : user?.student_id ?? 'Belum tersedia'}</Text>
        </View>
      </Card>

      <View style={styles.session}>
        <Text accessibilityRole="header" style={ui.section}>Sesi akun</Text>
        <Text style={ui.meta}>Setelah keluar, masuk kembali untuk mengakses akunmu.</Text>
        <Button title="Keluar dari akun" variant="secondary" onPress={confirmSignOut} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 24, marginBottom: 24 },
  identityText: { flex: 1, gap: 4 },
  avatar: { width: 64, minHeight: 64, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 24, lineHeight: 32, fontWeight: '700', color: colors.card },
  section: { marginBottom: 16 },
  details: { paddingHorizontal: 24, paddingVertical: 8, marginBottom: 0 },
  field: { gap: 8, paddingVertical: 16 },
  value: { fontWeight: '600' },
  session: { gap: 16, marginTop: 32, marginBottom: 16 },
});
