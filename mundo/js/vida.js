/* entrada, painel do início, roda da vida, hábitos, conquistas e finanças */
const Vida = (() => {
  const CORES_A = ['#8a1226', '#d8506e', '#a88348', '#6f7d5a', '#c98b86', '#5c0a14', '#b96a4b', '#7d5f8c', '#4f7c82', '#9a6b75'];
  const corArea = a => CORES_A[Math.max(0, CATEGORIAS.indexOf(a))];
  const CAT_G = ['Moradia', 'Alimentação', 'Transporte', 'Estudos', 'Saúde', 'Beleza e autocuidado', 'Lazer', 'Compras', 'Outros'];
  const est = { mesH: hoje().slice(0, 7), mesF: hoje().slice(0, 7), rasc: null };
  const media = l => l.length ? l.reduce((s, x) => s + x, 0) / l.length : 0;
  const mesAnterior = m => { const d = data(m + '-01'); d.setMonth(d.getMonth() - 1); return iso(d).slice(0, 7); };
  const mudaMes = (m, n) => { const d = data(m + '-01'); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); };
  const nomeMes = m => { const t = MESES[Number(m.slice(5)) - 1] + ' de ' + m.slice(0, 4); return t[0].toUpperCase() + t.slice(1); };
  const progArea = a => { const l = Dados.todos('meta').filter(m => m.categoria === a); return { n: l.length, feitas: l.filter(m => m.status === 'concluida').length, p: Math.round(media(l.map(progresso))) }; };
  const progAno = () => Math.round(media(Dados.todos('meta').map(progresso)));
  const navMes = (a, m, rot) => `<div class="nav-mes">${bt(a, '‹', 'data-v="-1" aria-label="Mês anterior"', 'redondo')}<b>${rot || nomeMes(m)}</b>${bt(a, '›', 'data-v="1" aria-label="Próximo mês"', 'redondo')}</div>`;
  const cabec = (sobre, titulo, texto = '', acao = '') => `<header class="cab"><p class="sobre">${sobre}</p><h1>${titulo}</h1>${texto ? `<p>${texto}</p>` : ''}${acao}</header>`;

  /* ---------- dinheiro em centavos ---------- */
  const centavos = t => { let s = String(t || '').replace(/[^\d,.]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = Math.round(Number(s) * 100); return Number.isFinite(n) && n > 0 ? n : 0; };
  const reais = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  /* ---------- hábitos ---------- */
  const marcado = (h, d) => !!Dados.um('marcaH', h + '_' + d);
  const habitosDe = d => Dados.todos('habito').filter(h => h.dias.includes(data(d).getDay()));
  function sequencia(h) {
    let n = 0, d = hoje();
    for (let i = 0; i < 400; i++) {
      if (h.dias.includes(data(d).getDay())) { if (marcado(h.id, d)) n++; else if (d !== hoje()) break; }
      d = soma(d, -1);
    }
    return n;
  }
  function marcar(id, d) {
    if (d > hoje()) return;
    const k = id + '_' + d;
    if (Dados.um('marcaH', k)) Dados.apagar('marcaH', k); else salvar('marcaH', { id: k, habito: id, data: d });
  }

  /* ---------- contagens do mês ---------- */
  function doMes(m) {
    return {
      tarefas: Dados.todos('tarefa').filter(t => t.feito && (t.feitoEm || '').startsWith(m)).length,
      etapas: Dados.todos('meta').reduce((s, x) => s + x.etapas.filter(e => e.feito && (e.feitoEm || '').startsWith(m)).length, 0),
      habitos: Dados.todos('marcaH').filter(x => x.data.startsWith(m)).length,
      paginas: Dados.todos('leitura').filter(x => x.data.startsWith(m)).reduce((s, x) => s + (Number(x.paginas) || 0), 0)
    };
  }

  /* ---------- roda da vida ---------- */
  const notas = m => (Dados.um('roda', m) || {}).notas;
  function notasAtuais() {
    if (est.rasc) return est.rasc;
    const salvos = Dados.todos('roda').sort((a, b) => b.id.localeCompare(a.id));
    return est.rasc = Object.fromEntries(CATEGORIAS.map(a => [a, salvos[0] && salvos[0].notas[a] !== undefined ? salvos[0].notas[a] : 5]));
  }
  function radar() {
    const n = CATEGORIAS.length, pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n, r = v * 11; return [(180 + Math.cos(a) * r).toFixed(1), (150 + Math.sin(a) * r).toFixed(1)]; };
    const pol = (vals, cls) => `<polygon class="${cls}" points="${vals.map((v, i) => pt(i, v).join(',')).join(' ')}"/>`;
    const atual = notasAtuais(), ant = notas(mesAnterior(hoje().slice(0, 7)));
    const curtos = { 'Desenvolvimento pessoal': 'Desenvolv.', 'Projetos pessoais': 'Projetos', Relacionamentos: 'Relações' };
    return `<svg class="radar" viewBox="0 0 360 300" role="img" aria-label="Gráfico da roda da vida">
      ${[2, 4, 6, 8, 10].map(v => pol(CATEGORIAS.map(() => v), 'grade')).join('')}${CATEGORIAS.map((_, i) => { const p = pt(i, 10); return `<line x1="180" y1="150" x2="${p[0]}" y2="${p[1]}"/>`; }).join('')}
      ${ant ? pol(CATEGORIAS.map(a => ant[a] ?? 0), 'antes') : ''}${pol(CATEGORIAS.map(a => progArea(a).p / 10), 'real')}${pol(CATEGORIAS.map(a => atual[a]), 'sinto')}
      ${CATEGORIAS.map((a, i) => { const p = pt(i, atual[a]); return `<circle cx="${p[0]}" cy="${p[1]}" r="3.4"/>`; }).join('')}
      ${CATEGORIAS.map((a, i) => { const p = pt(i, 12), x = Number(p[0]); return `<text x="${p[0]}" y="${p[1]}" text-anchor="${x > 188 ? 'start' : x < 172 ? 'end' : 'middle'}">${curtos[a] || a}</text>`; }).join('')}</svg>`;
  }
  const mediaRoda = () => { const v = Object.values(notasAtuais()); return media(v).toFixed(1).replace('.', ','); };
  const menorArea = () => { const a = notasAtuais(); return CATEGORIAS.reduce((m, x) => a[x] < a[m] ? x : m, CATEGORIAS[0]); };

  const telas = {
    roda() {
      const a = notasAtuais(), m = hoje().slice(0, 7), igual = CATEGORIAS.every(x => a[x] === a[CATEGORIAS[0]]);
      const hist = Dados.todos('roda').sort((x, y) => y.id.localeCompare(x.id));
      return `${cabec('Autoconhecimento', 'Roda da vida', 'Dê uma nota de 0 a 10 para a sua satisfação em cada área e compare com o progresso real das metas.')}
      <div class="duas-col"><section class="cartao"><div id="radar">${radar()}</div><p class="chaves"><span class="k1">minha satisfação</span><span class="k2">progresso das metas</span><span class="k3">mês anterior</span></p>
        <p class="destaque"><b id="rd-media">${mediaRoda()}</b><span>média de satisfação<br><small id="rd-menor">${igual ? 'Mova os controles para ver onde pede atenção.' : 'Pede mais carinho: ' + menorArea()}</small></span></p></section>
      <section class="cartao"><h2>Minhas notas</h2>${CATEGORIAS.map(x => `<label class="desliza" style="--c:${corArea(x)}"><span>${x}</span><input type="range" min="0" max="10" step="1" value="${a[x]}" data-roda="${x}"><output>${a[x]}</output></label>`).join('')}
        ${bt('roda-salvar', 'Salvar retrato de ' + MESES[Number(m.slice(5)) - 1], '', 'cheio')}
        <p class="nota">${hist.length ? 'Retratos guardados: ' + hist.map(h => nomeMes(h.id).toLowerCase()).join(', ') + '.' : 'O retrato salvo vira a linha pontilhada do mês seguinte.'}</p></section></div>`;
    },
    habitos() {
      const m = est.mesH, [an, me] = m.split('-').map(Number), n = new Date(an, me, 0).getDate(), l = Dados.todos('habito'), h = hoje();
      const dh = habitosDe(h);
      return `${cabec('Constância sem cobrança', 'Hábitos', l.length ? `Hoje: ${dh.filter(x => marcado(x.id, h)).length} de ${dh.length}.` : 'Pequenos gestos repetidos. Um dia perdido não apaga os outros.', bt('habito-novo', '+ Hábito', '', 'cheio'))}
      ${l.length ? navMes('habito-mes', m) + `<div class="duas-col">${l.map(x => {
        const dias = Array.from({ length: n }, (_, i) => m + '-' + String(i + 1).padStart(2, '0'));
        const previstos = dias.filter(d => d <= h && x.dias.includes(data(d).getDay())), feitos = dias.filter(d => marcado(x.id, d)).length;
        const p = previstos.length ? Math.min(100, Math.round(100 * feitos / previstos.length)) : 0;
        return `<section class="cartao habito" style="--c:${corArea(x.area)}"><header>${anel(p)}<div><b>${esc(x.nome)}</b><small>${esc(x.area)} · sequência de ${plural(sequencia(x), 'vez', 'vezes')}</small></div><button class="elo" data-a="habito-novo" data-id="${x.id}">Editar</button></header>
        <div class="grade-hab">${'<span></span>'.repeat((new Date(an, me - 1, 1).getDay() + 6) % 7)}${dias.map((d, i) => `<button data-a="habito-marca" data-id="${x.id}" data-dia="${d}" class="${x.dias.includes(data(d).getDay()) ? '' : 'folga'}${d === h ? ' hj' : ''}" aria-pressed="${marcado(x.id, d)}" aria-label="${esc(x.nome)} em ${curta(d)}"${d > h ? ' disabled' : ''}>${i + 1}</button>`).join('')}</div></section>`;
      }).join('')}</div>` : `<section class="cartao">${vazio('Nenhum hábito ainda.', bt('habito-novo', 'Criar o primeiro', '', 'cheio'))}</section>`}`;
    },
    conquistas() {
      const auto = [...Dados.todos('tarefa').filter(t => t.feito && t.feitoEm).map(t => ({ data: t.feitoEm, texto: t.titulo, tipo: 'tarefa' })),
        ...Dados.todos('meta').flatMap(m => m.etapas.filter(e => e.feito && e.feitoEm).map(e => ({ data: e.feitoEm, texto: e.texto, tipo: 'etapa de ' + m.nome })))];
      const todas = [...Dados.todos('conquista').map(c => ({ ...c, tipo: c.area || 'vitória', minha: true })), ...auto].sort((a, b) => b.data.localeCompare(a.data));
      const meses = [...new Set(todas.map(x => x.data.slice(0, 7)))];
      return `${cabec('Diário de conquistas', 'O que eu já fiz', 'Suas vitórias pequenas e grandes. Tarefas e etapas concluídas entram sozinhas.')}
      <form class="cartao campos" data-vf="conquista"><label>Uma vitória de hoje<input name="texto" required maxlength="200" placeholder="Algo de que você se orgulha"></label><div class="duas"><label>Dia<input type="date" name="data" value="${hoje()}" required></label><label>Área<select name="area">${op('', 'Geral', '')}${CATEGORIAS.map(c => op(c, c, '')).join('')}</select></label></div><button class="bt cheio">Registrar</button></form>
      ${meses.length ? meses.map(m => `<section class="cartao linha-tempo"><h2>${nomeMes(m)}</h2><ol>${todas.filter(x => x.data.startsWith(m)).map(x => `<li><time>${curta(x.data)}</time><span><b>${esc(x.texto)}</b><small>${esc(x.tipo)}</small></span>${x.minha ? `<button class="adiar" data-a="conquista-apaga" data-id="${x.id}" aria-label="Apagar">✕</button>` : ''}</li>`).join('')}</ol></section>`).join('') : `<section class="cartao">${vazio('A primeira conquista pode ser pequena.')}</section>`}`;
    },
    financas() {
      const m = est.mesF, l = Dados.todos('lanc').filter(x => x.data.startsWith(m)).sort((a, b) => b.data.localeCompare(a.data));
      const total = t => l.filter(x => x.tipo === t).reduce((s, x) => s + x.valor, 0), ent = total('entrada'), sai = total('saida');
      const ant = Dados.todos('lanc').filter(x => x.tipo === 'saida' && x.data.startsWith(mesAnterior(m))).reduce((s, x) => s + x.valor, 0);
      const por = {}; l.filter(x => x.tipo === 'saida').forEach(x => por[x.cat] = (por[x.cat] || 0) + x.valor);
      const cats = Object.entries(por).sort((a, b) => b[1] - a[1]), cofres = Dados.todos('cofre');
      return `${cabec('Minha vida', 'Finanças', 'Somente o que você registrar. Nada é estimado.', bt('lanc-novo', '+ Lançamento', '', 'cheio'))}${navMes('fin-mes', m)}
      <div class="numeros"><div><b>${reais(ent)}</b><span>entradas</span></div><div><b>${reais(sai)}</b><span>saídas</span><small>${ant ? (sai > ant ? reais(sai - ant) + ' a mais' : reais(ant - sai) + ' a menos') + ' que no mês anterior' : 'sem mês anterior para comparar'}</small></div><div class="${ent - sai < 0 ? 'neg' : ''}"><b>${reais(ent - sai)}</b><span>saldo do mês</span></div></div>
      <div class="duas-col"><section class="cartao"><h2>Para onde foi</h2>${cats.length ? cats.map(([c, v]) => `<div class="barra-cat"><span>${esc(c)}</span><b>${reais(v)}</b><i><u style="width:${Math.round(100 * v / sai)}%"></u></i></div>`).join('') : '<p class="nota">Nenhuma saída neste mês.</p>'}</section>
      <section class="cartao"><header class="sec-t"><h2>Guardar para</h2>${bt('cofre-novo', '+ Objetivo', '', 'fino')}</header>${cofres.length ? cofres.map(c => { const p = c.alvo ? Math.min(100, Math.round(100 * c.atual / c.alvo)) : 0; return `<button class="cofre" data-a="cofre-novo" data-id="${c.id}">${anel(p)}<span><b>${esc(c.nome)}</b><small>${reais(c.atual)}${c.alvo ? ' de ' + reais(c.alvo) : ' · sem valor final definido'}</small></span></button>`; }).join('') : '<p class="nota">Viagem, reserva, um curso: crie um objetivo e acompanhe o quanto já separou.</p>'}</section></div>
      <section class="cartao"><h2>Lançamentos</h2>${l.length ? `<ul class="lista">${l.map(x => `<li class="item"><button class="corpo" data-a="lanc-novo" data-id="${x.id}"><b>${esc(x.desc)}</b><small>${curta(x.data)} · ${esc(x.tipo === 'entrada' ? 'Entrada' : x.cat)}</small></button><strong class="m-${x.tipo}">${x.tipo === 'entrada' ? '+' : '−'} ${reais(x.valor)}</strong></li>`).join('')}</ul>` : vazio('Sem lançamentos neste mês.')}</section>`;
    }
  };

  /* ---------- blocos do início ---------- */
  function blocos() {
    const antigos = { ...BLOCOS };
    Object.keys(BLOCOS).forEach(k => delete BLOCOS[k]);
    Object.assign(BLOCOS, {
      geral: ['Progresso geral de 2027', () => {
        const metas = Dados.todos('meta'), comMeta = CATEGORIAS.filter(a => progArea(a).n);
        const et = metas.flatMap(m => m.etapas), lidos = Dados.todos('livro').filter(l => l.status === 'lido' && (l.fim || '').startsWith('2027')).length;
        return `<div class="fatias">${CATEGORIAS.map(a => `<i style="--c:${corArea(a)};--p:${progArea(a).p}%" title="${a}: ${progArea(a).p}%"></i>`).join('')}</div>
        <p class="pontos-l">${CATEGORIAS.map(a => `<span style="--c:${corArea(a)}">${a}</span>`).join('')}</p>
        <div class="numeros n4"><a href="#metas"><b>${metas.filter(m => m.status === 'concluida').length}/${metas.length}</b><span>metas alcançadas</span></a><a href="#metas"><b>${comMeta.length}/${CATEGORIAS.length}</b><span>áreas com meta</span></a><a href="#metas"><b>${et.filter(e => e.feito).length}/${et.length}</b><span>etapas feitas</span></a><a href="#leitura"><b>${lidos}</b><span>livros lidos</span></a></div>`;
      }],
      prioridades: antigos.prioridades, fio: antigos.fio,
      rotina: ['Hábitos de hoje', () => { const l = habitosDe(hoje()); return l.length ? `<div class="hab-hoje">${l.map(h => `<button data-a="habito-marca" data-id="${h.id}" data-dia="${hoje()}" aria-pressed="${marcado(h.id, hoje())}" style="--c:${corArea(h.area)}"><i></i>${esc(h.nome)}</button>`).join('')}</div>` : vazio('Nenhum hábito para hoje.', '<a class="bt" href="#habitos">Abrir hábitos</a>'); }],
      evolucao: ['Evolução do mês', () => {
        const m = hoje().slice(0, 7), a = doMes(m), b = doMes(mesAnterior(m));
        return `<div class="numeros n4">${[['tarefas', 'tarefas concluídas'], ['etapas', 'etapas de metas'], ['habitos', 'hábitos marcados'], ['paginas', 'páginas lidas']].map(([k, n]) => { const d = a[k] - b[k]; return `<div><b>${a[k]}</b><span>${n}</span><small>${d > 0 ? '▲ ' + d + ' a mais' : d < 0 ? '▼ ' + -d + ' a menos' : '• igual ao'} ${d ? 'que no' : ''} mês anterior</small></div>`; }).join('')}</div>`;
      }],
      areas: ['Resumo das áreas', () => `<div class="areas">${CATEGORIAS.map(a => { const x = progArea(a); return `<button data-a="area" data-v="${a}" style="--c:${corArea(a)}">${anel(x.p)}<span><b>${a}</b><small>${x.n ? x.feitas + ' de ' + plural(x.n, 'meta', 'metas') : 'sem meta ainda'}</small></span></button>`; }).join('')}</div>`],
      semanas: ['2027 em semanas', () => {
        const passou = Math.max(0, Math.min(52, Math.floor(dif('2027-01-01', hoje()) / 7))), atual = hoje() >= '2027-01-01' && hoje() <= '2027-12-31' ? Math.min(51, passou) : -1;
        return `<div class="semanas" role="img" aria-label="${atual >= 0 ? 'Semana ' + (atual + 1) + ' de 52' : '52 semanas'}">${Array.from({ length: 52 }, (_, i) => `<i class="${i === atual ? 'agora-s' : i < passou ? 'foi' : ''}"></i>`).join('')}</div><p class="nota">${atual >= 0 ? 'Semana ' + (atual + 1) + ' de 52. Ainda há ' + (51 - atual) + ' inteiras pela frente.' : '52 semanas para desenhar.'}</p>`;
      }],
      calendario: ['Calendário', () => { const m = hoje().slice(0, 7); return `<p class="mes-rot">${nomeMes(m)}</p>${miniMes(m)}<a class="elo" href="#mes">Abrir o mês</a>`; }],
      leitura: antigos.leitura, metas: antigos.metas, semana: antigos.semana, prazos: antigos.prazos, conquistas: antigos.conquistas
    });
  }

  function heroi() {
    const h = hoje(), p = pref(), n = dif('2027-01-01', h) + 1, hora = new Date().getHours(), atr = atrasadas().length;
    return `<section class="heroi"><div class="h-texto"><p class="sobre">${fmt(h, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1>${hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'}${p.nome ? ', <em>' + esc(p.nome) + '</em>' : ''}</h1>
      <p class="h-sub">${n < 1 ? 'Faltam ' + plural(1 - n, 'dia', 'dias') + ' para começar 2027' : n > 365 ? 'Um ano inteiro ficou registrado' : 'Dia ' + n + ' de 365'}</p>
      ${p.frase ? `<button class="h-frase" data-a="frase">“${esc(p.frase)}”</button>` : '<button class="elo" data-a="frase">Escrever a minha frase do ano</button>'}
      ${p.nome ? '' : '<a class="elo" href="#ajustes">Dizer como quero ser chamada</a>'}
      ${atr ? `<button class="elo" data-a="atrasadas">${plural(atr, 'tarefa atrasada', 'tarefas atrasadas')} →</button>` : ''}</div>
      <div class="h-anel">${anel(progAno())}<span>progresso das metas</span></div>
      <figure class="foto-capa">${fotoCapa ? `<img src="${fotoCapa}" alt="Livros com laço de cetim, café, cerejas e flores secas">` : ''}</figure></section>`;
  }

  /* ---------- formulários na folha ---------- */
  const rodape = (c, id) => `<div class="rodape">${id ? `<button type="button" class="bt perigo" data-a="vida-apaga" data-c="${c}" data-id="${id}">Apagar</button>` : ''}<button class="bt cheio">Salvar</button></div>`;
  const acoes = {
    'habito-novo': b => { const h = b.dataset.id ? Dados.um('habito', b.dataset.id) : { nome: '', area: 'Saúde', dias: [0, 1, 2, 3, 4, 5, 6] };
      abrirFolha(h.id ? 'Editar hábito' : 'Novo hábito', `<form class="campos" data-vf="habito" data-id="${h.id || ''}">${campo('Hábito', `<input name="nome" required maxlength="80" value="${esc(h.nome)}">`)}${campo('Área', `<select name="area">${CATEGORIAS.map(c => op(c, c, h.area)).join('')}</select>`)}<fieldset><legend>Em quais dias</legend><div class="semanal">${DIAS.map((d, i) => `<label class="caixa"><input type="checkbox" name="d${i}"${h.dias.includes(i) ? ' checked' : ''}> ${d}</label>`).join('')}</div></fieldset>${rodape('habito', h.id)}</form>`); },
    'habito-marca': b => { marcar(b.dataset.id, b.dataset.dia); desenhar(); },
    'habito-mes': b => { est.mesH = mudaMes(est.mesH, Number(b.dataset.v)); desenhar(); },
    'fin-mes': b => { est.mesF = mudaMes(est.mesF, Number(b.dataset.v)); desenhar(); },
    'lanc-novo': b => { const x = b.dataset.id ? Dados.um('lanc', b.dataset.id) : { tipo: 'saida', valor: 0, desc: '', cat: 'Outros', data: hoje() };
      abrirFolha(x.id ? 'Editar lançamento' : 'Novo lançamento', `<form class="campos" data-vf="lanc" data-id="${x.id || ''}"><div class="duas">${campo('Tipo', `<select name="tipo">${op('saida', 'Saída', x.tipo)}${op('entrada', 'Entrada', x.tipo)}</select>`)}${campo('Valor em reais', `<input name="valor" inputmode="decimal" required value="${x.valor ? (x.valor / 100).toFixed(2).replace('.', ',') : ''}" placeholder="0,00">`)}</div>${campo('Descrição', `<input name="desc" required maxlength="120" value="${esc(x.desc)}">`)}<div class="duas">${campo('Categoria', `<select name="cat">${[...new Set([...CAT_G, x.cat])].map(c => op(esc(c), esc(c), x.cat)).join('')}</select>`)}${campo('Dia', `<input type="date" name="data" required value="${x.data}">`)}</div>${rodape('lanc', x.id)}</form>`); },
    'cofre-novo': b => { const c = b.dataset.id ? Dados.um('cofre', b.dataset.id) : { nome: '', alvo: 0, atual: 0 }, v = n => n ? (n / 100).toFixed(2).replace('.', ',') : '';
      abrirFolha(c.id ? 'Objetivo' : 'Novo objetivo', `<form class="campos" data-vf="cofre" data-id="${c.id || ''}">${campo('Para quê', `<input name="nome" required maxlength="80" value="${esc(c.nome)}">`)}<div class="duas">${campo('Valor final', `<input name="alvo" inputmode="decimal" value="${v(c.alvo)}">`)}${campo('Já guardado', `<input name="atual" inputmode="decimal" value="${v(c.atual)}">`)}</div>${rodape('cofre', c.id)}</form>`); },
    'vida-apaga': b => { const { c, id } = b.dataset; Dados.apagar(c, id); folha.close(); desenhar(); aviso('Apagado', () => Dados.restaurar(c, id)); },
    'conquista-apaga': b => { Dados.apagar('conquista', b.dataset.id); desenhar(); aviso('Apagada', () => Dados.restaurar('conquista', b.dataset.id)); },
    'roda-salvar': () => { const m = hoje().slice(0, 7); if (salvar('roda', { id: m, notas: { ...notasAtuais() } })) aviso('Retrato guardado'); desenhar(); },
    area: b => { estado.cat = b.dataset.v; location.hash = 'metas'; },
    frase: () => abrirFolha('Minha frase do ano', `<form class="campos" data-vf="frase">${campo('Frase', `<input name="frase" maxlength="140" value="${esc(pref().frase || '')}">`)}<div class="rodape"><button class="bt cheio">Salvar</button></div></form>`)
  };

  function enviar(form) {
    const f = form.dataset.vf, id = form.dataset.id || undefined, v = Object.fromEntries(new FormData(form)), t = k => String(v[k] || '').trim();
    let ok = true;
    if (f === 'habito') {
      const dias = DIAS.map((_, i) => v['d' + i] ? i : -1).filter(i => i >= 0);
      if (!t('nome')) return; if (!dias.length) return aviso('Escolha pelo menos um dia.');
      ok = salvar('habito', { id, nome: t('nome'), area: v.area, dias });
    } else if (f === 'lanc') {
      const valor = centavos(v.valor);
      if (!valor) return aviso('Informe um valor maior que zero, como 35,90.');
      if (!t('desc') || !v.data) return;
      ok = salvar('lanc', { id, tipo: v.tipo === 'entrada' ? 'entrada' : 'saida', valor, desc: t('desc'), cat: v.cat, data: v.data });
      if (ok) est.mesF = v.data.slice(0, 7);
    } else if (f === 'cofre') {
      if (!t('nome')) return; ok = salvar('cofre', { id, nome: t('nome'), alvo: centavos(v.alvo), atual: centavos(v.atual) });
    } else if (f === 'conquista') {
      if (!t('texto') || !v.data) return; ok = salvar('conquista', { texto: t('texto'), data: v.data, area: v.area });
    } else if (f === 'frase') ok = salvar('pref', { ...pref(), frase: t('frase') });
    if (!ok) return;
    folha.close(); desenhar(); aviso('Guardado');
  }

  function controle(e) {
    const a = e.target.dataset.roda; if (!a) return;
    notasAtuais()[a] = Number(e.target.value); e.target.nextElementSibling.textContent = e.target.value;
    $('#radar').innerHTML = radar(); $('#rd-media').textContent = mediaRoda(); $('#rd-menor').textContent = 'Pede mais carinho: ' + menorArea();
  }

  /* o que veio do My Vision passa a aparecer aqui, sem duplicar */
  function migrar() {
    const novo = (c, v) => { if (!Dados.existe(c, v.id)) Dados.salvar(c, v); };
    Dados.todos('legado_habitos').forEach(h => { if (h.nome) novo('habito', { id: 'leg' + h.id, nome: String(h.nome), area: 'Desenvolvimento pessoal', dias: Array.isArray(h.dias) && h.dias.length ? h.dias : [0, 1, 2, 3, 4, 5, 6] }); });
    const marcas = (Dados.um('legado_conjuntos', 'mvmarcas') || {}).valor || {};
    Object.keys(marcas).forEach(k => { const [h, d] = k.split('|'); if (marcas[k] && /^\d{4}-\d\d-\d\d$/.test(d || '')) { const hid = 'legmv' + h.replace(/[^a-z0-9]/gi, '').slice(0, 30); novo('marcaH', { id: hid + '_' + d, habito: hid, data: d }); } });
    Dados.todos('legado_gastos').forEach(g => { const valor = Math.round(Number(g.valor) * 100); if (valor > 0 && /^\d{4}-\d\d-\d\d$/.test(g.data || '')) novo('lanc', { id: 'leg' + g.id, tipo: 'saida', valor, desc: String(g.texto || 'Gasto'), cat: String(g.cat || 'Outros'), data: g.data }); });
    Dados.todos('legado_cofres').forEach(c => { if (c.nome) novo('cofre', { id: 'leg' + c.id, nome: String(c.nome), alvo: Math.round(Number(c.alvo) * 100) || 0, atual: Math.round(Number(c.atual) * 100) || 0 }); });
  }

  /* ---------- capa de entrada: o anel ocupa o próprio espaço, acima do título ---------- */
  function entrada() {
    try { if (sessionStorage.getItem('mw-entrou')) return; } catch (e) {}
    const el = document.createElement('div'); el.className = 'portal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Abertura');
    const h = hoje(), n = dif('2027-01-01', h) + 1;
    el.innerHTML = `<canvas aria-hidden="true"></canvas><i class="portal-borda" aria-hidden="true"></i>
      <div class="portal-anel" aria-hidden="true"><svg viewBox="0 0 120 120"><g class="cerejas"><path class="cabo" d="M44 68C46 50 56 36 72 28M76 74C74 58 72 42 72 28"/><path class="folha" d="M72 28c9-8 20-6 26 1-9 8-20 7-26-1z"/><circle cx="43" cy="77" r="13"/><circle cx="77" cy="83" r="13"/><circle class="luz" cx="39" cy="72" r="3"/><circle class="luz" cx="73" cy="78" r="3"/></g></svg></div>
      <div class="portal-texto"><p>Um lugar só meu</p><h1>My World <em>2027</em></h1><p class="portal-s">Planos, sonhos e rotina no mesmo universo.</p><button type="button">Entrar</button>
      <p class="portal-dia">${fmt(h, { day: 'numeric', month: 'long' })}${n >= 1 && n <= 365 ? ' · dia ' + n + ' de 365' : ''}</p></div>`;
    document.body.append(el);
    const c = el.querySelector('canvas'), g = c.getContext('2d'), vao = el.querySelector('.portal-anel'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let r = 12345; const acaso = () => (r = (r * 16807) % 2147483647) / 2147483647;
    const pts = Array.from({ length: 700 }, () => ({ a: acaso() * Math.PI * 2, d: (acaso() - .5) * (acaso() - .5), v: .4 + acaso(), s: .4 + acaso() * 1.6, f: acaso() * 6.3, ox: acaso() - .5, oy: acaso() - .5 }));
    const poeira = Array.from({ length: 70 }, () => ({ x: acaso(), y: acaso(), v: .006 + acaso() * .016, s: .4 + acaso() * 1.3, f: acaso() * 6.3 }));
    let ini = 0, toque = null;
    el.addEventListener('pointermove', e => { toque = [e.clientX, e.clientY]; });
    el.addEventListener('pointerdown', e => { toque = [e.clientX, e.clientY]; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, () => { toque = null; }));
    const pinta = t => {
      if (!el.isConnected) return;
      ini = ini || t;
      const dpr = Math.min(2, devicePixelRatio || 1), w = el.clientWidth, alt = el.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(alt * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(alt * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, alt);
      const cx = vao.offsetLeft + vao.offsetWidth / 2, cy = vao.offsetTop + vao.offsetHeight / 2, R = vao.offsetWidth * .4;
      const s = calmo ? 0 : t / 1000, junta = calmo ? 1 : 1 - Math.pow(1 - Math.min(1, (t - ini) / 2200), 3);
      poeira.forEach(p => { g.globalAlpha = .12 + .22 * Math.abs(Math.sin(s * .7 + p.f)); g.fillStyle = '#ffe3c4'; g.beginPath(); g.arc(p.x * w + Math.sin(s * .3 + p.f) * 8, ((p.y - s * p.v) % 1 + 1) % 1 * alt, p.s, 0, 7); g.fill(); });
      g.strokeStyle = '#e7c98f'; g.lineWidth = .7;
      [.86, 1.19].forEach((k, i) => { g.globalAlpha = .34 * junta; g.beginPath(); g.arc(cx, cy, R * k, -Math.PI / 2 + i + s * (i ? -.05 : .07), -Math.PI / 2 + i + s * (i ? -.05 : .07) + Math.PI * 1.75 * junta); g.stroke(); });
      pts.forEach(p => {
        const a = p.a + s * .08 * p.v, raio = R * (1 + p.d * .95 + Math.sin(s * .8 + p.f) * .016);
        let x = cx + Math.cos(a) * raio, y = cy + Math.sin(a) * raio;
        x += p.ox * w * 1.3 * (1 - junta); y += p.oy * alt * 1.3 * (1 - junta);
        if (toque) { const dx = x - toque[0], dy = y - toque[1], d = Math.hypot(dx, dy) || 1; if (d < 70) { x += dx / d * (70 - d) * .5; y += dy / d * (70 - d) * .5; } }
        g.globalAlpha = .3 + .65 * Math.abs(Math.sin(s * p.v + p.f)); g.fillStyle = p.f < 1.6 ? '#f0d08f' : '#ffd9df'; g.beginPath(); g.arc(x, y, p.s, 0, 7); g.fill();
      });
      g.globalAlpha = 1;
      if (!calmo) requestAnimationFrame(pinta);
    };
    requestAnimationFrame(pinta);
    const botao = el.querySelector('button');
    botao.addEventListener('click', () => { try { sessionStorage.setItem('mw-entrou', '1'); } catch (e) {} el.classList.add('saindo'); setTimeout(() => el.remove(), calmo ? 0 : 650); });
    if (calmo) addEventListener('resize', () => requestAnimationFrame(pinta));
  }

  /* os painéis aparecem conforme a rolagem */
  let olho = null;
  function revelar() {
    if (olho) olho.disconnect();
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    olho = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('visto'); olho.unobserve(x.target); } }), { rootMargin: '0px 0px -5% 0px' });
    $$('main .bloco, main .cartao').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('espera'); olho.observe(e); } });
  }

  return { telas, blocos, heroi, acoes, enviar, controle, migrar, entrada, revelar, corArea };
})();
