import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { PageHeader, Badge, ui } from '../components/UI';
import ApiService from '../services/ApiService';
import useAsync from '../hooks/useAsync';
import useFocusReload from '../hooks/useFocusReload';
import { formatDate } from '../utils/format';
import { colors } from '../theme';

export default function ProgressScreen() {
  const { data, loading, error, reload } = useAsync(() => ApiService.getProgress(), []);
  useFocusReload(reload);

  const pageHeader = (
    <PageHeader
      eyebrow="Perjalanan belajar"
      title="Progres saya"
      subtitle="Lihat hasil belajarmu dan riwayat kuis yang sudah dikerjakan."
    />
  );

  if (loading && !data) {
    return (
      <Screen scroll={false}>
        {pageHeader}
        <LoadingView message="Memuat progres..." />
      </Screen>
    );
  }
  if (error && !data) {
    return (
      <Screen scroll={false}>
        {pageHeader}
        <ErrorView message={error} onRetry={reload} />
      </Screen>
    );
  }

  const attempts = [...(data ? data.attempts : [])].reverse(); // terbaru di atas

  const header = (
    <View>
      {pageHeader}
      {error ? <ErrorView message={error} onRetry={reload} /> : null}
      <Card style={styles.overview}>
        <Text accessibilityRole="header" style={ui.section}>Ringkasan belajar</Text>
        <View style={styles.average}>
          <Text style={styles.averageValue}>{data.average_percentage}%</Text>
          <Text style={ui.body}>Rata-rata skor kuis</Text>
          <Text style={ui.meta}>Dari seluruh kuis yang sudah kamu kerjakan.</Text>
        </View>
        <View style={ui.divider} />
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{data.completed_modules.length}</Text>
            <Text style={ui.meta}>Modul tuntas</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{data.attempts.length}</Text>
            <Text style={ui.meta}>Kuis dikerjakan</Text>
          </View>
        </View>
      </Card>
      <View style={styles.historyHeading}>
        <Text accessibilityRole="header" style={ui.section}>Riwayat kuis</Text>
        <Text style={ui.meta}>Hasil terbaru ditampilkan lebih dulu.</Text>
      </View>
    </View>
  );

  return (
    <Screen scroll={false}>
      <FlatList
        data={attempts}
        keyExtractor={(item) => String(item.attempt_id)}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
        ListEmptyComponent={
          <EmptyView
            title="Belum ada kuis yang dikerjakan"
            message="Kerjakan kuis pertamamu dari tab Belajar."
          />
        }
        renderItem={({ item }) => (
          <Card style={styles.attempt}>
            <View style={styles.attemptHeading}>
              <Badge tone={item.passed ? 'success' : 'warn'}>{item.passed ? 'Lulus' : 'Belum lulus'}</Badge>
              <Text style={ui.meta}>{formatDate(item.created_at)}</Text>
            </View>
            <Text accessibilityRole="header" style={ui.section}>{item.module_title}</Text>
            <View style={styles.scoreRow}>
              <View style={styles.scoreDescription}>
                <Text style={ui.meta}>Jawaban benar</Text>
                <Text style={[ui.body, styles.score]}>{item.score} dari {item.total} soal</Text>
              </View>
              <Text accessibilityLabel={`Skor ${item.percentage} persen`} style={styles.percentage}>{item.percentage}%</Text>
            </View>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 24 },
  overview: { padding: 24, marginBottom: 24 },
  average: { gap: 8, paddingVertical: 24 },
  averageValue: { fontSize: 40, lineHeight: 48, fontWeight: '700', color: colors.primary },
  summaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, paddingTop: 24 },
  summaryItem: { flex: 1, minWidth: 104, gap: 4 },
  summaryValue: { fontSize: 28, lineHeight: 34, fontWeight: '700', color: colors.text },
  historyHeading: { gap: 8, marginBottom: 16 },
  attempt: { padding: 24, marginBottom: 16, gap: 16 },
  attemptHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  scoreRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16 },
  scoreDescription: { gap: 4 },
  score: { fontWeight: '600' },
  percentage: { fontSize: 24, lineHeight: 32, fontWeight: '700', color: colors.primary },
});
