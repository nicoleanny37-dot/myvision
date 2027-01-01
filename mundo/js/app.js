/* navegação, formulários e ações */
const NAV = [['predio', 'Meu escritório 3D', 'M4 21V5l8-3 8 3v16M2 21h20M9 21v-5h6v5M8 8h2M14 8h2M8 12h2M14 12h2'], ['central', 'Central de comando', 'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM5 19h14'], ['automacoes', 'Automações', 'M13 3L5 14h6l-1 7 9-12h-6z'], ['diario', 'Diário', 'M6 3h12v18H6zM6 7H4M6 12H4M6 17H4M10 8h5M10 12h5'], ['treino', 'Treino e bem-estar', 'M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10'], ['escritorio', 'Sala de convivência', 'M9 11a3 3 0 100-6 3 3 0 000 6M3 20c0-4 3-6 6-6s6 2 6 6M17 10a2.500 2.500 0 100-5 2.500 2.500 0 000 5M16 14c3 0 5 2 5 5'], ['roda', 'Roda da vida', 'M12 3a9 9 0 100 18 9 9 0 000-18M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400'], ['habitos', 'Hábitos', 'M12 3a9 9 0 100 18 9 9 0 000-18M8 12l3 3 5-6'], ['conquistas', 'Conquistas', 'M8 4h8v6a4 4 0 01-8 0zM8 6H5c0 3 1 4 3 4M16 6h3c0 3-1 4-3 4M12 14v4M8 20h8'], ['financas', 'Finanças', 'M4 7h15v12H4zM4 7l11-3v3M15 13h2'], ['capa', 'Início', 'M4 5h16v14H4zM4 10h16M10 10v9'], ['dia', 'Dia', 'M12 4v2M12 18v2M4 12h2M18 12h2M12 8a4 4 0 100 8 4 4 0 000-8'], ['semana', 'Semana', 'M4 6h16M4 12h16M4 18h10'], ['mes', 'Mês', 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4'], ['ano', 'Ano', 'M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3 2'], ['tarefas', 'Tarefas', 'M5 7l2 2 3-4M13 7h6M5 16l2 2 3-4M13 16h6'], ['metas', 'Metas e Vision', 'M12 3l2.4 6.2L21 12l-6.600 2.800L12 21l-2.400-6.200L3 12l6.600-2.800z'], ['leitura', 'Leitura', 'M12 6c-2-1.600-5-2-8-1.500v13c3-.5 6-.1 8 1.500 2-1.600 5-2 8-1.500v-13c-3-.5-6-.1-8 1.500zM12 6v13'], ['revisao', 'Revisão', 'M20 12a8 8 0 11-2.600-5.900M20 4v5h-5'], ['assistentes', 'Ambientes decorados', 'M5 21V9a7 7 0 0114 0v12M3 21h18M12 21v-7'], ['ajustes', 'Ajustes', 'M4 7h16M4 17h16M9 4v6M15 14v6']];
const GRUPOS = [['Início', ['capa', 'predio', 'central']], ['Organização', ['dia', 'semana', 'mes', 'ano', 'tarefas', 'revisao']], ['Meu desenvolvimento', ['metas', 'roda', 'habitos', 'treino', 'conquistas']], ['Minha vida', ['diario', 'financas', 'leitura']], ['Minha equipe', ['automacoes', 'escritorio', 'assistentes', 'ajustes']]];
const AGENDA = ['dia', 'semana', 'mes', 'ano', 'tarefas'];
const icone = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const app = $('#app'), folha = $('#folha');
let tela = 'capa', relogio, desfazer = null, telaAntes = '';

const atual = k => tela === k || (k === 'metas' && tela === 'meta');
const selo = k => { const n = k === 'tarefas' ? atrasadas().length : 0; return n ? `<em aria-label="${n} atrasadas">${n}</em>` : ''; };
const itemNav = ([k, n, d]) => `<a href="#${k}"${atual(k) ? ' aria-current="page"' : ''}>${icone(d)}<span>${n}</span>${selo(k)}</a>`;
const grupos = () => GRUPOS.map(([g, ks]) => `<p class="grupo">${g}</p>${ks.map(k => itemNav(NAV.find(x => x[0] === k))).join('')}`).join('');
const docaItem = (k, n, d, liga) => `<a href="#${k}"${liga ? ' aria-current="page"' : ''}>${icone(d)}<span>${n}</span></a>`;
function desenhar() {
  const foco = document.activeElement && document.activeElement.id;
  const y = scrollY, mudou = telaAntes !== tela; telaAntes = tela;
  const ic = k => NAV.find(x => x[0] === k)[2];
  app.innerHTML = `<aside class="lateral"><a class="logo" href="#capa" aria-label="My World 2027, ir para o início">My World<b>2027</b></a><button class="novo-l" data-a="criar">+ Novo</button><nav aria-label="Seções">${grupos()}</nav><div class="mini-lat"><p>${MESES[new Date().getMonth()]}</p>${miniMes(hoje().slice(0, 7))}</div></aside>
    <header class="topo"><a class="logo" href="#capa">My World <b>2027</b></a><span>${fmt(hoje(), { day: 'numeric', month: 'short' })}</span></header>
    <main tabindex="-1" class="t-${tela}${mudou ? ' entra' : ''}">${TELAS[tela]()}</main>
    <nav class="doca" aria-label="Atalhos">${docaItem('capa', 'Início', ic('capa'), tela === 'capa')}${docaItem('dia', 'Agenda', ic('mes'), AGENDA.includes(tela))}<button class="criar" data-a="criar" aria-label="Adicionar">+</button>${docaItem('leitura', 'Leitura', ic('leitura'), tela === 'leitura')}<button data-a="menu">${icone('M4 7h16M4 12h16M4 17h16')}<span>Índice</span></button></nav>`;
  if (foco === 'busca') { const b = $('#busca'); if (b) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); } }
  if (!mudou) scrollTo(0, y);
  else { const m = $('main'); setTimeout(() => m.classList.remove('entra'), 900); } /* não repetir a entrada ao girar o aparelho */
  if (tela === 'assistentes') montarPalco();
  if (tela === 'escritorio') Vivo.montarPalco('escritorio');
  if (tela === 'predio') { if (Sede.ativa()) Sede.montar(); else Vivo.montarPalco('predio'); }
  Enfeites.decorar(tela); Bots.rolar();
  if (tela === 'capa') revelarCapa();
  if (mudou) Vida.revelar();
}

