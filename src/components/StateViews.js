import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Button from './Button';
import { colors, typography } from '../theme';

export function LoadingView({ message = 'Memuat...' }) {
  return <View style={styles.center} accessibilityLiveRegion="polite" accessibilityLabel={message}><ActivityIndicator color={colors.primary} /><Text style={styles.message}>{message}</Text></View>;
}
export function ErrorView({ message, onRetry }) {
  return <View style={[styles.center, styles.error]} accessibilityLiveRegion="polite"><Text accessibilityRole="header" style={styles.errorTitle}>Belum dapat memuat</Text><Text style={styles.message}>{message}</Text>{onRetry ? <Button title="Coba lagi" variant="secondary" onPress={onRetry} style={styles.retry} /> : null}</View>;
}
export function EmptyView({ title, message }) {
  return <View style={styles.center}><Text accessibilityRole="header" style={styles.emptyTitle}>{title}</Text>{message ? <Text style={styles.message}>{message}</Text> : null}</View>;
}
const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 16, marginBottom: 16, gap: 8 },
  message: { ...typography.body, color: colors.muted, textAlign: 'center' },
  error: { borderColor: colors.danger },
  errorTitle: { ...typography.section, color: colors.danger, textAlign: 'center' },
  emptyTitle: { ...typography.section, textAlign: 'center' },
  retry: { marginTop: 8, minWidth: 140 },
});
