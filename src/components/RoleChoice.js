import { StyleSheet, Text, View } from 'react-native';
import Button from './Button';
import { ui } from './UI';

export default function RoleChoice({ role, onChange, disabled }) {
  return (
    <View style={styles.choice}>
      <Text style={ui.meta}>Pilih peran akunmu</Text>
      <View style={ui.chips}>
        <Button title="Saya siswa" variant={role === 'student' ? 'primary' : 'secondary'} disabled={disabled} onPress={() => onChange('student')} />
        <Button title="Saya mentor" variant={role === 'mentor' ? 'primary' : 'secondary'} disabled={disabled} onPress={() => onChange('mentor')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ choice: { gap: 8, marginBottom: 24 } });
