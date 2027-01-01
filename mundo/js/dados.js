/* armazenamento local, lixeira, cópia e importação */
const Dados = (() => {
  let dono = 'local', base = {};
  const chave = () => 'planner2027:' + dono;
  const ouvintes = [];
  const lerDisco = () => { try { return JSON.parse(localStorage.getItem(chave())) || {}; } catch (e) { return {}; } };
  function gravar() {
    try { localStorage.setItem(chave(), JSON.stringify(base)); return true; }
    catch (e) { Dados.erro = 'Não há mais espaço neste navegador. Apague imagens ou baixe uma cópia.'; return false; }
  }
  const col = c => base[c] || (base[c] = {});
  const avisa = () => ouvintes.forEach(f => f());
  const api = {
    erro: '',
    abrir(quem) { dono = quem || 'local'; base = lerDisco(); },
    aoMudar(f) { ouvintes.push(f); },
    todos: c => Object.values(col(c)).filter(r => !r.apagado).map(r => r.v),
    existe: (c, id) => !!col(c)[id],
    um: (c, id) => { const r = col(c)[id]; return r && !r.apagado ? r.v : null; },
    salvar(c, v) {
      if (!v.id) v.id = novoId();
      const antes = col(c)[v.id];
      col(c)[v.id] = { v, em: new Date().toISOString(), apagado: false, pendente: true };
      if (!gravar()) { if (antes) col(c)[v.id] = antes; else delete col(c)[v.id]; return null; }
      avisa(); return v;
    },
    apagar(c, id) { const r = col(c)[id]; if (!r) return; Object.assign(r, { apagado: true, pendente: true, em: new Date().toISOString() }); gravar(); avisa(); },
    restaurar(c, id) { const r = col(c)[id]; if (!r) return; Object.assign(r, { apagado: false, pendente: true, em: new Date().toISOString() }); gravar(); avisa(); },
    pendentes() {
      const l = [];
      for (const c in base) for (const id in base[c]) { const r = base[c][id]; if (r.pendente) l.push({ colecao: c, id, dados: r.v, apagado: !!r.apagado, atualizado_em: r.em }); }
      return l;
    },
    enviados(lista) { lista.forEach(x => { const r = col(x.colecao)[x.id]; if (r && r.em === x.atualizado_em) r.pendente = false; }); gravar(); },
    receber(linhas) {
      let mudou = 0;
      for (const x of linhas) {
        if (!x || typeof x.colecao !== 'string' || typeof x.id !== 'string' || !x.dados || typeof x.dados !== 'object' || /^(__proto__|constructor|prototype)$/.test(x.colecao + '') || /^(__proto__|constructor|prototype)$/.test(x.id)) continue;
        const r = col(x.colecao)[x.id];
        if (r && Date.parse(r.em) >= Date.parse(x.atualizado_em)) continue;
        col(x.colecao)[x.id] = { v: { ...x.dados, id: x.id }, em: x.atualizado_em, apagado: !!x.apagado, pendente: false };
        mudou++;
      }
      if (mudou) { gravar(); avisa(); }
      return mudou;
    },
    marca(nome, v) { const k = chave() + ':' + nome; if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); },
    copia() { return JSON.stringify({ formato: 'planner2027', versao: 1, criadaEm: new Date().toISOString(), base }, null, 1); },
    /* quem usou sem conta e depois entrou não perde nada */
    temLocal() { try { return dono !== 'local' && Object.keys(JSON.parse(localStorage.getItem('planner2027:local')) || {}).length > 0; } catch (e) { return false; } },
    trazerLocal() {
      const b = JSON.parse(localStorage.getItem('planner2027:local')) || {};
      return api.receber(api.linhasDe(b)) && (Object.keys(b).forEach(c => Object.keys(b[c]).forEach(id => { const r = col(c)[id]; if (r) r.pendente = true; })), gravar());
    },
    linhasDe(b) { const l = []; for (const c in b) for (const id in b[c]) { const r = b[c][id]; if (r && r.v) l.push({ colecao: c, id, dados: r.v, apagado: r.apagado, atualizado_em: r.em }); } return l; },
    /* aceita uma cópia deste planner ou do My Vision; devolve um resumo */
    importar(texto) {
      let j; try { j = JSON.parse(texto); } catch (e) { throw new Error('Esse arquivo não é uma cópia válida.'); }
      if (j && j.formato === 'planner2027' && j.base) {
        const linhas = api.linhasDe(j.base), n = api.receber(linhas);
        linhas.forEach(x => { const r = col(x.colecao)[x.id]; if (r) r.pendente = true; }); gravar();
        return plural(n, 'item recuperado', 'itens recuperados');
      }
      if (j && j.versao === 1 && Array.isArray(j.metas) && Array.isArray(j.habitos)) return importarMyVision(j);
      throw new Error('Não reconheci o arquivo. Use a cópia baixada em Ajustes.');
    }
  };
  /* ids fixos: importar duas vezes não duplica */
  function importarMyVision(j) {
    const txt = v => typeof v === 'string' ? v : '', arr = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
    const id = (p, x) => p + String(x).replace(/[^a-z0-9]/gi, '').slice(0, 30);
    const novo = (c, v) => { if (col(c)[v.id]) return 0; return api.salvar(c, v) ? 1 : 0; };
    const areas = Object.fromEntries(arr(j.areas).map(a => [a.id, txt(a.nome)]));
    const cat = n => /estud|facul/i.test(n) ? 'Faculdade' : /carreira|trabalh/i.test(n) ? 'Carreira' : /dinheir|finan/i.test(n) ? 'Finanças' : /sa[uú]de|corpo/i.test(n) ? 'Saúde' : /viag/i.test(n) ? 'Viagens' : 'Desenvolvimento pessoal';
    let metas = 0, tarefas = 0, eventos = 0, outros = 0;
    arr(j.metas).forEach(m => {
      metas += novo('meta', { id: id('mvm', m.id), nome: txt(m.titulo), descricao: txt(m.porque), chegada: txt(m.chegada), categoria: cat(areas[m.area] || ''), imagem: '', prazo: [null, '2027-03-31', '2027-06-30', '2027-09-30', '2027-12-31'][m.tri] || '', status: m.estado === 'concluida' ? 'concluida' : m.estado === 'pausada' ? 'pausada' : 'ativa',
        etapas: arr(j.passos).filter(p => p.meta === m.id).map(p => ({ id: id('p', p.id), texto: txt(p.texto), prazo: '2027-' + String((p.mes || 0) + 1).padStart(2, '0') + '-' + String(new Date(2027, (p.mes || 0) + 1, 0).getDate()), feito: !!p.feito })), historico: [{ em: hoje(), o: 'Trazida do My Vision' }] });
    });
    arr(j.tarefas).forEach(t => { tarefas += novo('tarefa', { id: id('mvt', t.id), titulo: txt(t.texto), data: /^\d{4}-\d\d-\d\d$/.test(t.data) ? t.data : '', hora: txt(t.hora), prioridade: 2, feito: !!t.feito, subtarefas: [], repete: 'nao', meta: '', notas: '', historico: [] }); });
    arr(j.rotina).forEach(r => { const dias = arr([]).concat(Array.isArray(r.dias) ? r.dias : []).filter(n => n >= 0 && n < 7); if (dias.length) eventos += novo('evento', { id: id('mvr', r.id), titulo: txt(r.nome), data: '2027-01-01', inicio: txt(r.inicio), fim: txt(r.fim), repete: 'semanal', dias, ate: '2027-12-31', excecoes: [], categoria: 'Rotina' }); });
    /* os demais módulos ainda não têm tela: ficam guardados, completos, para as próximas etapas */
    ['habitos', 'gastos', 'cofres', 'categorias', 'livros', 'visao', 'cartas', 'candidaturas', 'afirmacoes', 'colagem'].forEach(k => arr(j[k]).forEach((x, i) => { outros += novo('legado_' + k, { ...x, id: id('mv', x.id || i) }); }));
    ['marcas', 'diario', 'salario', 'equipe'].forEach(k => { if (j[k] !== undefined) outros += novo('legado_conjuntos', { id: 'mv' + k, valor: j[k] }); });
    return `Trazidos: ${plural(metas, 'meta', 'metas')}, ${plural(tarefas, 'tarefa', 'tarefas')}, ${plural(eventos, 'compromisso da rotina', 'compromissos da rotina')} e ${plural(outros, 'registro guardado', 'registros guardados')} para as próximas etapas.`;
  }
  return api;
})();
