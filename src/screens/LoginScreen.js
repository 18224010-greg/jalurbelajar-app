import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import TextField from '../components/TextField';
import Button from '../components/Button';
import Card from '../components/Card';
import RoleChoice from '../components/RoleChoice';
import { PageHeader, Notice, ui } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm } from '../utils/validators';
import { colors } from '../theme';

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);

  const update = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  const onSubmit = async () => {
    if (loading) return;
    const found = validateLoginForm(form);
    setErrors(found);
    setSubmitError(null);
    if (Object.keys(found).length > 0) return;
    setLoading(true);
    try {
      await signIn(form.email, form.password, role);
    } catch (error) {
      setSubmitError(error.message);
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.intro}>
        <PageHeader
          eyebrow="JalurBelajar"
          title={role === 'mentor' ? 'Bagikan tempat belajarmu.' : 'Belajar punya arah.'}
          subtitle={role === 'mentor' ? 'Kelola lokasi milikmu dan pilih kapan ingin menampilkannya di direktori publik.' : 'Temukan materi sesuai kemampuanmu, lalu lihat kemajuanmu selangkah demi selangkah.'}
        />
        <View style={styles.introNote}>
          <View style={styles.accent} />
          <Text style={[ui.body, styles.noteText]}>Mulai dari yang kamu tahu. Tumbuh lewat yang kamu pelajari.</Text>
        </View>
      </View>

      <Card style={styles.form}>
        <RoleChoice role={role} onChange={(value) => { setRole(value); setSubmitError(null); }} disabled={loading} />
        <View style={styles.formHeading}>
          <Text accessibilityRole="header" style={ui.section}>{role === 'mentor' ? 'Masuk sebagai mentor' : 'Masuk ke akunmu'}</Text>
          <Text style={ui.meta}>{role === 'mentor' ? 'Gunakan akun mentor untuk mengelola tempat belajar.' : 'Lanjutkan perjalanan belajarmu di sini.'}</Text>
        </View>
        <TextField
          label="Email"
          value={form.email}
          onChangeText={update('email')}
          keyboardType="email-address"
          autoComplete="email"
          autoCorrect={false}
          placeholder="nama@email.com"
          error={errors.email}
          editable={!loading}
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
          blurOnSubmit={false}
        />
        <TextField
          ref={passwordRef}
          label="Password"
          value={form.password}
          onChangeText={update('password')}
          secureTextEntry
          autoComplete="password"
          placeholder="Masukkan password"
          error={errors.password}
          editable={!loading}
          returnKeyType="done"
          onSubmitEditing={onSubmit}
        />
        {submitError ? <View style={styles.error}><Notice tone="error">{submitError}</Notice></View> : null}
        <Button title="Masuk" onPress={onSubmit} loading={loading} />
      </Card>

      <View style={styles.register}>
        <Text style={[ui.meta, styles.center]}>Baru di JalurBelajar?</Text>
        <Button
          title="Buat akun"
          variant="secondary"
          onPress={() => navigation.navigate('Register', { role })}
          disabled={loading}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { paddingTop: 24, marginBottom: 24 },
  introNote: { flexDirection: 'row', gap: 16, marginTop: 8 },
  accent: { width: 4, borderRadius: 2, backgroundColor: colors.primary },
  noteText: { flex: 1, color: colors.muted },
  form: { padding: 24, marginBottom: 0 },
  formHeading: { gap: 8, marginBottom: 24 },
  error: { marginBottom: 16 },
  register: { gap: 16, marginTop: 24, marginBottom: 16 },
  center: { textAlign: 'center' },
});
