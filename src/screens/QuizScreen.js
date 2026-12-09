import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Button from '../components/Button';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { Badge, Notice, PageHeader, ui } from '../components/UI';
import ApiService from '../services/ApiService';
import useAsync from '../hooks/useAsync';
import { colors } from '../theme';

export default function QuizScreen({ route, navigation }) {
  const { module } = route.params;
  const { data: quiz, loading, error, reload } = useAsync(() => ApiService.getQuiz(module.id), [module.id]);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const questions = quiz?.questions || [];
  const total = questions.length;
  const answered = questions.filter((question) => (
    Number.isInteger(answers[question.id])
    && answers[question.id] >= 0
    && answers[question.id] < question.options.length
  )).length;
  const complete = total > 0 && answered === total;

  const onSubmit = async () => {
    if (submitting) return;
    if (!complete) {
      setSubmitError(`Jawab semua pertanyaan dulu. ${answered} dari ${total} pertanyaan sudah terjawab.`);
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      const payload = questions.map((question) => ({
        question_id: question.id,
        answer_index: answers[question.id],
      }));
      const result = await ApiService.submitQuiz(quiz.id, payload);
      navigation.replace('Result', { module, quiz, answers, result });
    } catch (e) {
      setSubmitError(e.message);
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <PageHeader
        eyebrow="LATIHAN MANDIRI"
        title={quiz?.title || 'Kuis modul'}
        subtitle={module.title}
        backLabel="Kembali ke materi"
        onBack={() => navigation.goBack()}
      />
      {loading ? <LoadingView message="Memuat kuis..." /> : error ? (
        <ErrorView message={error} onRetry={reload} />
      ) : total === 0 ? (
        <EmptyView title="Kuis belum tersedia" message="Belum ada pertanyaan untuk modul ini. Kembali ke materi untuk melanjutkan belajar." />
      ) : (
        <>
          <Card style={styles.progressCard}>
            <View style={styles.progressHeading}>
              <Text style={[ui.body, styles.strong]}>Progres jawaban</Text>
              <Badge tone={complete ? 'success' : 'default'}>{answered}/{total}</Badge>
            </View>
            <View
              accessibilityRole="progressbar"
              accessibilityLabel="Pertanyaan terjawab"
              accessibilityValue={{ min: 0, max: total, now: answered, text: `${answered} dari ${total} pertanyaan terjawab` }}
              style={styles.track}
            >
              <View style={[styles.fill, { width: `${(answered / total) * 100}%` }]} />
            </View>
            <Text style={ui.meta}>{answered} dari {total} terjawab. Pilih satu jawaban untuk setiap pertanyaan.</Text>
          </Card>

          {questions.map((question, index) => (
            <Card key={question.id} style={styles.questionCard}>
              <Text style={[ui.meta, styles.questionNumber]}>PERTANYAAN {index + 1} DARI {total}</Text>
              <Text style={[ui.body, styles.question]}>{question.text}</Text>
              <View style={styles.options}>
                {question.options.map((option, optionIndex) => {
                  const selected = answers[question.id] === optionIndex;
                  return (
                    <Pressable
                      key={optionIndex}
                      accessibilityRole="radio"
                      accessibilityLabel={`${String.fromCharCode(65 + optionIndex)}. ${option}`}
                      accessibilityState={{ checked: selected, disabled: submitting }}
                      aria-checked={selected}
                      disabled={submitting}
                      onPress={() => {
                        setAnswers((previous) => ({ ...previous, [question.id]: optionIndex }));
                        setSubmitError(null);
                      }}
                      style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && styles.pressed]}
                    >
                      <View style={[styles.radio, selected && styles.radioSelected]}>
                        {selected ? <View style={styles.radioDot} /> : null}
                      </View>
                      <Text style={[ui.body, styles.optionText, selected && styles.selectedText]}>{option}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Card>
          ))}

          <View style={styles.submit}>
            {submitError ? <Notice tone="error">{submitError}</Notice> : null}
            <Text style={ui.meta}>Periksa pilihanmu sebelum mengirim. Hasil akan muncul setelah jawaban berhasil dikirim.</Text>
            <Button title="Kirim jawaban" onPress={onSubmit} loading={submitting} />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressCard: { padding: 16, marginBottom: 24, gap: 12 },
  progressHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  strong: { fontWeight: '700' },
  track: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
  questionCard: { padding: 16, marginBottom: 16 },
  questionNumber: { color: colors.muted, fontWeight: '700', marginBottom: 8 },
  question: { fontWeight: '700', marginBottom: 16 },
  options: { gap: 8 },
  option: { flexDirection: 'row', alignItems: 'center', minHeight: 56, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: colors.border, gap: 12 },
  optionSelected: { borderColor: colors.primary, backgroundColor: '#EAF0FF' },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: colors.primary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  optionText: { flex: 1 },
  selectedText: { color: colors.primary, fontWeight: '600' },
  pressed: { opacity: 0.8 },
  submit: { gap: 16, marginTop: 8 },
});
