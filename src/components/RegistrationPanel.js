import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Card from './Card';
import Button from './Button';
import TextField from './TextField';
import RegistrationCard from './RegistrationCard';
import { Notice, SectionHeader } from './UI';
import { ErrorView, LoadingView } from './StateViews';
import ApiService from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';
import { confirmAction } from '../utils/confirm';
import {
  REGISTRATION_NOTE_MAX,
  findActiveRegistration,
  validateRegistrationNote,
} from '../utils/registration';

// Panel di detail tempat: siswa mendaftar ke lokasi mentor, atau melihat/membatalkan pendaftarannya.
export default function RegistrationPanel({ locationId }) {
  const { user } = useAuth();
  const isMentor = user?.role === 'mentor';
  const mine = useAsync(() => ApiService.getMyRegistrations(), [locationId], { auto: !isMentor });
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  if (isMentor) {
    return (
      <View style={styles.section}>
        <SectionHeader title="Pendaftaran siswa" />
        <Notice>Akun mentor tidak dapat mendaftar sebagai siswa. Pendaftar di lokasimu muncul di tab Pendaftar.</Notice>
      </View>
    );
  }

  const active = findActiveRegistration(mine.data?.items, locationId);

  const run = async (action, successMessage) => {
    if (busy) return;
    setBusy(true);
    setActionError(null);
    setMessage(null);
    try {
      await action();
      setMessage(successMessage);
      setNote('');
      await mine.reload();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = () => {
    const found = validateRegistrationNote(note);
    setNoteError(found);
    if (found) return;
    run(() => ApiService.registerToLocation(locationId, note.trim()), 'Pendaftaran terkirim. Tunggu keputusan mentor.');
  };

  const cancel = () => confirmAction({
    title: 'Batalkan pendaftaran?',
    message: 'Pendaftaranmu di tempat ini akan dibatalkan. Kamu bisa mendaftar lagi nanti.',
    confirmLabel: 'Batalkan pendaftaran',
    onConfirm: () => run(() => ApiService.cancelRegistration(active.id), 'Pendaftaran dibatalkan.'),
  });

  return (
    <View style={styles.section}>
      <SectionHeader title="Pendaftaran siswa" />
      {mine.loading && !mine.data ? <LoadingView message="Memeriksa pendaftaranmu..." /> : mine.error ? (
        <ErrorView message="Status pendaftaran belum dapat dimuat. Coba lagi sebentar lagi." onRetry={mine.reload} />
      ) : active ? (
        <RegistrationCard registration={active} perspective="student">
          {active.status === 'diterima' ? (
            <Notice tone="success">Mentor menerima pendaftaranmu. Pembayaran belum tersedia di aplikasi ini.</Notice>
          ) : <Notice>Pendaftaran sedang menunggu keputusan mentor.</Notice>}
          <Button title="Batalkan pendaftaran" variant="secondary" loading={busy} onPress={cancel} />
        </RegistrationCard>
      ) : (
        <Card style={styles.form}>
          <Notice>Mendaftar tidak menjamin tempat. Mentor akan menerima atau menolak pendaftaranmu.</Notice>
          <TextField
            label="Pesan untuk mentor (opsional)"
            value={note}
            onChangeText={(value) => { setNote(value); setNoteError(null); setMessage(null); }}
            error={noteError}
            maxLength={REGISTRATION_NOTE_MAX}
            editable={!busy}
            multiline
            autoCapitalize="sentences"
          />
          <Button title="Daftar di tempat ini" loading={busy} onPress={submit} />
        </Card>
      )}
      {message ? <Notice tone="success">{message}</Notice> : null}
      {actionError ? <Notice tone="error">{actionError}</Notice> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  form: { padding: 16, gap: 8 },
});
