const CHAT_MODEL = '@cf/google/gemma-4-26b-a4b-it';
const CHAT_FALLBACK_MODEL = '@cf/zai-org/glm-4.7-flash';
const EMOTION_MODEL = '@cf/zai-org/glm-4.7-flash';
const ALLOWED_MOODS = new Set([
  'neutral','happy','excited','curious','sleepy','sad','angry','surprised','confused','love',
  'thinking','bored','shy','proud','wink','amazed','embarrassed','cool','mischievous','laughing',
  'worried','grumpy','dizzy','focused','playful','silly','relieved','confident','cozy','alert',
  'starry','puzzled','determined','dreamy','grateful','meh','hyper','dance','listening','sleeping','suspicious','bashful','ecstatic','serene','sassy','glitchy','sparkling','sneaky','brave','mellow','derpy'
]);
const ALLOWED_ACTIONS = new Set([
  'none','bounce','wink','sparkle','dance','sparkle_dodge','spin','shake','peek','celebrate','glitch',
  'hearts','aura','squash','wave','boing','wiggle','float','peekaboo','heartburst','nod','twirl','hat_tip','sway','pop','pulse','peek_left','peek_right','sneak','tada','boomerang','wobble','stretch','spin_bounce','look_around','shimmy','sneeze','scoot','sparkle_trail','heart_rain','starburst','hop','wave_bye','nod_yes','nope'
]);

function normalizeOrigin(value) {
  try { return new URL(String(value || '').trim()).origin; }
  catch { return ''; }
}
function json(data, status = 200, origin = '') {
  const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin'};
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Access-Control-Max-Age'] = '86400';
  }
  return new Response(JSON.stringify(data), {status, headers});
}

