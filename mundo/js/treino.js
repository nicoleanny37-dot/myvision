/* o espaço da personal trainer: ficha, plano da semana, calendário, registros, evolução e autocuidado */
const Treino = (() => {
  const MODS = ['Muay Thai', 'Musculação', 'Pilates', 'Alongamento', 'Caminhada ou corrida', 'Dança', 'Outra'];
  const NIVEIS = { iniciante: ['Começando ou voltando', 3], intermediario: ['Já treino com alguma regularidade', 4], avancado: ['Treino há bastante tempo', 5] };
  const CAPAC = { 'Força': 'Ex.: flexões seguidas, carga usada', 'Resistência': 'Ex.: minutos sem parar, rounds no saco', 'Mobilidade': 'Ex.: profundidade do agachamento', 'Flexibilidade': 'Ex.: distância da mão até o pé' };
  const ROTEIRO = {
    'Muay Thai': ['8 min: corda ou trote leve e mobilidade de quadril e ombros', 'Técnica em rounds curtos: jab, direto, joelhada e esquiva', 'Soltar o corpo e alongar pernas e ombros'],
    'Musculação': ['8 min: aquecimento leve e movimentos sem carga', 'Corpo inteiro com carga confortável, deixando 2 ou 3 repetições “sobrando”', 'Alongamento leve dos grupos usados'],
    'Pilates': ['5 min: respiração e ativação do centro', 'Sequência da aula ou solo: ponte, cem adaptado, extensões', 'Relaxamento da coluna'],
    'Alongamento': ['5 min: movimentos circulares suaves', 'Pescoço, costas, quadril e posteriores, sem forçar', 'Respiração lenta'],
    'Caminhada ou corrida': ['5 min caminhando devagar', 'Ritmo em que ainda dá para conversar', '5 min desacelerando'],
    'Dança': ['5 min de aquecimento', 'Aula ou músicas de que você gosta', 'Alongar panturrilhas e quadril'],
    'Outra': ['Aquecer antes', 'Fazer a atividade no seu ritmo', 'Desacelerar e alongar']
  };
  const est = { aba: 'semana', mes: hoje().slice(0, 7), dia: hoje(), plano: null };
  const ficha = () => Dados.um('ficha', 'treino') || { id: 'treino', objetivo: '', nivel: 'iniciante', mods: [], dias: [], de: '07:00', ate: '21:00', min: 50, vezes: 3, cuidados: '' };
  const pronta = f => f.mods.length && f.dias.length;
  const todos = () => Dados.todos('treino').sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  const doDia = d => todos().filter(t => t.data === d);
  const semanaDe = d => { const i = segunda(d), f = soma(i, 6); return todos().filter(t => t.data >= i && t.data <= f); };
  const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  function constancia() {
    const f = ficha(), sem = semanaDe(hoje()), feitos = sem.filter(t => t.feito);
    return { meta: Number(f.vezes) || 3, feitos: feitos.length, min: feitos.reduce((s, t) => s + (Number(t.min) || 0), 0), planejados: sem.filter(t => !t.feito && t.data >= hoje()).length };
  }
  /* sinais do histórico para pegar mais leve */
  function cansaco() {
    const u = todos().filter(t => t.feito && t.data >= soma(hoje(), -7)).slice(-2);
    const b = Dados.um('bemestar', hoje()) || {};
    return (u.length === 2 && u.every(t => Number(t.esforco) >= 4)) || b.energia === '1' || b.energia === '2';
  }

  /* plano para os próximos 7 dias: só nos dias e horas que você marcou, sem bater com a agenda */
  function montarPlano() {
    const f = ficha(); if (!pronta(f)) return null;
    const teto = Math.min(Number(f.vezes) || 3, NIVEIS[f.nivel][1]), ja = Array.from({ length: 7 }, (_, i) => soma(hoje(), i)).filter(d => doDia(d).length);
    const livre = (d, dur) => {
      const ocup = eventosDe(d).filter(e => e.inicio).map(e => [minutos(e.inicio), e.fim ? minutos(e.fim) : minutos(e.inicio) + 60]);
      const agora = new Date(), piso = d === hoje() ? agora.getHours() * 60 + agora.getMinutes() + 30 : 0;
      for (let m = Math.max(minutos(f.de), Math.ceil(piso / 15) * 15); m + dur <= minutos(f.ate); m += 15) if (!ocup.some(([a, b]) => m < b + 15 && m + dur > a - 15)) return hm(m);
      return '';
    };
    const dur = Number(f.min) || 50, cand = [], cheios = [];
    for (let i = 0; i < 7; i++) { const d = soma(hoje(), i); if (!f.dias.includes(data(d).getDay()) || ja.includes(d)) continue; const h = livre(d, dur); if (h) cand.push({ data: d, hora: h }); else cheios.push(d); }
    const quantos = Math.max(0, teto - ja.length), escolhidos = [];
    /* espalha os treinos, deixando o máximo de descanso entre eles */
    while (escolhidos.length < quantos && cand.length) {
      const usados = [...ja, ...escolhidos.map(x => x.data)];
      const nota = c => usados.length ? Math.min(...usados.map(u => Math.abs(dif(u, c.data)))) : 99;
      cand.sort((a, b) => nota(b) - nota(a) || a.data.localeCompare(b.data));
      escolhidos.push(cand.shift());
    }
    const leve = cansaco(), feitos = todos().filter(t => t.feito), ult = feitos.length ? feitos[feitos.length - 1].mod : '';
    let k = (f.mods.indexOf(ult) + 1) % f.mods.length;
    escolhidos.sort((a, b) => a.data.localeCompare(b.data)).forEach((s, i) => { s.mod = leve && i === 0 ? 'Alongamento' : f.mods[k++ % f.mods.length]; s.min = leve && i === 0 ? Math.min(30, dur) : dur; });
    return { lista: escolhidos, cheios, leve, ja: ja.length, teto };
  }
  function agendar(t) {
    const ev = 'tr_' + t.id, min = Number(t.min) || 50;
    if (!t.hora || t.feito) return;
    salvar('evento', { id: ev, titulo: 'Treino: ' + t.mod, data: t.data, inicio: t.hora, fim: hm(Math.min(1439, minutos(t.hora) + min)), repete: 'nao', local: '', categoria: 'Saúde', excecoes: [], ate: '', lembrete: '30' });
  }

  const cartao = (t, corpo) => `<section class="cartao"><h2>${t}</h2>${corpo}</section>`;
  const linha = t => `<li class="item${t.feito ? ' feito' : ''}"><button class="marca-t" data-a="tr-feito" data-id="${t.id}" aria-pressed="${!!t.feito}" aria-label="Marcar ${esc(t.mod)} como feito"${t.data > hoje() ? ' disabled' : ''}>${t.feito ? '✓' : ''}</button><button class="corpo" data-a="tr-editar" data-id="${t.id}"><b>${esc(t.mod)}</b><small>${[curta(t.data), t.hora, t.min && t.min + ' min', t.esforco && 'esforço ' + t.esforco + '/5', t.dificuldade && 'dificuldade: ' + esc(t.dificuldade)].filter(Boolean).join(' · ')}</small></button></li>`;
  const roteiro = m => `<ol class="roteiro">${(ROTEIRO[m] || ROTEIRO.Outra).map(x => `<li>${x}</li>`).join('')}</ol>`;

  const ABAS = {
    semana() {
      const f = ficha(), c = constancia(), p = est.plano;
      if (!pronta(f)) return cartao('Vamos nos conhecer', `<p>Para não te dar treino genérico, preciso saber seu objetivo, o que você gosta de fazer e quando pode treinar.</p>${bt('tr-aba', 'Preencher minha ficha', 'data-v="ficha"', 'cheio')}`);
      const deHoje = doDia(hoje());
      return `${cartao('Meta da semana', `<div class="destaque">${anel(Math.min(100, Math.round(100 * c.feitos / c.meta)))}<span>${c.feitos} de ${c.meta} treinos<br><small>${c.min} minutos somados${c.planejados ? ' · ' + plural(c.planejados, 'planejado', 'planejados') : ''}</small></span></div><p class="nota">${c.feitos >= c.meta ? 'Meta cumprida. Descanso também faz parte.' : c.feitos ? 'Bom começo. Um de cada vez.' : 'A semana ainda está aberta.'}</p>`)}
      ${cartao('Hoje', deHoje.length ? `<ul class="lista">${deHoje.map(linha).join('')}</ul>${roteiro(deHoje[0].mod)}` : '<p class="nota">Nenhum treino marcado para hoje. Pode ser dia de descanso.</p>')}
      ${cartao('Plano dos próximos 7 dias', p ? `${p.leve ? '<p class="alerta">Pelos seus registros recentes, comecei mais leve.</p>' : ''}${p.lista.length ? `<ul class="simples">${p.lista.map(s => `<li><time>${DIAS[data(s.data).getDay()]} ${curta(s.data)}</time>${s.hora} · ${esc(s.mod)} · ${s.min} min</li>`).join('')}</ul>${f.cuidados ? `<p class="alerta">Você anotou: “${esc(f.cuidados)}”. Confirme com quem te acompanha antes de fazer.</p>` : ''}<p class="nota">Nada entra na sua agenda sem você confirmar.</p>${bt('tr-aceitar', 'Colocar na minha agenda', '', 'cheio')} ${bt('tr-descartar', 'Descartar', '', 'fino')}` : `<p class="nota">${p.ja >= p.teto ? 'Esses dias já têm o número de treinos da sua meta.' : 'Não encontrei horário livre nos dias marcados.'}</p>`}${p.cheios.length ? `<p class="nota">Sem espaço na agenda em: ${p.cheios.map(curta).join(', ')}.</p>` : ''}` : `<p>Uso seus dias e horários, fujo dos compromissos da agenda e deixo descanso entre os treinos.</p>${bt('tr-planejar', 'Sugerir um plano', '', 'cheio')}`)}`;
    },
    calendario() {
      const m = est.mes, [a, me] = m.split('-').map(Number), n = new Date(a, me, 0).getDate(), d0 = (new Date(a, me - 1, 1).getDay() + 6) % 7, t = todos();
      const titulo = MESES[me - 1][0].toUpperCase() + MESES[me - 1].slice(1) + ' de ' + a;
      return `<section class="cartao"><div class="nav-mes">${bt('tr-mes', '‹', 'data-v="-1" aria-label="Mês anterior"', 'redondo')}<b>${titulo}</b>${bt('tr-mes', '›', 'data-v="1" aria-label="Próximo mês"', 'redondo')}</div><div class="grade-hab tr-cal">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(x => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(d0)}${Array.from({ length: n }, (_, i) => { const d = m + '-' + String(i + 1).padStart(2, '0'), l = t.filter(x => x.data === d); return `<button data-a="tr-dia" data-dia="${d}" class="${l.some(x => x.feito) ? 'feito-d' : l.length ? 'plano-d' : ''}${d === est.dia ? ' hj' : ''}" aria-label="${curta(d)}: ${plural(l.length, 'treino', 'treinos')}">${i + 1}</button>`; }).join('')}</div><p class="chaves"><span class="k1">feito</span><span class="k2">planejado</span></p></section>
      ${cartao(fmt(est.dia, { weekday: 'long', day: 'numeric', month: 'long' }), `${doDia(est.dia).length ? `<ul class="lista">${doDia(est.dia).map(linha).join('')}</ul>` : '<p class="nota">Dia livre de treino.</p>'}${bt('tr-novo', '+ Treino neste dia', `data-dia="${est.dia}"`, 'cheio')}`)}`;
    },
    evolucao() {
      const l = Dados.todos('capacidade').sort((a, b) => a.data.localeCompare(b.data));
      const nomes = [...new Set(l.map(x => x.tipo + '|' + x.teste))];
      return `${cartao('Ficha de evolução', `<p class="nota">Escolha um teste seu e repita de tempos em tempos. Aqui conta o que o corpo consegue fazer, não o peso.</p>
        <form class="campos" data-vt="capacidade"><div class="duas">${campo('Capacidade', `<select name="tipo">${Object.keys(CAPAC).map(k => op(k, k, '')).join('')}</select>`)}${campo('Dia', `<input type="date" name="data" value="${hoje()}" max="${hoje()}" required>`)}</div>${campo('Teste', '<input name="teste" required maxlength="80" placeholder="Ex.: prancha, flexões, rounds no saco">')}<div class="duas">${campo('Resultado', '<input name="valor" required inputmode="decimal">')}${campo('Unidade', '<input name="unidade" maxlength="16" placeholder="seg, reps, cm">')}</div><button class="bt cheio">Registrar</button></form>`)}
      ${nomes.length ? nomes.map(k => { const s = l.filter(x => x.tipo + '|' + x.teste === k), max = Math.max(...s.map(x => x.valor), 1), u = s[s.length - 1]; return cartao(`${esc(u.teste)} <small class="nota">${esc(u.tipo)}</small>`, `<div class="colunas">${s.slice(-8).map(x => `<div><b>${String(x.valor).replace('.', ',')}</b><i style="height:${Math.max(6, Math.round(80 * x.valor / max))}px"></i><small>${curta(x.data)}</small></div>`).join('')}</div><p class="nota">${s.length > 1 ? `Do primeiro ao último registro: ${String(s[0].valor).replace('.', ',')} → ${String(u.valor).replace('.', ',')} ${esc(u.unidade)}.` : 'Um registro. O próximo mostra a evolução.'}</p>${bt('tr-apaga-cap', 'Apagar o último', `data-id="${u.id}"`, 'fino')}`); }).join('') : cartao('Condicionamento', '<p class="nota">Força, resistência, mobilidade e flexibilidade aparecem aqui conforme você registrar.</p>')}`;
    },
    historico() {
      const f = todos().filter(t => t.feito).reverse(), por = {};
      f.filter(t => t.data >= soma(hoje(), -29)).forEach(t => por[t.mod] = (por[t.mod] || 0) + 1);
      return `${cartao('Últimos 30 dias', Object.keys(por).length ? Object.entries(por).map(([m, q]) => `<div class="barra-cat"><span>${esc(m)}</span><b>${q}</b><i><u style="width:${Math.round(100 * q / Math.max(...Object.values(por)))}%"></u></i></div>`).join('') : '<p class="nota">Ainda sem treinos concluídos.</p>')}${cartao('Histórico de atividades', f.length ? `<ul class="lista">${f.slice(0, 40).map(linha).join('')}</ul>` : '<p class="nota">O que você marcar como feito fica guardado aqui.</p>')}`;
    },
    cuidado() {
      const b = Dados.um('bemestar', hoje()) || {}, hab = Dados.todos('habito').filter(h => ['Autocuidado', 'Saúde'].includes(h.area) && h.dias.includes(data(hoje()).getDay()));
      const ref = [['cafe', 'Café da manhã'], ['almoco', 'Almoço'], ['lanche', 'Lanche'], ['jantar', 'Jantar']];
      return `${cartao('Refeições e descanso de hoje', `<p class="nota">Para organizar a rotina, sem contar calorias e sem pular refeição.</p><form class="campos" data-vt="bemestar">${ref.map(([k, n]) => campo(n, `<input name="${k}" maxlength="120" value="${esc(b[k])}" placeholder="O que planejei ou comi">`)).join('')}<div class="duas">${campo('Horas de sono', `<input name="sono" inputmode="decimal" value="${esc(b.sono)}">`)}${campo('Energia', `<select name="energia">${op('', '—', b.energia)}${[['1', 'Muito baixa'], ['2', 'Baixa'], ['3', 'Ok'], ['4', 'Boa'], ['5', 'Ótima']].map(([v, n]) => op(v, n, b.energia)).join('')}</select>`)}</div><label class="caixa"><input type="checkbox" name="agua"${b.agua ? ' checked' : ''}> Bebi água ao longo do dia</label><button class="bt cheio">Guardar o dia</button></form>`)}
      ${cartao('Autocuidado', hab.length ? `<div class="hab-hoje">${hab.map(h => `<button data-a="habito-marca" data-id="${h.id}" data-dia="${hoje()}" aria-pressed="${!!Dados.um('marcaH', h.id + '_' + hoje())}" style="--c:${Vida.corArea(h.area)}"><i></i>${esc(h.nome)}</button>`).join('')}</div>` : '<p class="nota">Crie hábitos nas áreas Saúde ou Autocuidado e eles aparecem aqui.</p><a class="bt" href="#habitos">Abrir hábitos</a>')}`;
    },
    ficha() {
      const f = ficha();
      return `${cartao('Minha ficha', `<form class="campos" data-vt="ficha">${campo('Meu objetivo', `<textarea name="objetivo" rows="2" maxlength="300" placeholder="Ex.: ter mais disposição e constância">${esc(f.objetivo)}</textarea>`)}${campo('Onde estou', `<select name="nivel">${Object.entries(NIVEIS).map(([k, [n]]) => op(k, n, f.nivel)).join('')}</select>`)}
        <fieldset><legend>O que quero praticar</legend><div class="semanal">${MODS.map((m, i) => `<label class="caixa"><input type="checkbox" name="m${i}"${f.mods.includes(m) ? ' checked' : ''}> ${m}</label>`).join('')}</div></fieldset>
        <fieldset><legend>Dias em que posso</legend><div class="semanal">${DIAS.map((d, i) => `<label class="caixa"><input type="checkbox" name="d${i}"${f.dias.includes(i) ? ' checked' : ''}> ${d}</label>`).join('')}</div></fieldset>
        <div class="duas">${campo('A partir das', `<input type="time" name="de" value="${f.de}" required>`)}${campo('Até as', `<input type="time" name="ate" value="${f.ate}" required>`)}${campo('Minutos por treino', `<input type="number" name="min" min="15" max="120" value="${f.min}">`)}${campo('Treinos por semana', `<input type="number" name="vezes" min="1" max="5" value="${f.vezes}">`)}</div>
        ${campo('Dores, limites ou cuidados', `<textarea name="cuidados" rows="2" maxlength="300">${esc(f.cuidados)}</textarea>`)}<button class="bt cheio">Salvar ficha</button></form>`)}
      ${cartao('Orientações da Bruna', `<ul class="simples"><li>Dor forte, tontura ou falta de ar fora do normal: pare e procure um profissional de saúde.</li><li>Descanso e sono fazem parte do treino.</li><li>Aumente aos poucos; constância vale mais que intensidade.</li><li>Comer bem sustenta o treino. Para um plano alimentar, procure um nutricionista.</li></ul>${(f.mods.length ? f.mods : ['Alongamento']).map(m => `<details><summary>Roteiro de ${m}</summary>${roteiro(m)}</details>`).join('')}<p class="nota">São orientações gerais, não substituem avaliação presencial. Conversa livre com a Bruna depende da chave de inteligência artificial, ainda não ligada.</p>`)}`;
    }
  };
  function tela() {
    return `<header class="cab"><p class="sobre">Personal trainer e bem-estar</p><h1>Treino com a Bruna</h1><p>${ficha().objetivo ? 'Seu objetivo: ' + esc(ficha().objetivo) : 'Constância sem exagero.'}</p><div class="p-botoes">${bt('tr-novo', '+ Registrar treino', `data-dia="${hoje()}"`, 'cheio')}<a class="bt" href="#escritorio">Ir ao escritório</a></div></header>
      <nav class="abas-t" aria-label="Áreas do treino">${[['semana', 'Semana'], ['calendario', 'Calendário'], ['evolucao', 'Evolução'], ['historico', 'Histórico'], ['cuidado', 'Bem-estar'], ['ficha', 'Ficha']].map(([k, n]) => `<button data-a="tr-aba" data-v="${k}" aria-pressed="${est.aba === k}">${n}</button>`).join('')}</nav>
      <div class="duas-col">${ABAS[est.aba]()}</div>`;
  }

  function editor(t) {
    abrirFolha(t.id ? 'Treino' : 'Novo treino', `<form class="campos" data-vt="treino" data-id="${t.id || ''}">${campo('Atividade', `<select name="mod">${MODS.map(m => op(m, m, t.mod)).join('')}</select>`)}<div class="duas">${campo('Dia', `<input type="date" name="data" required value="${t.data}">`)}${campo('Hora', `<input type="time" name="hora" value="${t.hora}">`)}${campo('Minutos', `<input type="number" name="min" min="5" max="240" value="${t.min}">`)}${campo('Esforço', `<select name="esforco">${op('', '—', t.esforco)}${[['1', '1 · muito leve'], ['2', '2 · leve'], ['3', '3 · moderado'], ['4', '4 · forte'], ['5', '5 · muito forte']].map(([v, n]) => op(v, n, t.esforco)).join('')}</select>`)}</div>${campo('Dificuldade', `<input name="dificuldade" maxlength="120" value="${esc(t.dificuldade)}">`)}${campo('Conquista ou observação', `<input name="obs" maxlength="200" value="${esc(t.obs)}">`)}<label class="caixa"><input type="checkbox" name="feito"${t.feito ? ' checked' : ''}> Já fiz</label><div class="rodape">${t.id ? `<button type="button" class="bt perigo" data-a="tr-apagar" data-id="${t.id}">Apagar</button>` : ''}<button class="bt cheio">Salvar</button></div></form>`);
  }
  const acoes = {
    'tr-aba': b => { est.aba = b.dataset.v; desenhar(); },
    'tr-mes': b => { const d = data(est.mes + '-01'); d.setMonth(d.getMonth() + Number(b.dataset.v)); est.mes = iso(d).slice(0, 7); est.dia = est.mes + '-01'; desenhar(); },
    'tr-dia': b => { est.dia = b.dataset.dia; desenhar(); },
    'tr-novo': b => editor({ mod: ficha().mods[0] || MODS[0], data: b.dataset.dia || hoje(), hora: '', min: ficha().min, esforco: '', dificuldade: '', obs: '', feito: (b.dataset.dia || hoje()) < hoje() }),
    'tr-editar': b => { const t = Dados.um('treino', b.dataset.id); if (t) editor(t); },
    'tr-feito': b => { const t = { ...Dados.um('treino', b.dataset.id) }; t.feito = !t.feito; salvar('treino', t); desenhar(); if (t.feito) aviso('Treino feito. Mandou bem.'); },
    'tr-apagar': b => { const id = b.dataset.id; Dados.apagar('treino', id); Dados.apagar('evento', 'tr_' + id); folha.close(); desenhar(); aviso('Apagado', () => { Dados.restaurar('treino', id); Dados.restaurar('evento', 'tr_' + id); }); },
    'tr-apaga-cap': b => { Dados.apagar('capacidade', b.dataset.id); desenhar(); aviso('Registro apagado', () => Dados.restaurar('capacidade', b.dataset.id)); },
    'tr-planejar': () => { est.plano = montarPlano(); desenhar(); },
    'tr-descartar': () => { est.plano = null; desenhar(); },
    'tr-aceitar': () => {
      if (!est.plano) return;
      est.plano.lista.forEach(s => { const t = salvar('treino', { mod: s.mod, data: s.data, hora: s.hora, min: s.min, feito: false, esforco: '', dificuldade: '', obs: '' }); if (t) agendar(t); });
      const n = est.plano.lista.length; est.plano = null; desenhar(); aviso(plural(n, 'treino colocado', 'treinos colocados') + ' na agenda');
    }
  };
  function enviar(form) {
    const f = form.dataset.vt, v = Object.fromEntries(new FormData(form)), t = k => String(v[k] || '').trim(), num = k => Number(t(k).replace(',', '.'));
    let ok;
    if (f === 'ficha') {
      const mods = MODS.filter((_, i) => v['m' + i]), dias = DIAS.map((_, i) => v['d' + i] ? i : -1).filter(i => i >= 0);
      if (!mods.length || !dias.length) return aviso('Marque pelo menos uma atividade e um dia.');
      if (v.ate <= v.de) return aviso('O horário final precisa ser depois do inicial.');
      ok = salvar('ficha', { id: 'treino', objetivo: t('objetivo'), nivel: v.nivel, mods, dias, de: v.de, ate: v.ate, min: Math.max(15, Math.min(120, num('min') || 50)), vezes: Math.max(1, Math.min(5, num('vezes') || 3)), cuidados: t('cuidados') });
      if (ok) { est.aba = 'semana'; est.plano = null; }
    } else if (f === 'treino') {
      if (!v.data) return;
      const id = form.dataset.id || undefined, feito = !!v.feito;
      if (feito && v.data > hoje()) return aviso('Esse dia ainda não chegou.');
      ok = salvar('treino', { id, mod: v.mod, data: v.data, hora: v.hora, min: Math.max(5, Math.min(240, num('min') || 50)), esforco: v.esforco, dificuldade: t('dificuldade'), obs: t('obs'), feito });
      if (ok) { if (!feito && v.data >= hoje() && v.hora) agendar(ok); else if (!feito) Dados.apagar('evento', 'tr_' + ok.id); est.dia = v.data; est.mes = v.data.slice(0, 7); folha.close(); }
    } else if (f === 'capacidade') {
      const valor = num('valor'); if (!Number.isFinite(valor) || valor < 0 || !t('valor')) return aviso('Escreva o resultado em número.');
      if (!t('teste') || !v.data) return; ok = salvar('capacidade', { tipo: v.tipo, teste: t('teste'), valor, unidade: t('unidade'), data: v.data });
    } else if (f === 'bemestar') ok = salvar('bemestar', { id: hoje(), cafe: t('cafe'), almoco: t('almoco'), lanche: t('lanche'), jantar: t('jantar'), sono: t('sono'), energia: v.energia, agua: !!v.agua });
    if (!ok) return;
    desenhar(); aviso('Guardado');
  }
  return { tela, acoes, enviar, constancia, doDia, ficha, montarPlano };
})();