/* ---------- 3D: um palco só, que acompanha a tela ---------- */
let canvas3d = null, palco3d = null, salaNoPalco = '', quadro = 0;
function montarPalco() {
  const caixa = $('#palco'); if (!caixa) return;
  if (!canvas3d) {
    canvas3d = document.createElement('canvas'); canvas3d.setAttribute('aria-label', 'Escritório em três dimensões');
    palco3d = Tres.palco(canvas3d, { calmo: matchMedia('(prefers-reduced-motion: reduce)').matches });
    let x = null, yy = 0;
    canvas3d.addEventListener('pointerdown', e => { x = e.clientX; yy = e.clientY; canvas3d.setPointerCapture(e.pointerId); });
    canvas3d.addEventListener('pointermove', e => { if (x === null || !palco3d) return; palco3d.girar(e.clientX - x, e.pointerType === 'mouse' ? e.clientY - yy : 0); x = e.clientX; yy = e.clientY; });
    ['pointerup', 'pointercancel'].forEach(t => canvas3d.addEventListener(t, () => { x = null; }));
  }
  if (!palco3d) { caixa.insertAdjacentHTML('afterbegin', '<p class="sem3d">Este navegador não conseguiu abrir o 3D. Os atalhos abaixo continuam funcionando.</p>'); $('.pontos', caixa).hidden = true; return; }
  caixa.prepend(canvas3d);
  const chave = estado.sala + Salas.horaDoDia();
  if (chave !== salaNoPalco) { palco3d.carregar(Salas.cena(estado.sala)); salaNoPalco = chave; }
  cancelAnimationFrame(quadro);
  const s = Salas.LISTA.find(x => x.id === estado.sala) || Salas.LISTA[0];
  const passo = t => {
    if (!canvas3d.isConnected) return;
    palco3d.pintar(t);
    $$('.ponto').forEach(a => { const p = palco3d.projetar(s.atalhos[a.dataset.k][2]); if (p) { a.style.left = Math.max(4, Math.min(96, p[0])) + '%'; a.style.top = Math.max(6, Math.min(94, p[1])) + '%'; a.classList.add('vivo'); } });
    quadro = requestAnimationFrame(passo);
  };
  passo(performance.now());
}
function revelarCapa() {
  if (fotoCapa !== null) return;
  fotoCapa = '';
  setTimeout(() => { try { fotoCapa = Tres.foto(Salas.capa(), 900, 600); } catch (e) { fotoCapa = ''; } const f = $('.foto-capa'); if (f && fotoCapa) f.insertAdjacentHTML('afterbegin', `<img src="${fotoCapa}" alt="Livros com laço de cetim, café, cerejas e flores secas">`); }, 30);
}
function aviso(texto, voltar) {
  const a = $('#aviso'); desfazer = voltar || null;
  a.innerHTML = `<span>${esc(texto)}</span>${voltar ? '<button data-a="desfazer">Desfazer</button>' : ''}`;
  a.hidden = false; clearTimeout(relogio); relogio = setTimeout(() => { a.hidden = true; }, voltar ? 9000 : 4000);
}
const salvar = (c, v) => { const r = Dados.salvar(c, v); if (!r) aviso(Dados.erro); return r; };

