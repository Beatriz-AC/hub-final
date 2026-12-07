// Endereço base da API utilizada pelo aplicativo móvel.
export const API_BASE_URL = 'https://hub-final.onrender.com';

// Centraliza os caminhos de autenticação e consulta da API.
export const ENDPOINTS = {
  health: `${API_BASE_URL}/health`,
  login: `${API_BASE_URL}/auth/login`,
  validar: `${API_BASE_URL}/auth/validate`,
  busca: `${API_BASE_URL}/busca`,
  buscaPorId: (id) => `${API_BASE_URL}/busca/id/${encodeURIComponent(id)}`,
  buscaPorVestibular: (v) => `${API_BASE_URL}/busca/vestibular/${encodeURIComponent(v)}`,
  buscaPorAno: (ano) => `${API_BASE_URL}/busca/ano/${ano}`,
  buscaPorPalavra: (p) => `${API_BASE_URL}/busca/palavra/${encodeURIComponent(p)}`,
  buscaResposta: (id) => `${API_BASE_URL}/busca/resposta/${encodeURIComponent(id)}`,
};
