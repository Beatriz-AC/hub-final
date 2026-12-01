const pool = require('../Config/database');
const QUESTOES_SELECT = `
  id_questao AS id_q,
  titulo AS nome_q,
  enunciado AS enunciado_q,
  palavra_chave AS palavra_chave_q,
  topico AS nome_t,
  dificuldade AS nome_d,
  ano,
  vestibular
`;

// ========================================
// LISTAR TODAS AS QUESTÕES
// ========================================
async function listarTodos() {
  const result = await pool.query(`
    SELECT ${QUESTOES_SELECT}
    FROM questoes
    ORDER BY ano DESC, id_questao
  `);

  return result.rows;
}

// ========================================
// BUSCAR POR ID
// ========================================
async function buscarPorId(id) {
  const result = await pool.query(`
    SELECT ${QUESTOES_SELECT}
    FROM questoes
    WHERE id_questao = $1
  `, [id]);

  return result.rows[0];
}

// ========================================
// BUSCAR POR PALAVRA
// ========================================
async function buscarPorPalavra(palavra) {
  const result = await pool.query(`
    SELECT ${QUESTOES_SELECT}
    FROM questoes
    WHERE
      titulo ILIKE $1 OR
      enunciado ILIKE $1 OR
      palavra_chave ILIKE $1
  `, [`%${palavra}%`]);

  return result.rows;
}

// ========================================
// BUSCAR POR VESTIBULAR
// ========================================
async function buscarPorVestibular(vestibular) {
  const result = await pool.query(`
    SELECT ${QUESTOES_SELECT}
    FROM questoes
    WHERE vestibular ILIKE $1
    ORDER BY ano DESC
  `, [`%${vestibular}%`]);

  return result.rows;
}

// ========================================
// BUSCAR POR ANO
// ========================================
async function buscarPorAno(ano) {
  const result = await pool.query(`
    SELECT ${QUESTOES_SELECT}
    FROM questoes
    WHERE ano = $1
  `, [ano]);

  return result.rows;
}

// ========================================
// BUSCAR POR DIFICULDADE
// ========================================
async function buscarPorDificuldade(dificuldade) {
  const result = await pool.query(`
    SELECT ${QUESTOES_SELECT}
    FROM questoes
    WHERE dificuldade ILIKE $1
  `, [`%${dificuldade}%`]);

  return result.rows;
}

// ========================================
// LISTAR TÓPICOS
// ========================================
async function listarTopicos() {
  const result = await pool.query(`
    SELECT
      COALESCE(NULLIF(topico, ''), NULLIF(palavra_chave, '')) AS nome_t,
      COUNT(*) AS total
    FROM questoes
    GROUP BY COALESCE(NULLIF(topico, ''), NULLIF(palavra_chave, ''))
    ORDER BY COUNT(*) DESC, nome_t
  `);

  return result.rows;
}

// ========================================
// BUSCAR POR TÓPICO
// ========================================
async function buscarPorTopico(topico) {
  const result = await pool.query(`
    SELECT ${QUESTOES_SELECT}
    FROM questoes
    WHERE COALESCE(NULLIF(topico, ''), NULLIF(palavra_chave, '')) ILIKE $1
    ORDER BY ano DESC, id_questao
  `, [`%${topico}%`]);

  return result.rows;
}

// ========================================
// BUSCAR RESPOSTA DA QUESTÃO
// ========================================
async function buscarResposta(idQuestao) {
  const result = await pool.query(`
    SELECT *
    FROM Respostas
    WHERE idq_r = $1
  `, [idQuestao]);

  return result.rows[0];
}

module.exports = {
  listarTodos,
  buscarPorId,
  buscarPorPalavra,
  buscarPorVestibular,
  buscarPorAno,
  buscarPorDificuldade,
  listarTopicos,
  buscarPorTopico,
  buscarResposta,
};
