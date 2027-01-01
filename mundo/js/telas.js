/* telas: Capa, Dia, Semana, Mês, Ano, Tarefas, Metas, Leitura, Revisão, Escritórios, Ajustes */
const estado = { dia: hoje(), mes: hoje().slice(0, 7), ano: 2027, busca: '', filtro: 'abertas', cat: '', meta: '', editaCapa: false, mural: true, sala: 'coordenadora', ocultas: [] };
const COR = { Trabalho: '#5c0a14', Estudos: '#8a1226', Pessoal: '#d8506e', Saúde: '#c98b86', Metas: '#b08a52', Rotina: '#dfc6b1' };
function catDe(x) {
  if (COR[x.categoria]) return x.categoria;
  const t = ((x.titulo || '') + ' ' + (x.categoria || '')).toLowerCase();
  if (/aula|estud|prova|faculdade|c[aá]lculo|curso|ingl[eê]s|inicia[cç][aã]o/.test(t)) return 'Estudos';
  if (/trabalh|reuni[aã]o|est[aá]gio|entrevista|curr[ií]culo|vaga|carreira/.test(t)) return 'Trabalho';
  if (/pilates|muay|academia|treino|corrida|m[eé]dic|dentista|sa[uú]de|consulta|caminhada/.test(t)) return 'Saúde';
  const m = x.meta && Dados.um('meta', x.meta); if (m) return 'Metas';
  return x.categoria === 'Rotina' ? 'Rotina' : 'Pessoal';
}
const visivel = x => !estado.ocultas.includes(catDe(x));
const eventosDe = d => Dados.todos('evento').filter(e => ocorre(e, d)).sort((a, b) => (a.inicio || '99').localeCompare(b.inicio || '99'));
const tarefasDe = d => Dados.todos('tarefa').filter(t => t.data === d).sort((a, b) => a.feito - b.feito || a.prioridade - b.prioridade || (a.hora || '99').localeCompare(b.hora || '99'));
const atrasadas = () => Dados.todos('tarefa').filter(t => !t.feito && t.data && t.data < hoje()).sort((a, b) => a.data.localeCompare(b.data));
const progresso = m => m.status === 'concluida' ? 100 : m.etapas.length ? Math.round(100 * m.etapas.filter(e => e.feito).length / m.etapas.length) : 0;
const pref = () => Dados.um('pref', 'pref') || { id: 'pref', nome: '', ordem: [], fora: [] };
const notaDe = id => (Dados.um('nota', id) || {}).texto || '';
const minutos = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };

