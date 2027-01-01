/* diário: escrever, guardar, reencontrar; cada assistente só vê a página que você liberar para ela */
const Diario = (() => {
  const TIPOS = ['Livre', 'Sentimento', 'Acontecimento', 'Ideia', 'Conquista', 'Reflexão', 'Pesquisa'];
  const HUMOR = [['1', 'difícil'], ['2', 'pesado'], ['3', 'normal'], ['4', 'bom'], ['5', 'ótimo']];
  const PERGUNTAS = ['O que deu certo hoje, mesmo que pequeno?', 'O que eu adiei e por quê?', 'Do que eu quero cuidar amanhã?', 'O que me deu energia esta semana?', 'O que eu aprendi sobre mim?', 'Qual foi a conversa que ficou na cabeça?', 'Se hoje fosse um título de capítulo, qual seria?', 'O que eu posso soltar?', 'Que passo me aproximou do que eu quero?', 'Por quem ou pelo quê sou grata hoje?'];
  const est = { busca: '', tipo: '', pergunta: 0 };
  const todas = () => Dados.todos('diario').sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
  const pergunta = () => PERGUNTAS[(Math.floor(Date.now() / 864e5) + est.pergunta) % PERGUNTAS.length];
  const nome = id => (Vivo.equipe.find(q => q.id === id) || {}).nome || '';
  const url = u => /^https?:\/\/\S+$/i.test(u || '');

  /* cada sala ganha a consulta do que foi liberado para ela */
  Object.entries(Vivo.areas).forEach(([id, a]) => {
    a.consultas['Do meu diário'] = () => { const l = todas().filter(x => (x.quem || []).includes(id)).slice(0, 6); return l.length ? `<ul class="simples">${l.map(x => `<li><time>${curta(x.data)}</time>${esc(x.texto.slice(0, 220))}</li>`).join('')}</ul>` : '<p class="nota">Nenhuma página liberada para ela. Você escolhe isso no diário.</p>'; };
  });

  const ficha = x => `<article class="pagina"><header><time>${fmt(x.data, { day: 'numeric', month: 'long', year: 'numeric' })}${x.hora ? ' · ' + x.hora : ''}</time><span class="selo-t">${esc(x.tipo)}</span></header>
    ${x.humor ? `<p class="humor">dia ${HUMOR[x.humor - 1][1]}</p>` : ''}<p>${esc(x.texto).replace(/\n/g, '<br>')}</p>
    ${url(x.link) ? `<a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Abrir referência</a>` : x.link ? `<small>Referência: ${esc(x.link)}</small>` : ''}
    <footer><small>${(x.quem || []).length ? 'Liberada para ' + x.quem.map(nome).join(', ') : 'Só para mim'}</small><span>${bt('di-editar', 'Editar', `data-id="${x.id}"`, 'fino')}${bt('di-apagar', 'Apagar', `data-id="${x.id}"`, 'fino')}</span></footer></article>`;
  const form = x => `<form data-vd="pagina" data-id="${x.id || ''}" class="form-diario">
    <div class="linha-form"><label>Dia<input type="date" name="data" value="${x.data}" required></label><label>Tipo<select name="tipo">${TIPOS.map(t => `<option${t === x.tipo ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Como foi<select name="humor"><option value="">prefiro não dizer</option>${HUMOR.map(([v, n]) => `<option value="${v}"${v === String(x.humor || '') ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <label>Escreva<textarea name="texto" rows="7" required maxlength="8000" placeholder="${pergunta()}">${esc(x.texto || '')}</textarea></label>
    <label>Referência ou link (opcional)<input name="link" maxlength="300" value="${esc(x.link || '')}"></label>
    <fieldset><legend>Quem pode consultar esta página</legend>${Vivo.equipe.map(q => `<label class="marcavel"><input type="checkbox" name="q_${q.id}"${(x.quem || []).includes(q.id) ? ' checked' : ''}><span>${q.nome}</span></label>`).join('')}</fieldset>
    <button class="bt cheio">Guardar</button></form>`;

  function filtradas() {
    const q = est.busca.trim().toLowerCase();
    return todas().filter(x => (!est.tipo || x.tipo === est.tipo) && (!q || (x.texto + ' ' + x.link).toLowerCase().includes(q)));
  }
  const paginas = () => { const l = filtradas(); return l.length ? l.slice(0, 60).map(ficha).join('') : vazio(todas().length ? 'Nada com esse filtro.' : 'A primeira página está esperando por você.'); };
  function antigas() {
    const c = Dados.um('legado_conjuntos', 'mvdiario'); if (!c || !c.valor) return '';
    const l = (Array.isArray(c.valor) ? c.valor.map(x => [x.data || x.d || '', x.texto || x.t || '']) : Object.entries(c.valor).map(([d, v]) => [d, typeof v === 'string' ? v : (v && v.texto) || ''])).filter(x => x[1]);
    return l.length ? `<details class="cartao"><summary>Páginas trazidas do My Vision (${l.length})</summary><ul class="simples">${l.map(([d, t]) => `<li><time>${esc(d)}</time>${esc(t)}</li>`).join('')}</ul></details>` : '';
  }
  function tela() {
    const dias = Array.from({ length: 14 }, (_, i) => soma(hoje(), i - 13));
    const notas = dias.map(d => { const l = todas().filter(x => x.data === d && x.humor); return l.length ? l.reduce((s, x) => s + Number(x.humor), 0) / l.length : 0; });
    return `<header class="cab"><p class="sobre">Minha vida</p><h1>Diário</h1><p class="h-frase">${pergunta()}</p>${bt('di-outra', 'Outra pergunta', '', 'fino')}</header>
      <div class="grade-c diario-col"><section class="papel caderno"><h2>Nova página</h2>${form({ data: hoje(), tipo: 'Livre' })}</section>
      <div>${notas.some(Boolean) ? `<section class="cartao"><h2>Meus últimos 14 dias</h2><div class="humor-graf" role="img" aria-label="Como foram os últimos 14 dias">${notas.map((n, i) => `<i style="height:${n * 20}%" title="${curta(dias[i])}: ${n ? HUMOR[Math.round(n) - 1][1] : 'sem registro'}"></i>`).join('')}</div></section>` : ''}
        <div class="linha-form"><input type="search" id="busca-diario" value="${esc(est.busca)}" placeholder="Procurar nas páginas" aria-label="Procurar nas páginas"><select id="tipo-diario" aria-label="Filtrar por tipo"><option value="">todos os tipos</option>${TIPOS.map(t => `<option${t === est.tipo ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
        <div id="paginas">${paginas()}</div>${antigas()}</div></div>
      <p class="nota">As páginas ficam neste aparelho e, com conta, na sua nuvem. Quem administra o banco de dados consegue ver o conteúdo. As assistentes só mostram as páginas que você liberar.</p>`;
  }
  document.addEventListener('input', e => { if (e.target.id === 'busca-diario') { est.busca = e.target.value; $('#paginas').innerHTML = paginas(); } });
  document.addEventListener('change', e => { if (e.target.id === 'tipo-diario') { est.tipo = e.target.value; $('#paginas').innerHTML = paginas(); } });
  const acoes = {
    'di-outra': () => { const t = $('.form-diario textarea'), v = t ? t.value : ''; est.pergunta++; desenhar(); if (v) $('.form-diario textarea').value = v; },
    'di-editar': b => { const x = Dados.um('diario', b.dataset.id); if (x) abrirFolha('Editar página', form(x)); },
    'di-apagar': b => { const id = b.dataset.id; Dados.apagar('diario', id); desenhar(); aviso('Página apagada', () => Dados.restaurar('diario', id)); }
  };
  function enviar(f) {
    const v = Object.fromEntries(new FormData(f)), texto = String(v.texto || '').trim(); if (!texto || !v.data) return;
    const antes = f.dataset.id ? Dados.um('diario', f.dataset.id) : null, agora = new Date();
    const r = salvar('diario', { id: antes ? antes.id : undefined, data: v.data, hora: antes ? antes.hora : String(agora.getHours()).padStart(2, '0') + ':' + String(agora.getMinutes()).padStart(2, '0'), tipo: v.tipo, humor: Number(v.humor) || '', texto, link: String(v.link || '').trim(), quem: Vivo.equipe.filter(q => v['q_' + q.id]).map(q => q.id) });
    if (!r) return;
    /* conquista escrita no diário também entra no mural de conquistas, uma vez só */
    if (r.tipo === 'Conquista' && !Dados.existe('conquista', 'di_' + r.id)) salvar('conquista', { id: 'di_' + r.id, data: r.data, texto: texto.slice(0, 160) });
    if (folha.open) folha.close(); desenhar(); aviso('Página guardada');
  }
  return { tela, acoes, enviar };
})();