/* ---------- folha de edição ---------- */
const op = (v, n, atual) => `<option value="${v}"${String(v) === String(atual) ? ' selected' : ''}>${n}</option>`;
const campo = (rot, html) => `<label>${rot}${html}</label>`;
function abrirFolha(titulo, corpo) { folha.classList.remove('gaveta'); folha.innerHTML = `<div class="folha-t"><h2>${titulo}</h2><button class="bt redondo" data-a="fechar" aria-label="Fechar">✕</button></div>${corpo}`; if (!folha.open) folha.showModal(); }
function formulario(c, id, ini = {}) {
  const novo = !id, dia = ini.dia || '';
  const base = { tarefa: { titulo: '', data: dia || hoje(), hora: '', prioridade: 2, repete: 'nao', meta: ini.meta || '', notas: '', subtarefas: [], feito: false, historico: [] },
    evento: { titulo: '', data: dia || hoje(), inicio: '', fim: '', local: '', repete: 'nao', ate: '', categoria: '', excecoes: [], lembrete: '' },
    meta: { nome: '', descricao: '', chegada: '', acoes: '', categoria: CATEGORIAS[0], prazo: '2027-12-31', status: 'ativa', imagem: '', etapas: [], historico: [] } }[c];
  const v = novo ? base : { ...base, ...Dados.um(c, id) };
  let h = '';
  if (c === 'tarefa') h = campo('O que fazer', `<input name="titulo" required maxlength="160" value="${esc(v.titulo)}">`) +
    `<div class="duas">${campo('Dia', `<input type="date" name="data" value="${v.data}">`)}${campo('Hora', `<input type="time" name="hora" value="${v.hora}">`)}${campo('Prioridade', `<select name="prioridade">${op(1, 'Alta', v.prioridade)}${op(2, 'Média', v.prioridade)}${op(3, 'Baixa', v.prioridade)}</select>`)}${campo('Repetir', `<select name="repete">${Object.entries(REPETE).map(([k, n]) => op(k, n, v.repete)).join('')}</select>`)}</div>` +
    campo('Categoria', `<select name="categoria">${op('', 'Automática', v.categoria || '')}${Object.keys(COR).map(k => op(k, k, v.categoria)).join('')}</select>`) +
    campo('Meta ligada', `<select name="meta">${op('', 'Nenhuma', v.meta)}${Dados.todos('meta').map(m => op(m.id, esc(m.nome), v.meta)).join('')}</select>`) +
    campo('Subtarefas, uma por linha', `<textarea name="subs" rows="3">${esc(v.subtarefas.map(s => s.t).join('\n'))}</textarea>`) +
    (v.subtarefas.length ? `<fieldset><legend>Concluídas</legend>${v.subtarefas.map((s, i) => `<label class="caixa"><input type="checkbox" name="ok${i}"${s.ok ? ' checked' : ''}> ${esc(s.t)}</label>`).join('')}</fieldset>` : '') +
    campo('Notas', `<textarea name="notas" rows="2">${esc(v.notas)}</textarea>`) +
    (v.historico && v.historico.length ? `<details><summary>Histórico</summary><ul class="simples">${v.historico.slice(-8).reverse().map(x => `<li><time>${curta(x.em)}</time> ${esc(x.o)}</li>`).join('')}</ul></details>` : '');
  if (c === 'evento') h = campo('Compromisso', `<input name="titulo" required maxlength="160" value="${esc(v.titulo)}">`) +
    `<div class="duas">${campo('Dia', `<input type="date" name="data" required value="${v.data}">`)}${campo('Repetir', `<select name="repete">${Object.entries(REPETE).map(([k, n]) => op(k, n, v.repete)).join('')}</select>`)}${campo('Começa', `<input type="time" name="inicio" value="${v.inicio}">`)}${campo('Termina', `<input type="time" name="fim" value="${v.fim}">`)}${campo('Repetir até', `<input type="date" name="ate" value="${v.ate || ''}">`)}${campo('Lembrar antes', `<select name="lembrete">${op('', 'Não', v.lembrete)}${op(10, '10 minutos', v.lembrete)}${op(30, '30 minutos', v.lembrete)}${op(60, '1 hora', v.lembrete)}</select>`)}</div>` +
    `<div class="duas">${campo('Local', `<input name="local" value="${esc(v.local)}">`)}${campo('Categoria', `<select name="categoria">${op('', 'Automática', v.categoria)}${Object.keys(COR).map(k => op(k, k, v.categoria)).join('')}${v.categoria && !COR[v.categoria] ? op(esc(v.categoria), esc(v.categoria), v.categoria) : ''}</select>`)}</div>` +
    (v.dias && v.dias.length ? `<fieldset><legend>Dias da semana</legend><div class="semanal">${DIAS.map((n, i) => `<label class="caixa"><input type="checkbox" name="d${i}"${v.dias.includes(i) ? ' checked' : ''}> ${n}</label>`).join('')}</div></fieldset>` : '') +
    (!novo && v.repete !== 'nao' && ini.dia ? `<button type="button" class="bt" data-a="pular" data-id="${id}" data-dia="${ini.dia}">Cancelar só o dia ${curta(ini.dia)}</button>` : '');
  if (c === 'meta') h = campo('Nome da meta', `<input name="nome" required maxlength="120" value="${esc(v.nome)}">`) +
    `<div class="duas">${campo('Categoria', `<select name="categoria">${CATEGORIAS.map(x => op(x, x, v.categoria)).join('')}</select>`)}${campo('Prazo', `<input type="date" name="prazo" value="${v.prazo}">`)}${campo('Status', `<select name="status">${op('ativa', 'Ativa', v.status)}${op('pausada', 'Pausada', v.status)}${op('concluida', 'Alcançada', v.status)}</select>`)}${campo('Imagem', '<input type="file" name="foto" accept="image/*">')}</div>` +
    campo('Por que isso importa', `<textarea name="descricao" rows="2">${esc(v.descricao)}</textarea>`) + campo('Saberei que cheguei quando', `<input name="chegada" value="${esc(v.chegada)}">`) + campo('Ações práticas', `<textarea name="acoes" rows="2">${esc(v.acoes)}</textarea>`);
  const nome = { tarefa: 'tarefa', evento: 'compromisso', meta: 'meta' }[c];
  abrirFolha((novo ? 'Nova ' : 'Editar ').replace('Nova ', c === 'evento' ? 'Novo ' : 'Nova ') + nome,
    `<form class="campos" data-f="${c}" data-id="${id || ''}">${h}<div class="rodape">${novo ? '' : `<button type="button" class="bt perigo" data-a="apagar" data-c="${c}" data-id="${id}">Apagar</button>`}<button class="bt cheio">Salvar</button></div></form>`);
}
const reduzir = arquivo => new Promise((ok, erro) => {
  const url = URL.createObjectURL(arquivo), img = new Image();
  img.onload = () => { const f = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * f); c.height = Math.round(img.height * f); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .76)); };
  img.onerror = () => erro(new Error('Não consegui abrir essa imagem. Tente JPG ou PNG.'));
  img.src = url;
});

