import React from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView
} from 'react-native';
import InspectorCard from './components/InspectorCard';

export default function App() {
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#003580" />

      {/* ── Cabeçalho ── */}
      <View style={s.header}>
        <Text style={s.headerTitulo}> CCR Motiva</Text>
        <Text style={s.headerSub}>Inspeção Inteligente de Vegetação</Text>
      </View>

      {/* ── Conteúdo principal ── */}
      <ScrollView contentContainerStyle={s.scroll}>
        <InspectorCard />

        {/* Rodapé informativo */}
        <Text style={s.rodape}>
          Powered by Groq · llama-3.1-8b-instant · FIAP 2026
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#003580'
  },
  header: {
    backgroundColor: '#003580',
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'center'
  },
  headerTitulo: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 1
  },
  headerSub: {
    color: '#A8C4E0',
    fontSize: 13,
    marginTop: 2
  },
  scroll: {
    backgroundColor: '#F0F4F8',
    flexGrow: 1,
    paddingBottom: 32
  },
  rodape: {
    textAlign: 'center', 
    color: '#999',
    fontSize: 11,
    marginTop: 8,
    marginBottom: 16
  }
});