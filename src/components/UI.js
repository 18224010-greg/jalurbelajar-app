import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import { colors, typography } from '../theme';

export function PageHeader({ title, subtitle, eyebrow, onBack, backLabel = 'Kembali' }) {
  return (
    <View style={styles.header}>
      {onBack ? <Pressable accessibilityRole="button" accessibilityLabel={backLabel} onPress={onBack} style={styles.back}><Icon name="arrow-left" size={20} /><Text style={ui.meta}>{backLabel}</Text></Pressable> : null}
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text accessibilityRole="header" style={ui.title}>{title}</Text>
      {subtitle ? <Text style={[ui.body, styles.subtitle]}>{subtitle}</Text> : null}
    </View>
  );
}
export function SectionHeader({ title, subtitle, action, onPress }) {
  return <View style={styles.sectionHeader}><View style={ui.grow}><Text accessibilityRole="header" style={ui.section}>{title}</Text>{subtitle ? <Text style={ui.meta}>{subtitle}</Text> : null}</View>{action && onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={styles.action}><Text style={styles.actionText}>{action}</Text></Pressable> : null}</View>;
}
export function Badge({ children, tone = 'default' }) {
  return <View style={[styles.badge, tones[tone]?.background]}><Text style={[ui.meta, styles.badgeText, tones[tone]?.text]}>{children}</Text></View>;
}
export function Notice({ children, tone = 'default' }) {
  return <View accessibilityLiveRegion={tone === 'error' ? 'polite' : 'none'} style={[styles.notice, tones[tone]?.background]}><Text style={[ui.meta, tones[tone]?.text]}>{children}</Text></View>;
}
const tones = {
  default: { background: { backgroundColor: colors.wash }, text: { color: colors.primary } },
  success: { background: { backgroundColor: colors.successBg }, text: { color: colors.success } },
  warn: { background: { backgroundColor: colors.warnBg }, text: { color: colors.warn } },
  error: { background: { backgroundColor: colors.dangerBg }, text: { color: colors.danger } },
};
export const ui = StyleSheet.create({
  ...typography,
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  grow: { flex: 1, minWidth: 0 },
  stack: { gap: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 16 },
});
const styles = StyleSheet.create({
  header: { marginBottom: 24, gap: 8 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, alignSelf: 'flex-start', paddingRight: 12, marginBottom: 8 },
  eyebrow: { ...typography.meta, color: colors.primary, fontWeight: '700', letterSpacing: 1 },
  subtitle: { color: colors.muted },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  action: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  actionText: { ...typography.meta, color: colors.primary, fontWeight: '600' },
  badge: { alignSelf: 'flex-start', flexShrink: 1, maxWidth: '100%', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontWeight: '600' },
  notice: { padding: 16, borderRadius: 12, marginBottom: 16 },
});
