const pool = require('../Config/database');
const BUSCA_SELECT = `
  q.id_q,
  q.nome_q,
  q.enunciado_q,
  q.palavra_chave_q,
  q.caminho,
  q.data_q,
  t.nome_t,
  v.nome_v AS vestibular,
  v.ano_v AS ano,
  d.nome_d,
  d.nome_d AS dificuldade,
  d.id_d AS id_dificuldade
`;
const BUSCA_FROM = `
  FROM public.questoes q
  INNER JOIN public.vestibular v ON q.idv = v.id_v
  INNER JOIN public.topicos t ON q.idt = t.id_t
  INNER JOIN public.dificuldade d ON q.idd = d.id_d
`;

// ========================================
// LISTAR TODAS AS QUESTÕES
// ========================================
async function listarTodos() {
  const result = await pool.query(`
    SELECT ${BUSCA_SELECT}
    ${BUSCA_FROM}
    ORDER BY q.id_q ASC
  `);

  return result.rows;
}

// ========================================
// BUSCAR POR ID
// ========================================
async function buscarPorId(id) {
  const result = await pool.query(`
    SELECT ${BUSCA_SELECT}
    ${BUSCA_FROM}
    WHERE q.id_q = $1
  `, [id]);

  return result.rows[0];
}

// ========================================
// BUSCAR POR PALAVRA
// ========================================
async function buscarPorPalavra(palavra) {
  const result = await pool.query(`
    SELECT ${BUSCA_SELECT}
    ${BUSCA_FROM}
    WHERE
      q.nome_q ILIKE $1 OR
      q.enunciado_q ILIKE $1 OR
      q.palavra_chave_q ILIKE $1
    ORDER BY q.id_q ASC
  `, [`%${palavra}%`]);

  return result.rows;
}

// ========================================
// BUSCAR POR VESTIBULAR
// ========================================
async function buscarPorVestibular(vestibular) {
  const result = await pool.query(`
    SELECT ${BUSCA_SELECT}
    ${BUSCA_FROM}
    WHERE v.nome_v ILIKE $1
    ORDER BY q.id_q ASC
  `, [`%${vestibular}%`]);

  return result.rows;
}

// ========================================
// BUSCAR POR ANO
// ========================================
async function buscarPorAno(ano) {
  const result = await pool.query(`
    SELECT ${BUSCA_SELECT}
    ${BUSCA_FROM}
    WHERE v.ano_v = $1
    ORDER BY q.id_q ASC
  `, [ano]);

  return result.rows;
}

// ========================================
// BUSCAR POR DIFICULDADE
// ========================================
async function buscarPorDificuldade(dificuldade) {
  const result = await pool.query(`
    SELECT ${BUSCA_SELECT}
    ${BUSCA_FROM}
    WHERE d.nome_d ILIKE $1
    ORDER BY q.id_q ASC
  `, [`%${dificuldade}%`]);

  return result.rows;
}

// ========================================
// LISTAR TÓPICOS
// ========================================
async function listarTopicos() {
  const result = await pool.query(`
    SELECT
      COALESCE(NULLIF(t.nome_t, ''), NULLIF(q.palavra_chave_q, '')) AS nome_t,
      COUNT(*) AS total
    FROM public.questoes q
    INNER JOIN public.topicos t ON q.idt = t.id_t
    GROUP BY COALESCE(NULLIF(t.nome_t, ''), NULLIF(q.palavra_chave_q, ''))
    ORDER BY COUNT(*) DESC, nome_t
  `);

  return result.rows;
}

// ========================================
// BUSCAR POR TÓPICO
// ========================================
async function buscarPorTopico(topico) {
  const result = await pool.query(`
    SELECT ${BUSCA_SELECT}
    ${BUSCA_FROM}
    WHERE t.nome_t ILIKE $1 OR q.palavra_chave_q ILIKE $1
    ORDER BY q.id_q ASC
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
