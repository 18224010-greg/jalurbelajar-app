import { Alert, Platform } from 'react-native';

// Dialog konfirmasi yang bekerja di web (window.confirm) maupun native (Alert).
export function confirmAction({ title, message, confirmLabel = 'Ya', onConfirm }) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Kembali', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
