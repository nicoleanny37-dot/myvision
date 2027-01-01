/* central de comando e automações: regras de verdade, que rodam com o app aberto e não apagam nada */
const Central = (() => {
  const est = { plano: null, destino: '' };
  const nomeDe = id => (Vivo.equipe.find(q => q.id === id) || {}).nome || 'Equipe';
  const din = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const abertas = () => Dados.todos('tarefa').filter(t => !t.feito);
  const metasAtivas = () => Dados.todos('meta').filter(m => m.status === 'ativa');
  const gravar = (c, v) => { const r = Dados.salvar(c, v); if (!r) throw new Error(Dados.erro || 'Não foi possível salvar.'); return r; };
  /* cria a tarefa uma única vez: o id fixo evita duplicar, mesmo que você já a tenha apagado */
  const criar = (id, titulo, com, extra = {}) => {
    if (Dados.existe('tarefa', id)) return null;
    return gravar('tarefa', { id, titulo, data: hoje(), hora: '', prioridade: 2, feito: false, subtarefas: [], repete: 'nao', meta: '', notas: '', com, historico: [{ em: hoje(), o: 'Criada por automação' }], ...extra });
  };
  const passou = hora => { const a = new Date(); return a.getHours() * 60 + a.getMinutes() >= minutos(hora || '00:00'); };
  /* chave do período em que a regra por tempo deve rodar, ou '' se ainda não é hora */
  function periodo(r) {
    const d = data(hoje()), iso7 = n => (n + 6) % 7;
    if (r.freq === 'diario') return passou(r.hora) ? hoje() : '';
    if (r.freq === 'semanal') { const h = iso7(d.getDay()), alvo = iso7(Number(r.dia)); return h > alvo || (h === alvo && passou(r.hora)) ? segunda(hoje()) : ''; }
    const alvo = Number(r.dia) || 1; return d.getDate() > alvo || (d.getDate() === alvo && passou(r.hora)) ? hoje().slice(0, 7) : '';
  }

  /* cada modelo devolve o que ainda precisa ser feito: {chave, fazer()} */
  const MODELOS = {
    agenda: { nome: 'Revisão diária da agenda', quem: 'executiva', quando: 'Todos os dias', padrao: { freq: 'diario', hora: '07:00' }, campos: ['hora'], rec: true,
      achar: r => periodo(r) ? [{ chave: periodo(r), alerta: true, fazer: () => { const e = eventosDe(hoje()), t = tarefasDe(hoje()).filter(x => !x.feito), c = conflitos(e).length; return `Hoje: ${plural(e.length, 'compromisso', 'compromissos')}, ${plural(t.length, 'tarefa', 'tarefas')}, ${plural(atrasadas().length, 'atrasada', 'atrasadas')}${c ? ', ' + plural(c, 'conflito de horário', 'conflitos de horário') : ''}.`; } }] : [] },
    metas: { nome: 'Revisão semanal de metas', quem: 'estrategista', quando: 'Toda semana', padrao: { freq: 'semanal', dia: 0, hora: '18:00' }, campos: ['dia', 'hora'], rec: true,
      achar: r => periodo(r) && metasAtivas().length ? [{ chave: periodo(r), fazer: () => { criar('au_metas_' + periodo(r), 'Revisão semanal das metas', 'estrategista'); return 'Revisão das metas colocada nas tarefas.'; } }] : [] },
    financeiro: { nome: 'Fechamento financeiro do mês', quem: 'analista', quando: 'Todo mês', padrao: { freq: 'mensal', dia: 1, hora: '09:00' }, campos: ['diaMes', 'hora'], rec: true,
      achar: r => periodo(r) ? [{ chave: periodo(r), fazer: () => { const ant = soma(hoje().slice(0, 7) + '-01', -1).slice(0, 7), l = Dados.todos('lanc').filter(x => x.data.startsWith(ant)), s = t => l.filter(x => x.tipo === t).reduce((a, x) => a + x.valor, 0); criar('au_fin_' + periodo(r), 'Fechamento financeiro de ' + MESES[Number(ant.slice(5)) - 1], 'analista'); return l.length ? `Fechamento: entradas ${din(s('entrada'))}, saídas ${din(s('saida'))}.` : 'Fechamento criado. Não há lançamentos do mês anterior.'; } }] : [] },
    orcamento: { nome: 'Alerta de orçamento do mês', quem: 'analista', quando: 'Ao registrar uma despesa', padrao: { teto: 0 }, campos: ['teto'], rec: false,
      achar: r => { if (!(r.teto > 0)) return []; const mes = hoje().slice(0, 7), s = Dados.todos('lanc').filter(x => x.tipo === 'saida' && x.data.startsWith(mes)).reduce((a, x) => a + x.valor, 0), pct = s / (r.teto * 100) * 100;
        const n = pct >= 100 ? 100 : pct >= 80 ? 80 : 0; return n ? [{ chave: mes + '_' + n + '_' + r.teto, alerta: true, fazer: () => n === 100 ? `Orçamento do mês passou: ${din(s)} de ${din(r.teto * 100)}.` : `Você já usou ${Math.floor(pct)}% do orçamento: ${din(s)} de ${din(r.teto * 100)}.` }] : []; } },
    etapas: { nome: 'Meta nova sem etapas', quem: 'estrategista', quando: 'Ao criar uma meta', padrao: {}, campos: [], rec: true,
      achar: () => metasAtivas().filter(m => !m.etapas.length).map(m => ({ chave: m.id, fazer: () => { criar('au_div_' + m.id, 'Dividir em etapas: ' + m.nome, 'estrategista', { meta: m.id }); return `Pedi para dividir “${m.nome}” em etapas.`; } })) },
    prazos: { nome: 'Prazos das etapas na agenda', quem: 'executiva', quando: 'Quando o prazo se aproxima', padrao: { dias: 7 }, campos: ['dias'], rec: true,
      achar: r => metasAtivas().flatMap(m => m.etapas.filter(e => !e.feito && e.prazo && e.prazo >= hoje() && dif(hoje(), e.prazo) <= r.dias).map(e => ({ chave: m.id + '_' + e.id, fazer: () => { criar(`au_et_${m.id}_${e.id}`, e.texto, 'executiva', { data: e.prazo, prioridade: 1, meta: m.id }); return `“${e.texto}” entrou nas tarefas para ${curta(e.prazo)}.`; } }))) },
    progresso: { nome: 'Tarefa concluída atualiza a meta', quem: 'mentora', quando: 'Ao concluir uma etapa', padrao: {}, campos: [], rec: true,
      achar: () => metasAtivas().flatMap(m => m.etapas.filter(e => { if (e.feito) return false; const t = Dados.um('tarefa', `au_et_${m.id}_${e.id}`); return t && t.feito; }).map(e => ({ chave: m.id + '_' + e.id, fazer: () => { const n = { ...Dados.um('meta', m.id) }; n.etapas = n.etapas.map(x => x.id === e.id ? { ...x, feito: true, feitoEm: hoje() } : x); n.historico = [...(n.historico || []), { em: hoje(), o: 'Etapa concluída: ' + e.texto }]; gravar('meta', n); return `“${n.nome}” agora está em ${progresso(n)}%.`; } }))) },
    atraso: { nome: 'Tarefa atrasada pede revisão', quem: 'executiva', quando: 'Quando uma tarefa atrasa', padrao: { dias: 3 }, campos: ['dias'], rec: true,
      achar: r => abertas().filter(t => t.data && !t.id.startsWith('au_rev_') && dif(t.data, hoje()) >= r.dias).map(t => ({ chave: t.id + '_' + t.data, alerta: true, fazer: () => { criar('au_rev_' + t.id + '_' + t.data, 'Rever o prazo: ' + t.titulo, 'executiva'); return `“${t.titulo}” está atrasada há ${plural(dif(t.data, hoje()), 'dia', 'dias')}.`; } })) },
    semdata: { nome: 'Dar data a tarefas soltas', quem: 'executiva', quando: 'Ao criar uma tarefa sem data', padrao: {}, campos: [], rec: false,
      achar: () => abertas().filter(t => !t.data).map(t => ({ chave: t.id, fazer: () => { const dias = Array.from({ length: 7 }, (_, i) => soma(hoje(), i + 1)), carga = d => tarefasDe(d).filter(x => !x.feito).length + eventosDe(d).length; const d = dias.reduce((a, b) => carga(b) < carga(a) ? b : a); gravar('tarefa', { ...t, data: d, historico: [...(t.historico || []), { em: hoje(), o: 'Data sugerida por automação' }] }); return `“${t.titulo}” ficou para ${curta(d)}, o dia mais livre.`; } })) },
    treino: { nome: 'Semana sem treino planejado', quem: 'treinadora', quando: 'Toda semana', padrao: { freq: 'semanal', dia: 0, hora: '17:00' }, campos: ['dia', 'hora'], rec: false,
      achar: r => periodo(r) && Dados.um('ficha', 'treino') && !Dados.todos('treino').some(t => !t.feito && t.data >= hoje() && t.data <= soma(hoje(), 7)) ? [{ chave: periodo(r), fazer: () => { criar('au_tr_' + periodo(r), 'Montar a semana de treino', 'treinadora'); return 'Lembrete para montar a semana de treino criado.'; } }] : [] }
  };
  const PROPRIA = { achar: r => { const k = periodo(r); if (!k || (r.cond === 'atrasadas' && !atrasadas().length)) return []; return [{ chave: k, alerta: r.acao === 'alerta', fazer: () => { if (r.acao === 'alerta') return r.titulo; criar('au_' + r.id + '_' + k, r.titulo, r.com); return `Tarefa criada: ${r.titulo}.`; } }]; } };

  const regra = id => Dados.um('auto', id) || (MODELOS[id] ? { id, modelo: id, ativo: false, ...MODELOS[id].padrao } : null);
  const regras = () => [...Object.keys(MODELOS).map(regra), ...Dados.todos('auto').filter(r => r.modelo === 'propria')];
  const historico = () => Dados.todos('execucao').sort((a, b) => b.em.localeCompare(a.em));
  const alertas = () => historico().filter(x => x.alerta && !x.visto && x.ok);

  let rodando = false;
  function rodar(so) {
    if (rodando) return 0;
    rodando = true; let n = 0;
    try {
      for (const r of regras()) {
        if (!r.ativo || (so && r.id !== so)) continue;
        const m = r.modelo === 'propria' ? PROPRIA : MODELOS[r.modelo]; if (!m) continue;
        let pendentes = [];
        try { pendentes = m.achar(r); } catch (e) { pendentes = [{ chave: 'leitura_' + hoje(), fazer: () => { throw e; } }]; }
        for (const p of pendentes) {
          const id = `x_${r.id}_${p.chave}`; if (Dados.existe('execucao', id)) continue;
          const base = { auto: r.id, nome: r.modelo === 'propria' ? r.nome : MODELOS[r.modelo].nome, em: new Date().toISOString() };
          try {
            const msg = p.fazer(); Dados.salvar('execucao', { ...base, id, ok: true, msg, alerta: !!p.alerta, visto: false }); n++;
            if (p.alerta && 'Notification' in window && Notification.permission === 'granted') try { new Notification('Anny’s World', { body: msg }); } catch (e) { /* alguns celulares não permitem */ }
          } catch (e) { const fid = 'f_' + id + '_' + hoje(); if (!Dados.existe('execucao', fid)) Dados.salvar('execucao', { ...base, id: fid, ok: false, msg: e.message, alerta: false }); }
        }
      }
    } finally { rodando = false; }
    return n;
  }
  /* atualiza a tela depois que algo rodou, sem atrapalhar quem está digitando */
  function refrescar() {
    if (folha.open || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName)) return;
    if (tela === 'central' || tela === 'automacoes') desenhar(); else if (tela === 'predio' || tela === 'escritorio') Vivo.atualizar();
  }
  let pronta = false, espera;
  const tocar = () => { if (!$('.entrada') && rodar()) refrescar(); };
  function iniciar() {
    if (pronta) return; pronta = true;
    Dados.aoMudar(() => { if (!rodando) { clearTimeout(espera); espera = setTimeout(tocar, 500); } });
    setInterval(tocar, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tocar(); });
    setTimeout(tocar, 800);
  }

  /* ---------- pedido escrito: encaminhado por palavras, sem fingir que entende tudo ---------- */
  const PALAVRAS = [['analista', /dinheir|gast|compr|pag|or[çc]ament|econom|invest|conta|salári|fatura/i], ['treinadora', /trein|muay|pilates|muscula|along|corr|academia|aliment|sono|pele/i], ['bibliotecaria', /estud|prova|aula|faculdade|livro|ler|leitura|resum|pesquis|c[áa]lculo|trabalho acad/i], ['criativa', /v[íi]deo|post|conte[úu]do|ideia|roteiro|design|foto|projeto criativ/i], ['estrategista', /meta|objetiv|carreira|est[áa]gio|curr[íi]culo|plano|linkedin/i], ['mentora', /di[áa]rio|h[áa]bito|disciplin|sinto|ansied|conquist|reflex/i], ['executiva', /agenda|reuni|compromisso|semana|rotina|hor[áa]rio|lembr/i]];
  const para = texto => { const a = PALAVRAS.find(([, re]) => re.test(texto)); return a ? [a[0], (texto.match(a[1]) || [''])[0]] : ['executiva', '']; };

  /* ---------- organizar a próxima semana (regras, com prévia) ---------- */
  function montarSemana() {
    const ini = soma(segunda(hoje()), 7), dias = Array.from({ length: 7 }, (_, i) => soma(ini, i));
    const carga = Object.fromEntries(dias.map(d => [d, tarefasDe(d).filter(t => !t.feito).length]));
    const soltas = abertas().filter(t => !t.data || t.data < hoje()).sort((a, b) => a.prioridade - b.prioridade || (a.data || '9').localeCompare(b.data || '9'));
    const mover = [], sobrou = [];
    soltas.forEach(t => {
      const peso = d => carga[d] * 10 + eventosDe(d).length * 3 + (data(d).getDay() % 6 === 0 ? 4 : 0);
      const livres = dias.filter(d => carga[d] < 3).sort((a, b) => peso(a) - peso(b) || a.localeCompare(b));
      if (!livres.length) return sobrou.push(t);
      carga[livres[0]]++; mover.push({ id: t.id, titulo: t.titulo, data: livres[0] });
    });
    mover.sort((a, b) => a.data.localeCompare(b.data));
    return { ini, dias, mover, sobrou: sobrou.length, eventos: dias.reduce((s, d) => s + eventosDe(d).length, 0), treino: !!Dados.um('ficha', 'treino') };
  }

  const cartao = (titulo, corpo, classe = '') => `<section class="cartao ${classe}"><h2>${titulo}</h2>${corpo}</section>`;
  const lista = (l, nada) => l.length ? `<ul class="simples">${l.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p class="nota">${nada}</p>`;
  function telaCentral() {
    const h = hoje(), feitas = Dados.todos('tarefa').filter(t => t.feito && t.feitoEm && dif(t.feitoEm, h) < 7 && dif(t.feitoEm, h) >= 0), andamento = abertas().filter(t => t.com), al = alertas(), ativas = regras().filter(r => r.ativo);
    const prox = Array.from({ length: 7 }, (_, i) => soma(h, i)).flatMap(d => eventosDe(d).map(e => [d, e])).slice(0, 6);
    const p = est.plano;
    return `<header class="cab"><p class="sobre">Recepção</p><h1>Central de comando</h1></header>
      <div class="placar">${[[abertas().filter(t => t.data && t.data <= h).length, 'pendências até hoje'], [andamento.length, 'pedidos em andamento'], [feitas.length, 'concluídas em 7 dias'], [metasAtivas().length, 'metas ativas'], [ativas.length, 'automações ligadas'], [al.length, 'alertas']].map(([n, r]) => `<div><b>${n}</b><span>${r}</span></div>`).join('')}</div>
      <div class="grade-c">
      ${cartao('Fale com a equipe', `<form class="linha-form" data-vc="pedido"><input name="texto" required maxlength="160" placeholder="Ex.: estudar para a prova de cálculo"><input type="date" name="data" value="${h}" aria-label="Para quando"><button class="bt cheio">Enviar</button></form>${est.destino ? `<p class="p-resposta" role="status">${esc(est.destino)}</p>` : ''}<p class="nota">O pedido vira tarefa e é encaminhado por palavras-chave. Ainda não é uma conversa: a inteligência artificial não está ligada.</p>
        <h3>Organizar a próxima semana</h3>${p ? `<p>Semana de ${curta(p.ini)}: ${plural(p.eventos, 'compromisso', 'compromissos')} já marcados.</p>${lista(p.mover.map(m => `<time>${DIAS[data(m.data).getDay()]} ${curta(m.data)}</time>${esc(m.titulo)}`), 'Não há tarefas atrasadas nem sem data para distribuir.')}${p.sobrou ? `<p class="nota">${plural(p.sobrou, 'tarefa ficou', 'tarefas ficaram')} de fora para não passar de 3 por dia.</p>` : ''}${p.mover.length ? `<p class="nota">Nada muda sem você confirmar.</p>${bt('ce-aplicar', 'Aplicar na minha agenda', '', 'cheio')} ` : ''}${bt('ce-descartar', 'Fechar', '', 'fino')}${p.treino ? ' <a class="bt fino" href="#treino">Planejar treinos</a>' : ''}` : `<p class="nota">Distribui tarefas atrasadas e sem data, até 3 por dia, fugindo dos dias cheios.</p>${bt('ce-semana', 'Montar prévia', '', 'fino')}`}`)}
      ${cartao('Alertas', al.length ? `<ul class="lista">${al.slice(0, 6).map(x => `<li class="item"><span class="corpo"><b>${esc(x.msg)}</b><small>${esc(x.nome)}</small></span><button class="adiar" data-a="ce-visto" data-id="${x.id}" aria-label="Marcar como visto">✓</button></li>`).join('')}</ul>` : `<p class="nota">Nenhum alerta. ${ativas.length ? '' : 'Ligue as automações para a equipe acompanhar por você.'}</p><a class="bt fino" href="#automacoes">Automações</a>`)}
      </div>
      <h2 class="titulo-sec">Departamentos</h2>
      <ol class="pastas">${Vivo.equipe.map((q, i) => { const a = andamento.filter(t => t.com === q.id).length, f = feitas.filter(t => t.com === q.id).length; return `<li style="--i:${i}"><button data-a="ce-sala" data-v="${q.id}"><em>0${i + 1}</em><b>${q.nome}</b><small>${q.cargo}</small><span>${a ? plural(a, 'em andamento', 'em andamento') : 'disponível'}${f ? ' · ' + f + ' na semana' : ''}</span></button></li>`; }).join('')}</ol>
      <div class="grade-c">
      ${cartao('Metas atuais', lista(metasAtivas().map(m => `<a href="#metas">${esc(m.nome)}</a> <b>${progresso(m)}%</b><i class="barra-p"><i style="width:${progresso(m)}%"></i></i>`), 'Nenhuma meta ativa.'))}
      ${cartao('Próximos compromissos', lista(prox.map(([d, e]) => `<time>${curta(d)} ${e.inicio || ''}</time>${esc(e.titulo)}`), 'Nada nos próximos 7 dias.'))}
      ${cartao('Em andamento', andamento.length ? `<ul class="lista">${andamento.slice(0, 8).map(t => linhaTarefa(t, true)).join('')}</ul>` : '<p class="nota">Nenhum pedido aberto.</p>')}
      ${cartao('Resumo da semana', lista([`${plural(feitas.length, 'tarefa concluída', 'tarefas concluídas')}`, `${plural(Dados.todos('treino').filter(t => t.feito && dif(t.data, h) >= 0 && dif(t.data, h) < 7).length, 'treino feito', 'treinos feitos')}`, `${plural(Dados.todos('diario').filter(x => dif(x.data, h) >= 0 && dif(x.data, h) < 7).length, 'página no diário', 'páginas no diário')}`, `${plural(historico().filter(x => x.ok && dif(iso(new Date(x.em)), h) < 7).length, 'automação executada', 'automações executadas')}`]))}
      </div>`;
  }

  const campos = (r, k) => ({
    hora: `<label>Hora<input type="time" name="hora" value="${r.hora || '08:00'}" required></label>`,
    dia: `<label>Dia<select name="dia">${DIAS.map((d, i) => `<option value="${i}"${i === Number(r.dia) ? ' selected' : ''}>${d}</option>`).join('')}</select></label>`,
    diaMes: `<label>Dia do mês<input type="number" name="dia" min="1" max="28" value="${r.dia || 1}"></label>`,
    teto: `<label>Teto do mês (R$)<input type="number" name="teto" min="0" step="1" value="${r.teto || ''}" placeholder="defina o valor"></label>`,
    dias: `<label>Dias<input type="number" name="dias" min="1" max="60" value="${r.dias}"></label>`
  })[k];
  function telaAuto() {
    const hist = historico(), falhas = hist.filter(x => !x.ok).length;
    const linha = r => { const m = MODELOS[r.modelo], propria = r.modelo === 'propria', ult = hist.find(x => x.auto === r.id);
      return `<section class="cartao regra${r.ativo ? ' ligada' : ''}"><header><div><p class="sobre">${propria ? 'Minha regra' : m.quando} · ${nomeDe(propria ? r.com : m.quem)}</p><h3>${esc(propria ? r.nome : m.nome)}</h3></div><button class="chave" data-a="au-liga" data-v="${r.id}" role="switch" aria-checked="${!!r.ativo}" aria-label="Ligar ${esc(propria ? r.nome : m.nome)}"><i></i></button></header>
        ${!propria && m.campos.length ? `<form class="linha-form" data-vc="regra" data-id="${r.id}">${m.campos.map(k => campos(r, k)).join('')}<button class="bt fino">Salvar</button></form>` : ''}
        ${propria ? `<p class="nota">${{ diario: 'Todos os dias', semanal: 'Toda ' + DIAS[r.dia], mensal: 'Todo dia ' + r.dia }[r.freq]} às ${r.hora}${r.cond === 'atrasadas' ? ', só se houver atraso' : ''} · ${r.acao === 'alerta' ? 'avisa' : 'cria tarefa'}</p>` : ''}
        <p class="nota">${ult ? `${ult.ok ? 'Última: ' : 'Falhou: '}${esc(ult.msg)}` : r.modelo === 'orcamento' && !(r.teto > 0) ? 'Defina o teto para funcionar.' : 'Ainda não precisou rodar.'}</p>
        <div class="p-botoes">${r.ativo ? bt('au-agora', 'Verificar agora', `data-v="${r.id}"`, 'fino') : ''}${propria ? bt('au-editar', 'Editar', `data-v="${r.id}"`, 'fino') + bt('au-apagar', 'Apagar', `data-v="${r.id}"`, 'fino') : ''}</div></section>`; };
    return `<header class="cab"><p class="sobre">Minha equipe</p><h1>Automações</h1><p class="nota">Rodam enquanto o app está aberto e, ao reabrir, cuidam do período atual. Com o app fechado elas não rodam: isso precisa de um serviço no servidor, ainda não ligado. Elas criam tarefas e avisos; nunca apagam nem enviam nada.</p></header>
      <div class="p-botoes">${bt('au-recomendadas', 'Ligar as recomendadas', '', 'cheio')}${'Notification' in window && Notification.permission === 'default' ? bt('au-avisos', 'Permitir notificações', '', 'fino') : ''}</div>
      <div class="grade-c">${regras().map(linha).join('')}</div>
      <div class="grade-c">${cartao('Criar a minha', formPropria({ freq: 'diario', dia: 1, hora: '09:00', acao: 'tarefa', com: 'executiva', cond: 'sempre' }))}
      ${cartao('Histórico', `${falhas ? `<p class="alerta">${plural(falhas, 'falha registrada', 'falhas registradas')}.</p>` : ''}${lista(hist.slice(0, 20).map(x => `<time>${new Date(x.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</time>${x.ok ? '' : '⚠ '}${esc(x.msg)}`), 'Nada executado ainda.')}`)}</div>`;
  }
  const opcoes = (l, v) => l.map(([k, n]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${n}</option>`).join('');
  const formPropria = r => `<form data-vc="propria" data-id="${r.id || ''}" class="form-auto"><label>Nome / texto da tarefa ou aviso<input name="titulo" required maxlength="120" value="${esc(r.titulo || '')}"></label>
    <label>Repete<select name="freq">${opcoes([['diario', 'Todo dia'], ['semanal', 'Toda semana'], ['mensal', 'Todo mês']], r.freq)}</select></label>
    <label>Dia da semana<select name="semana">${opcoes(DIAS.map((d, i) => [i, d]), r.dia)}</select></label>
    <label>Dia do mês<input type="number" name="mes" min="1" max="28" value="${r.freq === 'mensal' ? r.dia : 1}"></label>
    <label>Hora<input type="time" name="hora" required value="${r.hora}"></label>
    <label>Condição<select name="cond">${opcoes([['sempre', 'Sempre'], ['atrasadas', 'Só se houver tarefas atrasadas']], r.cond)}</select></label>
    <label>Fazer<select name="acao">${opcoes([['tarefa', 'Criar uma tarefa'], ['alerta', 'Me avisar']], r.acao)}</select></label>
    <label>Quem cuida<select name="com">${opcoes(Vivo.equipe.map(q => [q.id, q.nome]), r.com)}</select></label>
    <button class="bt cheio">${r.id ? 'Salvar' : 'Criar e ligar'}</button></form>`;

  const ligar = (id, v) => { const r = { ...regra(id), ativo: v }; if (salvar('auto', r)) rodar(id); };
  const acoes = {
    'au-liga': b => { ligar(b.dataset.v, !regra(b.dataset.v).ativo); desenhar(); },
    'au-agora': b => { const n = rodar(b.dataset.v); desenhar(); aviso(n ? plural(n, 'ação executada', 'ações executadas') : 'Nada pendente para essa regra'); },
    'au-recomendadas': () => { Object.entries(MODELOS).filter(([, m]) => m.rec).forEach(([id]) => ligar(id, true)); desenhar(); aviso('Automações recomendadas ligadas'); },
    'au-avisos': () => Notification.requestPermission().then(() => desenhar()),
    'au-editar': b => { const r = Dados.um('auto', b.dataset.v); if (r) abrirFolha('Editar automação', formPropria(r)); },
    'au-apagar': b => { const id = b.dataset.v; Dados.apagar('auto', id); desenhar(); aviso('Regra apagada', () => Dados.restaurar('auto', id)); },
    'ce-semana': () => { est.plano = montarSemana(); desenhar(); },
    'ce-descartar': () => { est.plano = null; desenhar(); },
    'ce-aplicar': () => {
      if (!est.plano) return; let n = 0;
      est.plano.mover.forEach(m => { const t = Dados.um('tarefa', m.id); if (t && salvar('tarefa', { ...t, data: m.data, historico: [...(t.historico || []), { em: hoje(), o: 'Reorganizada para ' + curta(m.data) }] })) n++; });
      est.plano = null; desenhar(); aviso(plural(n, 'tarefa organizada', 'tarefas organizadas'));
    },
    'ce-visto': b => { const x = Dados.um('execucao', b.dataset.id); if (x) salvar('execucao', { ...x, visto: true }); desenhar(); },
    'ce-sala': b => { location.hash = 'predio'; setTimeout(() => Vivo.escolher(b.dataset.v), 60); }
  };
  function enviar(form) {
    const v = Object.fromEntries(new FormData(form)), tipo = form.dataset.vc, t = k => String(v[k] || '').trim();
    if (tipo === 'pedido') {
      if (!t('texto')) return;
      const [com, palavra] = para(t('texto'));
      if (!salvar('tarefa', { titulo: t('texto'), data: t('data'), hora: '', prioridade: 2, feito: false, subtarefas: [], repete: 'nao', meta: '', notas: '', com, historico: [{ em: hoje(), o: 'Pedida na central' }] })) return;
      est.destino = `Anotado para ${nomeDe(com)}${palavra ? ` (pela palavra “${palavra}”)` : ' (sem palavra-chave, ficou com a assistente executiva)'}.`;
    } else if (tipo === 'regra') {
      const r = { ...regra(form.dataset.id) };
      ['hora'].forEach(k => { if (v[k]) r[k] = v[k]; }); ['dia', 'dias', 'teto'].forEach(k => { if (v[k] !== undefined) r[k] = Math.max(0, Number(v[k]) || 0); });
      if (!salvar('auto', r)) return; rodar(r.id); aviso('Regra salva');
    } else if (tipo === 'propria') {
      if (!t('titulo')) return;
      const antes = form.dataset.id ? Dados.um('auto', form.dataset.id) : null;
      const r = salvar('auto', { id: antes ? antes.id : 'p' + novoId(), modelo: 'propria', ativo: antes ? antes.ativo : true, nome: t('titulo'), titulo: t('titulo'), freq: v.freq, dia: Number(v.freq === 'mensal' ? v.mes : v.semana), hora: v.hora, cond: v.cond, acao: v.acao, com: v.com });
      if (!r) return; if (folha.open) folha.close(); rodar(r.id); aviso('Automação salva');
    }
    desenhar();
  }
  return { telaCentral, telaAuto, acoes, enviar, iniciar, rodar, alertas, MODELOS, para };
})();
