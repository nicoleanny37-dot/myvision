/* login (Supabase Auth) e sincronização (PostgREST), sem biblioteca externa */
const Nuvem = (() => {
  const cfg = window.CONFIG || {};
  const ligada = /^https:\/\/[a-z0-9.-]+$/i.test(String(cfg.url || '').replace(/\/$/, '')) && !!cfg.chave;
  const URL_ = String(cfg.url || '').replace(/\/$/, '');
  let sessao = null, sincronizando = null, estado = '';
  try { sessao = JSON.parse(localStorage.getItem('planner2027-sessao')); } catch (e) {}
  const guarda = s => { sessao = s; if (s) localStorage.setItem('planner2027-sessao', JSON.stringify(s)); else localStorage.removeItem('planner2027-sessao'); };

  async function pede(caminho, op = {}) {
    let r;
    try { r = await fetch(URL_ + caminho, { ...op, headers: { apikey: cfg.chave, 'Content-Type': 'application/json', ...(sessao ? { Authorization: 'Bearer ' + sessao.access_token } : {}), ...op.headers } }); }
    catch (e) { throw new Error('Sem conexão. Suas alterações estão guardadas neste aparelho.'); }
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok) { const m = (j && (j.error_description || j.msg || j.message)) || 'Erro ' + r.status; const er = new Error(traduz(m)); er.status = r.status; throw er; }
    return j;
  }
  const traduz = m => /invalid login/i.test(m) ? 'E-mail ou senha incorretos.' : /already registered/i.test(m) ? 'Esse e-mail já tem conta. Toque em Entrar.' : /not confirmed/i.test(m) ? 'Confirme seu e-mail antes de entrar.' : /password should/i.test(m) ? 'A senha precisa ter pelo menos 6 caracteres.' : /relation .*planner_registros|could not find the table/i.test(m) ? 'Falta rodar o arquivo schema.sql no Supabase.' : m;
  const deResposta = j => ({ access_token: j.access_token, refresh_token: j.refresh_token, expira: Date.now() + (j.expires_in || 3600) * 1000, id: j.user.id, email: j.user.email });

  async function renova() {
    if (!sessao || Date.now() < sessao.expira - 60000) return;
    const s = sessao; sessao = null;
    try { guarda(deResposta(await pede('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: s.refresh_token }) }))); }
    catch (e) { if (e.status === 400 || e.status === 401) { guarda(null); throw new Error('Sua sessão expirou. Entre novamente.'); } sessao = s; throw e; }
  }

  async function rodar() {
    await renova();
    const pend = Dados.pendentes();
    for (let i = 0; i < pend.length; i += 100) {
      const lote = pend.slice(i, i + 100);
      await pede('/rest/v1/planner_registros?on_conflict=user_id,colecao,id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(lote.map(x => ({ ...x, user_id: sessao.id }))) });
      Dados.enviados(lote);
    }
    let desde = Dados.marca('recebido') || '1970-01-01T00:00:00Z';
    for (let pagina = 0; ; pagina += 500) {
      const l = await pede(`/rest/v1/planner_registros?select=colecao,id,dados,apagado,atualizado_em,recebido_em&recebido_em=gt.${encodeURIComponent(desde)}&order=recebido_em.asc&limit=500&offset=${pagina}`) || [];
      Dados.receber(l);
      if (l.length) Dados.marca('recebido', l[l.length - 1].recebido_em);
      if (l.length < 500) break;
    }
  }

  return {
    ligada,
    get sessao() { return sessao; },
    get estado() { return estado; },
    async entrar(email, senha) { sessao = null; guarda(deResposta(await pede('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password: senha }) }))); },
    async criar(email, senha) {
      sessao = null;
      const j = await pede('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password: senha }) });
      if (j && j.access_token) { guarda(deResposta(j)); return true; }
      return false;
    },
    sair() { if (sessao) pede('/auth/v1/logout', { method: 'POST' }).catch(() => {}); guarda(null); },
    sincronizar(aoTerminar) {
      if (!ligada || !sessao) return Promise.resolve();
      if (sincronizando) return sincronizando;
      estado = 'Sincronizando…'; aoTerminar && aoTerminar();
      sincronizando = rodar().then(() => { estado = 'Sincronizado'; }, e => { estado = e.message; }).finally(() => { sincronizando = null; aoTerminar && aoTerminar(); });
      return sincronizando;
    }
  };
})();
