-- Schema used by the API. Existing tables are preserved by IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS materia (
  id_materia SERIAL PRIMARY KEY,
  nome_materia VARCHAR
);

CREATE TABLE IF NOT EXISTS topicos (
  id_t SERIAL PRIMARY KEY,
  nome_t VARCHAR,
  id_materia INTEGER REFERENCES materia (id_materia)
);

CREATE TABLE IF NOT EXISTS dificuldade (
  id_d SERIAL PRIMARY KEY,
  nome_d VARCHAR
);

CREATE TABLE IF NOT EXISTS vestibular (
  id_v SERIAL PRIMARY KEY,
  nome_v VARCHAR,
  ano_v INTEGER
);

CREATE TABLE IF NOT EXISTS questoes (
  id_q SERIAL PRIMARY KEY,
  nome_q VARCHAR,
  enunciado_q VARCHAR,
  palavra_chave_q VARCHAR,
  caminho VARCHAR,
  data_q DATE,
  idt INTEGER REFERENCES topicos (id_t),
  idv INTEGER REFERENCES vestibular (id_v),
  idd INTEGER REFERENCES dificuldade (id_d)
);

CREATE TABLE IF NOT EXISTS respostas (
  id_r SERIAL PRIMARY KEY,
  resp_texto_r VARCHAR(600),
  comentario_prof_r VARCHAR(600),
  idq_r INTEGER REFERENCES questoes (id_q)
);

-- Optional compatibility view. The API queries the base tables directly.
CREATE OR REPLACE VIEW busca AS
SELECT
  q.id_q AS id_questao,
  q.nome_q AS titulo,
  q.enunciado_q AS enunciado,
  q.palavra_chave_q AS palavra_chave,
  v.nome_v AS vestibular,
  v.ano_v AS ano,
  d.id_d AS id_dificuldade,
  d.nome_d AS dificuldade,
  q.caminho,
  q.data_q,
  t.nome_t,
  t.id_t
FROM questoes q
JOIN vestibular v ON q.idv = v.id_v
JOIN topicos t ON q.idt = t.id_t
JOIN dificuldade d ON q.idd = d.id_d;
