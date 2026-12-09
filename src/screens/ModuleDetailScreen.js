import { StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Button from '../components/Button';
import Icon from '../components/Icon';
import { Badge, PageHeader, SectionHeader, ui } from '../components/UI';
import { formatLevel, formatTopic } from '../utils/format';
import { colors } from '../theme';

export default function ModuleDetailScreen({ route, navigation }) {
  const { module } = route.params;
  return (
    <Screen>
      <PageHeader onBack={() => navigation.goBack()} backLabel="Kembali ke belajar" eyebrow="MODUL BELAJAR" title={module.title} />
      <View style={[ui.chips, styles.tags]}><Badge>{formatTopic(module.topic)}</Badge><Badge>{formatLevel(module.level)}</Badge></View>
      <Card>
        <SectionHeader title="Tentang modul" />
        <Text style={ui.body}>{module.description}</Text>
      </Card>
      <Card style={styles.quiz}>
        <View style={ui.row}><Icon name="book-open" color={colors.primary} /><Text style={ui.section}>Uji pemahamanmu</Text></View>
        <Text style={[ui.body, styles.hint]}>Kerjakan kuis untuk melihat pemahamanmu tentang topik ini. Kuis dapat diulang kapan saja.</Text>
        <View style={styles.threshold}><Text style={styles.score}>70%</Text><View style={ui.grow}><Text style={[ui.body, styles.bold]}>Batas kelulusan</Text><Text style={ui.meta}>Dari seluruh pertanyaan kuis</Text></View></View>
        <Button title="Mulai kuis" onPress={() => navigation.navigate('Quiz', { module })} />
      </Card>
    </Screen>
  );
}
const styles = StyleSheet.create({
  tags: { marginBottom: 24 },
  quiz: { marginTop: 8 },
  hint: { color: colors.muted, marginVertical: 16 },
  threshold: { ...ui.row, padding: 16, backgroundColor: colors.wash, borderRadius: 12, marginBottom: 24 },
  score: { fontSize: 28, lineHeight: 36, color: colors.primary, fontWeight: '700' },
  bold: { fontWeight: '600' },
});
