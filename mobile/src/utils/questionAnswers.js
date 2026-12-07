// Separa o texto do enunciado das alternativas marcadas com letras.
function parseAlternatives(enunciado) {
  const prompt = [];
  const options = [];
  let currentOption = null;

  for (const line of String(enunciado || '').split(/\r?\n/)) {
    const match = line.match(/^\s*\(([A-E])\)\s*(.*)$/i);
    if (match) {
      if (currentOption) options.push(currentOption);
      currentOption = {
        letter: match[1].toUpperCase(),
        text: match[2].trim(),
      };
    } else if (currentOption) {
      const continuation = line.trim();
      if (continuation) {
        currentOption.text = [currentOption.text, continuation].filter(Boolean).join(' ');
      }
    } else {
      prompt.push(line);
    }
  }

  if (currentOption) options.push(currentOption);
  return { prompt: prompt.join('\n').trim(), options };
}

// Identifica uma alternativa única ou todas as alternativas corretas.
function getCorrectLetters(answerText, options) {
  const answer = String(answerText || '').trim();
  if (/^(todas as alternat(?:ivas|ives)|all alternatives)\b/i.test(answer)) {
    return options.map((option) => option.letter);
  }

  const match = answer.match(/^\(([A-E])\)/i);
  return match ? [match[1].toUpperCase()] : [];
}

// Remove acentos e caracteres especiais para comparar respostas numéricas ou textuais.
function normalizeTextAnswer(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/,/g, '.')
    .replace(/[^a-z0-9.]/g, '')
    .replace(/\.+$/g, '');
}

// Compara respostas curtas, permitindo unidade e diferença de formatação decimal.
function isTextAnswerCorrect(userAnswer, correctAnswer) {
  const user = normalizeTextAnswer(userAnswer);
  const correct = normalizeTextAnswer(correctAnswer);
  if (!user || !correct) return false;
  if (user === correct) return true;

  const numericAnswer = /^(-?\d+(?:\.\d+)?)([a-z]*)$/;
  const userParts = user.match(numericAnswer);
  const correctParts = correct.match(numericAnswer);
  if (!userParts || !correctParts || Number(userParts[1]) !== Number(correctParts[1])) {
    return false;
  }

  return userParts[2] === correctParts[2] || !userParts[2] || !correctParts[2];
}

// Exporta os utilitários compartilhados pela tela de detalhe.
module.exports = {
  getCorrectLetters,
  isTextAnswerCorrect,
  parseAlternatives,
};
