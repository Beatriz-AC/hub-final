import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { buscarResposta } from '../services/api';
const {
  getCorrectLetters,
  isTextAnswerCorrect,
  parseAlternatives,
} = require('../utils/questionAnswers');

export default function DetalheQuestaoScreen({ route }) {
  const q = route.params?.questao || {};
  const questionId = q.id_q || q.id_questao || q.id;
  const titulo = q.nome_q || q.titulo || q.nome || `Questão #${questionId}`;
  const enunciado = q.enunciado_q || q.enunciado || '';
  const { prompt, options } = useMemo(() => parseAlternatives(enunciado), [enunciado]);
  const [selectedLetters, setSelectedLetters] = useState([]);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [validationError, setValidationError] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    setSelectedLetters([]);
    setTypedAnswer('');
    setFeedback(null);
    setValidationError('');
  }, [questionId]);

  function toggleOption(letter) {
    setSelectedLetters((current) =>
      current.includes(letter)
        ? current.filter((selected) => selected !== letter)
        : [...current, letter],
    );
    setFeedback(null);
    setValidationError('');
  }

  async function verificarResposta() {
    if (!questionId) {
      setValidationError('Esta questão não tem um identificador válido.');
      return;
    }
    if (options.length > 0 && selectedLetters.length === 0) {
      setValidationError('Selecione pelo menos uma alternativa.');
      return;
    }
    if (options.length === 0 && !typedAnswer.trim()) {
      setValidationError('Digite sua resposta antes de verificar.');
      return;
    }

    setChecking(true);
    setFeedback(null);
    setValidationError('');

    try {
      const answer = await buscarResposta(questionId);
      if (!answer?.resp_texto_r) {
        setFeedback({ status: 'unavailable', answer });
        return;
      }

      if (options.length > 0) {
        const correctLetters = getCorrectLetters(answer.resp_texto_r, options);
        if (correctLetters.length === 0) {
          setFeedback({ status: 'unavailable', answer });
          return;
        }

        const selected = [...selectedLetters].sort();
        const expected = [...correctLetters].sort();
        const correct =
          selected.length === expected.length &&
          selected.every((letter, index) => letter === expected[index]);
        setFeedback({ status: correct ? 'correct' : 'incorrect', answer, correctLetters });
        return;
      }

      const correct = isTextAnswerCorrect(typedAnswer, answer.resp_texto_r);
      setFeedback({ status: correct ? 'correct' : 'incorrect', answer });
    } catch (error) {
      setValidationError(error.message || 'Não foi possível verificar a resposta.');
    } finally {
      setChecking(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
      <Text style={s.title}>{titulo}</Text>
      <View style={s.meta}>
        {q.vestibular && <Text style={s.badge}>{q.vestibular}</Text>}
        {q.ano && <Text style={s.year}>{q.ano}</Text>}
        {(q.topico || q.nome_t) && <Text style={s.year}>{q.topico || q.nome_t}</Text>}
      </View>

      {(prompt || enunciado) ? (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Enunciado</Text>
          <Text style={s.body}>{options.length > 0 ? prompt : enunciado}</Text>
        </View>
      ) : null}

      {options.length > 0 ? (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Selecione uma ou mais alternativas</Text>
          {options.map((option) => {
            const selected = selectedLetters.includes(option.letter);
            const isCorrect = feedback?.correctLetters?.includes(option.letter);
            const isIncorrectSelection = feedback?.status === 'incorrect' && selected && !isCorrect;
            return (
              <TouchableOpacity
                key={option.letter}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                disabled={checking || feedback?.status === 'correct'}
                style={[
                  s.option,
                  selected && s.optionSelected,
                  isCorrect && s.optionCorrect,
                  isIncorrectSelection && s.optionIncorrect,
                ]}
                onPress={() => toggleOption(option.letter)}
              >
                <Text style={s.optionText}>({option.letter}) {option.text}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Sua resposta</Text>
          <TextInput
            style={s.answerInput}
            multiline
            value={typedAnswer}
            onChangeText={(value) => {
              setTypedAnswer(value);
              setFeedback(null);
              setValidationError('');
            }}
            placeholder="Digite sua resposta"
            placeholderTextColor="#94a3b8"
            editable={!checking && feedback?.status !== 'correct'}
          />
        </View>
      )}

      {validationError ? <Text style={s.validationError}>{validationError}</Text> : null}

      <TouchableOpacity
        style={[s.verifyButton, checking && s.disabledButton]}
        onPress={verificarResposta}
        disabled={checking || feedback?.status === 'correct'}
      >
        {checking ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={s.verifyButtonText}>Verificar resposta</Text>
        )}
      </TouchableOpacity>

      {feedback ? (
        <View
          style={[
            s.feedback,
            feedback.status === 'correct'
              ? s.feedbackCorrect
              : feedback.status === 'incorrect'
                ? s.feedbackIncorrect
                : s.feedbackUnavailable,
          ]}
        >
          <Text style={s.feedbackTitle}>
            {feedback.status === 'correct'
              ? 'Resposta correta!'
              : feedback.status === 'incorrect'
                ? 'Resposta incorreta.'
                : 'Gabarito indisponível para esta questão.'}
          </Text>
          {feedback.status === 'incorrect' && feedback.correctLetters?.length > 0 ? (
            <Text style={s.feedbackText}>
              Alternativa(s) correta(s): {feedback.correctLetters.map((letter) => `(${letter})`).join(', ')}
            </Text>
          ) : null}
          {feedback.answer?.resp_texto_r ? (
            <Text style={s.feedbackText}>Gabarito: {feedback.answer.resp_texto_r}</Text>
          ) : null}
          {feedback.answer?.comentario_prof_r ? (
            <Text style={s.feedbackText}>{feedback.answer.comentario_prof_r}</Text>
          ) : null}
        </View>
      ) : null}

      {(q.palavra_chave_q || q.palavra_chave) && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Palavra-chave</Text>
          <Text style={s.body}>{q.palavra_chave_q || q.palavra_chave}</Text>
        </View>
      )}
      {(q.dificuldade || q.nome_d) && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Dificuldade</Text>
          <Text style={s.body}>{q.dificuldade || q.nome_d}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#0f172a', marginBottom: 12 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  badge: { backgroundColor: '#dbeafe', color: '#1d4ed8', fontSize: 13, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, overflow: 'hidden' },
  year: { fontSize: 13, color: '#64748b' },
  section: { marginBottom: 18 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 6 },
  body: { fontSize: 15, color: '#0f172a', lineHeight: 22 },
  option: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, marginBottom: 8 },
  optionSelected: { borderColor: '#3b82f6', backgroundColor: '#eff6ff' },
  optionCorrect: { borderColor: '#16a34a', backgroundColor: '#dcfce7' },
  optionIncorrect: { borderColor: '#dc2626', backgroundColor: '#fee2e2' },
  optionText: { color: '#0f172a', fontSize: 14, lineHeight: 21 },
  answerInput: { minHeight: 96, backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, color: '#0f172a', textAlignVertical: 'top' },
  validationError: { color: '#dc2626', marginBottom: 12 },
  verifyButton: { backgroundColor: '#2563eb', borderRadius: 10, padding: 14, alignItems: 'center', marginBottom: 16 },
  disabledButton: { opacity: 0.7 },
  verifyButtonText: { color: '#fff', fontWeight: 'bold' },
  feedback: { borderWidth: 1, borderRadius: 10, padding: 14, marginBottom: 18 },
  feedbackCorrect: { borderColor: '#16a34a', backgroundColor: '#dcfce7' },
  feedbackIncorrect: { borderColor: '#dc2626', backgroundColor: '#fee2e2' },
  feedbackUnavailable: { borderColor: '#d97706', backgroundColor: '#fef3c7' },
  feedbackTitle: { color: '#0f172a', fontWeight: 'bold', marginBottom: 6 },
  feedbackText: { color: '#334155', marginTop: 4, lineHeight: 20 },
});