async function enviar(form) {
  const f = form.dataset.f, id = form.dataset.id, v = Object.fromEntries(new FormData(form));
  const limpo = k => String(v[k] || '').trim();
  if (f === 'login') return;
  if (f === 'perfil') { salvar('pref', { ...pref(), nome: limpo('nome') }); aviso('Guardado'); }
  else if (f === 'revisao') { salvar('revisao', { id, bem: limpo('bem'), ajustar: limpo('ajustar'), proxima: limpo('proxima') }); aviso('Revisão guardada'); }
  else if (f === 'etapa') { const m = { ...Dados.um('meta', id) }; if (!limpo('texto')) return; m.etapas = [...m.etapas, { id: novoId(), texto: limpo('texto'), prazo: v.prazo, feito: false }]; m.historico = [...(m.historico || []), { em: hoje(), o: 'Etapa criada: ' + limpo('texto') }]; salvar('meta', m); }
  else if (f === 'tarefa') {
    if (!limpo('titulo')) return;
    const a = id ? Dados.um('tarefa', id) : { feito: false, historico: [], subtarefas: [] };
    const antigas = a.subtarefas || [];
    const subs = limpo('subs').split('\n').map(s => s.trim()).filter(Boolean).map(t => { const i = antigas.findIndex(x => x.t === t); return { id: i < 0 ? novoId() : antigas[i].id, t, ok: i < 0 ? false : !!v['ok' + i] }; });
    const hist = [...(a.historico || [])];
    if (id && a.data !== v.data) hist.push({ em: hoje(), o: 'Reagendada de ' + (a.data ? curta(a.data) : 'sem dia') + ' para ' + (v.data ? curta(v.data) : 'sem dia') });
    if (!id) hist.push({ em: hoje(), o: 'Criada' });
    if (!salvar('tarefa', { ...a, id: id || undefined, titulo: limpo('titulo'), data: v.data, hora: v.hora, prioridade: Number(v.prioridade), repete: v.data ? v.repete : 'nao', meta: v.meta, categoria: v.categoria, notas: limpo('notas'), subtarefas: subs, historico: hist })) return;
  } else if (f === 'evento') {
    if (!limpo('titulo') || !v.data) return;
    if (v.fim && v.inicio && v.fim <= v.inicio) { aviso('O fim precisa ser depois do começo.'); return; }
    const a = id ? Dados.um('evento', id) : { excecoes: [] };
    const dias = a.dias && a.dias.length ? DIAS.map((_, i) => v['d' + i] ? i : -1).filter(i => i >= 0) : [];
    if (!salvar('evento', { ...a, id: id || undefined, titulo: limpo('titulo'), data: v.data, inicio: v.inicio, fim: v.fim, ate: v.ate, repete: v.repete, dias, local: limpo('local'), categoria: limpo('categoria'), lembrete: v.lembrete })) return;
    if (v.lembrete && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  } else if (f === 'meta') {
    if (!limpo('nome')) return;
    const a = id ? Dados.um('meta', id) : { etapas: [], historico: [], imagem: '' };
    let imagem = a.imagem || '';
    if (v.foto && v.foto.size) { try { imagem = await reduzir(v.foto); } catch (e) { aviso(e.message); return; } }
    const hist = [...(a.historico || [])];
    if (!id) hist.push({ em: hoje(), o: 'Meta criada' }); else if (a.status !== v.status) hist.push({ em: hoje(), o: 'Status: ' + v.status.replace('concluida', 'alcançada') });
    const r = salvar('meta', { ...a, id: id || undefined, nome: limpo('nome'), categoria: v.categoria, prazo: v.prazo, status: v.status, imagem, descricao: limpo('descricao'), chegada: limpo('chegada'), acoes: limpo('acoes'), historico: hist });
    if (!r) return;
    if (!id) { estado.meta = r.id; location.hash = 'meta'; }
  }
  folha.close(); desenhar();
}

function concluir(id) {
  const t = { ...Dados.um('tarefa', id) }; const antes = { ...t };
  t.feito = !t.feito; t.feitoEm = t.feito ? hoje() : '';
  t.historico = [...(t.historico || []), { em: hoje(), o: t.feito ? 'Concluída' : 'Reaberta' }];
  let copia = null;
  if (t.feito && t.repete !== 'nao' && t.data && !t.gerou) {
    copia = salvar('tarefa', { ...antes, id: undefined, feito: false, feitoEm: '', gerou: '', data: proxima(t.data, t.repete), subtarefas: (t.subtarefas || []).map(s => ({ ...s, ok: false })), historico: [{ em: hoje(), o: 'Criada pela repetição' }] });
    if (copia) t.gerou = copia.id;
  }
  salvar('tarefa', t);
  if (t.feito) aviso(copia ? 'Concluída. A próxima ficou para ' + curta(copia.data) : 'Concluída');
}

const ACOES = {
  ...Leitura.acoes,
  ...Vida.acoes,
  ...Vivo.acoes,
  ...Treino.acoes,
  ...Planta.acoes, ...Sede.acoes, ...Central.acoes,
  ...Diario.acoes,
  ...Bots.acoes,
  ir: b => { location.hash = b.dataset.v; },
  novo: b => formulario(b.dataset.c, null, { dia: b.dataset.dia, meta: b.dataset.meta }),
  editar: b => formulario(b.dataset.c, b.dataset.id, { dia: b.dataset.dia }),
  criar: () => abrirFolha('Adicionar', `<div class="escolhas">${[['tarefa', 'Tarefa'], ['evento', 'Compromisso'], ['meta', 'Meta']].map(([c, n]) => `<button class="bt" data-a="novo" data-c="${c}"${tela === 'dia' ? ` data-dia="${estado.dia}"` : ''}>${n}</button>`).join('')}</div>`),
  menu: () => { abrirFolha('My World', `<input type="search" id="busca-menu" placeholder="Buscar uma seção" aria-label="Buscar uma seção"><nav class="indice">${grupos()}</nav>`); folha.classList.add('gaveta'); },
  escolhe: b => { estado.dia = b.dataset.dia; desenhar(); if (innerWidth < 900) $('.do-dia').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); },
  cat: b => { const k = b.dataset.v, o = estado.ocultas; estado.ocultas = o.includes(k) ? o.filter(x => x !== k) : [...o, k]; Dados.marca('ocultas', JSON.stringify(estado.ocultas)); desenhar(); },
  ano: b => { estado.ano += Number(b.dataset.v); desenhar(); },
  sala: b => { estado.sala = b.dataset.v; desenhar(); if (innerWidth < 900) $('.cenario').scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  zoom: b => { if (palco3d) palco3d.zoom(Number(b.dataset.v)); },
  fechar: () => folha.close(),
  feito: b => { concluir(b.dataset.id); if (tela === 'escritorio' || tela === 'predio') Vivo.atualizar(); else desenhar(); },
  adiar: b => { const t = { ...Dados.um('tarefa', b.dataset.id) }, antes = { ...t }; const para = soma(hoje(), 1); t.historico = [...(t.historico || []), { em: hoje(), o: 'Adiada para ' + curta(para) }]; t.data = para; salvar('tarefa', t); desenhar(); aviso('Passou para amanhã', () => salvar('tarefa', antes)); },
  apagar: b => { const { c, id } = b.dataset; Dados.apagar(c, id); folha.close(); if (c === 'meta') location.hash = 'metas'; desenhar(); aviso('Apagado', () => Dados.restaurar(c, id)); },
  pular: b => { const e = { ...Dados.um('evento', b.dataset.id) }; e.excecoes = [...(e.excecoes || []), b.dataset.dia]; salvar('evento', e); folha.close(); desenhar(); aviso('Dia cancelado', () => salvar('evento', { ...e, excecoes: e.excecoes.filter(d => d !== b.dataset.dia) })); },
  desfazer: () => { $('#aviso').hidden = true; if (desfazer) desfazer(); desfazer = null; desenhar(); },
  meta: b => { estado.meta = b.dataset.id; if (tela === 'meta') desenhar(); else location.hash = 'meta'; },
  etapa: b => { const m = { ...Dados.um('meta', b.dataset.id) }; m.etapas = m.etapas.map(e => e.id === b.dataset.v ? { ...e, feito: !e.feito, feitoEm: e.feito ? '' : hoje() } : e); const e = m.etapas.find(x => x.id === b.dataset.v); m.historico = [...(m.historico || []), { em: hoje(), o: (e.feito ? 'Etapa concluída: ' : 'Etapa reaberta: ') + e.texto }]; salvar('meta', m); desenhar(); },
  'etapa-tirar': b => { const m = { ...Dados.um('meta', b.dataset.id) }, antes = m.etapas; m.etapas = antes.filter(e => e.id !== b.dataset.v); salvar('meta', m); desenhar(); aviso('Etapa apagada', () => salvar('meta', { ...Dados.um('meta', m.id), etapas: antes })); },
  dia: b => { estado.dia = b.dataset.dia; if (tela === 'dia') desenhar(); else location.hash = 'dia'; },
  anda: b => { estado.dia = soma(estado.dia, Number(b.dataset.v)); desenhar(); },
  'ir-hoje': () => { estado.dia = hoje(); desenhar(); },
  mes: b => { const d = data(estado.mes + '-01'); d.setMonth(d.getMonth() + Number(b.dataset.v)); estado.mes = iso(d).slice(0, 7); desenhar(); },
  'ver-mes': b => { estado.mes = b.dataset.v; location.hash = 'mes'; },
  atrasadas: () => { estado.filtro = 'atrasadas'; location.hash = 'tarefas'; },
  filtro: b => { estado.filtro = b.dataset.v; desenhar(); },
  mural: () => { estado.mural = !estado.mural; desenhar(); },
  'capa-edita': () => { estado.editaCapa = !estado.editaCapa; desenhar(); },
  sobe: b => { const o = ordemBlocos(), i = o.indexOf(b.dataset.v); if (i > 0) [o[i - 1], o[i]] = [o[i], o[i - 1]]; salvar('pref', { ...pref(), ordem: o }); desenhar(); },
  esconde: b => { const p = pref(), f = p.fora || [], k = b.dataset.v; salvar('pref', { ...p, fora: f.includes(k) ? f.filter(x => x !== k) : [...f, k] }); desenhar(); },
  baixar: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Dados.copia()], { type: 'application/json' })); a.download = 'planner-2027-copia-' + hoje() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
  sincronizar: () => Nuvem.sincronizar(() => tela === 'ajustes' && desenhar()),
  sair: () => { Nuvem.sair(); Dados.abrir('local'); telaLogin(); },
  'ir-login': () => telaLogin(),
  'sem-conta': () => { localStorage.setItem('planner2027-semconta', '1'); Dados.abrir('local'); iniciar(); }
};