const bt = (acao, rotulo, extra = '', classe = '') => `<button type="button" class="bt ${classe}" data-a="${acao}" ${extra}>${rotulo}</button>`;
const ramo = '<svg class="ramo" viewBox="0 0 64 54" aria-hidden="true"><path d="M20 36C22 20 30 10 42 6M44 38C44 24 44 14 42 6"/><path class="f" d="M42 6c6-4 13-3 17 2-6 4-13 3-17-2z"/><circle cx="19" cy="42" r="8"/><circle cx="44" cy="44" r="8"/></svg>';
const vazio = (texto, botao = '') => `<div class="vazio">${ramo}<p>${texto}</p>${botao}</div>`;
const passosNav = (anda, rotulo, dv = 1) => `<div class="passos">${bt(anda, '‹', `data-v="${-dv}" aria-label="${rotulo} anterior"`, 'redondo')}${bt('ir-hoje', 'Hoje', '', 'fino')}${bt(anda, '›', `data-v="${dv}" aria-label="Próximo ${rotulo}"`, 'redondo')}</div>`;
const vistas = atual => `<nav class="vistas" aria-label="Visualização">${[['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']].map(([k, n]) => `<a href="#${k}"${k === atual ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
const legenda = () => `<div class="legenda" aria-label="Categorias">${Object.entries(COR).map(([n, c]) => `<button data-a="cat" data-v="${n}" aria-pressed="${!estado.ocultas.includes(n)}" style="--c:${c}">${n}</button>`).join('')}</div>`;

function linhaTarefa(t, comData) {
  const subs = t.subtarefas || [], ok = subs.filter(s => s.ok).length;
  return `<li class="item tarefa${t.feito ? ' feito' : ''} p${t.prioridade}" style="--c:${COR[catDe(t)]}">
    <button class="marca-t" data-a="feito" data-id="${t.id}" aria-pressed="${t.feito}" aria-label="${t.feito ? 'Reabrir' : 'Concluir'}: ${esc(t.titulo)}">${t.feito ? '✓' : ''}</button>
    <button class="corpo" data-a="editar" data-c="tarefa" data-id="${t.id}"><b>${esc(t.titulo)}</b><small>${[comData && t.data ? curta(t.data) : '', t.hora, subs.length ? ok + '/' + subs.length + ' subtarefas' : '', t.repete !== 'nao' ? REPETE[t.repete].toLowerCase() : '', t.meta && Dados.um('meta', t.meta) ? '◈ ' + esc(Dados.um('meta', t.meta).nome) : ''].filter(Boolean).join(' · ')}</small></button>
    ${!t.feito && t.data && t.data <= hoje() ? `<button class="adiar" data-a="adiar" data-id="${t.id}" title="Passar para amanhã" aria-label="Passar para amanhã">→</button>` : ''}</li>`;
}
const linhaEvento = (e, d) => `<li class="item evento" style="--c:${COR[catDe(e)]}"><span class="hora">${e.inicio || (e.fim ? 'até' : 'dia')}<small>${e.fim || ''}</small></span><button class="corpo" data-a="editar" data-c="evento" data-id="${e.id}" data-dia="${d}"><b>${esc(e.titulo)}</b><small>${[e.local && esc(e.local), e.repete !== 'nao' ? REPETE[e.repete].toLowerCase() : '', catDe(e)].filter(Boolean).join(' · ')}</small></button></li>`;

function avisoConflito(d) {
  const c = conflitos(eventosDe(d));
  return c.length ? `<p class="alerta" role="alert">Conflito de horário: ${c.slice(0, 2).map(([a, b]) => `<b>${esc(a.titulo)}</b> e <b>${esc(b.titulo)}</b>`).join('; ')}${c.length > 2 ? ' e mais' : ''}.</p>` : '';
}

/* ---------- grade de horas (dia e semana) ---------- */
const ALTURA = 46;
function faixa(dias) {
  let a = 7, z = 22;
  dias.forEach(d => [...eventosDe(d), ...tarefasDe(d).map(t => ({ inicio: t.hora }))].forEach(e => { if (e.inicio) { a = Math.min(a, Math.floor(minutos(e.inicio) / 60)); z = Math.max(z, Math.min(24, Math.ceil((e.fim ? minutos(e.fim) : minutos(e.inicio) + 30) / 60))); } }));
  return [a, z];
}
function colunaHoras(d, [a, z]) {
  const itens = [...eventosDe(d).filter(e => e.inicio && visivel(e)).map(e => ({ e, t: false, a: minutos(e.inicio), z: e.fim ? minutos(e.fim) : minutos(e.inicio) + 45 })), ...tarefasDe(d).filter(t => t.hora && visivel(t)).map(e => ({ e, t: true, a: minutos(e.hora), z: minutos(e.hora) + 40 }))].sort((x, y) => x.a - y.a || y.z - x.z);
  /* quem se sobrepõe divide a largura */
  let grupo = [], fim = 0;
  const fecha = () => { const n = Math.max(0, ...grupo.map(x => x.faixa)) + 1; grupo.forEach(x => x.n = n); grupo = []; };
  itens.forEach(x => { if (x.a >= fim) fecha(); const usadas = grupo.filter(g => g.z > x.a).map(g => g.faixa); let f = 0; while (usadas.includes(f)) f++; x.faixa = f; grupo.push(x); fim = Math.max(fim, x.z); }); fecha();
  const agora = new Date(), min = agora.getHours() * 60 + agora.getMinutes();
  return `<div class="horas-col" style="height:${(z - a) * ALTURA}px">${itens.map(x => `<button class="bloco-h ${x.t ? 'tarefa-h' : 'evento'}${x.e.feito ? ' feito' : ''}${catDe(x.e) === 'Rotina' ? ' clara' : ''}${x.z - x.a < 55 ? ' curto' : ''}" data-a="editar" data-c="${x.t ? 'tarefa' : 'evento'}" data-id="${x.e.id}" data-dia="${d}" style="--c:${COR[catDe(x.e)]};top:${(x.a / 60 - a) * ALTURA}px;height:${Math.max(24, (x.z - x.a) / 60 * ALTURA - 2)}px;left:${x.faixa / x.n * 100}%;width:${100 / x.n}%"><span class="corpo"><b>${esc(x.e.titulo)}</b><small>${x.e.inicio || x.e.hora}${x.e.fim ? ' – ' + x.e.fim : ''}</small></span></button>`).join('')}${d === hoje() && min >= a * 60 && min <= z * 60 ? `<i class="agora-l" style="top:${(min / 60 - a) * ALTURA}px"></i>` : ''}</div>`;
}
const regua = ([a, z]) => `<div class="regua" aria-hidden="true">${Array.from({ length: z - a }, (_, i) => `<span>${String(a + i).padStart(2, '0')}h</span>`).join('')}</div>`;

function miniMes(chave, acao = 'dia') {
  const [a, m] = chave.split('-').map(Number), n = new Date(a, m, 0).getDate(), v = (new Date(a, m - 1, 1).getDay() + 6) % 7;
  return `<div class="mini-mes">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(x => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(v)}${Array.from({ length: n }, (_, i) => { const d = chave + '-' + String(i + 1).padStart(2, '0'), c = eventosDe(d).filter(e => e.repete === 'nao').length + tarefasDe(d).length; return `<button data-a="${acao}" data-dia="${d}" class="${d === hoje() ? 'hj ' : ''}${d === estado.dia ? 'sel ' : ''}${c ? 'n' + Math.min(3, c) : ''}" aria-label="${curta(d)}">${i + 1}</button>`; }).join('')}</div>`;
}

const anel = p => `<svg class="anel" viewBox="0 0 44 44" role="img" aria-label="${p}%"><circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="18" class="v" stroke-dasharray="${(p * 1.131).toFixed(1)} 113.1"/><text x="22" y="26">${p}%</text></svg>`;
const cartaoMeta = (m, i = 0) => `<button class="meta g${i % 5}" data-a="meta" data-id="${m.id}"><span class="foto${FOTO.test(m.imagem) ? '' : ' sem'}">${FOTO.test(m.imagem) ? `<img src="${m.imagem}" alt="">` : `<em>${esc(m.categoria[0])}</em>`}</span><span class="info"><small>${esc(m.categoria)}${m.status !== 'ativa' ? ' · ' + (m.status === 'concluida' ? 'alcançada' : 'pausada') : ''}</small><b>${esc(m.nome)}</b><span class="barra"><i style="width:${progresso(m)}%"></i></span><small>${progresso(m)}%${m.prazo ? ' · até ' + curta(m.prazo) : ''}</small></span></button>`;

/* ---------- blocos da capa ---------- */
const BLOCOS = {
  fio: ['A agenda de hoje', () => {
    const d = hoje(), ev = eventosDe(d), ta = tarefasDe(d);
    if (!ev.length && !ta.length) return vazio('Um dia em branco. O que merece espaço nele?', bt('novo', 'Planejar', `data-c="tarefa" data-dia="${d}"`, 'cheio'));
    return `${avisoConflito(d)}<ul class="fio">${ev.map(e => linhaEvento(e, d)).join('')}</ul>${ta.length ? `<h3>Para fazer</h3><ul class="lista">${ta.map(t => linhaTarefa(t)).join('')}</ul>` : ''}`;
  }],
  prioridades: ['Três prioridades', () => {
    const l = Dados.todos('tarefa').filter(t => !t.feito && t.data && t.data <= hoje()).sort((a, b) => a.prioridade - b.prioridade || a.data.localeCompare(b.data)).slice(0, 3);
    return l.length ? `<ol class="tres">${l.map(t => `<li><b>${esc(t.titulo)}</b><small>${t.data < hoje() ? 'atrasada desde ' + curta(t.data) : t.prioridade === 1 ? 'marcada como alta' : 'vence hoje'}</small></li>`).join('')}</ol>` : `<ol class="tres em-branco"><li></li><li></li><li></li></ol><p class="nota">Nenhuma pendência para hoje.</p>`;
  }],
  leitura: ['Na cabeceira', () => { const r = Leitura.resumo(); return r.livro ? `<a class="cabeceira" href="#leitura">${r.capinha}<span><b>${esc(r.livro.titulo)}</b><small>p. ${r.livro.pagina}${r.livro.paginas ? ' de ' + r.livro.paginas : ''}</small><span class="mao">${r.seq ? plural(r.seq, 'dia seguido', 'dias seguidos') : 'uma página hoje?'}</span></span></a>` : vazio('Nenhum livro aberto.', '<a class="bt" href="#leitura">Abrir o diário de leitura</a>'); }],
  metas: ['Quem eu estou construindo', () => { const l = Dados.todos('meta').filter(m => m.status === 'ativa'); return l.length ? `<div class="varal">${l.slice(0, 5).map(cartaoMeta).join('')}</div>` : vazio('Suas metas aparecem aqui como um mural.', bt('novo', 'Criar meta', 'data-c="meta"', 'cheio')); }],
  semana: ['A semana', () => { const ini = segunda(hoje()); return `<div class="mini-semana">${Array.from({ length: 7 }, (_, i) => { const d = soma(ini, i), t = tarefasDe(d), n = eventosDe(d).length + t.length; return `<button data-a="dia" data-dia="${d}" class="${d === hoje() ? 'hj' : ''}" aria-label="${curta(d)}: ${n} itens"><small>${DIAS[data(d).getDay()]}</small><b>${data(d).getDate()}</b><i style="height:${Math.min(40, n * 6)}px"></i><small>${n}</small></button>`; }).join('')}</div>`; }],
  conquistas: ['Conquistas', () => {
    const l = [...Dados.todos('tarefa').filter(t => t.feito && t.feitoEm).map(t => [t.feitoEm, t.titulo]), ...Dados.todos('meta').flatMap(m => m.etapas.filter(e => e.feito).map(e => [e.feitoEm || '', e.texto]))].sort((a, b) => b[0].localeCompare(a[0]));
    return l.length ? `<p class="numero">${l.length}<span>passos e tarefas concluídos</span></p><ul class="simples">${l.slice(0, 4).map(x => `<li>${esc(x[1])}</li>`).join('')}</ul>` : `<p class="numero">0<span>O que você concluir fica registrado aqui.</span></p>`;
  }],
  prazos: ['Próximos prazos', () => {
    const fim = soma(hoje(), 45), l = [...Dados.todos('tarefa').filter(t => !t.feito && t.data > hoje() && t.data <= fim).map(t => [t.data, t.titulo]), ...Dados.todos('meta').filter(m => m.status === 'ativa').flatMap(m => m.etapas.filter(e => !e.feito && e.prazo >= hoje() && e.prazo <= fim).map(e => [e.prazo, e.texto]))].sort((a, b) => a[0].localeCompare(b[0]));
    return l.length ? `<ul class="datas">${l.slice(0, 6).map(x => `<li><time><b>${data(x[0]).getDate()}</b>${MESES[data(x[0]).getMonth()].slice(0, 3)}</time><span>${esc(x[1])}</span></li>`).join('')}</ul>` : vazio('Nada com prazo nos próximos 45 dias.');
  }]
};
function ordemBlocos() { const p = pref(), o = (p.ordem || []).filter(k => BLOCOS[k]); Object.keys(BLOCOS).forEach(k => { if (!o.includes(k)) o.push(k); }); return o; }

let fotoCapa = null;
const TELAS = {
  capa() {
    const p = pref();
    return `${Vida.heroi()}
    <div class="barra-capa">${bt('capa-edita', estado.editaCapa ? 'Pronto' : 'Organizar o início', '', 'fino')}</div>
    ${estado.editaCapa ? `<ul class="organiza">${ordemBlocos().map((k, i) => `<li><span>${BLOCOS[k][0]}</span>${bt('sobe', '↑', `data-v="${k}" aria-label="Subir ${BLOCOS[k][0]}"${i ? '' : ' disabled'}`, 'fino')}${bt('esconde', (p.fora || []).includes(k) ? 'Mostrar' : 'Esconder', `data-v="${k}"`, 'fino')}</li>`).join('')}</ul>` : ''}
    <div class="revista">${ordemBlocos().filter(k => !(p.fora || []).includes(k)).map(k => `<section class="bloco b-${k}"><h2>${BLOCOS[k][0]}</h2>${BLOCOS[k][1]()}</section>`).join('')}</div>`;
  },
  escritorio: () => Vivo.tela(),
  predio: () => Predio.tela(),
  central: () => Central.telaCentral(),
  automacoes: () => Central.telaAuto(),
  diario: () => Diario.tela(),
  treino: () => Treino.tela(),
  roda: () => Vida.telas.roda(),
  habitos: () => Vida.telas.habitos(),
  conquistas: () => Vida.telas.conquistas(),
  financas: () => Vida.telas.financas(),
  dia() {
    const d = estado.dia, ev = eventosDe(d).filter(visivel), ta = tarefasDe(d).filter(visivel), f = faixa([d]);
    const soltos = ev.filter(e => !e.inicio), top = ta.filter(t => !t.feito).slice(0, 3);
    return `<div class="topo-agenda">${vistas('dia')}${passosNav('anda', 'dia')}</div>
    <div class="pagina-dia">
      <aside class="placa-data"><p class="dia-s">${fmt(d, { weekday: 'long' })}</p><p class="dia-n">${data(d).getDate()}</p><p class="dia-m">${MESES[data(d).getMonth()]}<span>${data(d).getFullYear()}</span></p>${miniMes(d.slice(0, 7))}</aside>
      <section class="papel agenda-dia"><header class="sec-t"><h2>Horários</h2>${bt('novo', '+ Compromisso', `data-c="evento" data-dia="${d}"`, 'fino')}</header>${avisoConflito(d)}
        ${soltos.length ? `<ul class="fio">${soltos.map(e => linhaEvento(e, d)).join('')}</ul>` : ''}<div class="grade-h">${regua(f)}${colunaHoras(d, f)}</div></section>
      <div class="lado-dia">
        <section class="vinho"><header class="sec-t"><h2>Top 3</h2></header><ol class="tres${top.length ? '' : ' em-branco'}">${top.length ? top.map(t => `<li><b>${esc(t.titulo)}</b></li>`).join('') : '<li></li><li></li><li></li>'}</ol></section>
        <section class="papel"><header class="sec-t"><h2>Para fazer</h2>${bt('novo', '+ Tarefa', `data-c="tarefa" data-dia="${d}"`, 'fino')}</header>${ta.filter(t => !t.feito).length > 7 ? '<p class="alerta">São muitas tarefas para um dia. Vale escolher três e adiar o resto.</p>' : ''}${ta.length ? `<ul class="lista">${ta.map(t => linhaTarefa(t)).join('')}</ul>` : vazio('Nada na lista.')}</section>
        <section class="pautado"><h2>Notas do dia</h2><textarea data-nota="d${d}" aria-label="Notas do dia" rows="6" maxlength="4000" placeholder="O que ficou de hoje…">${esc(notaDe('d' + d))}</textarea></section>
      </div></div>${legenda()}`;
  },
  semana() {
    const ini = segunda(estado.dia), dias = Array.from({ length: 7 }, (_, i) => soma(ini, i)), f = faixa(dias);
    const horas = {}; dias.forEach(d => eventosDe(d).forEach(e => { if (e.inicio && e.fim) horas[catDe(e)] = (horas[catDe(e)] || 0) + (minutos(e.fim) - minutos(e.inicio)) / 60; }));
    const total = Object.values(horas).reduce((s, x) => s + x, 0), h = x => (Math.round(x * 10) / 10).toString().replace('.', ',') + 'h';
    return `<div class="topo-agenda">${vistas('semana')}${passosNav('anda', 'semana', 7)}</div>
      <header class="titulo-a"><p class="sobre">Semana</p><h1>${data(ini).getDate()}<i>de ${MESES[data(ini).getMonth()].slice(0, 3)}</i> — ${data(dias[6]).getDate()}<i>de ${MESES[data(dias[6]).getMonth()].slice(0, 3)}</i></h1></header>
      <section class="reparte"><p><b>${total ? h(total) : 'Nada'}</b> ${total ? 'com hora marcada nesta semana' : 'com começo e fim nesta semana ainda'}</p><div class="tira">${Object.keys(COR).filter(k => horas[k]).map(k => `<i style="flex:${horas[k]};--c:${COR[k]}" title="${k}: ${h(horas[k])}"></i>`).join('')}</div><p class="tira-l">${Object.keys(COR).filter(k => horas[k]).map(k => `<span style="--c:${COR[k]}">${k} ${h(horas[k])}</span>`).join('')}</p></section>
      ${legenda()}
      <div class="semana-larga papel">
        <div class="sl-topo"><span></span>${dias.map(d => `<button data-a="dia" data-dia="${d}" class="${d === hoje() ? 'hj' : ''}"><small>${DIAS[data(d).getDay()]}</small><b>${data(d).getDate()}</b></button>`).join('')}</div>
        <div class="sl-soltos"><span></span>${dias.map(d => `<div>${[...eventosDe(d).filter(e => !e.inicio && visivel(e)).map(e => [e, 'evento']), ...tarefasDe(d).filter(t => !t.hora && visivel(t)).map(t => [t, 'tarefa'])].map(([x, c]) => `<button class="chip${x.feito ? ' feito' : ''}${catDe(x) === 'Rotina' ? ' clara' : ''}" style="--c:${COR[catDe(x)]}" data-a="editar" data-c="${c}" data-id="${x.id}" data-dia="${d}">${esc(x.titulo)}</button>`).join('')}<button class="mais" data-a="novo" data-c="tarefa" data-dia="${d}" aria-label="Adicionar em ${curta(d)}">+</button></div>`).join('')}</div>
        <div class="sl-horas">${regua(f)}${dias.map(d => colunaHoras(d, f)).join('')}</div>
      </div>
      <div class="semana-estreita">${dias.map(d => { const l = [...eventosDe(d).filter(visivel).map(e => [e.inicio || '', e, 'evento']), ...tarefasDe(d).filter(visivel).map(t => [t.hora || '', t, 'tarefa'])].sort((a, b) => a[0].localeCompare(b[0])); return `<section class="${d === hoje() ? 'hj' : ''}"><button class="se-dia" data-a="dia" data-dia="${d}"><b>${data(d).getDate()}</b><small>${DIAS[data(d).getDay()]}</small></button><div>${l.map(([hh, x, c]) => `<button class="chip${x.feito ? ' feito' : ''}${catDe(x) === 'Rotina' ? ' clara' : ''}" style="--c:${COR[catDe(x)]}" data-a="editar" data-c="${c}" data-id="${x.id}" data-dia="${d}">${hh ? `<small>${hh}</small>` : ''}${esc(x.titulo)}</button>`).join('') || '<p class="nota">livre</p>'}${conflitos(eventosDe(d)).length ? '<p class="conf">conflito de horário</p>' : ''}</div><button class="mais" data-a="novo" data-c="tarefa" data-dia="${d}" aria-label="Adicionar em ${curta(d)}">+</button></section>`; }).join('')}</div>`;
  },
  mes() {
    const [a, m] = estado.mes.split('-').map(Number), n = new Date(a, m, 0).getDate(), v = (new Date(a, m - 1, 1).getDay() + 6) % 7;
    const datas = Array.from({ length: n }, (_, i) => estado.mes + '-' + String(i + 1).padStart(2, '0'));
    const itens = d => [...eventosDe(d).filter(visivel).map(e => [e, e.inicio]), ...tarefasDe(d).filter(visivel).map(t => [t, t.hora])];
    const sel = estado.dia.startsWith(estado.mes) ? estado.dia : datas[0];
    const marcos = [...Dados.todos('evento').filter(e => e.repete === 'nao' && e.data.startsWith(estado.mes)).map(e => [e.data, e.titulo]), ...Dados.todos('meta').flatMap(x => [...(x.status === 'ativa' && (x.prazo || '').startsWith(estado.mes) ? [[x.prazo, x.nome]] : []), ...x.etapas.filter(e => !e.feito && (e.prazo || '').startsWith(estado.mes)).map(e => [e.prazo, e.texto])])].sort((x, y) => x[0].localeCompare(y[0]));
    return `<div class="topo-agenda">${vistas('mes')}<div class="passos">${bt('mes', '‹', 'data-v="-1" aria-label="Mês anterior"', 'redondo')}${bt('mes', '›', 'data-v="1" aria-label="Próximo mês"', 'redondo')}</div></div>
      <header class="faixa-mes"><h1>${MESES[m - 1]}</h1><p>${a}</p></header>${legenda()}
      <div class="folha-mes"><div class="mes-g">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(x => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(v)}${datas.map((d, i) => { const l = itens(d); return `<button data-a="escolhe" data-dia="${d}" class="${d === hoje() ? 'hj ' : ''}${d === sel ? 'sel' : ''}" aria-label="${curta(d)}: ${plural(l.length, 'item', 'itens')}"><b>${i + 1}</b>${l.slice(0, 3).map(([x, h]) => `<span class="${catDe(x) === 'Rotina' ? 'clara' : ''}" style="--c:${COR[catDe(x)]}">${h ? h + ' ' : ''}${esc(x.titulo)}</span>`).join('')}${l.length > 3 ? `<small>+${l.length - 3}</small>` : ''}<em>${l.slice(0, 4).map(([x]) => `<u style="--c:${COR[catDe(x)]}"></u>`).join('')}</em></button>`; }).join('')}</div>
      <aside class="margem-mes">
        <section class="do-dia"><header class="sec-t"><h2>${fmt(sel, { day: 'numeric', month: 'long' })}</h2>${bt('novo', '+', `data-c="evento" data-dia="${sel}" aria-label="Novo compromisso"`, 'redondo')}</header>${itens(sel).length ? `<ul class="fio">${eventosDe(sel).filter(visivel).map(e => linhaEvento(e, sel)).join('')}</ul><ul class="lista">${tarefasDe(sel).filter(visivel).map(t => linhaTarefa(t)).join('')}</ul>` : '<p class="nota">Dia livre.</p>'}${bt('dia', 'Abrir o dia', `data-dia="${sel}"`, 'fino')}</section>
        <section><h2>Datas do mês</h2>${marcos.length ? `<ul class="datas">${marcos.slice(0, 7).map(x => `<li><time><b>${data(x[0]).getDate()}</b>${DIAS[data(x[0]).getDay()]}</time><span>${esc(x[1])}</span></li>`).join('')}</ul>` : '<p class="nota">Prazos e datas especiais aparecem aqui.</p>'}</section>
        <section class="pautado"><h2>Intenções de ${MESES[m - 1]}</h2><textarea data-nota="m${estado.mes}" rows="6" maxlength="4000" aria-label="Intenções do mês" placeholder="Como quero viver este mês…">${esc(notaDe('m' + estado.mes))}</textarea></section>
      </aside></div>`;
  },
  ano() {
    const a = estado.ano;
    const tri = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto'];
    return `<div class="topo-agenda">${vistas('ano')}<div class="passos">${bt('ano', '‹', 'data-v="-1" aria-label="Ano anterior"', 'redondo')}${bt('ano', '›', 'data-v="1" aria-label="Próximo ano"', 'redondo')}</div></div>
      <header class="capa-ano"><p class="sobre">O ano inteiro</p><h1>${a}</h1><p class="mao">doze capítulos</p></header>
      ${tri.map((t, q) => { const metas = Dados.todos('meta').filter(m => m.prazo && m.prazo >= `${a}-${String(q * 3 + 1).padStart(2, '0')}-01` && m.prazo <= `${a}-${String(q * 3 + 3).padStart(2, '0')}-31`); return `<section class="trimestre"><header><b>${['I', 'II', 'III', 'IV'][q]}</b><h2>${t} trimestre</h2>${metas.length ? `<p>${metas.map(m => `<button class="elo" data-a="meta" data-id="${m.id}">${esc(m.nome)}</button>`).join('')}</p>` : ''}</header><div class="tri-m">${[0, 1, 2].map(i => { const m = q * 3 + i, chave = a + '-' + String(m + 1).padStart(2, '0'); return `<div><button class="nome-m" data-a="ver-mes" data-v="${chave}">${MESES[m]}</button>${miniMes(chave)}</div>`; }).join('')}</div></section>`; }).join('')}
      <p class="nota">Dias com fundo mais escuro têm mais tarefas ou compromissos pontuais.</p>`;
  },
  tarefas() {
    const q = estado.busca.toLowerCase(), f = estado.filtro, h = hoje();
    const l = Dados.todos('tarefa').filter(t => (f === 'todas' || (f === 'feitas' ? t.feito : !t.feito && (f !== 'atrasadas' || (t.data && t.data < h)))) && (!q || (t.titulo + ' ' + t.notas).toLowerCase().includes(q))).sort((a, b) => (a.data || '9').localeCompare(b.data || '9') || a.prioridade - b.prioridade);
    const grupos = [['Ficaram para trás', t => t.data && t.data < h], ['Hoje', t => t.data === h], ['Próximos sete dias', t => t.data > h && t.data <= soma(h, 7)], ['Mais adiante', t => t.data > soma(h, 7)], ['Sem data', t => !t.data]];
    return `<header class="titulo-a"><p class="sobre">O caderno de afazeres</p><h1>Tarefas</h1>${bt('novo', '+ Tarefa', 'data-c="tarefa"', 'cheio')}</header>
      <div class="filtros">${[['abertas', 'Abertas'], ['atrasadas', 'Atrasadas'], ['feitas', 'Feitas'], ['todas', 'Todas']].map(([k, n]) => bt('filtro', n, `data-v="${k}" aria-pressed="${f === k}"`, 'fino' + (f === k ? ' on' : ''))).join('')}<input type="search" id="busca" placeholder="Procurar" value="${esc(estado.busca)}" aria-label="Procurar tarefas"></div>
      ${l.length ? `<div class="caderno">${grupos.map(([n, fn]) => { const g = l.filter(fn); return g.length ? `<section><header><h2>${n}</h2><b>${g.length}</b></header><ul class="lista">${g.map(t => linhaTarefa(t, true)).join('')}</ul></section>` : ''; }).join('')}</div>` : `<div class="papel">${vazio('Nenhuma tarefa aqui.')}</div>`}`;
  },
  metas() {
    const todas = Dados.todos('meta'), l = todas.filter(m => !estado.cat || m.categoria === estado.cat);
    const antigos = Dados.todos('legado_visao').filter(x => x.texto || FOTO.test(x.foto));
    return `<header class="titulo-v"><p class="sobre">Metas e Vision Board</p><h1>Quem eu estou <span class="mao">construindo</span></h1>${bt('novo', '+ Meta', 'data-c="meta"', 'cheio')}</header>
      <div class="filtros">${bt('mural', estado.mural ? 'Ver em lista' : 'Ver como mural', '', 'fino')}<select id="cat" aria-label="Categoria"><option value="">Todas as categorias</option>${CATEGORIAS.map(c => `<option${estado.cat === c ? ' selected' : ''}>${c}</option>`).join('')}</select></div>` +
      (l.length || (estado.mural && antigos.length && !estado.cat) ? `<div class="${estado.mural ? 'mural' : 'galeria'}">${l.map(cartaoMeta).join('')}${estado.mural && !estado.cat ? antigos.map((x, i) => `<figure class="recorte g${i % 5}">${FOTO.test(x.foto) ? `<img src="${x.foto}" alt="">` : ''}<figcaption>${esc(x.texto || '')}</figcaption></figure>`).join('') : ''}</div>` : `<div class="mural-vazio">${['Viver', 'Aprender', 'Cuidar', 'Conquistar'].map((x, i) => `<button class="recorte g${i}" data-a="novo" data-c="meta"><span>+</span><figcaption>${x}</figcaption></button>`).join('')}<p>${todas.length ? 'Nenhuma meta nesta categoria.' : 'Comece pela meta que mais muda o seu ano.'}</p></div>`);
  },
  meta() {
    const m = Dados.um('meta', estado.meta);
    if (!m) return TELAS.metas();
    const ligadas = Dados.todos('tarefa').filter(t => t.meta === m.id);
    return `<button class="elo" data-a="ir" data-v="metas">← Metas</button>
      <header class="capa-meta${FOTO.test(m.imagem) ? ' com' : ''}">${FOTO.test(m.imagem) ? `<img src="${m.imagem}" alt="Imagem da meta">` : ''}<div><p class="sobre">${esc(m.categoria)}</p><h1>${esc(m.nome)}</h1></div>${anel(progresso(m))}</header>
      <div class="detalhe"><section class="carta">${m.descricao ? `<p class="capitular">${esc(m.descricao)}</p>` : ''}${m.chegada ? `<p><b>Saberei que cheguei quando:</b> ${esc(m.chegada)}</p>` : ''}${m.acoes ? `<p><b>Ações práticas:</b> ${esc(m.acoes)}</p>` : ''}<p class="nota">${m.prazo ? 'Prazo: ' + fmt(m.prazo) + ' · ' : ''}${m.status === 'ativa' ? 'Ativa' : m.status === 'pausada' ? 'Pausada' : 'Alcançada'}</p>${bt('editar', 'Editar meta', `data-c="meta" data-id="${m.id}"`)}</section>
      <section class="papel"><h2>Etapas</h2>${m.etapas.length ? `<ul class="lista">${m.etapas.map(e => `<li class="item${e.feito ? ' feito' : ''}"><button class="marca-t" data-a="etapa" data-id="${m.id}" data-v="${e.id}" aria-pressed="${!!e.feito}" aria-label="Concluir: ${esc(e.texto)}">${e.feito ? '✓' : ''}</button><span class="corpo"><b>${esc(e.texto)}</b><small>${e.prazo ? 'até ' + curta(e.prazo) : ''}</small></span><button class="adiar" data-a="etapa-tirar" data-id="${m.id}" data-v="${e.id}" aria-label="Apagar etapa">✕</button></li>`).join('')}</ul>` : vazio('Divida a meta em passos pequenos.')}
      <form class="linha-form" data-f="etapa" data-id="${m.id}"><input name="texto" placeholder="Nova etapa" required maxlength="160"><input type="date" name="prazo" aria-label="Prazo da etapa"><button class="bt cheio">Adicionar</button></form></section>
      <section class="papel"><h2>Tarefas ligadas</h2>${ligadas.length ? `<ul class="lista">${ligadas.map(t => linhaTarefa(t, true)).join('')}</ul>` : vazio('Nenhuma tarefa ligada ainda.')}${bt('novo', '+ Tarefa desta meta', `data-c="tarefa" data-meta="${m.id}"`)}</section>
      <section class="papel"><h2>Histórico</h2><ul class="simples">${(m.historico || []).slice(-10).reverse().map(h => `<li><time>${curta(h.em)}</time> ${esc(h.o)}</li>`).join('')}</ul></section></div>`;
  },
  leitura: () => Leitura.tela(),
  revisao() {
    const s = segunda(hoje()), r = Dados.um('revisao', s) || {}, fim = soma(s, 6);
    const feitas = Dados.todos('tarefa').filter(t => t.feitoEm >= s && t.feitoEm <= fim), abertas = Dados.todos('tarefa').filter(t => !t.feito && t.data >= s && t.data <= fim);
    const antigas = Dados.todos('revisao').filter(x => x.id !== s).sort((a, b) => b.id.localeCompare(a.id));
    return `<header class="titulo-a"><p class="sobre">Revisão semanal · ${curta(s)} a ${curta(fim)}</p><h1>Uma carta <span class="mao">para mim</span></h1></header>
      <div class="revisao"><aside class="placar"><p><b>${feitas.length}</b>tarefas concluídas</p><p><b>${abertas.length}</b>ainda em aberto</p>${antigas.length ? `<h2>Semanas anteriores</h2>${antigas.map(x => `<details><summary>Semana de ${curta(x.id)}</summary><p>${esc(x.bem)}</p><p>${esc(x.ajustar)}</p><p>${esc(x.proxima)}</p></details>`).join('')}` : ''}</aside>
      <form class="pautado campos" data-f="revisao" data-id="${s}"><label>O que funcionou<textarea name="bem" rows="4">${esc(r.bem)}</textarea></label><label>O que atrapalhou<textarea name="ajustar" rows="4">${esc(r.ajustar)}</textarea></label><label>Foco da próxima semana<textarea name="proxima" rows="3">${esc(r.proxima)}</textarea></label><button class="bt cheio">Guardar revisão</button></form></div>`;
  },
  assistentes() {
    const s = Salas.LISTA.find(x => x.id === estado.sala) || Salas.LISTA[0], i = Salas.LISTA.indexOf(s);
    return `<header class="titulo-a"><p class="sobre">Os escritórios · ${{ dia: 'agora é dia', tarde: 'fim de tarde', noite: 'agora é noite' }[Salas.horaDoDia()]}</p><h1>${s.sala}</h1></header>
      <div class="casa"><nav class="portas" aria-label="Escritórios">${Salas.LISTA.map((x, n) => `<button data-a="sala" data-v="${x.id}" aria-pressed="${x === s}"><i>${String(n + 1).padStart(2, '0')}</i><b>${x.sala}</b><small>${x.nome}</small></button>`).join('')}</nav>
      <div class="cenario"><div class="palco" id="palco"><div class="pontos">${s.atalhos.map(([n, r], k) => `<a class="ponto" data-k="${k}" href="#${r}">${n}</a>`).join('')}</div><div class="lentes">${bt('zoom', '+', 'data-v="0.88" aria-label="Aproximar"', 'redondo')}${bt('zoom', '−', 'data-v="1.14" aria-label="Afastar"', 'redondo')}</div><p class="dica">arraste para girar</p></div>
      <article class="ficha"><p class="ficha-n">${String(i + 1).padStart(2, '0')}</p><div><p class="sobre">Quem trabalha aqui</p><h2>${s.nome}</h2><p>${s.faz}</p><p class="nota">A conversa com ela ainda não está ligada: depende da chave de inteligência artificial. Por enquanto, os objetos com etiqueta levam às áreas do seu planner.</p><p class="atalhos">${s.atalhos.map(([n, r]) => `<a class="bt fino" href="#${r}">${n}</a>`).join('')}</p></div></article></div></div>`;
  },
  ajustes() {
    const s = Nuvem.sessao;
    return `<header class="titulo-a"><p class="sobre">Ajustes</p><h1>Do meu <span class="mao">jeito</span></h1></header><div class="detalhe">
      <form class="papel campos" data-f="perfil"><h2>Perfil</h2><label>Como quer ser chamada<input name="nome" maxlength="40" value="${esc(pref().nome)}"></label><button class="bt cheio">Guardar</button></form>
      <section class="papel"><h2>Trazer o My Vision</h2><p>No My Vision, abra <b>Ajustes</b> e baixe uma cópia. Depois escolha o arquivo aqui. Nada é apagado, e importar duas vezes não duplica.</p><label class="bt arquivo">Escolher a cópia<input type="file" accept=".json,application/json" id="importa"></label><p id="importou" role="status">${esc(estado.importou || '')}</p></section>
      <section class="papel"><h2>Cópia de segurança</h2><p>Um arquivo com tudo, para guardar onde quiser.</p>${bt('baixar', 'Baixar cópia')}</section>
      <section class="papel"><h2>Conta</h2>${s ? `<p>Conectada como <b>${esc(s.email)}</b>.<br><small>${esc(Nuvem.estado)}</small></p>${bt('sincronizar', 'Sincronizar agora')} ${bt('sair', 'Sair')}` : Nuvem.ligada ? `<p>Você está usando sem conta. Os dados ficam só neste aparelho.</p>${bt('ir-login', 'Entrar ou criar conta', '', 'cheio')}` : '<p>A conta ainda não está ligada. Preencha o arquivo <code>config.js</code> (veja o LEIA-ME). Por enquanto, os dados ficam só neste aparelho.</p>'}</section>
      <section class="papel"><h2>Próximos capítulos</h2><p>O lago e os módulos de faculdade, carreira, conhecimento, pesquisa, projetos e audiovisual ainda não estão neste produto. A conversa com IA depende da conexão explicada no arquivo BOTS.md. Até lá, eles continuam no My Vision.</p></section></div>`;
  }
};
