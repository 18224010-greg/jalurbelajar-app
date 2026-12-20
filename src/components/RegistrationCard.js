import { StyleSheet, Text } from 'react-native';
import Card from './Card';
import { Badge, ui } from './UI';
import { registrationStatus } from '../utils/registration';
import { formatDate } from '../utils/format';

// Kartu satu pendaftaran. `children` dipakai untuk tombol aksi (batalkan, terima, tolak).
export default function RegistrationCard({ registration, perspective, onPress, children }) {
  const status = registrationStatus(registration.status);
  return (
    <Card style={styles.card} onPress={onPress}>
      <Badge tone={status.tone}>{status.label}</Badge>
      <Text style={[ui.section, styles.title]}>{registration.location_name}</Text>
      {perspective === 'mentor' ? (
        <Text style={ui.body}>Siswa: {registration.student_name}</Text>
      ) : (
        <Text style={ui.meta}>Mentor: {registration.mentor_name}</Text>
      )}
      {registration.note ? <Text style={ui.body}>“{registration.note}”</Text> : null}
      <Text style={ui.meta}>Mendaftar {formatDate(registration.created_at)}</Text>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 8, marginBottom: 12 },
  title: { fontWeight: '700' },
});
