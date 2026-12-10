import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import TextField from '../components/TextField';
import Button from '../components/Button';
import Card from '../components/Card';
import RoleChoice from '../components/RoleChoice';
import { PageHeader, Notice, ui } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { validateRegisterForm } from '../utils/validators';

export default function RegisterScreen({ navigation, route }) {
  const { signUp } = useAuth();
  const [role, setRole] = useState(route.params?.role === 'mentor' ? 'mentor' : 'student');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const update = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  const onSubmit = async () => {
    if (loading) return;
    const found = validateRegisterForm(form);
    setErrors(found);
    setSubmitError(null);
    if (Object.keys(found).length > 0) return;
    setLoading(true);
    try {
      await signUp(form.name, form.email, form.password, role);
    } catch (error) {
      setSubmitError(error.message);
      setLoading(false);
    }
  };

  return (
    <Screen>
      <PageHeader
        eyebrow="JalurBelajar"
        title={role === 'mentor' ? 'Daftar sebagai mentor' : 'Mulai perjalananmu'}
        subtitle={role === 'mentor' ? 'Buat akun untuk menerbitkan lokasi belajar milikmu. Lokasi baru disimpan sebagai draf kecuali kamu memilih publikasi.' : 'Buat akun untuk belajar dan menyimpan progresmu.'}
        backLabel="Kembali ke masuk"
        onBack={() => navigation.goBack()}
      />
      <Card style={styles.form}>
        <RoleChoice role={role} onChange={(value) => { setRole(value); setSubmitError(null); }} disabled={loading} />
        <View style={styles.formHeading}>
          <Text accessibilityRole="header" style={ui.section}>Buat akun</Text>
          <Text style={ui.meta}>Isi semua kolom di bawah ini.</Text>
        </View>
        <TextField
          label="Nama lengkap"
          value={form.name}
          onChangeText={update('name')}
          autoCapitalize="words"
          autoComplete="name"
          placeholder="Nama lengkapmu"
          error={errors.name}
          editable={!loading}
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
          blurOnSubmit={false}
        />
        <TextField
          ref={emailRef}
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
          autoComplete="new-password"
          placeholder="Minimal 6 karakter"
          error={errors.password}
          editable={!loading}
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
          blurOnSubmit={false}
        />
        <TextField
          ref={confirmRef}
          label="Konfirmasi password"
          value={form.confirmPassword}
          onChangeText={update('confirmPassword')}
          secureTextEntry
          autoComplete="new-password"
          placeholder="Ulangi password"
          error={errors.confirmPassword}
          editable={!loading}
          returnKeyType="done"
          onSubmitEditing={onSubmit}
        />
        {submitError ? <View style={styles.error}><Notice tone="error">{submitError}</Notice></View> : null}
        <Button title="Buat akun" onPress={onSubmit} loading={loading} />
      </Card>
      <View style={styles.signIn}>
        <Text style={[ui.meta, styles.center]}>Sudah punya akun?</Text>
        <Button
          title="Masuk ke akun"
          variant="secondary"
          onPress={() => navigation.goBack()}
          disabled={loading}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { padding: 24, marginBottom: 0 },
  formHeading: { gap: 8, marginBottom: 24 },
  error: { marginBottom: 16 },
  signIn: { gap: 16, marginTop: 24, marginBottom: 16 },
  center: { textAlign: 'center' },
});
