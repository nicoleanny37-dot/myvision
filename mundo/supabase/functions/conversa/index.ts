// Ponte entre o site e o serviço de IA. A chave fica só aqui, no servidor.
// Segredos (Supabase > Edge Functions > Secrets):
//   IA_CHAVE          chave do serviço de IA
//   EMAILS_PERMITIDOS seu e-mail de login (separe por vírgula se houver mais de um)
//   IA_TIPO           "gemini" (padrão) ou "openai" (Groq, OpenRouter e outros compatíveis)
//   IA_MODELO         opcional no Gemini; obrigatório no tipo "openai"
//   IA_URL            só no tipo "openai", ex.: https://api.groq.com/openai/v1
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const resposta = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return resposta({ erro: 'Use POST.' }, 405);

  // só responde a quem está logado E está na lista
  const quem = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/user`, {
    headers: { apikey: Deno.env.get('SUPABASE_ANON_KEY') ?? '', Authorization: req.headers.get('Authorization') ?? '' },
  });
  if (!quem.ok) return resposta({ erro: 'Entre na sua conta para conversar.' }, 401);
  const email = String((await quem.json()).email ?? '').toLowerCase();
  const permitidos = (Deno.env.get('EMAILS_PERMITIDOS') ?? '').toLowerCase().split(',').map((e) => e.trim()).filter(Boolean);
  if (!permitidos.includes(email)) return resposta({ erro: 'Este e-mail não está em EMAILS_PERMITIDOS.' }, 403);

  const chave = Deno.env.get('IA_CHAVE');
  const tipo = Deno.env.get('IA_TIPO') ?? 'gemini';
  const modelo = Deno.env.get('IA_MODELO') ?? (tipo === 'gemini' ? 'gemini-3.8-flash' : '');
  if (!chave || !modelo) return resposta({ erro: 'Falta configurar IA_CHAVE ou IA_MODELO.' }, 500);

  let corpo: { teste?: boolean; instrucoes?: string; mensagens?: { papel: string; texto: string }[] };
  try { corpo = await req.json(); } catch { return resposta({ erro: 'Pedido inválido.' }, 400); }

  const instrucoes = String(corpo.instrucoes ?? '').slice(0, 12000);
  const mensagens = (corpo.teste ? [{ papel: 'eu', texto: 'Responda apenas: ok' }] : corpo.mensagens ?? [])
    .slice(-16).map((m) => ({ papel: m.papel === 'bot' ? 'bot' : 'eu', texto: String(m.texto ?? '').slice(0, 4000) }));
  if (!mensagens.length || mensagens[mensagens.length - 1].papel !== 'eu') return resposta({ erro: 'Nada para responder.' }, 400);

  let r: Response;
  if (tipo === 'gemini') {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: instrucoes }] },
        contents: mensagens.map((m) => ({ role: m.papel === 'bot' ? 'model' : 'user', parts: [{ text: m.texto }] })),
      }),
    });
  } else {
    r = await fetch(`${(Deno.env.get('IA_URL') ?? '').replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${chave}` },
      body: JSON.stringify({ model: modelo, messages: [{ role: 'system', content: instrucoes }, ...mensagens.map((m) => ({ role: m.papel === 'bot' ? 'assistant' : 'user', content: m.texto }))] }),
    });
  }
  const j = await r.json().catch(() => null);
  if (!r.ok) return resposta({ erro: r.status === 429 ? 'O limite gratuito do serviço acabou por agora. Tente mais tarde.' : `O serviço de IA recusou (${r.status}). Confira a chave e o nome do modelo.` }, 502);
  const texto = tipo === 'gemini'
    ? (j?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('').trim()
    : String(j?.choices?.[0]?.message?.content ?? '').trim();
  if (!texto) return resposta({ erro: 'O serviço respondeu vazio.' }, 502);
  return resposta({ texto, modelo });
});
