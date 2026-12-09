import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { Notice, PageHeader, SectionHeader, ui } from '../components/UI';
import ApiService from '../services/ApiService';
import useAsync from '../hooks/useAsync';
import { colors } from '../theme';

export default function BranchesScreen({ navigation }) {
  const { data, loading, error, reload } = useAsync(() => ApiService.getBranches(), []);

  return (
    <Screen scroll={false}>
      <FlatList
        data={error ? [] : data?.items || []}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading && Boolean(data)} onRefresh={reload} tintColor={colors.primary} />}
        ListHeaderComponent={
          <View>
            <PageHeader eyebrow="KONSULTASI" title="Temukan cabang" subtitle="Kenali lokasi, ulasan, dan parkir sebelum berkunjung." />
            <View style={styles.notice}>
              <Notice tone="warn">Cabang demo untuk eksplorasi. Tidak tersedia pemesanan konsultasi.</Notice>
            </View>
            <SectionHeader title="Pilihan cabang" />
            {data && !error ? <Text style={[ui.meta, styles.count]}>{data.items.length} cabang tersedia</Text> : null}
          </View>
        }
        ListEmptyComponent={loading ? (
          <LoadingView message="Memuat cabang..." />
        ) : error ? (
          <ErrorView message="Daftar cabang belum dapat dimuat. Coba lagi sebentar lagi." onRetry={reload} />
        ) : (
          <EmptyView title="Belum ada cabang" message="Daftar cabang belum tersedia dari layanan konsultasi." />
        )}
        renderItem={({ item }) => (
          <Card style={styles.branch} onPress={() => navigation.navigate('BranchDetail', { branchId: item.id, branch: item })}>
            <Text style={[ui.body, styles.title]}>{item.name}</Text>
            <Text style={[ui.meta, styles.area]}>{item.area}</Text>
            <Text style={ui.meta} numberOfLines={2}>{item.address}</Text>
            <Text style={styles.action}>Lihat cabang</Text>
          </Card>
        )}
        contentContainerStyle={styles.list}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: { marginBottom: 24 },
  count: { marginBottom: 16 },
  list: { paddingBottom: 16 },
  branch: { padding: 16, marginBottom: 12, gap: 4 },
  title: { fontWeight: '700' },
  area: { color: colors.primary, fontWeight: '600' },
  action: { color: colors.primary, fontSize: 14, lineHeight: 20, fontWeight: '700', marginTop: 8 },
});
