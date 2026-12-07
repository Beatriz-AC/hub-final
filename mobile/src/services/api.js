import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENDPOINTS } from '../constants/api';

// Chave usada pelo armazenamento local do React Native.
const TOKEN_KEY = '@hub_token';

// Persiste o token de autenticação no dispositivo.
export async function salvarToken(token) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}
// Recupera o token armazenado no dispositivo.
export async function obterToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}
// Remove o token quando o usuário encerra a sessão.
export async function removerToken() {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

// Executa requisições autenticadas e padroniza os erros da API.
async function request(url, options = {}) {
  const token = await obterToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.mensagem || body.message || body.erro || `Erro ${response.status}`);
  }
  return response.json();
}

// Envia as credenciais e salva o token recebido, quando houver.
export async function login(email, password) {
  const data = await request(ENDPOINTS.login, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (data.token) await salvarToken(data.token);
  return data;
}

// Consulta todas as questões disponíveis.
export async function listarQuestoes() {
  return request(ENDPOINTS.busca);
}
// Busca uma questão pelo identificador.
export async function buscarPorId(id) {
  return request(ENDPOINTS.buscaPorId(id));
}
// Filtra questões pelo nome do vestibular.
export async function buscarPorVestibular(v) {
  return request(ENDPOINTS.buscaPorVestibular(v));
}
// Filtra questões pelo ano informado.
export async function buscarPorAno(ano) {
  return request(ENDPOINTS.buscaPorAno(ano));
}
// Filtra questões por palavra-chave.
export async function buscarPorPalavraChave(p) {
  return request(ENDPOINTS.buscaPorPalavra(p));
}
// Obtém o gabarito e os comentários de uma questão.
export async function buscarResposta(id) {
  return request(ENDPOINTS.buscaResposta(id));
}
