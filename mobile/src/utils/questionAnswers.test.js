const assert = require('node:assert/strict');
const test = require('node:test');
// Importa as funções que serão verificadas pelos testes unitários.
const {
  getCorrectLetters,
  isTextAnswerCorrect,
  parseAlternatives,
} = require('./questionAnswers');

// Verifica a separação entre enunciado e alternativas.
test('parses prompt and alternatives from question text', () => {
  const parsed = parseAlternatives('Escolha:\n(A) Opção um\n(B) Opção dois');
  assert.equal(parsed.prompt, 'Escolha:');
  assert.deepEqual(parsed.options, [
    { letter: 'A', text: 'Opção um' },
    { letter: 'B', text: 'Opção dois' },
  ]);
});

// Verifica respostas com uma alternativa correta e com várias alternativas.
test('reads single and all-correct answer keys', () => {
  const options = ['A', 'B', 'C'].map((letter) => ({ letter }));
  assert.deepEqual(getCorrectLetters('(B) Resposta correta', options), ['B']);
  assert.deepEqual(getCorrectLetters('Todas as alternatives (A), (B) e (C)', options), ['A', 'B', 'C']);
});

// Verifica respostas numéricas com vírgula decimal e unidade opcional.
test('checks short numeric answers with decimal comma and optional unit', () => {
  assert.equal(isTextAnswerCorrect('18 g', '18,0 g.'), true);
  assert.equal(isTextAnswerCorrect('17 g', '18,0 g.'), false);
});
