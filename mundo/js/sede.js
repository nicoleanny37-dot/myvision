/* A sede: escritório grande (modelos/sede.glsl) com as sete andando e trabalhando nas salas. */
const Sede = (() => {
  /* medidas em metros: a imagem cobre x de -9,5 a 9,5 e, na tela, v de -7,6 a 6,2 */
  const JAN = { x: -9.5, y: -7.6, w: 19, h: 13.8 }, INCL = .6981, FEITO = 1.08;
  const ONDE = {
    analista:      { sala: 'Finanças', col: 0, lin: 0 },
    mentora:       { sala: 'Mentoria', col: 1, lin: 0 },
    estrategista:  { sala: 'Estratégia', col: 2, lin: 0 },
    bibliotecaria: { sala: 'Biblioteca', col: 0, lin: 1 },
    criativa:      { sala: 'Ateliê', col: 2, lin: 1 },
    treinadora:    { sala: 'Bem-estar', col: 0, lin: 2 },
    executiva:     { sala: 'Sala executiva', col: 2, lin: 2 }
  };
  const FAZ = { executiva: 'digitando', analista: 'fazendo contas', estrategista: 'apresentando o plano', criativa: 'comemorando uma ideia', mentora: 'conversando', bibliotecaria: 'lendo', treinadora: 'se alongando' };
  const OUTRAS = [{ nome: '✦ Recepção', col: 1, lin: 1, ir: 'central' }, { nome: '☕ Café', col: 1, lin: 2 }];
  const ids = Object.keys(ONDE);
  const fundo = new Image(); fundo.src = 'personagens/sede.webp';
  const centro = (col, lin) => [-6 + col * 6, -6 + lin * 6];
  const naTela = (x, z, y = 0) => [x, z * Math.sin(INCL) - y * Math.cos(INCL)];
  let tela = null, quadro = 0, relogio = 0, antes = 0, vista = null, zoom = 1, livre = null, foco = null;
  const chamadas = {}; let ultimo = '', pos = {};

  /* o que cada uma está fazendo: trabalha, caminha até o outro canto, descansa, acena, volta */
  function rotina(id, t, n) {
    const c = (t + n * 3.1) % 24, lado = n % 2 ? -1 : 1;
    const a = -1.25 * lado, b = 1.25 * lado, vai = k => k * k * (3 - 2 * k);
    if (c < 8) return { x: a, clipe: 'acao', q: t * 9 };
    if (c < 12) return { x: a + (b - a) * vai((c - 8) / 4), clipe: b > a ? 'passos_d' : 'passos_e', q: t * 10, andando: true };
    if (c < 17) return { x: b, clipe: 'parada', q: t * 7 };
    if (c < 19) return { x: b, clipe: 'oi', q: t * 14 };
    if (c < 23) return { x: b + (a - b) * vai((c - 19) / 4), clipe: b > a ? 'passos_e' : 'passos_d', q: t * 10, andando: true };
    return { x: a, clipe: 'parada', q: t * 7 };
  }

  function alvo(asp) {
    let cx = 0, cy = -.55, w = 18.9;
    if (foco) { const [x, z] = centro(foco.col, foco.lin); [cx, cy] = naTela(x, z + .1, .75); w = 6.9; }
    else if (livre) [cx, cy] = livre;
    w *= zoom; const h = w / asp;
    const meio = (v, min, max, tam) => tam >= max - min ? (min + max) / 2 : Math.max(min + tam / 2, Math.min(max - tam / 2, v));
    return [meio(cx, JAN.x, JAN.x + JAN.w, w) - w / 2, meio(cy, JAN.y, JAN.y + JAN.h, h) - h / 2, w, h];
  }

  function desenharCena() {
    const x = tela.getContext('2d'), k = tela.width / vista[2], quem = Vivo.selecionada(), agora = performance.now();
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height);
    x.setTransform(k, 0, 0, k, -vista[0] * k, -vista[1] * k);
    if (fundo.complete && fundo.naturalWidth) x.drawImage(fundo, JAN.x, JAN.y, JAN.w, JAN.h);
    ids.slice().sort((p, q) => ONDE[p].lin - ONDE[q].lin).forEach(id => {
      const o = ONDE[id], n = ids.indexOf(id), r = rotina(id, relogio, n);
      if (quem === id) { /* atende quem chamou: para, acena e faz a tarefa no meio da sala */
        const desde = (agora - (chamadas[id] || 0)) / 1000; r.x = 0; r.andando = false; r.clipe = desde < 2.4 ? 'oi' : 'acao'; r.q = desde < 2.4 ? desde * 14 : relogio * 9; }
      const [cx, cz] = centro(o.col, o.lin), [px, py] = naTela(cx + r.x, cz + .95);
      x.fillStyle = 'rgba(40,15,8,.24)'; x.beginPath(); x.ellipse(px, py, .42, .13, 0, 0, Math.PI * 2); x.fill();
      /* quadro de 1,4 x 2,04 m, com os pés a 97,5% da altura */
      const w = 1.4 * FEITO * 1.12, h = 2.04 * FEITO * 1.12;
      Bonecas.quadro(x, id, r.clipe, r.q, px - w / 2, py - h * .975, w, h);
      pos[id] = [px, py - h * .86];
    });
    const hora = Salas.horaDoDia();
    if (hora !== 'dia') { x.globalCompositeOperation = 'source-atop'; x.fillStyle = hora === 'noite' ? 'rgba(20,18,60,.34)' : 'rgba(255,120,60,.14)'; x.fillRect(JAN.x, JAN.y, JAN.w, JAN.h); x.globalCompositeOperation = 'source-over'; }
  }

  function etiquetas() {
    const por = (el, px, py) => { const a = (px - vista[0]) / vista[2] * 100, b = (py - vista[1]) / vista[3] * 100, fora = a < 4 || a > 96 || b < 3 || b > 99; el.style.visibility = fora ? 'hidden' : 'visible'; if (!fora) { el.style.left = a + '%'; el.style.top = b + '%'; } };
    const quem = Vivo.selecionada();
    $$('.nomes-sede [data-v]').forEach(b => { if (pos[b.dataset.v]) por(b, ...pos[b.dataset.v]); b.classList.toggle('on', b.dataset.v === quem); });
    $$('.nomes-sede [data-outra]').forEach(b => { const o = OUTRAS[b.dataset.outra], [cx, cz] = centro(o.col, o.lin); por(b, ...naTela(cx, cz + .9)); });
    const onde = $('#onde'), t = quem ? ONDE[quem].sala : 'A sede inteira'; if (onde && onde.textContent !== t) onde.textContent = t;
  }

  function passo(agora) {
    if (!tela.isConnected) return;
    quadro = requestAnimationFrame(passo);
    if (antes && agora - antes < 45) return;
    if (antes && !Vivo.parado() && !matchMedia('(prefers-reduced-motion: reduce)').matches) relogio += Math.min(.2, (agora - antes) / 1000);
    antes = agora;
    const quem = Vivo.selecionada(), dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(tela.clientWidth * dpr), h = Math.round(tela.clientHeight * dpr);
    if (!w || !h) return;
    if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
    if (quem !== ultimo) { if (quem) { chamadas[quem] = performance.now(); foco = ONDE[quem]; } else foco = null; livre = null; zoom = 1; ultimo = quem; }
    const meta = alvo(w / h);
    vista = vista ? vista.map((v, i) => v + (meta[i] - v) * .18) : meta;
    desenharCena(); etiquetas();
    Vivo.painelVivo(quem ? 'digitar' : '', relogio);
    const ag = $('#agora'); if (ag && quem) { const t = 'Na sede agora: ' + FAZ[quem]; if (ag.textContent !== t) ag.textContent = t; }
  }

  function preparar() {
    tela = document.createElement('canvas'); tela.className = 'sede-tela';
    tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', 'A sede, com as salas das sete assistentes');
    let inicio = null, arrastou = false;
    const ponto = e => { const r = tela.getBoundingClientRect(); return [vista[0] + (e.clientX - r.left) / r.width * vista[2], vista[1] + (e.clientY - r.top) / r.height * vista[3]]; };
    tela.addEventListener('pointerdown', e => { inicio = { x: e.clientX, y: e.clientY, cx: vista[0] + vista[2] / 2, cy: vista[1] + vista[3] / 2 }; arrastou = false; });
    tela.addEventListener('pointermove', e => { if (!inicio) return; const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y; if (Math.hypot(dx, dy) < 8) return; arrastou = true; const k = vista[2] / tela.clientWidth; foco = null; livre = [inicio.cx - dx * k, inicio.cy - dy * k]; if (zoom === 1 && vista[2] < 10) zoom = vista[2] / 18.9; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => tela.addEventListener(n, () => inicio = null));
    tela.addEventListener('click', e => {
      if (arrastou) return;
      const [u, v] = ponto(e), col = Math.floor((u + 9) / 6), lin = Math.floor((v / Math.sin(INCL) + 9 + .6) / 6);
      const id = ids.find(i => ONDE[i].col === col && ONDE[i].lin === lin);
      if (id) return Vivo.escolher(id);
      const outra = OUTRAS.find(o => o.col === col && o.lin === lin); if (outra) { foco = outra; livre = null; zoom = 1; }
    });
  }
  function montar() {
    const caixa = $('#sede'); if (!caixa) return;
    if (!tela) preparar();
    ids.forEach(Bonecas.carregar);
    caixa.prepend(tela); cancelAnimationFrame(quadro); antes = 0; vista = null; ultimo = Vivo.selecionada(); foco = ultimo ? ONDE[ultimo] : null; livre = null; zoom = 1;
    passo(performance.now());
  }

  const palco = () => `<div class="palco sede-palco" id="sede"><div class="nomes-sede">${Vivo.equipe.map(q => `<button data-a="vivo-quem" data-v="${q.id}">${q.nome}</button>`).join('')}${OUTRAS.map((o, i) => o.ir ? `<a data-outra="${i}" href="#${o.ir}">${o.nome}</a>` : `<span data-outra="${i}">${o.nome}</span>`).join('')}</div></div>
    <div class="sede-barra"><span class="onde" id="onde">A sede inteira</span>${bt('sede-zoom', '+', 'data-v="0.75" aria-label="Aproximar"', 'redondo')}${bt('sede-zoom', '−', 'data-v="1.33" aria-label="Afastar"', 'redondo')}${bt('sede-tudo', '⛶', 'aria-label="Ver tudo"', 'redondo')}${bt('vivo-pausa', Vivo.parado() ? '▶' : '❚❚', 'aria-label="Pausar ou continuar"', 'redondo')}</div>`;
  const acoes = {
    'sede-zoom': b => { zoom = Math.max(.3, Math.min(foco ? 2.7 : 1, zoom * Number(b.dataset.v))); },
    'sede-tudo': b => { foco = null; livre = null; zoom = 1; const x = document.querySelector('[data-a="vivo-fechar"]'); if (x) x.click(); }
  };
  const ativa = () => { try { return localStorage.getItem('mw-3d') !== 'sim'; } catch { return true; } };
  return { ativa, palco, montar, acoes, ONDE };
})();
