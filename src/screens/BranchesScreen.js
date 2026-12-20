import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Button from '../components/Button';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { Badge, Notice, PageHeader, SectionHeader, ui } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import ApiService from '../services/ApiService';
import useAsync from '../hooks/useAsync';
import useFocusReload from '../hooks/useFocusReload';
import { colors } from '../theme';

export default function BranchesScreen({ navigation }) {
  const { user } = useAuth();
  const isMentor = user?.role === 'mentor';
  const { data, loading, error, reload } = useAsync(() => ApiService.getBranches(), []);
  useFocusReload(reload);

  return (
    <Screen scroll={false}>
      <FlatList
        data={error ? [] : data?.items || []}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading && Boolean(data)} onRefresh={reload} tintColor={colors.primary} />}
        ListHeaderComponent={
          <View>
            <PageHeader eyebrow="MITRA BELAJAR" title="Tempat belajar" subtitle="Jelajahi lokasi yang diterbitkan mentor serta lokasi demo, dengan informasi ulasan dan parkir jika tersedia." />
            <View style={styles.notice}>
              <Notice>Lokasi mentor diterbitkan sendiri dan belum diverifikasi; lokasi terbit menerima pendaftaran dan pemesanan konsultasi Midtrans. Lokasi demo hanya untuk eksplorasi dan tidak menerima pendaftaran atau pemesanan.</Notice>
            </View>
            <View style={styles.actions}>
              {!isMentor ? (
                <Button
                  title="Pendaftaranku"
                  variant="secondary"
                  onPress={() => navigation.navigate('MyRegistrations')}
                />
              ) : null}
              <Button
                title={isMentor ? 'Lihat booking masuk' : 'Lihat booking saya'}
                variant="secondary"
                onPress={() => navigation.navigate('Bookings')}
              />
            </View>
            <SectionHeader title="Pilihan tempat belajar" />
            {data && !error ? <Text style={[ui.meta, styles.count]}>{data.items.length} tempat tersedia</Text> : null}
          </View>
        }
        ListEmptyComponent={loading ? (
          <LoadingView message="Memuat tempat belajar..." />
        ) : error ? (
          <ErrorView message="Daftar tempat belajar belum dapat dimuat. Coba lagi sebentar lagi." onRetry={reload} />
        ) : (
          <EmptyView title="Belum ada tempat belajar" message="Daftar tempat belum tersedia dari layanan." />
        )}
        renderItem={({ item }) => (
          <Card style={styles.branch} onPress={() => navigation.navigate('BranchDetail', { branchId: item.id, branch: item })}>
            <Text style={[ui.body, styles.title]}>{item.name}</Text>
            <View style={styles.badges}>
              <Text style={[ui.meta, styles.area]}>{item.data_source === 'mentor' ? 'Diterbitkan mentor · belum diverifikasi' : item.data_source === 'demo' || item.demo_data ? 'Lokasi demo' : 'Tempat belajar'}</Text>
              {item.booking_available ? <Badge tone="success">Bisa dipesan</Badge> : null}
            </View>
            {item.mentor_name ? <Text style={ui.meta}>Mentor: {item.mentor_name}</Text> : null}
            {item.area ? <Text style={ui.meta}>{item.area}</Text> : null}
            <Text style={ui.meta} numberOfLines={2}>{item.address}</Text>
            <Text style={styles.action}>{item.booking_available ? 'Lihat & pesan konsultasi' : 'Lihat tempat'}</Text>
          </Card>
        )}
        contentContainerStyle={styles.list}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: { marginBottom: 16 },
  actions: { gap: 10, marginBottom: 24 },
  count: { marginBottom: 16 },
  list: { paddingBottom: 16 },
  branch: { padding: 16, marginBottom: 12, gap: 4 },
  badges: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  title: { fontWeight: '700' },
  area: { color: colors.primary, fontWeight: '600' },
  action: { color: colors.primary, fontSize: 14, lineHeight: 20, fontWeight: '700', marginTop: 8 },
});
