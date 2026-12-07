import React from 'react';
// Componentes principais de navegação, barra de status e proteção de áreas seguras.
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
// Telas disponíveis no fluxo principal do aplicativo móvel.
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import ListaQuestoesScreen from './src/screens/ListaQuestoesScreen';
import DetalheQuestaoScreen from './src/screens/DetalheQuestaoScreen';
import BuscaScreen from './src/screens/BuscaScreen';
import SobreScreen from './src/screens/SobreScreen';

// Cria o navegador em pilha usado pelas telas do aplicativo.
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <Stack.Navigator
          initialRouteName="Login"
          // Define o visual compartilhado pelos cabeçalhos das telas.
          screenOptions={{
            headerStyle: { backgroundColor: '#0f172a' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' },
            contentStyle: { backgroundColor: '#f8fafc' },
          }}
        >
          {/* Tela inicial sem cabeçalho: entrada com login e senha. */}
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          {/* Tela inicial autenticada do aplicativo. */}
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Moléculas em Prova' }} />
          {/* Tela de listagem completa das questões disponíveis. */}
          <Stack.Screen name="ListaQuestoes" component={ListaQuestoesScreen} options={{ title: 'Questões' }} />
          {/* Tela de resolução e consulta de uma questão específica. */}
          <Stack.Screen name="DetalheQuestao" component={DetalheQuestaoScreen} options={{ title: 'Detalhe' }} />
          {/* Tela de busca por vestibular, ano ou palavra-chave. */}
          <Stack.Screen name="Busca" component={BuscaScreen} options={{ title: 'Buscar' }} />
          {/* Tela com informações dos criadores e da professora. */}
          <Stack.Screen name="Sobre" component={SobreScreen} options={{ title: 'Sobre' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
