import { useEffect, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Chip from '../components/Chip';
import Button from '../components/Button';
import Icon from '../components/Icon';
import { Badge, PageHeader, SectionHeader, ui } from '../components/UI';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { useAuth } from '../context/AuthContext';
import ApiService from '../services/ApiService';
import useAsync from '../hooks/useAsync';
import useFocusReload from '../hooks/useFocusReload';
import { formatLevel, formatTopic } from '../utils/format';
import { colors } from '../theme';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [topic, setTopic] = useState(null);
  const modules = useAsync(() => ApiService.getModules(), []);
  const topics = useMemo(() => [...new Set((modules.data || []).map((m) => m.topic))].sort(), [modules.data]);
  useEffect(() => {
    if (!topic && topics.length > 0) setTopic(topics[0]);
  }, [topic, topics]);
  const recs = useAsync(() => topic ? ApiService.getRecommendations(topic) : Promise.resolve([]), [topic]);
  useFocusReload(recs.reload);
  const next = recs.data?.[0];
  const openModule = (module) => navigation.navigate('Belajar', { screen: 'ModuleDetail', params: { module }, initial: false });
  const onRefresh = () => { modules.reload(); recs.reload(); };

  return (
    <Screen refreshControl={<RefreshControl refreshing={modules.loading || recs.loading} onRefresh={onRefresh} />}>
      <PageHeader eyebrow="JALURBELAJAR" title={user?.name ? 'Halo, ' + user.name : 'Halo'} subtitle="Satu langkah lagi dalam perjalanan belajarmu." />
      <SectionHeader title="Belajar berikutnya" subtitle="Pilih topik untuk rekomendasi yang sesuai." />
      {modules.loading && !modules.data ? <LoadingView message="Memuat topik..." /> : modules.error ? <ErrorView message={modules.error} onRetry={modules.reload} /> : topics.length === 0 ? <EmptyView title="Belum ada materi" message="Materi belajar belum tersedia." /> : (
        <>
          <View style={[ui.chips, styles.topics]}>{topics.map((t) => <Chip key={t} label={formatTopic(t)} selected={topic === t} onPress={() => setTopic(t)} />)}</View>
          {recs.loading || !topic ? <LoadingView message="Memuat rekomendasi..." /> : recs.error ? <ErrorView message={recs.error} onRetry={recs.reload} /> : next ? (
            <Card style={styles.recommendation}>
              <View style={ui.row}><View style={styles.icon}><Icon name="book-open" color={colors.primary} /></View><Badge>{formatTopic(next.module.topic)} · {formatLevel(next.module.level)}</Badge></View>
              <Text accessibilityRole="header" style={styles.moduleTitle}>{next.module.title}</Text>
              {next.reason ? <Text style={[ui.body, styles.reason]}>{next.reason}</Text> : null}
              <Button title="Buka modul" onPress={() => openModule(next.module)} />
            </Card>
          ) : <EmptyView title="Belum ada rekomendasi" message="Tidak ada modul yang direkomendasikan untuk topik ini. Kamu tetap bisa menjelajahi modul belajar." />}
        </>
      )}
      <Button title="Jelajahi semua modul" variant="secondary" onPress={() => navigation.navigate('Belajar', { screen: 'Modules' })} style={styles.browse} />
      <Card>
        <View style={ui.row}><Icon name="messages-square" color={colors.muted} /><Text style={[ui.section, ui.grow]}>Kenali mitra belajar</Text></View>
        <Text style={[ui.body, styles.consultationText]}>Lihat tempat belajar, sumber informasi, ulasan, dan parkir di sekitarnya.</Text>
        <Button title="Lihat tempat belajar" variant="secondary" onPress={() => navigation.navigate('Konsultasi', { screen: 'Branches' })} />
      </Card>
    </Screen>
  );
}
const styles = StyleSheet.create({
  topics: { marginBottom: 16 },
  recommendation: { borderColor: colors.primary, padding: 20 },
  icon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.wash, alignItems: 'center', justifyContent: 'center' },
  moduleTitle: { fontSize: 24, lineHeight: 32, fontWeight: '700', color: colors.text, marginTop: 20, marginBottom: 12 },
  reason: { color: colors.muted, marginBottom: 24 },
  browse: { marginBottom: 32 },
  consultationText: { color: colors.muted, marginVertical: 16 },
});
