import { useState } from 'react';
import { Alert, Platform, RefreshControl, StyleSheet, Switch, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Button from '../components/Button';
import TextField from '../components/TextField';
import { Badge, Notice, PageHeader, SectionHeader, ui } from '../components/UI';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import ApiService from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';
import useFocusReload from '../hooks/useFocusReload';
import { LOCATION_FIELD_LIMITS, validateLocationForm } from '../utils/validators';
import { colors } from '../theme';

const emptyForm = () => ({ name: '', address: '', description: '', latitude: '', longitude: '', published: false });
const locationInput = (form) => ({
  name: form.name.trim(), address: form.address.trim(), description: form.description.trim(),
  latitude: Number(form.latitude), longitude: Number(form.longitude), published: form.published,
});

export default function MentorLocationsScreen({ navigation }) {
  const { user } = useAuth();
  const locations = useAsync(() => ApiService.getMentorLocations(), []);
  useFocusReload(locations.reload);
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [mutationError, setMutationError] = useState(null);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const update = (field) => (value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setMessage(null);
    setMutationError(null);
  };
  const openForm = (location) => {
    setEditingId(location?.id ?? null);
    setForm(location ? {
      name: location.name, address: location.address, description: location.description,
      latitude: String(location.latitude), longitude: String(location.longitude), published: location.published,
    } : emptyForm());
    setErrors({});
    setMutationError(null);
    setMessage(null);
  };

  const save = async () => {
    if (busy) return;
    const found = validateLocationForm(form);
    setErrors(found);
    setMutationError(null);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const input = locationInput(form);
      const saved = editingId !== null
        ? await ApiService.updateMentorLocation(editingId, input)
        : await ApiService.createMentorLocation(input);
      setEditingId(saved.id);
      setMessage(input.published ? 'Lokasi disimpan dan diterbitkan di direktori publik.' : 'Lokasi disimpan sebagai draf, tidak tampil di direktori publik.');
      await locations.reload();
    } catch (error) {
      setMutationError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (location) => {
    if (busy) return;
    setBusy(true);
    setMutationError(null);
    setMessage(null);
    try {
      await ApiService.deleteMentorLocation(location.id);
      setMessage('Lokasi dihapus dari akun dan direktori publik.');
      await locations.reload();
    } catch (error) {
      setMutationError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = (location) => {
    const messageText = `Hapus “${location.name}”? Lokasi akan hilang dari akun dan direktori publik. Tindakan ini tidak dapat dibatalkan.`;
    if (Platform.OS === 'web') {
      if (globalThis.confirm(messageText)) remove(location);
      return;
    }
    Alert.alert('Hapus lokasi?', messageText, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => remove(location) },
    ]);
  };

  return (
    <Screen refreshControl={<RefreshControl refreshing={locations.loading} onRefresh={locations.reload} tintColor={colors.primary} />}>
      <PageHeader eyebrow="RUANG MENTOR" title="Tempat belajar saya" subtitle={`Halo, ${user.name}. Kelola hanya lokasi milikmu, lalu tentukan apakah ingin menerbitkannya.`} />
      <Notice>Lokasi baru dimulai sebagai draf. Saat diterbitkan, nama mentor, nama tempat, alamat lengkap, deskripsi, dan koordinat dapat dilihat publik. Gunakan hanya informasi lokasi yang boleh dibagikan. Publikasi bukan verifikasi atau layanan pemesanan.</Notice>
      <Button title="Lihat direktori publik" variant="secondary" onPress={() => navigation.navigate('Konsultasi', { screen: 'Branches' })} style={styles.browse} />
      {message ? <Notice tone="success">{message}</Notice> : null}
      {mutationError ? <Notice tone="error">{mutationError}</Notice> : null}
      {form ? (
        <Card style={styles.form}>
          <SectionHeader title={editingId === null ? 'Lokasi baru' : 'Edit lokasi'} />
          <TextField label="Nama tempat" value={form.name} onChangeText={update('name')} error={errors.name} maxLength={LOCATION_FIELD_LIMITS.name} editable={!busy} autoCapitalize="words" />
          <TextField label="Alamat lengkap" value={form.address} onChangeText={update('address')} error={errors.address} maxLength={LOCATION_FIELD_LIMITS.address} editable={!busy} multiline autoCapitalize="sentences" />
          <TextField label="Deskripsi (opsional)" value={form.description} onChangeText={update('description')} error={errors.description} maxLength={LOCATION_FIELD_LIMITS.description} editable={!busy} multiline autoCapitalize="sentences" />
          <Text style={[ui.meta, styles.hint]}>Koordinat desimal memakai titik, misalnya lintang -6.2 dan bujur 106.8. Lintang: -90 sampai 90; bujur: -180 sampai 180.</Text>
          <TextField label="Lintang (latitude)" value={form.latitude} onChangeText={update('latitude')} error={errors.latitude} editable={!busy} keyboardType="numbers-and-punctuation" autoCorrect={false} />
          <TextField label="Bujur (longitude)" value={form.longitude} onChangeText={update('longitude')} error={errors.longitude} editable={!busy} keyboardType="numbers-and-punctuation" autoCorrect={false} />
          <View style={styles.publish}>
            <View style={ui.grow}><Text style={[ui.body, styles.title]}>Terbitkan ke publik</Text><Text style={ui.meta}>{form.published ? 'Akan tampil di direktori setelah disimpan.' : 'Draf pribadi, tidak tampil di direktori.'}</Text></View>
            <Switch accessibilityLabel="Terbitkan lokasi ke publik" value={form.published} onValueChange={update('published')} disabled={busy} trackColor={{ true: colors.primary }} />
          </View>
          <Notice tone="warn">Alamat dan koordinat menjadi publik jika opsi terbit aktif. Untuk menarik lokasi dari direktori, nonaktifkan opsi ini lalu simpan.</Notice>
          <View style={ui.stack}>
            <Button title={form.published ? 'Simpan dan terbitkan' : 'Simpan sebagai draf'} loading={busy} onPress={save} />
            <Button title="Batal edit" variant="secondary" disabled={busy} onPress={() => { setForm(null); setEditingId(null); setMutationError(null); }} />
          </View>
        </Card>
      ) : (
        <View style={[ui.stack, styles.browse]}>
          <Button title="Tambah lokasi" disabled={busy} onPress={() => openForm(null)} />
          <Button
            title="Lihat booking masuk"
            variant="secondary"
            disabled={busy}
            onPress={() => navigation.navigate('Konsultasi', { screen: 'Bookings' })}
          />
        </View>
      )}
      <SectionHeader title="Lokasi milik saya" action="Muat ulang" onPress={locations.reload} />
      {locations.loading ? <LoadingView message="Memuat lokasi milikmu..." /> : locations.error ? (
        <ErrorView message={locations.error} onRetry={locations.reload} />
      ) : !locations.data?.items.length ? (
        <EmptyView title="Belum ada lokasi" message="Tambahkan lokasi milikmu. Tidak ada lokasi contoh di akun mentor." />
      ) : locations.data.items.map((location) => (
        <Card key={location.id} style={styles.location}>
          <Badge tone={location.published ? 'success' : 'default'}>{location.published ? 'Terbit · publik' : 'Draf · pribadi'}</Badge>
          <Text style={[ui.section, styles.title]}>{location.name}</Text>
          <Text style={ui.body}>{location.address}</Text>
          {location.description ? <Text style={ui.meta}>{location.description}</Text> : null}
          <Text selectable style={ui.meta}>Koordinat: {location.latitude}, {location.longitude}</Text>
          <Button title="Edit / ubah publikasi" variant="secondary" disabled={busy || Boolean(form)} onPress={() => openForm(location)} />
          <Button title="Hapus lokasi" variant="secondary" disabled={busy || Boolean(form)} onPress={() => confirmDelete(location)} />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  browse: { marginBottom: 24 },
  form: { padding: 20, marginBottom: 24 },
  hint: { marginBottom: 16 },
  publish: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  location: { padding: 20, gap: 12, marginBottom: 16 },
  title: { fontWeight: '700' },
});
