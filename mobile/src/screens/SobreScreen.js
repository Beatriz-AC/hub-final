import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

// Informações dos integrantes responsáveis pelo aplicativo.
const criadores = [
  { nome: 'Beatriz Almeida Conceição', foto: require('../../assets/about/beatriz.jpeg') },
  { nome: 'Lucas Octavio da Silva Castilho', foto: require('../../assets/about/lucas.jpg') },
  { nome: 'Mateus Carvalho Lopes', foto: require('../../assets/about/mateus.jpg') },
  { nome: 'Nicolas Fernando Dos Santos Januario', foto: require('../../assets/about/nicolas.jpg') },
  { nome: 'Otávio Grapeia Gesualdo', foto: require('../../assets/about/otavio.jpg') },
];

// Informações da professora vinculada ao projeto.
const professores = [
  { nome: 'Flavienne', foto: require('../../assets/about/flavienne.jpeg') },
];

// Exibe a foto e o nome de uma pessoa em um cartão.
function PessoaCard({ pessoa }) {
  return (
    <View style={styles.card}>
      {/* Foto circular com nome utilizado como rótulo de acessibilidade. */}
      <Image source={pessoa.foto} style={styles.foto} resizeMode="cover" accessibilityLabel={pessoa.nome} />
      <Text style={styles.nome}>{pessoa.nome}</Text>
    </View>
  );
}

export default function SobreScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Criadores</Text>
      <View style={styles.lista}>
        {criadores.map((pessoa) => <PessoaCard key={pessoa.nome} pessoa={pessoa} />)}
      </View>

      <Text style={styles.titulo}>Professora</Text>
      <View style={styles.lista}>
        {professores.map((pessoa) => <PessoaCard key={pessoa.nome} pessoa={pessoa} />)}
      </View>

      <Text style={styles.rodape}>© 2026 Suricateam</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 32, backgroundColor: '#f8fafc' },
  titulo: { color: '#1e3a8a', fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 20 },
  lista: { marginBottom: 28 },
  card: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    elevation: 2,
    marginBottom: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  foto: { width: 150, height: 150, borderRadius: 75, marginBottom: 12 },
  nome: { color: '#1e3a8a', fontSize: 17, fontWeight: '600', textAlign: 'center' },
  rodape: { color: '#64748b', fontSize: 13, textAlign: 'center', marginTop: 4 },
});
