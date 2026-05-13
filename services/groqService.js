 // services/groqService.js
 import axios from 'axios';

 const GROQ_API_KEY = 'SUA_CHAVE_AQUI'; // Substitua pela sua chave
 const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

 // Modelo correto: llama-3.1-8b-instant
 // - Otimizado para baixa latência (sufixo "instant")
 // - Suporte nativo a json_object
 // - 128K tokens de contexto
 // - 14.400 requisições/dia no plano gratuito
 const MODEL = 'llama-3.1-8b-instant';

 const SYSTEM_PROMPT = `
 Você é um inspetor técnico sênior da CCR Motiva.
 Analise a descrição de vegetação em rodovias e retorne APENAS um JSON válido com:
 {
 "prioridade": "ALTA" | "MÉDIA" | "BAIXA",
 "acao": "descrição da ação necessária",
"prazo": "prazo conforme ARTESP (ex: 24h, 72h, 7 dias)"
 }
 `;

 export async function analisarVegetacao(descricao) {
 const response = await axios.post(
 GROQ_URL,
 {
 model: MODEL,
 messages: [
 { role: 'system', content: SYSTEM_PROMPT },
 { role: 'user', content: descricao }
 ],
 response_format: { type: 'json_object' },
 max_tokens: 200
 },
 {
 headers: {
 Authorization: `Bearer ${GROQ_API_KEY}`,
  'Content-Type': 'application/json'
}
 }
 );
 const texto = response.data.choices[0].message.content;
 return JSON.parse(texto); // { prioridade, acao, prazo }
}
