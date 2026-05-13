import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, ScrollView, Image
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { analisarVegetacao } from '../services/groqService';

// Mock: descrições simuladas de trechos de rodovia
const MOCK_DESCRICOES = [
  'Vegetação alta obstruindo placa de velocidade no km 42',
  'Mato baixo, sem risco imediato, trecho limpo',
  'Árvore caída sobre faixa de domínio próxima à ponte',
  'Capim na altura do espelho retrovisores cobrindo defensas no km 115',
  'Trecho com bueiro encoberto por vegetação densa após chuvas'
];

const CORES = {
  ALTA: '#FF4444',
  MÉDIA: '#FFAA00',
  BAIXA: '#44BB44',
  ERRO: '#888888'
};

export default function InspectorCard() {
  const [modo, setModo] = useState('simulado'); // 'simulado' | 'camera' | 'galeria'
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  const [descricaoAtual, setDescricaoAtual] = useState('');
  const [imagemUri, setImagemUri] = useState(null); // uri da foto/galeria para exibir
  const [resultado, setResultado] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [fotoTirada, setFotoTirada] = useState(false);

  // ── Modo Simulado ──────────────────────────────────────────
  async function executarSimulado() {
    const descricao = MOCK_DESCRICOES[Math.floor(Math.random() * MOCK_DESCRICOES.length)];
    await rodarAnalise(descricao, null);
  }

  // ── Modo Câmera Real ───────────────────────────────────────
  async function tirarFotoEAnalisar() {
    if (!cameraRef.current) return;
    const foto = await cameraRef.current.takePictureAsync({ quality: 0.5 });
    setFotoTirada(true);
    setImagemUri(foto.uri);

    const descricao =
      `Foto capturada em campo às ${new Date().toLocaleTimeString('pt-BR')}. ` +
      MOCK_DESCRICOES[Math.floor(Math.random() * MOCK_DESCRICOES.length)];
    await rodarAnalise(descricao, foto.uri);
  }

  // ── Modo Galeria ───────────────────────────────────────────
  async function selecionarDaGaleria() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      alert('Precisamos de acesso à galeria para selecionar imagens.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7
    });

    if (resultado.canceled) return;

    const uri = resultado.assets[0].uri;
    setImagemUri(uri);

    const descricao =
      `Imagem selecionada da galeria para análise de vegetação. ` +
      MOCK_DESCRICOES[Math.floor(Math.random() * MOCK_DESCRICOES.length)];
    await rodarAnalise(descricao, uri);
  }

  // ── Chamada Compartilhada à IA ─────────────────────────────
  async function rodarAnalise(descricao, uri) {
    setDescricaoAtual(descricao);
    setResultado(null);
    setCarregando(true);
    try {
      const analise = await analisarVegetacao(descricao);
      setResultado(analise);
    } catch (erro) {
      setResultado({ prioridade: 'ERRO', acao: 'Falha na conexão com a IA', prazo: '-' });
    } finally {
      setCarregando(false);
    }
  }

  function resetar() {
    setResultado(null);
    setDescricaoAtual('');
    setImagemUri(null);
    setFotoTirada(false);
  }

  const corPrioridade = resultado ? (CORES[resultado.prioridade] || '#888') : '#ccc';

  return (
    <ScrollView>
      <View style={s.card}>
        <Text style={s.titulo}> Inspetor de Vegetação — CCR Motiva</Text>

        <View style={s.seletor}>
          {['simulado', 'camera', 'galeria'].map((m) => (
            <TouchableOpacity
              key={m}
              style={[s.tab, modo === m && s.tabAtiva]}
              onPress={() => { setModo(m); resetar(); }}>
              <Text style={[s.tabTexto, modo === m && s.tabTextoAtivo]}>
                {m === 'simulado' ? 'Mock' : m === 'camera' ? 'Câmera' : 'Galeria'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {modo === 'simulado' && (
          <View>
            <Text style={s.descModo}>Sorteia uma cena de rodovia e envia para a IA analisar.</Text>
            <TouchableOpacity style={s.botao} onPress={executarSimulado} disabled={carregando}>
              <Text style={s.botaoTexto}> Sortear Trecho e Analisar</Text>
            </TouchableOpacity>
          </View>
        )}

        {modo === 'camera' && (
          <View>
            {!permission?.granted ? (
              <TouchableOpacity style={s.botao} onPress={requestPermission}>
                <Text style={s.botaoTexto}> Permitir Acesso à Câmera</Text>
              </TouchableOpacity>
            ) : !fotoTirada ? (
              <View>
                <CameraView style={s.camera} ref={cameraRef} facing="back" />
                <TouchableOpacity style={s.botao} onPress={tirarFotoEAnalisar} disabled={carregando}>
                  <Text style={s.botaoTexto}> Capturar e Analisar</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={[s.botao, { backgroundColor: '#555' }]} onPress={resetar}>
                <Text style={s.botaoTexto}> Nova Captura</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {modo === 'galeria' && (
          <View>
            <Text style={s.descModo}> Selecione uma foto da galeria do dispositivo para análise. </Text>
            <TouchableOpacity style={s.botao} onPress={selecionarDaGaleria} disabled={carregando}>
              <Text style={s.botaoTexto}> Escolher Imagem da Galeria</Text>
            </TouchableOpacity>
            {imagemUri && !carregando && (
              <TouchableOpacity style={[s.botao, { backgroundColor: '#555' }]} onPress={resetar}>
                <Text style={s.botaoTexto}> Selecionar Outra</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {imagemUri && (
          <Image
            source={{ uri: imagemUri }}
            style={s.preview}
            resizeMode="cover"
          />
        )}

        {descricaoAtual ? (
          <Text style={s.descricao}> Enviado: "{descricaoAtual}"</Text>
        ) : null}

        {carregando && (
          <View style={s.loadingBox}>
            <ActivityIndicator size="large" color="#0066CC" />
            <Text style={s.loadingTexto}>Consultando inspetor IA...</Text>
          </View>
        )}

        {resultado && !carregando && (
          <View style={[s.resultado, { borderLeftColor: corPrioridade, borderLeftWidth: 5 }]}>
            <Text style={[s.prioridade, { color: corPrioridade }]}>
              {resultado.prioridade}
            </Text>
            <Text style={s.info}> Ação: {resultado.acao}</Text>
            <Text style={s.info}> Prazo ARTESP: {resultado.prazo}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 20, margin: 16,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, elevation: 4 },
  titulo: { fontSize: 17, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 16, textAlign: 'center' },
  seletor: { flexDirection: 'row', marginBottom: 16, borderRadius: 8, overflow: 'hidden',
    borderWidth: 1, borderColor: '#0066CC' },
  tab: { flex: 1, padding: 10, alignItems: 'center', backgroundColor: '#FFF' },
  tabAtiva: { backgroundColor: '#0066CC' },
  tabTexto: { fontWeight: '600', color: '#0066CC', textAlign: 'center', fontSize: 12 },
  tabTextoAtivo: { color: '#FFF' },
  descModo: { color: '#666', fontSize: 13, marginBottom: 12, textAlign: 'center' },
  botao: { backgroundColor: '#0066CC', borderRadius: 8, padding: 14, alignItems: 'center', marginVertical: 8 },
  botaoTexto: { color: '#FFF', fontSize: 15, fontWeight: '600' },
  camera: { width: '100%', height: 200, borderRadius: 8, marginBottom: 8 },
  preview: { width: '100%', height: 180, borderRadius: 8, marginVertical: 10 },
  descricao: { fontStyle: 'italic', color: '#555', marginVertical: 12,
    fontSize: 12, backgroundColor: '#F5F5F5', padding: 8, borderRadius: 6 },
  loadingBox: { alignItems: 'center', paddingVertical: 16 },
  loadingTexto: { color: '#0066CC', marginTop: 8 },
  resultado: { paddingLeft: 12, marginTop: 12, paddingVertical: 8 },
  prioridade: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  info: { fontSize: 14, color: '#333', marginBottom: 4 }
});