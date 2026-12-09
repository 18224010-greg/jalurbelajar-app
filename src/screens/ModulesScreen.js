import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Chip from '../components/Chip';
import Icon from '../components/Icon';
import { PageHeader, ui } from '../components/UI';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import ApiService from '../services/ApiService';
import useAsync from '../hooks/useAsync';
import { formatLevel, formatTopic } from '../utils/format';
import { colors } from '../theme';

export default function ModulesScreen({ navigation }) {
  const [topic, setTopic] = useState(null);
  const [level, setLevel] = useState(null);
  const { data, loading, error, reload } = useAsync(() => ApiService.getModules(), []);
  const topics = useMemo(() => [...new Set((data || []).map((m) => m.topic))].sort(), [data]);
  const levels = useMemo(() => [...new Set((data || []).map((m) => m.level))], [data]);
  const filtered = useMemo(() => (data || []).filter((m) => (!topic || m.topic === topic) && (!level || m.level === level)), [data, topic, level]);
  const header = (
    <View>
      <PageHeader eyebrow="PERPUSTAKAAN MODUL" title="Belajar" subtitle="Temukan topik dan tingkat belajar yang sesuai." />
      <Text style={styles.label}>Topik</Text>
      <View style={styles.filters}><Chip label="Semua topik" selected={!topic} onPress={() => setTopic(null)} />{topics.map((t) => <Chip key={t} label={formatTopic(t)} selected={t === topic} onPress={() => setTopic(t)} />)}</View>
      <Text style={styles.label}>Tingkat</Text>
      <View style={styles.filters}><Chip label="Semua tingkat" selected={!level} onPress={() => setLevel(null)} />{levels.map((l) => <Chip key={l} label={formatLevel(l)} selected={l === level} onPress={() => setLevel(l)} />)}</View>
      {!loading && !error ? <Text style={styles.count}>{filtered.length} modul tersedia</Text> : null}
    </View>
  );
  return (
    <Screen scroll={false}>
      <FlatList
        data={error ? [] : filtered}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={header}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={loading ? <LoadingView message="Memuat modul..." /> : error ? <ErrorView message={error} onRetry={reload} /> : <EmptyView title="Tidak ada modul" message="Belum ada modul untuk pilihan ini. Coba topik atau tingkat lainnya." />}
        renderItem={({ item }) => (
          <Card onPress={() => navigation.navigate('ModuleDetail', { module: item })} style={styles.module}>
            <View style={ui.row}>
              <View style={ui.grow}>
                <Text style={styles.meta}>{formatTopic(item.topic)} · {formatLevel(item.level)}</Text>
                <Text style={styles.title}>{item.title}</Text>
                <Text numberOfLines={2} style={ui.meta}>{item.description}</Text>
              </View>
              <Icon name="chevron-right" size={20} color={colors.muted} />
            </View>
          </Card>
        )}
      />
    </Screen>
  );
}
const styles = StyleSheet.create({
  label: { ...ui.meta, color: colors.text, fontWeight: '600', marginBottom: 8 },
  filters: { ...ui.chips, marginBottom: 16 },
  count: { ...ui.meta, marginTop: 8, marginBottom: 16 },
  list: { paddingBottom: 8 },
  module: { marginBottom: 8 },
  title: { ...ui.body, fontWeight: '700', marginVertical: 8 },
  meta: { ...ui.meta, color: colors.primary },
});