/* ---------- login ---------- */
function telaLogin(msg = '') {
  folha.close();
  app.innerHTML = `<div class="entrada"><div class="entrada-capa"><p class="script">o meu</p><h1>My World<br><em>2027</em></h1></div>
    <form class="campos" data-f="login"><label>E-mail<input type="email" name="email" required autocomplete="email"></label><label>Senha<input type="password" name="senha" required minlength="6" autocomplete="current-password"></label>
    <p class="alerta" role="alert"${msg ? '' : ' hidden'}>${esc(msg)}</p><button class="bt cheio" value="entrar">Entrar</button><button class="bt" value="criar">Criar conta</button>
    <button type="button" class="elo" data-a="sem-conta">Usar sem conta, só neste aparelho</button></form></div>`;
}
async function login(form, criar) {
  const v = Object.fromEntries(new FormData(form)), erro = $('.alerta', form), botoes = $$('button', form);
  const mostra = t => { erro.textContent = t; erro.hidden = false; };
  botoes.forEach(b => b.disabled = true); erro.hidden = true;
  try {
    if (criar) { if (!await Nuvem.criar(v.email, v.senha)) { mostra('Conta criada. Confirme o e-mail que enviamos e depois toque em Entrar.'); return; } }
    else await Nuvem.entrar(v.email, v.senha);
    localStorage.removeItem('planner2027-semconta'); iniciar();
  } catch (e) { mostra(e.message); }
  finally { botoes.forEach(b => b.disabled = false); }
}

