import React, { useEffect, useMemo, useState } from 'react';
// Componentes visuais utilizados para montar a tela de resolução da questão.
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
// Utilitários compartilhados para interpretar alternativas e validar respostas.
const {
  getCorrectLetters,
  isTextAnswerCorrect,
  parseAlternatives,
} = require('../utils/questionAnswers');

export default function DetalheQuestaoScreen({ route }) {
  // Recupera a questão enviada pela tela anterior e evita erros com parâmetros ausentes.
  const q = route.params?.questao || {};
  // Aceita os diferentes nomes de identificador usados pelas respostas da API.
  const questionId = q.id_q || q.id_questao || q.id;
  // Seleciona o campo de título disponível ou mostra um identificador como alternativa.
  const titulo = q.nome_q || q.titulo || q.nome || `Questão #${questionId}`;
  // Seleciona o campo de enunciado disponível ou usa uma string vazia.
  const enunciado = q.enunciado_q || q.enunciado || '';
  // Separa o texto explicativo das alternativas numeradas e reutiliza o resultado até o enunciado mudar.
  const { prompt, options } = useMemo(() => parseAlternatives(enunciado), [enunciado]);
  // Guarda as letras selecionadas pelo usuário em questões de múltipla escolha.
  const [selectedLetters, setSelectedLetters] = useState([]);
  // Guarda a resposta escrita pelo usuário em questões abertas.
  const [typedAnswer, setTypedAnswer] = useState('');
  // Armazena o resultado da verificação exibido na parte inferior da tela.
  const [feedback, setFeedback] = useState(null);
  // Guarda mensagens de validação local ou falhas de comunicação.
  const [validationError, setValidationError] = useState('');
  // Indica que o gabarito está sendo carregado antes do resultado ser mostrado.
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    // Reinicia a resolução quando uma questão diferente é aberta.
    setSelectedLetters([]);
    setTypedAnswer('');
    setFeedback(null);
    setValidationError('');
  }, [questionId]);

  function toggleOption(letter) {
    // Adiciona ou remove a alternativa sem perder as demais escolhas.
    setSelectedLetters((current) =>
      current.includes(letter)
        ? current.filter((selected) => selected !== letter)
        : [...current, letter],
    );
    // Limpa um resultado anterior depois que o usuário muda a seleção.
    setFeedback(null);
    // Remove avisos anteriores para evitar mensagens desatualizadas.
    setValidationError('');
  }

  async function verificarResposta() {
    // Interrompe a validação quando a questão não possui um identificador válido.
    if (!questionId) {
      setValidationError('Esta questão não tem um identificador válido.');
      return;
    }
    // Obriga a seleção de pelo menos uma alternativa em questões fechadas.
    if (options.length > 0 && selectedLetters.length === 0) {
      setValidationError('Selecione pelo menos uma alternativa.');
      return;
    }
    // Obriga o preenchimento do campo em questões abertas.
    if (options.length === 0 && !typedAnswer.trim()) {
      setValidationError('Digite sua resposta antes de verificar.');
      return;
    }

    setChecking(true);
    // Oculta respostas anteriores enquanto uma nova verificação é solicitada.
    setFeedback(null);
    // Oculta erros anteriores enquanto a nova verificação está em andamento.
    setValidationError('');

    try {
      // Consulta o gabarito e os comentários associados à questão.
      const answer = await buscarResposta(questionId);
      // Exibe indisponibilidade quando a API não retorna texto de resposta.
      if (!answer?.resp_texto_r) {
        setFeedback({ status: 'unavailable', answer });
        return;
      }

      if (options.length > 0) {
        // Interpreta o texto do gabarito e obtém todas as letras corretas.
        const correctLetters = getCorrectLetters(answer.resp_texto_r, options);
        // Mantém a questão indisponível quando o gabarito não pode ser interpretado.
        if (correctLetters.length === 0) {
          setFeedback({ status: 'unavailable', answer });
          return;
        }

        // Ordena as seleções para comparar conjuntos independentemente da ordem.
        const selected = [...selectedLetters].sort();
        // Ordena as alternativas corretas antes da comparação.
        const expected = [...correctLetters].sort();
        // Só considera a resposta correta quando a quantidade e as letras coincidem.
        const correct =
          selected.length === expected.length &&
          selected.every((letter, index) => letter === expected[index]);
        // Salva tanto o resultado quanto as alternativas corretas para o destaque visual.
        setFeedback({ status: correct ? 'correct' : 'incorrect', answer, correctLetters });
        return;
      }

      // Compara respostas abertas ou numéricas curtas depois da normalização interna.
      const correct = isTextAnswerCorrect(typedAnswer, answer.resp_texto_r);
      // Guarda o resultado correto ou incorreto para a resposta textual.
      setFeedback({ status: correct ? 'correct' : 'incorrect', answer });
    } catch (error) {
      // Converte qualquer falha da API em uma mensagem exibida pelo aplicativo.
      setValidationError(error.message || 'Não foi possível verificar a resposta.');
    } finally {
      // Finaliza o estado de carregamento após sucesso ou erro.
      setChecking(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
      {/* Cabeçalho: título principal da questão. */}
      <Text style={s.title}>{titulo}</Text>
      {/* Linha de metadados: vestibular, ano e tópico. */}
      <View style={s.meta}>
        {q.vestibular && <Text style={s.badge}>{q.vestibular}</Text>}
        {q.ano && <Text style={s.year}>{q.ano}</Text>}
        {(q.topico || q.nome_t) && <Text style={s.year}>{q.topico || q.nome_t}</Text>}
      </View>

      {(prompt || enunciado) ? (
        // Apresenta o enunciado completo sem repetir alternativas já separadas.
        <View style={s.section}>
          <Text style={s.sectionTitle}>Enunciado</Text>
          <Text style={s.body}>{options.length > 0 ? prompt : enunciado}</Text>
        </View>
      ) : null}

      {options.length > 0 ? (
        // Usa o modo de múltipla escolha quando alternativas foram detectadas.
        <View style={s.section}>
          <Text style={s.sectionTitle}>Selecione uma ou mais alternativas</Text>
          {options.map((option) => {
            // Identifica seleção atual e possíveis alternativas corretas ou incorretas.
            const selected = selectedLetters.includes(option.letter);
            const isCorrect = feedback?.correctLetters?.includes(option.letter);
            const isIncorrectSelection = feedback?.status === 'incorrect' && selected && !isCorrect;
            return (
              <TouchableOpacity
                key={option.letter}
                // Exibe o papel de botão e o estado selecionado para acessibilidade.
                accessibilityRole="button"
                accessibilityState={{ selected }}
                // Bloqueia opções durante o carregamento ou após acerto.
                disabled={checking || feedback?.status === 'correct'}
                style={[
                  s.option,
                  selected && s.optionSelected,
                  isCorrect && s.optionCorrect,
                  isIncorrectSelection && s.optionIncorrect,
                ]}
                onPress={() => toggleOption(option.letter)}
              >
                {/* Mostra a letra e o texto da alternativa ao usuário. */}
                <Text style={s.optionText}>({option.letter}) {option.text}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        // Usa o modo de resposta livre quando não há alternativas detectadas.
        <View style={s.section}>
          <Text style={s.sectionTitle}>Sua resposta</Text>
          <TextInput
            style={s.answerInput}
            multiline
            value={typedAnswer}
            onChangeText={(value) => {
              // Atualiza o texto e limpa o feedback correspondente à versão anterior.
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

      {/* Botão de verificação com estado de carregamento. */}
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
        // Apresenta o resultado, gabarito e comentário do professor.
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
