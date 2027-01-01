/* leitura: diário de páginas, estante de lombadas, trechos e o ano em fios */
const Leitura = (() => {
  const est = { aba: 'diario', mes: hoje().slice(0, 7), exemplo: false };
  const CORES = ['#5c0a14', '#8a1226', '#d8506e', '#c98b86', '#4d5a40', '#3b2a2e', '#b58c4a', '#7a6a64'];
  const TIPOS_T = ['Citação', 'Trecho favorito', 'Reflexão', 'Personagem', 'Impressão'];
  const STATUS = { lendo: 'Lendo', quero: 'Quero ler', lido: 'Lido' };
  const cor = c => CORES.includes(c) ? c : CORES[0];
  const num = v => Math.max(0, Math.floor(Number(v)) || 0);

  /* ---------- exemplo: só para ver o desenho, nunca é gravado ---------- */
  let demo = null;
  function exemplo() {
    if (demo) return demo;
    const b = (id, titulo, autor, paginas, pagina, status, c, extra = {}) => ({ id, titulo, autor, paginas, pagina, status, cor: c, ...extra });
    const livros = [b('x1', 'Jane Eyre', 'Charlotte Brontë', 532, 532, 'lido', CORES[2], { fav: true }), b('x2', 'Dom Casmurro', 'Machado de Assis', 256, 256, 'lido', CORES[0]), b('x3', 'Orgulho e Preconceito', 'Jane Austen', 424, 276, 'lendo', CORES[1]), b('x4', 'O Morro dos Ventos Uivantes', 'Emily Brontë', 416, 0, 'quero', CORES[4]), b('x5', 'Memórias Póstumas', 'Machado de Assis', 240, 0, 'quero', CORES[6])];
    const leituras = [];
    for (let i = 74; i >= 0; i--) {
      if (i % 9 === 4 || i % 13 === 7 || (i > 20 && i < 24)) continue;
      const data = soma(hoje(), -i), livro = i > 42 ? 'x1' : i > 18 ? 'x2' : 'x3';
      leituras.push({ id: data + '_' + livro, data, livro, paginas: 8 + (i * 37) % 52 });
    }
    return demo = { livro: livros, leitura: leituras, trecho: [{ id: 't1', livro: 'x1', tipo: 'Citação', texto: 'Não sou um pássaro; e nenhuma rede me prende.', pagina: 293, data: soma(hoje(), -50) }, { id: 't2', livro: 'x3', tipo: 'Impressão', texto: 'Exemplo de anotação: o que este capítulo me fez pensar.', pagina: 180, data: soma(hoje(), -2) }] };
  }
  const todos = c => est.exemplo ? exemplo()[c] : Dados.todos(c);
  const livro = id => todos('livro').find(l => l.id === id);
  const porDia = () => { const m = {}; todos('leitura').forEach(x => { if (livro(x.livro)) m[x.data] = (m[x.data] || 0) + num(x.paginas); }); return m; };
  function sequencias(dias) {
    let atual = 0, d = dias[hoje()] ? hoje() : soma(hoje(), -1); while (dias[d]) { atual++; d = soma(d, -1); }
    let melhor = 0, n = 0, ant = '', de = '', ate = '', ini = '';
    Object.keys(dias).filter(k => dias[k]).sort().forEach(k => { if (ant && soma(ant, 1) === k) n++; else { n = 1; ini = k; } ant = k; if (n > melhor) { melhor = n; de = ini; ate = k; } });
    return { atual, melhor, de, ate };
  }

  /* ---------- pedaços ---------- */
  const lombada = (l, w, h, extra = '') => `<button class="lombada" data-a="lt-livro" data-id="${l.id}" style="--c:${cor(l.cor)};--w:${w}px;--h:${h}px" title="${esc(l.titulo)}"><span>${l.status === 'lido' ? '★ ' : ''}${esc(l.titulo)}</span>${extra}</button>`;
  const altura = l => 132 + [...l.id].reduce((s, c) => s + c.charCodeAt(0), 0) % 38;
  const capinha = l => `<span class="capinha" style="--c:${cor(l.cor)}"><i>${esc(l.titulo)}</i><small>${esc(l.autor || '')}</small></span>`;

  function painelSeq(dias) {
    const s = sequencias(dias), atual = todos('livro').find(l => l.status === 'lendo');
    const ult = Array.from({ length: 15 }, (_, i) => soma(hoje(), i - 14)), max = Math.max(1, ...ult.map(d => dias[d] || 0));
    const pct = atual && atual.paginas ? Math.min(100, Math.round(100 * atual.pagina / atual.paginas)) : 0;
    const hojeP = atual ? todos('leitura').filter(x => x.livro === atual.id && x.data === hoje()).reduce((a, x) => a + x.paginas, 0) : 0;
    return `<section class="seq"><p class="sobre">Sua sequência</p>
      <p class="seq-n"><b>${s.atual}</b><span>${s.atual === 1 ? 'dia seguido' : 'dias seguidos'}</span></p>
      <p class="seq-s">${dias[hoje()] ? 'Você leu hoje ✦' : s.atual ? 'Leia hoje para manter o fio.' : 'A primeira página começa o fio.'}</p>
      ${atual ? `<div class="agora">${capinha(atual)}<div><p class="sobre">Lendo agora</p><b>${esc(atual.titulo)}</b><small>${esc(atual.autor || '')}</small>${atual.paginas ? `<span class="fio-prog"><i style="width:${pct}%"></i></span><small>p. ${atual.pagina} de ${atual.paginas} · ${pct}%${hojeP ? ' · +' + hojeP + ' hoje' : ''}</small>` : `<small>p. ${atual.pagina}</small>`}</div></div>` : ''}
      <div class="quinze" role="img" aria-label="Páginas nos últimos 15 dias">${ult.map(d => `<span class="${d === hoje() ? 'hj' : ''}"><i style="height:${dias[d] ? 14 + Math.round(52 * dias[d] / max) : 3}px"></i><small>${DIAS[data(d).getDay()][0]}</small></span>`).join('')}</div>
      <p class="seq-m"><span>Melhor sequência</span> ${plural(s.melhor, 'dia', 'dias')}${s.melhor > 1 ? ` · ${curta(s.de)} a ${curta(s.ate)}` : ''}</p></section>`;
  }

  function diario() {
    const dias = porDia(), [a, m] = est.mes.split('-').map(Number), n = new Date(a, m, 0).getDate(), v = (new Date(a, m - 1, 1).getDay() + 6) % 7;
    const datas = Array.from({ length: n }, (_, i) => est.mes + '-' + String(i + 1).padStart(2, '0'));
    const max = Math.max(1, ...datas.map(d => dias[d] || 0)), total = datas.reduce((s, d) => s + (dias[d] || 0), 0), lidos = datas.filter(d => dias[d]).length;
    const doMes = {}; todos('leitura').forEach(x => { if (x.data.startsWith(est.mes) && livro(x.livro)) doMes[x.livro] = (doMes[x.livro] || 0) + x.paginas; });
    const ids = Object.keys(doMes), fim = todos('livro').filter(l => l.status === 'lido' && (l.fim || '').startsWith(est.mes)).length;
    const tr = todos('trecho').filter(t => livro(t.livro)), frase = tr.length ? tr[data(hoje()).getDate() % tr.length] : null;
    return `<div class="lt-diario">
      <section class="papel lt-mes">
        <div class="mes-nav"><button class="bt redondo" data-a="lt-mes" data-v="-1" aria-label="Mês anterior">‹</button><h2>${MESES[m - 1]} <em>${a}</em></h2><button class="bt redondo" data-a="lt-mes" data-v="1" aria-label="Próximo mês">›</button></div>
        <div class="calor">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(x => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(v)}${datas.map((d, i) => { const p = dias[d] || 0, liga = p && i + 1 < n && dias[datas[i + 1]] && (v + i) % 7 !== 6; return `<button data-a="lt-dia" data-dia="${d}" class="n${p ? Math.ceil(p / max * 4) : 0}${d === hoje() ? ' hj' : ''}${liga ? ' liga' : ''}" aria-label="${curta(d)}: ${plural(p, 'página', 'páginas')}"${d > hoje() ? ' disabled' : ''}><b>${i + 1}</b><small>${p || ''}</small></button>`; }).join('')}</div>
        <p class="escala"><i class="n1"></i><i class="n2"></i><i class="n3"></i><i class="n4"></i> mais cor, mais páginas, na sua própria escala</p>
      </section>
      ${painelSeq(dias)}
      <section class="lt-numeros"><div><b>${total}</b><span>páginas no mês</span></div><div><b>${lidos}</b><span>${lidos === 1 ? 'dia de leitura' : 'dias de leitura'}</span></div><div><b>${lidos ? Math.round(total / lidos) : 0}</b><span>páginas por dia lido</span></div><div><b>${fim}</b><span>${fim === 1 ? 'livro terminado' : 'livros terminados'}</span></div></section>
      <section class="lt-prateleira"><p class="sobre">Estante de ${MESES[m - 1]}</p>${ids.length ? `<div class="prateleira">${ids.map(i => { const l = livro(i); return lombada(l, Math.min(64, 26 + Math.round(doMes[i] / 9)), altura(l), `<small>${doMes[i]}</small>`); }).join('')}</div><p class="nota">Cada lombada é um livro lido no mês. Mais grossa, mais páginas. ★ terminado.</p>` : '<div class="prateleira vazia-p"></div><p class="nota">Os livros que você ler neste mês aparecem aqui, em pé.</p>'}</section>
      <blockquote class="frase">${frase ? `<p>“${esc(frase.texto)}”</p><cite>${esc(livro(frase.livro).titulo)}</cite>` : '<p>Guarde aqui a frase que você não quer esquecer.</p><cite><button class="elo" data-a="lt-novo-trecho">Escrever um trecho</button></cite>'}</blockquote>
    </div>`;
  }
  function estante() {
    const l = todos('livro');
    if (!l.length) return `<div class="papel vazio"><i aria-hidden="true">✦</i><p>A estante está esperando o primeiro livro.</p><button class="bt cheio" data-a="lt-novo">Adicionar livro</button></div>`;
    return ['lendo', 'quero', 'lido'].map(s => { const g = l.filter(x => x.status === s); return g.length ? `<section class="andar"><h2>${STATUS[s]} <em>${g.length}</em></h2><div class="prateleira">${g.map(x => lombada(x, Math.max(30, Math.min(62, 22 + (x.paginas || 200) / 16)), altura(x) + 24, x.fav ? '<small>♥</small>' : '')).join('')}</div></section>` : ''; }).join('');
  }
  function trechos() {
    const t = todos('trecho').filter(x => livro(x.livro)).sort((a, b) => b.data.localeCompare(a.data));
    return t.length ? `<div class="trechos">${t.map((x, i) => `<article class="trecho v${i % 3}"><p class="sobre">${esc(x.tipo)}</p><p class="texto">${x.tipo === 'Citação' || x.tipo === 'Trecho favorito' ? '“' + esc(x.texto) + '”' : esc(x.texto)}</p><footer>${esc(livro(x.livro).titulo)}${x.pagina ? ' · p. ' + x.pagina : ''} · ${curta(x.data)}${est.exemplo ? '' : `<button data-a="lt-tira-trecho" data-id="${x.id}" aria-label="Apagar trecho">✕</button>`}</footer></article>`).join('')}</div>` : `<div class="papel vazio"><i aria-hidden="true">✦</i><p>Citações, personagens e impressões moram aqui.</p><button class="bt cheio" data-a="lt-novo-trecho">Escrever o primeiro</button></div>`;
  }
  function ano() {
    const a = est.mes.slice(0, 4), s = todos('leitura').filter(x => x.data.startsWith(a) && livro(x.livro)), ini = data(a + '-01-01');
    const mensal = MESES.map((_, i) => s.filter(x => Number(x.data.slice(5, 7)) === i + 1).reduce((t, x) => t + x.paginas, 0)), max = Math.max(1, ...mensal);
    const ids = [...new Set(s.slice().sort((x, y) => x.data.localeCompare(y.data)).map(x => x.livro))];
    const pos = d => Math.round((data(d) - ini) / 864e5) / 3.66;
    return `<section class="papel"><div class="mes-nav"><button class="bt redondo" data-a="lt-ano" data-v="-1" aria-label="Ano anterior">‹</button><h2>Meu ano em fios <em>${a}</em></h2><button class="bt redondo" data-a="lt-ano" data-v="1" aria-label="Próximo ano">›</button></div>
      <div class="meses-b">${mensal.map((p, i) => `<div><small>${p || ''}</small><i style="height:${p ? 6 + Math.round(110 * p / max) : 2}px"></i><b>${MESES[i].slice(0, 3)}</b></div>`).join('')}</div>
      ${ids.length ? `<div class="fios">${ids.map(id => { const l = livro(id), d = s.filter(x => x.livro === id).sort((x, y) => x.data.localeCompare(y.data)); return `<div class="fio-l"><span>${esc(l.titulo)}</span><div class="trilha" style="--c:${cor(l.cor)}"><i style="left:${pos(d[0].data)}%;width:${Math.max(.4, pos(d[d.length - 1].data) - pos(d[0].data))}%"></i>${d.map(x => `<b style="left:${pos(x.data)}%;--t:${Math.min(11, 4 + x.paginas / 9)}px" title="${curta(x.data)}: ${x.paginas} páginas"></b>`).join('')}</div></div>`; }).join('')}</div><p class="nota">Cada fio é um livro; cada conta, um dia em que você voltou a ele.</p>` : '<p class="nota">Nenhuma página registrada neste ano ainda.</p>'}</section>`;
  }
  function tela() {
    const abas = [['diario', 'Diário'], ['estante', 'Estante'], ['trechos', 'Trechos'], ['ano', 'O ano']];
    return `<header class="titulo-l"><p class="sobre">Sequência · páginas · o ano em fios</p><h1>Seu diário de leitura,<span class="mao">mas bonito</span></h1></header>
      <div class="lt-barra"><div class="abas" role="tablist">${abas.map(([k, n]) => `<button role="tab" aria-selected="${est.aba === k}" data-a="lt-aba" data-v="${k}">${n}</button>`).join('')}</div>
      <div class="lt-acoes"><button class="bt cheio" data-a="lt-registrar">+ Páginas</button><button class="bt" data-a="lt-novo">+ Livro</button><button class="bt" data-a="lt-novo-trecho">+ Trecho</button></div></div>
      ${est.exemplo ? '<p class="faixa">Você está vendo um <b>exemplo</b>. Nada disto é seu nem é salvo. <button class="elo" data-a="lt-exemplo">Voltar ao meu diário</button></p>' : Dados.todos('livro').length ? '' : '<p class="faixa">Quer ver como fica cheio? <button class="elo" data-a="lt-exemplo">Abrir um exemplo</button></p>'}
      ${est.aba === 'diario' ? diario() : est.aba === 'estante' ? estante() : est.aba === 'trechos' ? trechos() : ano()}`;
  }

  /* ---------- formulários ---------- */
  const opcoes = (sel) => Dados.todos('livro').map(l => op(l.id, esc(l.titulo), sel)).join('');
  function travado() { if (!est.exemplo) return false; aviso('No exemplo nada é salvo. Volte ao seu diário para registrar.'); return true; }
  function fLivro(id) {
    const v = id ? Dados.um('livro', id) : { titulo: '', autor: '', paginas: '', pagina: 0, status: Dados.todos('livro').some(l => l.status === 'lendo') ? 'quero' : 'lendo', cor: CORES[Dados.todos('livro').length % CORES.length], genero: '', fav: false };
    if (!v) return;
    abrirFolha(id ? 'Livro' : 'Novo livro', `<form class="campos" data-lt="livro" data-id="${id || ''}">${campo('Título', `<input name="titulo" required maxlength="160" value="${esc(v.titulo)}">`)}${campo('Autoria', `<input name="autor" maxlength="120" value="${esc(v.autor)}">`)}
      <div class="duas">${campo('Total de páginas', `<input type="number" name="paginas" min="0" max="9999" inputmode="numeric" value="${v.paginas || ''}">`)}${campo('Página atual', `<input type="number" name="pagina" min="0" max="9999" inputmode="numeric" value="${v.pagina || 0}">`)}${campo('Situação', `<select name="status">${Object.entries(STATUS).map(([k, n]) => op(k, n, v.status)).join('')}</select>`)}${campo('Gênero', `<input name="genero" maxlength="40" value="${esc(v.genero)}">`)}</div>
      <fieldset><legend>Cor da lombada</legend><div class="cores">${CORES.map(c => `<label style="--c:${c}"><input type="radio" name="cor" value="${c}"${cor(v.cor) === c ? ' checked' : ''}><span></span></label>`).join('')}</div></fieldset>
      <label class="caixa"><input type="checkbox" name="fav"${v.fav ? ' checked' : ''}> Favorito</label>
      <div class="rodape">${id ? `<button type="button" class="bt perigo" data-a="lt-tira-livro" data-id="${id}">Apagar</button>` : ''}<button class="bt cheio">Salvar</button></div></form>`);
  }
  function fPaginas(dia = hoje()) {
    if (travado()) return;
    if (!Dados.todos('livro').length) { fLivro(); aviso('Primeiro, qual livro você está lendo?'); return; }
    const atual = Dados.todos('livro').find(l => l.status === 'lendo');
    const doDia = Dados.todos('leitura').filter(x => x.data === dia && Dados.um('livro', x.livro));
    abrirFolha('Registrar leitura', `${doDia.length ? `<ul class="simples">${doDia.map(x => `<li>${plural(x.paginas, 'página', 'páginas')} de ${esc(Dados.um('livro', x.livro).titulo)} <button class="elo" data-a="lt-tira-paginas" data-id="${x.id}">apagar</button></li>`).join('')}</ul>` : ''}
      <form class="campos" data-lt="paginas">${campo('Livro', `<select name="livro">${opcoes(atual && atual.id)}</select>`)}<div class="duas">${campo('Páginas lidas', '<input type="number" name="n" min="1" max="3000" inputmode="numeric" required>')}${campo('Dia', `<input type="date" name="dia" value="${dia}" max="${hoje()}" required>`)}</div><div class="rodape"><button class="bt cheio">Registrar</button></div></form>`);
  }
  function fTrecho() {
    if (travado()) return;
    if (!Dados.todos('livro').length) { fLivro(); aviso('Cadastre o livro antes de guardar um trecho.'); return; }
    const atual = Dados.todos('livro').find(l => l.status === 'lendo');
    abrirFolha('Novo trecho', `<form class="campos" data-lt="trecho">${campo('Livro', `<select name="livro">${opcoes(atual && atual.id)}</select>`)}<div class="duas">${campo('Tipo', `<select name="tipo">${TIPOS_T.map(t => op(t, t)).join('')}</select>`)}${campo('Página', '<input type="number" name="pagina" min="0" max="9999">')}</div>${campo('Texto', '<textarea name="texto" rows="4" required maxlength="1200"></textarea>')}<div class="rodape"><button class="bt cheio">Guardar</button></div></form>`);
  }
  function enviar(form) {
    const f = form.dataset.lt, id = form.dataset.id, v = Object.fromEntries(new FormData(form));
    if (f === 'livro') {
      const titulo = String(v.titulo).trim(); if (!titulo) return;
      const a = id ? Dados.um('livro', id) : {}, paginas = num(v.paginas), pagina = paginas ? Math.min(paginas, num(v.pagina)) : num(v.pagina);
      const l = { ...a, id: id || undefined, titulo, autor: String(v.autor).trim(), paginas, pagina: v.status === 'lido' && paginas ? paginas : pagina, status: v.status, genero: String(v.genero).trim(), cor: cor(v.cor), fav: !!v.fav };
      if (l.status === 'lendo' && !l.inicio) l.inicio = hoje();
      if (l.status === 'lido' && a.status !== 'lido' && id) l.fim = hoje();
      if (!salvar('livro', l)) return;
    } else if (f === 'paginas') {
      const l = { ...Dados.um('livro', v.livro) }, n = num(v.n); if (!l.id || !n || !v.dia || v.dia > hoje()) return;
      const chave = v.dia + '_' + l.id, antes = Dados.um('leitura', chave);
      if (!salvar('leitura', { id: chave, data: v.dia, livro: l.id, paginas: (antes ? antes.paginas : 0) + n })) return;
      l.pagina = (l.pagina || 0) + n; if (l.paginas) l.pagina = Math.min(l.paginas, l.pagina);
      if (!l.inicio || v.dia < l.inicio) l.inicio = v.dia;
      if (l.paginas && l.pagina >= l.paginas) { l.status = 'lido'; l.fim = v.dia; } else if (l.status === 'quero') l.status = 'lendo';
      salvar('livro', l); est.mes = v.dia.slice(0, 7);
      aviso(l.status === 'lido' ? 'Livro terminado. Que alegria!' : plural(n, 'página registrada', 'páginas registradas'));
    } else if (f === 'trecho') {
      const texto = String(v.texto).trim(); if (!texto) return;
      if (!salvar('trecho', { livro: v.livro, tipo: v.tipo, texto, pagina: num(v.pagina), data: hoje() })) return;
      est.aba = 'trechos';
    }
    folha.close(); desenhar();
  }
  const acoes = {
    'lt-aba': b => { est.aba = b.dataset.v; desenhar(); },
    'lt-mes': b => { const d = data(est.mes + '-01'); d.setMonth(d.getMonth() + Number(b.dataset.v)); est.mes = iso(d).slice(0, 7); desenhar(); },
    'lt-ano': b => { est.mes = (Number(est.mes.slice(0, 4)) + Number(b.dataset.v)) + est.mes.slice(4); desenhar(); },
    'lt-exemplo': () => { est.exemplo = !est.exemplo; est.mes = (est.exemplo && data(hoje()).getDate() < 10 ? soma(hoje(), -data(hoje()).getDate()) : hoje()).slice(0, 7); if (est.exemplo) est.aba = 'diario'; desenhar(); },
    'lt-registrar': () => fPaginas(),
    'lt-dia': b => fPaginas(b.dataset.dia),
    'lt-novo': () => { if (!travado()) fLivro(); },
    'lt-livro': b => { if (!travado()) fLivro(b.dataset.id); },
    'lt-novo-trecho': () => fTrecho(),
    'lt-tira-livro': b => { const id = b.dataset.id; Dados.apagar('livro', id); folha.close(); desenhar(); aviso('Livro apagado', () => Dados.restaurar('livro', id)); },
    'lt-tira-trecho': b => { const id = b.dataset.id; Dados.apagar('trecho', id); desenhar(); aviso('Trecho apagado', () => Dados.restaurar('trecho', id)); },
    'lt-tira-paginas': b => {
      const x = Dados.um('leitura', b.dataset.id); if (!x) return;
      const l = Dados.um('livro', x.livro), antes = l && { ...l };
      Dados.apagar('leitura', x.id);
      if (l) salvar('livro', { ...l, pagina: Math.max(0, l.pagina - x.paginas), status: l.status === 'lido' ? 'lendo' : l.status, fim: '' });
      folha.close(); desenhar(); aviso('Registro apagado', () => { Dados.restaurar('leitura', x.id); if (antes) salvar('livro', antes); });
    }
  };
  /* livros e diário trazidos do My Vision ganham as telas novas; ids fixos, sem duplicar */
  function migrar() {
    const limpa = x => String(x).replace(/[^a-z0-9]/gi, '').slice(0, 30), idL = x => 'mv' + limpa(x);
    Dados.todos('legado_livros').forEach(x => {
      if (Dados.existe('livro', x.id)) return;
      Dados.salvar('livro', { id: x.id, titulo: String(x.titulo || 'Sem título'), autor: String(x.autor || ''), paginas: num(x.paginas), pagina: x.estado === 'lido' ? num(x.paginas) : 0, status: STATUS[x.estado] ? x.estado : 'quero', cor: CORES[[...x.id].reduce((s, c) => s + c.charCodeAt(0), 0) % CORES.length], genero: '', fav: false });
    });
    const eq = Dados.um('legado_conjuntos', 'mvequipe'), lt = eq && eq.valor && eq.valor.leitura;
    if (!lt || typeof lt !== 'object') return;
    Object.entries(lt.info || {}).forEach(([k, f]) => { const l = Dados.um('livro', idL(k)); if (l && f && !l.migrado) Dados.salvar('livro', { ...l, migrado: true, pagina: num(f.pag) || l.pagina, inicio: f.inicio || '', fim: f.fim || '', genero: String(f.genero || ''), fav: !!f.fav }); });
    Object.entries(lt.dias || {}).forEach(([d, o]) => Object.entries(o || {}).forEach(([k, n]) => { const id = d + '_' + idL(k); if (/^\d{4}-\d\d-\d\d$/.test(d) && num(n) && !Dados.existe('leitura', id)) Dados.salvar('leitura', { id, data: d, livro: idL(k), paginas: num(n) }); }));
    (Array.isArray(lt.trechos) ? lt.trechos : []).forEach(t => { const id = 'mvt' + limpa(t.id); if (t && t.texto && !Dados.existe('trecho', id)) Dados.salvar('trecho', { id, livro: idL(t.livro), tipo: TIPOS_T.includes(t.tipo) ? t.tipo : 'Reflexão', texto: String(t.texto), pagina: 0, data: /^\d{4}-\d\d-\d\d$/.test(t.data) ? t.data : hoje() }); });
  }
  const resumo = () => { const l = Dados.todos('livro').find(x => x.status === 'lendo'); const dias = {}; Dados.todos('leitura').forEach(x => { if (Dados.um('livro', x.livro)) dias[x.data] = (dias[x.data] || 0) + x.paginas; }); return { livro: l, seq: sequencias(dias).atual, capinha: l ? capinha(l) : '' }; };
  return { tela, acoes, enviar, migrar, resumo, est };
})();