document.addEventListener('click', e => {
  const link = e.target.closest('#folha a[href^="#"]'); if (link) folha.close();
  const b = e.target.closest('[data-a]'); if (b && ACOES[b.dataset.a]) ACOES[b.dataset.a](b);
});
document.addEventListener('submit', e => {
  const l = e.target.closest('[data-lt]'); if (l) { e.preventDefault(); Leitura.enviar(l); return; }
  const vt = e.target.closest('[data-vt]'); if (vt) { e.preventDefault(); Treino.enviar(vt); return; }
  const vv = e.target.closest('[data-vv]'); if (vv) { e.preventDefault(); Vivo.enviar(vv); return; }
  const vb = e.target.closest('[data-vb]'); if (vb) { e.preventDefault(); Bots.enviar(vb); return; }
  const vc = e.target.closest('[data-vc]'); if (vc) { e.preventDefault(); Central.enviar(vc); return; }
  const vd = e.target.closest('[data-vd]'); if (vd) { e.preventDefault(); Diario.enviar(vd); return; }
  const vf = e.target.closest('[data-vf]'); if (vf) { e.preventDefault(); Vida.enviar(vf); return; }
  const f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault();
  if (f.dataset.f === 'login') login(f, e.submitter && e.submitter.value === 'criar'); else enviar(f);
});
document.addEventListener('input', e => {
  Vida.controle(e);
  if (e.target.id === 'busca-menu') { const q = e.target.value.trim().toLowerCase(); $$('.indice a', folha).forEach(a => { a.hidden = !!q && !a.textContent.toLowerCase().includes(q); }); $$('.indice .grupo', folha).forEach(g => { g.hidden = !!q; }); }
});
document.addEventListener('input', e => { if (e.target.id === 'busca') { estado.busca = e.target.value; desenhar(); } });
document.addEventListener('change', async e => {
  if (e.target.dataset.nota) { const id = e.target.dataset.nota; salvar('nota', { id, texto: e.target.value }); }
  if (e.target.id === 'cat') { estado.cat = e.target.value; desenhar(); }
  if (e.target.id === 'importa' && e.target.files[0]) {
    try { estado.importou = Dados.importar(await e.target.files[0].text()); Leitura.migrar(); Vida.migrar(); } catch (er) { estado.importou = er.message; }
    desenhar(); sincroniza();
  }
});
const rota = () => { const h = location.hash.slice(1); tela = TELAS[h] ? h : 'capa'; };
addEventListener('hashchange', () => { if (!$('.entrada')) { rota(); desenhar(); scrollTo(0, 0); } });

