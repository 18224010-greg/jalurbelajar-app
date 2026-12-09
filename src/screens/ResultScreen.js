import { StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Button from '../components/Button';
import { Badge, PageHeader, SectionHeader, ui } from '../components/UI';
import { colors } from '../theme';

export default function ResultScreen({ route, navigation }) {
  const { module, quiz, answers, result } = route.params;
  const correctById = Object.fromEntries(result.results.map((item) => [item.question_id, item.correct]));
  const backToModules = () => navigation.popToTop();

  return (
    <Screen>
      <PageHeader
        eyebrow="HASIL LATIHAN"
        title="Hasil kuis"
        subtitle={quiz.title}
        backLabel="Kembali ke modul"
        onBack={backToModules}
      />
      <Card style={[styles.summary, result.passed ? styles.pass : styles.fail]}>
        <Badge tone={result.passed ? 'success' : 'warn'}>{result.passed ? 'Lulus' : 'Belum lulus'}</Badge>
        <Text style={styles.percent}>{result.percentage}%</Text>
        <Text style={[ui.body, styles.score]}>{result.score} dari {result.total} jawaban benar</Text>
        <Text style={[ui.meta, styles.summaryNote]}>
          {result.passed ? 'Latihan selesai. Lanjutkan perjalanan belajarmu di modul berikutnya.' : 'Tinjau jawaban di bawah, lalu coba lagi saat kamu siap.'}
        </Text>
      </Card>

      <SectionHeader title="Tinjau jawabanmu" />
      {quiz.questions.map((question, index) => {
        const correct = correctById[question.id];
        const response = question.options[answers[question.id]];
        return (
          <Card key={question.id} style={styles.answerCard}>
            <View style={styles.answerHeading}>
              <Text style={[ui.meta, styles.questionNumber]}>PERTANYAAN {index + 1}</Text>
              <Badge tone={correct === true ? 'success' : correct === false ? 'error' : 'default'}>
                {correct === true ? 'Benar' : correct === false ? 'Salah' : 'Belum dinilai'}
              </Badge>
            </View>
            <Text style={[ui.body, styles.question]}>{question.text}</Text>
            <View style={styles.response}>
              <Text style={ui.meta}>Jawabanmu</Text>
              <Text style={ui.body}>{response ?? 'Tidak ada jawaban'}</Text>
            </View>
          </Card>
        );
      })}

      <View style={styles.actions}>
        <Button title="Kembali ke daftar modul" onPress={backToModules} />
        <Button title="Coba kuis lagi" variant="secondary" onPress={() => navigation.replace('Quiz', { module })} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { alignItems: 'center', padding: 24, marginBottom: 32, gap: 8 },
  pass: { backgroundColor: colors.successBg },
  fail: { backgroundColor: '#FFF1D6' },
  percent: { fontSize: 48, lineHeight: 58, fontWeight: '800', color: colors.text, marginTop: 8 },
  score: { textAlign: 'center', fontWeight: '700' },
  summaryNote: { textAlign: 'center', marginTop: 8 },
  answerCard: { padding: 16, marginBottom: 16 },
  answerHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  questionNumber: { fontWeight: '700' },
  question: { fontWeight: '700' },
  response: { borderTopWidth: 1, borderColor: colors.border, paddingTop: 12, marginTop: 16, gap: 4 },
  actions: { gap: 12, marginTop: 8 },
});
