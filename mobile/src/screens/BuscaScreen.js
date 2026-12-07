import React, { useState } from 'react';
// Componentes usados pelos controles de busca e pela lista de resultados.
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { buscarPorVestibular, buscarPorAno, buscarPorPalavraChave } from '../services/api';

// Opções disponíveis para o tipo de filtro.
const TIPOS = [
  { id: 'vestibular', label: 'Vestibular' },
  { id: 'ano', label: 'Ano' },
  { id: 'palavra', label: 'Palavra' },
];

// Retorna um título legível para cada questão.
function titulo(q) { return q?.nome_q || q?.titulo || q?.nome || `Questão #${q?.id_q || q?.id_questao}`; }

export default function BuscaScreen({ navigation }) {
  // Tipo de filtro ativo na interface.
  const [tipo, setTipo] = useState('vestibular');
  // Texto digitado pelo usuário.
  const [termo, setTermo] = useState('');
  // Questões retornadas pela consulta.
  const [resultados, setResultados] = useState([]);
  // Impede novas buscas enquanto uma consulta está ativa.
  const [loading, setLoading] = useState(false);

  async function buscar() {
    // Impede a execução de uma consulta sem termo.
    if (!termo.trim()) { Alert.alert('Atenção', 'Digite um termo.'); return; }
    // Exibe o carregamento e limpa um conjunto anterior de resultados.
    setLoading(true);
    setResultados([]);
    try {
      let data;
      // Seleciona o endpoint específico para o tipo ativo.
      if (tipo === 'vestibular') data = await buscarPorVestibular(termo.trim());
      else if (tipo === 'ano') {
        // Converte o termo para número antes de consultar o ano.
        const ano = Number(termo.trim());
        if (!Number.isInteger(ano)) {
          Alert.alert('Ano inválido', 'Digite um ano numérico, por exemplo 2021.');
          return;
        }
        data = await buscarPorAno(ano);
      }
      else data = await buscarPorPalavraChave(termo.trim());
      // Converte respostas inesperadas em uma lista vazia.
      setResultados(Array.isArray(data) ? data : []);
    } catch (e) {
      Alert.alert('Erro', e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={s.container}>
      {/* Seletor de modalidade da busca. */}
      <View style={s.tipos}>
        {TIPOS.map((t) => (
          <TouchableOpacity key={t.id} style={[s.tipoBtn, tipo === t.id && s.tipoActive]} onPress={() => setTipo(t.id)}>
            <Text style={[s.tipoText, tipo === t.id && { color: '#fff' }]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {/* Campo cujo placeholder e teclado mudam conforme o filtro selecionado. */}
      <TextInput
        style={s.input}
        placeholder={tipo === 'ano' ? 'Ex: 2021' : tipo === 'vestibular' ? 'Ex: ENEM' : 'Ex: estequiometria'}
        placeholderTextColor="#94a3b8"
        value={termo}
        onChangeText={setTermo}
        keyboardType={tipo === 'ano' ? 'numeric' : 'default'}
      />
      {/* Executa a pesquisa e mostra o progresso enquanto aguarda. */}
      <TouchableOpacity style={[s.btn, loading && { opacity: 0.7 }]} onPress={buscar} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Buscar</Text>}
      </TouchableOpacity>
      {/* Lista os resultados recebidos ou uma mensagem vazia. */}
      <FlatList
        data={resultados}
        keyExtractor={(item, i) => String(item.id_q || item.id_questao || i)}
        ListEmptyComponent={!loading ? <Text style={{ textAlign: 'center', color: '#94a3b8', marginTop: 30 }}>Nenhum resultado.</Text> : null}
        renderItem={({ item }) => (
          // Navega ao detalhe preservando os dados já carregados.
          <TouchableOpacity style={s.card} onPress={() => navigation.navigate('DetalheQuestao', { questao: item })}>
            <Text style={s.cardTitle} numberOfLines={2}>{titulo(item)}</Text>
            <Text style={s.meta}>{[item.vestibular, item.ano].filter(Boolean).join(' • ')}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8fafc' },
  tipos: { flexDirection: 'row', marginBottom: 12, gap: 8 },
  tipoBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: '#e2e8f0', alignItems: 'center' },
  tipoActive: { backgroundColor: '#3b82f6' },
  tipoText: { fontSize: 13, color: '#475569', fontWeight: '600' },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 12, color: '#0f172a' },
  btn: { backgroundColor: '#3b82f6', borderRadius: 10, padding: 14, alignItems: 'center', marginBottom: 16 },
  btnText: { color: '#fff', fontWeight: 'bold' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  cardTitle: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  meta: { fontSize: 12, color: '#64748b', marginTop: 4 },
});