/* lembretes: só com o site aberto */
const lembrados = new Set();
function lembrar() {
  const agora = new Date(), min = agora.getHours() * 60 + agora.getMinutes();
  eventosDe(hoje()).forEach(e => {
    if (!e.lembrete || !e.inicio) return;
    const [h, m] = e.inicio.split(':').map(Number), falta = h * 60 + m - min, k = e.id + hoje();
    if (falta >= 0 && falta <= Number(e.lembrete) && !lembrados.has(k)) {
      lembrados.add(k); const t = e.titulo + ' às ' + e.inicio; aviso('Lembrete: ' + t);
      if ('Notification' in window && Notification.permission === 'granted') try { new Notification('My World 2027', { body: t }); } catch (er) {}
    }
  });
}
let espera;
const sincroniza = () => Nuvem.sincronizar(() => { if (!folha.open && !$('.entrada') && tela === 'ajustes') desenhar(); });
Dados.aoMudar(() => { clearTimeout(espera); espera = setTimeout(sincroniza, 1200); });
addEventListener('online', sincroniza);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sincroniza().then(() => { if (!folha.open && !$('.entrada') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) desenhar(); }); });

async function iniciar() {
  if (Nuvem.ligada && !Nuvem.sessao && !localStorage.getItem('planner2027-semconta')) return telaLogin();
  Dados.abrir(Nuvem.sessao ? Nuvem.sessao.id : 'local');
  try { estado.ocultas = JSON.parse(Dados.marca('ocultas')) || []; } catch (e) { estado.ocultas = []; }
  Leitura.migrar(); Vida.migrar(); rota(); desenhar(); Central.iniciar();
  if (Nuvem.sessao) {
    await sincroniza();
    if (!Nuvem.sessao) return telaLogin(Nuvem.estado);
    if (Dados.temLocal() && !Dados.marca('local-trazido')) { Dados.trazerLocal(); Dados.marca('local-trazido', '1'); sincroniza(); }
    Leitura.migrar(); Vida.migrar(); desenhar();
  }
  lembrar();
}
setInterval(() => { if (!$('.entrada')) lembrar(); }, 30000);
Vida.blocos();
Vida.entrada();
iniciar();