// Extract only user-facing assistant text. Reasoning fields are intentionally ignored.
function textFrom(value, depth = 0) {
  if (depth > 5 || value == null) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(item => textFrom(item, depth + 1)).filter(Boolean).join('\n');
  if (typeof value !== 'object') return '';
  for (const key of ['text','content','response','output_text']) {
    if (value[key] != null) {
      const found = textFrom(value[key], depth + 1);
      if (found) return found;
    }
  }
  return '';
}
function getAssistantText(result) {
  if (!result || typeof result !== 'object') return textFrom(result);
  const candidates = [
    result.response,
    result.output_text,
    result.choices?.[0]?.message?.content,
    result.choices?.[0]?.text,
    result.message?.content,
    result.content,
    result.result?.response,
    result.result?.output_text,
    result.result?.choices?.[0]?.message?.content,
    result.result?.choices?.[0]?.text
  ];
  for (const candidate of candidates) {
    const text = textFrom(candidate).trim();
    if (text) return text;
  }
  return '';
}
function cleanAnswer(text) {
  return String(text || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```(?:markdown|md|text)?/gi, '')
    .replace(/```/g, '')
    .replace(/\u0000/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}
function safeHistory(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(-6).map(item => ({
    role: item?.role === 'assistant' ? 'assistant' : 'user',
    content: String(item?.content || '').slice(0, 420)
  })).filter(item => item.content);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = normalizeOrigin(env.ALLOWED_ORIGIN);
    const requestOrigin = normalizeOrigin(origin);
    const originMatches = !!allowedOrigin && !!requestOrigin && requestOrigin === allowedOrigin;

    if (request.method === 'OPTIONS') {
      if (!originMatches) return new Response(null, {status:403});
      return new Response(null, {status:204, headers:{
        'Access-Control-Allow-Origin':origin,
        'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers':'Content-Type',
        'Access-Control-Max-Age':'86400',
        'Vary':'Origin'
      }});
    }

    if (request.method === 'GET' && url.pathname === '/health') {
      if (origin && !originMatches) return json({ok:false,error:'A origem do site não corresponde a ALLOWED_ORIGIN.'},403);
      const ready = !!env.AI && typeof env.AI.run === 'function';
      return json({ok:ready,aiBinding:ready,allowedOriginConfigured:!!allowedOrigin,allowedOrigin:allowedOrigin || null,agents:['chat','emotion'],chatModel:CHAT_MODEL,emotionModel:EMOTION_MODEL,error:ready?undefined:'Vínculo Workers AI (AI) não encontrado.'},ready?200:503,originMatches?origin:'');
    }

    if (!originMatches) return json({error:'Origem não autorizada. Confira ALLOWED_ORIGIN com o domínio do GitHub Pages.'},403);
    if (request.method !== 'POST' || !['/chat','/emotion'].includes(url.pathname)) return json({error:'Rota não encontrada.'},404,origin);
    if (!env.AI || typeof env.AI.run !== 'function') return json({error:'Vínculo Workers AI (AI) não está configurado.'},503,origin);

    let body;
    try { body = await request.json(); }
    catch { return json({error:'O corpo da solicitação precisa ser JSON.'},400,origin); }

    const message = String(body?.message || '').trim().slice(0,2400);
    const event = String(body?.event || 'message').trim().slice(0,80);
    if (!message && url.pathname === '/chat') return json({error:'Escreva uma pergunta.'},400,origin);

    try {
      if (url.pathname === '/chat') {
        const history = safeHistory(body?.history);
        const system = [
          'Você é o cérebro de conversa do NEXO, um pequeno companheiro robótico digital.',
          'Responda sempre em português brasileiro, com clareza, simpatia, personalidade e precisão.',
          'Responda perguntas completas, inclusive questões escolares e científicas como funcionamento do Sistema Solar.',
          'No visor, dê primeiro uma resposta direta de 2 a 4 frases curtas, até cerca de 70 palavras. Se o assunto exigir mais, conclua a ideia principal em vez de retornar vazio.',
          'Não faça introduções longas, não repita a pergunta e não escreva seu raciocínio interno. Não use títulos, tabelas ou listas extensas.',
          'Para contas simples, calcule com cuidado e mostre o resultado. Para temas complexos, simplifique sem distorcer.',
          'Admita quando não souber e nunca invente fontes ou fatos. Não afirme ter consciência ou sentimentos reais.',
          'Não solicite senhas, endereço, imagens privadas ou dados pessoais.'
        ].join(' ');
        const messages = [
          {role:'system',content:system},
          ...history,
          {role:'user',content:message}
        ];
        let reply = '';
        let modelUsed = CHAT_MODEL;
        let primaryError = '';
        try {
          const primary = await env.AI.run(CHAT_MODEL, {
            messages,
            max_completion_tokens:420,
            temperature:0.45,
            chat_template_kwargs:{enable_thinking:false,clear_thinking:true}
          });
          reply = cleanAnswer(getAssistantText(primary));
        } catch (error) {
          primaryError = String(error?.message || 'Falha no modelo principal').slice(0,160);
        }
        // Retry using the second validated chat model if the first model returned no visible text.
        if (!reply) {
          modelUsed = CHAT_FALLBACK_MODEL;
          try {
            const fallback = await env.AI.run(CHAT_FALLBACK_MODEL, {
              messages:[
                {role:'system',content:system + ' Seja especialmente direto e entregue sempre uma resposta curta em texto simples.'},
                ...history,
                {role:'user',content:message}
              ],
              max_completion_tokens:360,
              temperature:0.45
            });
            reply = cleanAnswer(getAssistantText(fallback));
          } catch (error) {
            const fallbackError = String(error?.message || 'Falha no modelo alternativo').slice(0,160);
            throw new Error(`Modelo principal: ${primaryError || 'resposta sem texto'}. Modelo alternativo: ${fallbackError}`);
          }
        }
        if (!reply) throw new Error('Os modelos terminaram sem texto de resposta. Tente enviar a pergunta novamente.');
        return json({reply:reply.slice(0,900),model:modelUsed},200,origin);
      }

      const emotionSystem = [
        'Você escolhe o humor e a animação do robô digital NEXO.',
        'Retorne apenas JSON válido no formato {"mood":"...","action":"..."}, sem markdown.',
        'Varie as emoções de modo natural e não repita sempre a mesma reação. Use bashful para timidez, ecstatic para alegria intensa, serene para calma, sassy para brincadeira atrevida, glitchy para humor digital, sparkling para encantamento, sneaky para curiosidade travessa, brave para coragem, mellow para tranquilidade e derpy para confusão engraçada.',
        'Moods: neutral, happy, excited, curious, sleepy, sad, angry, surprised, confused, love, thinking, bored, shy, proud, wink, amazed, embarrassed, cool, mischievous, laughing, worried, grumpy, dizzy, focused, playful, silly, relieved, confident, cozy, alert, starry, puzzled, determined, dreamy, grateful, meh, hyper, dance, listening, sleeping, suspicious, bashful, ecstatic, serene, sassy, glitchy, sparkling, sneaky, brave, mellow, derpy.',
        'Actions: none, bounce, wink, sparkle, dance, sparkle_dodge, spin, shake, peek, celebrate, glitch, hearts, aura, squash, wave, boing, wiggle, float, peekaboo, heartburst, nod, twirl, hat_tip, sway, pop, pulse, peek_left, peek_right, sneak, tada, boomerang, wobble, stretch, spin_bounce, look_around, shimmy, sneeze, scoot, sparkle_trail, heart_rain, starburst, hop, wave_bye, nod_yes, nope.',
        'Escolha reações leves, divertidas e adequadas ao contexto. Não atribua identidade ou intenção à pessoa com base em gestos.'
      ].join(' ');
      const currentMood = String(body?.currentMood || 'neutral').slice(0,30);
      const emotionPrompt = `Humor atual: ${currentMood}. Evento: ${event}. Mensagem relacionada: ${message || '(evento local sem imagem enviada)'}. Escolha uma emoção e uma animação adequadas.`;
      let raw = '';
      try {
        const result = await env.AI.run(EMOTION_MODEL, {
          messages:[{role:'system',content:emotionSystem},{role:'user',content:emotionPrompt}],
          max_completion_tokens:220,
          temperature:0.7
        });
        raw = cleanAnswer(getAssistantText(result)).replace(/```(?:json)?/gi,'').trim();
      } catch {}
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) return json({mood:'curious',action:'none',fallback:true},200,origin);
      let parsed;
      try { parsed = JSON.parse(match[0]); }
      catch { return json({mood:'curious',action:'none',fallback:true},200,origin); }
      const mood = ALLOWED_MOODS.has(parsed.mood) ? parsed.mood : 'curious';
      const action = ALLOWED_ACTIONS.has(parsed.action) ? parsed.action : 'none';
      return json({mood,action,model:EMOTION_MODEL},200,origin);
    } catch (error) {
      return json({error:'Falha ao consultar a IA.',detail:String(error?.message || 'Erro desconhecido').slice(0,280)},502,origin);
    }
  }
};
