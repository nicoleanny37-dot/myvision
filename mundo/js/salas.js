/* os oito escritórios e a natureza-morta da capa, montados peça por peça */
const Salas = (() => {
  const VINHO = '#5c0a14', BORDO = '#8a1226', CEREJA = '#d8506e', CREME = '#f6e7d8', BEGE = '#e9d9c9', ROSA = '#c98b86', OURO = '#b08a52',
    MADEIRA = '#5a2a1e', MADEIRA2 = '#8a4b30', NOITE = '#2a0710', BRANCO = '#fbf6ee', VERDE = '#56684a', VERDE2 = '#3f5138', PRETO = '#231a1b';
  const acaso = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  /* ---------- peças ---------- */
  function casca(o, { parede, lado, piso, t = 1, rodape = OURO }) {
    o.caixa(0, -.5, 0, 10.4, .5, 8.4, NOITE).caixa(0, -.04, 0, 10, .05, 8, piso, { t, g: .25 });
    o.caixa(0, -.5, -4.1, 10.4, 5.6, .2, parede, { t: 4 }).caixa(-5.1, -.5, 0, .2, 5.6, 8.4, lado, { t: 4 });
    o.caixa(0, 0, -3.97, 10, .22, .06, rodape, { g: .6 }).caixa(-4.97, 0, 0, .06, .22, 8, rodape, { g: .6 });
    o.caixa(.0, 5.1, -4.1, 10.4, .1, .24, OURO, { g: .8 }).caixa(-5.1, 5.1, 0, .24, .1, 8.4, OURO, { g: .8 });
  }
  function livros(o, x, y, z, larg, r, naLateral) {
    const cores = [VINHO, BORDO, ROSA, BEGE, '#7a6a64', VERDE2, CREME, '#a8323f'];
    let p = 0;
    while (p < larg - .08) {
      const w = .07 + r() * .09, h = .36 + r() * .22, c = cores[r() * cores.length | 0];
      if (r() < .07) { p += .14; continue; }
      const pos = p + w / 2 - larg / 2;
      if (naLateral) { o.caixa(x, y, z + pos, .3, h, w * .92, c, { g: .15 }); o.caixa(x + .152, y + h * .72, z + pos, .005, .025, w * .93, OURO, { g: .9 }); }
      else { o.caixa(x + pos, y, z, w * .92, h, .3, c, { g: .15 }); o.caixa(x + pos, y + h * .72, z + .152, w * .93, .025, .005, OURO, { g: .9 }); }
      p += w;
    }
  }
  function estante(o, x, z, larg, alt, r, { lateral = false, cor = MADEIRA } = {}) {
    const n = Math.floor(alt / .78);
    const cx = (a, y, b, w, h, d, c) => lateral ? o.caixa(x + b, y, z + a, d, h, w, c, { t: 5, g: .2 }) : o.caixa(x + a, y, z + b, w, h, d, c, { t: 5, g: .2 });
    cx(0, 0, -.2, larg, alt, .06, '#3a1712'); cx(-larg / 2, 0, 0, .09, alt, .46, cor); cx(larg / 2, 0, 0, .09, alt, .46, cor);
    for (let i = 0; i <= n; i++) {
      const y = i * (alt - .08) / n;
      cx(0, y, 0, larg, .07, .46, cor);
      if (i < n) livros(o, lateral ? x : x, y + .07, z, larg - .16, r, lateral);
    }
    cx(0, alt, .02, larg + .16, .1, .52, cor);
  }
  function mesa(o, x, z, w, d, { cor = MADEIRA, h = 1.25, gavetas = false, redonda = false } = {}) {
    if (redonda) { o.cil(x, h, z, w / 2, .1, cor, { t: 5, g: .5, seg: 40 }).aro(x, h + .05, z, w / 2, .035, OURO, { rx: Math.PI / 2, g: 1 }); o.torno(x, 0, z, [[0, 0], [w * .3, 0], [w * .1, .15], [.09, .6], [.14, h]], OURO, { g: .9 }); return; }
    o.caixa(x, h, z, w, .11, d, cor, { t: 5, g: .55 }).caixa(x, h - .14, z, w - .16, .14, d - .16, cor, { t: 5 });
    if (gavetas) [-1, 1].forEach(s => { o.caixa(x + s * (w / 2 - .42), 0, z, .74, h - .1, d - .14, cor, { t: 5, g: .2 }); for (let i = 0; i < 3; i++) { o.caixa(x + s * (w / 2 - .42), .12 + i * .34, z + d / 2 - .055, .6, .28, .02, MADEIRA2, { t: 5 }); o.bola(x + s * (w / 2 - .42), .26 + i * .34, z + d / 2 - .02, .035, OURO, { g: 1 }); } });
    else [-1, 1].forEach(a => [-1, 1].forEach(b => o.cil(x + a * (w / 2 - .12), 0, z + b * (d / 2 - .12), .035, h - .1, OURO, { r1: .065, g: .9 })));
  }
  function cadeira(o, x, z, ry, cor = BORDO) {
    const p = (dx, dz) => [x + dx * Math.cos(ry) + dz * Math.sin(ry), z - dx * Math.sin(ry) + dz * Math.cos(ry)];
    o.caixa(x, .68, z, .86, .18, .8, cor, { ry, g: .15 });
    const e = p(0, -.38); o.arco(e[0], .8, e[1], .86, 1.15, .16, cor, { ry, g: .15 });
    [-1, 1].forEach(s => { const a = p(s * .46, 0); o.caixa(a[0], .68, a[1], .12, .46, .66, cor, { ry }); });
    o.cil(x, .1, z, .06, .6, OURO, { g: .9 });
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4 + ry; o.tubo([x, .14, z], [x + Math.cos(a) * .42, .05, z + Math.sin(a) * .42], .035, OURO, { g: .9 }); }
  }
  function abajur(o, x, y, z, { cor = CREME, h = .62 } = {}) {
    o.cil(x, y, z, .15, .04, OURO, { g: 1 }).tubo([x, y, z], [x, y + h, z], .022, OURO, { g: 1 });
    o.torno(x, y + h - .12, z, [[.28, 0], [.17, .3]], cor, { e: .38 }).torno(x, y + h - .12, z, [[.285, -.012], [.28, .02]], OURO, { g: 1 });
  }
  function vela(o, x, y, z, h = .28) { o.cil(x, y, z, .055, h, BRANCO, { e: .04 }).bola(x, y + h + .07, z, .032, '#ffb649', { sy: 2.1, e: 1 }); }
  function planta(o, x, z, r, { h = 1.5, vaso = ROSA, y = 0, k = 1 } = {}) {
    o.torno(x, y, z, [[0, 0], [.2 * k, 0], [.33 * k, .42 * k], [.28 * k, .48 * k], [.3 * k, .52 * k], [0, .5 * k]], vaso, { g: .4 });
    for (let i = 0; i < 46; i++) {
      const a = r() * 6.28, d = r() * .55 * k, yy = y + .5 * k + r() * h * k, q = [x + Math.cos(a) * d, yy, z + Math.sin(a) * d];
      if (i % 5 === 0) o.tubo([x, y + .45 * k, z], q, .012 * k, VERDE2);
      o.bola(q[0], q[1], q[2], (.09 + r() * .07) * k, r() < .5 ? VERDE : VERDE2, { seg: 8, sy: .35, g: .25 });
    }
  }
  function secas(o, x, y, z, r, k = 1) {
    o.torno(x, y, z, [[0, 0], [.11 * k, 0], [.17 * k, .17 * k], [.05 * k, .34 * k], [.075 * k, .4 * k]], BRANCO, { g: .55 });
    for (let i = 0; i < 22; i++) { const q = [x + (r() - .5) * .62 * k, y + (.62 + r() * .45) * k, z + (r() - .5) * .5 * k]; o.tubo([x, y + .36 * k, z], q, .005 * k, '#b59a74'); for (let j = 0; j < 3; j++) o.bola(q[0] + (r() - .5) * .08 * k, q[1] + (r() - .3) * .07 * k, q[2] + (r() - .5) * .08 * k, .026 * k, r() < .3 ? ROSA : '#efe2c8', { seg: 6 }); }
  }
  function moldura(o, x, y, z, w, h, arte, { lateral = false, cor = OURO, r } = {}) {
    const b = (dx, dy, prof, ww, hh, c, op) => lateral ? o.caixa(x + prof, y + dy, z - dx, .03, hh, ww, c, op) : o.caixa(x + dx, y + dy, z + prof, ww, hh, .03, c, op);
    b(0, 0, 0, w + .14, h + .14, cor, { g: .9 }); b(0, .07, .012, w, h, CREME);
    if (arte === 'sol') { b(0, .07, .024, w, h * .4, BORDO); b(w * .12, h * .45, .03, w * .3, h * .3, CEREJA); b(-w * .2, h * .3, .036, w * .22, h * .42, ROSA); }
    else if (arte === 'grafico') { for (let i = 0; i < 5; i++) b(-w * .34 + i * w * .17, .12, .028, w * .1, h * (.2 + i * .13), i % 2 ? BORDO : CEREJA); }
    else if (arte === 'foto') { b(0, .13, .026, w * .82, h * .82, ROSA); b(0, .13, .032, w * .82, h * .3, VINHO); }
    else for (let i = 0; i < 5; i++) b(-w * (r ? r() : .5) * .08, h * (.18 + i * .15), .028, w * (.5 + ((i * 7) % 3) * .1), .018, '#9b7a70');
  }
  function janela(o, x, y, w, h, hora, { lateral = false, z = -3.98, predios, r } = {}) {
    const noite = hora === 'noite', tarde = hora === 'tarde';
    const vidro = noite ? '#1d2348' : tarde ? '#f0a27c' : '#d9ecf2';
    const p = (dx, prof) => lateral ? [-4.98 + prof, x - dx] : [x + dx, z + prof];
    const ry = lateral ? Math.PI / 2 : 0;
    let q = p(0, 0); o.arco(q[0], y - .12, q[1], w + .26, h + .26, .05, BRANCO, { ry });
    q = p(0, .04); o.arco(q[0], y, q[1], w, h, .02, vidro, { ry, e: noite ? .12 : .4 });
    if (noite) { q = p(w * .2, .06); o.bola(q[0], y + h * .72, q[1], .17, '#fff2cf', { e: .8, sx: lateral ? .15 : 1, sz: lateral ? 1 : .15 }); for (let i = 0; i < 14; i++) { q = p((r() - .5) * w * .8, .06); o.bola(q[0], y + h * (.4 + r() * .45), q[1], .016, '#ffffff', { e: 1, seg: 6 }); } }
    if (predios) for (let i = 0; i < 9; i++) {
      const lw = w / 9, dx = -w / 2 + lw * (i + .5), ph = h * (.18 + r() * .38);
      q = p(dx, .07); o.caixa(q[0], y, q[1], lw * .9, ph, .02, noite ? '#120a1c' : tarde ? '#8a3a4a' : '#9fb2bf', { ry });
      for (let k = 0; k < 4; k++) if (r() < (noite ? .8 : .25)) { q = p(dx + (r() - .5) * lw * .4, .085); o.caixa(q[0], y + r() * ph * .85, q[1], .05, .06, .01, '#ffd98a', { ry, e: noite ? .8 : .1 }); }
    }
    q = p(0, .09); o.caixa(q[0], y, q[1], .05, h - w / 2 + w / 2 - .04, .03, BRANCO, { ry }); o.caixa(q[0], y + h * .48, q[1], w, .05, .03, BRANCO, { ry });
    q = p(0, .14); o.caixa(q[0], y - .18, q[1], w + .4, .08, .24, BRANCO, { ry, g: .4 });
  }
  function cortina(o, x, y0, h, cor, z = -3.75) { for (let i = 0; i < 5; i++) o.cil(x + i * .13, y0, z + (i % 2) * .07, .09, h, cor, { r1: .075, g: .2, seg: 10 }); o.tubo([x - .2, y0 + h + .03, z], [x + .75, y0 + h + .03, z], .03, OURO, { g: 1 }); }
  function xicara(o, x, y, z, cor = BRANCO) { o.cil(x, y, z, .17, .02, cor, { g: .7 }).torno(x, y + .02, z, [[0, 0], [.07, 0], [.105, .15], [.095, .15], [.07, .03], [0, .03]], cor, { g: .7 }).aro(x + .12, y + .09, z, .045, .014, cor, { g: .7 }).cil(x, y + .13, z, .095, .004, '#5b3222', { g: .8 }); }
  function pilha(o, x, y, z, n, r, ry = 0) { const c = [BORDO, BEGE, VINHO, ROSA, CREME]; for (let i = 0; i < n; i++) { const w = .62 - r() * .12, a = ry + (r() - .5) * .35; o.caixa(x, y + i * .11, z, w, .03, .44, c[(i * 2 + 1) % 5], { ry: a }).caixa(x, y + i * .11 + .03, z, w - .05, .06, .41, BRANCO, { ry: a }).caixa(x, y + i * .11 + .09, z, w, .025, .44, c[(i * 2 + 1) % 5], { ry: a }); } }
  function papel(o, x, y, z, ry, w = .42, d = .55, cor = BRANCO) { o.caixa(x, y, z, w, .008, d, cor, { ry }); for (let i = 0; i < 5; i++) o.caixa(x + Math.sin(ry) * (i - 2) * .08, y + .009, z + Math.cos(ry) * (i - 2) * .08, w * .7, .002, .012, '#b79a92', { ry }); }
  function cerejas(o, x, y, z, k = 1) { [[-.08, 0, .02], [.09, 0, -.03]].forEach(([a, , b]) => { o.bola(x + a * k, y + .085 * k, z + b * k, .085 * k, '#7d0a1c', { g: 1 }); o.tubo([x + a * k, y + .16 * k, z + b * k], [x + .02 * k, y + .36 * k, z], .008 * k, '#6b7a3a'); }); o.bola(x + .09 * k, y + .36 * k, z, .06 * k, VERDE, { sy: .25, sz: .5 }); }
  function notebook(o, x, y, z, ry = 0) { const s = Math.sin(ry), c = Math.cos(ry); o.caixa(x, y, z, .82, .035, .56, '#c9bfb8', { ry, g: .9 }).caixa(x, y + .036, z + .06 * c, .68, .004, .3, '#5c5052', { ry }); o.caixa(x - s * .3, y + .02, z - c * .3, .82, .54, .03, '#c9bfb8', { ry, g: .9 }).caixa(x - s * .28, y + .06, z - c * .28, .74, .46, .008, '#f1cdd2', { ry, e: .35 }); }
  function relogio(o, x, y, z, r = .4) { o.cil(x, y, z, r, .05, CREME, { rx: Math.PI / 2, seg: 32 }).aro(x, y, z + .06, r, .045, OURO, { g: 1 }); const h = new Date(); const a = (h.getHours() % 12 + h.getMinutes() / 60) / 12 * 6.28, m = h.getMinutes() / 60 * 6.28; o.tubo([x, y, z + .08], [x + Math.sin(a) * r * .5, y + Math.cos(a) * r * .5, z + .08], .022, VINHO).tubo([x, y, z + .09], [x + Math.sin(m) * r * .75, y + Math.cos(m) * r * .75, z + .09], .013, VINHO); }
  function tapete(o, x, z, w, d, cor, redondo) { if (redondo) { o.cil(x, .005, z, w / 2, .025, cor, { t: 2, seg: 48 }); o.cil(x, .002, z, w / 2 + .1, .012, OURO, { seg: 48 }); } else { o.caixa(x, .002, z, w + .18, .012, d + .18, OURO); o.caixa(x, .006, z, w, .025, d, cor, { t: 2 }); } }
  function almofada(o, x, y, z, cor, ry = 0, k = 1) { o.bola(x, y + .14 * k, z, .38 * k, cor, { sy: .4, sz: .82, ry }); o.bola(x, y + .29 * k, z, .03 * k, OURO, { g: 1 }); }

  /* ---------- luz de cada hora ---------- */
  function luz(hora, pontos) {
    if (hora === 'noite') return { sol: [.35, .75, .55], cor: [.42, .45, .75], ceu: [.17, .15, .27], chao: [.09, .05, .07], pontos: pontos.map(p => ({ p, c: [2.5, 1.5, .75] })) };
    if (hora === 'tarde') return { sol: [.75, .5, .45], cor: [1.35, .78, .5], ceu: [.5, .38, .42], chao: [.25, .13, .11], pontos: pontos.map(p => ({ p, c: [1.4, .8, .4] })) };
    return { sol: [.5, .85, .5], cor: [1.12, .98, .85], ceu: [.55, .5, .54], chao: [.3, .21, .19], pontos: pontos.map(p => ({ p, c: [.65, .42, .22] })) };
  }
  const horaDoDia = () => { const h = new Date().getHours(); return h >= 19 || h < 6 ? 'noite' : h >= 16 ? 'tarde' : 'dia'; };

  /* ---------- as oito salas ---------- */
  const LISTA = [
    { id: 'coordenadora', nome: 'Coordenadora pessoal', sala: 'Sala de comando', faz: 'Cuida da agenda, das prioridades e do que não pode escapar no seu dia.',
      atalhos: [['Quadro da semana', 'semana', [-1.4, 3.9, -3.9]], ['Mesa do dia', 'dia', [.4, 1.7, -.6]], ['Arquivo de tarefas', 'tarefas', [-4.3, 2.4, .6]]],
      luzes: [[1.6, 2.3, -.9], [-3.6, 3, 1]],
      montar(o, r, hora) {
        casca(o, { parede: '#e6cdb9', lado: BORDO, piso: MADEIRA2 }); tapete(o, .2, .3, 5.6, 4.2, BORDO);
        /* quadro semanal com blocos */
        o.caixa(-1.4, 1.9, -3.95, 4.2, 2.4, .08, OURO, { g: .8 }).caixa(-1.4, 1.98, -3.9, 4.04, 2.24, .04, BRANCO);
        const cs = [VINHO, BORDO, CEREJA, ROSA, OURO];
        for (let d = 0; d < 7; d++) { const x = -3.2 + d * .6; o.caixa(x, 3.95, -3.87, .46, .1, .02, VINHO); let y = 3.75; for (let k = 0; k < 4; k++) { const h = .18 + r() * .28; if (y - h < 2.1) break; if (r() < .75) o.caixa(x, y - h, -3.87, .46, h, .025, cs[r() * 5 | 0]); y -= h + .09; } }
        janela(o, 2.9, 1.5, 1.7, 2.9, hora, { r }); cortina(o, 1.75, 0, 4.5, CEREJA); relogio(o, 4.55, 4.1, -3.9, .36);
        mesa(o, .4, -.6, 3.5, 1.6, { gavetas: true }); cadeira(o, .4, -1.85, 0, BORDO); notebook(o, .4, 1.37, -.7); abajur(o, 1.6, 1.36, -.9, { cor: CEREJA }); xicara(o, -.6, 1.36, -.25); papel(o, 1.15, 1.362, -.25, .25); pilha(o, -1, 1.36, -.85, 3, r); secas(o, -.35, 1.36, -1.05, r, .8);
        cadeira(o, -1.3, 1.5, 2.6, ROSA);
        estante(o, -4.7, .6, 3, 3.1, r, { lateral: true }); moldura(o, -4.96, 3.6, -2, 1, 1.1, 'sol', { lateral: true });
        planta(o, -4.1, -3.1, r, { h: 2.1, k: 1.25 }); planta(o, 4.4, -2.9, r, { h: 1.1 });
        mesa(o, 3.5, 1.2, 1.2, 1.2, { redonda: true, h: .9 }); cerejas(o, 3.3, 1.02, 1.3); xicara(o, 3.75, 1.01, 1); pilha(o, 3.55, 1.01, 1.45, 2, r, .6);
      } },
    { id: 'mentora', nome: 'Mentora de desenvolvimento pessoal', sala: 'Ateliê de intenção', faz: 'Acompanha mentalização, autoconfiança e a pessoa que você está construindo.',
      atalhos: [['Espelho das metas', 'metas', [-.2, 2.9, -3.8]], ['Revisão da semana', 'revisao', [.2, .8, .4]]],
      luzes: [[.2, 1.1, .4], [-3.4, 2.2, -3.4], [3.2, 2.2, -3.4]],
      montar(o, r, hora) {
        casca(o, { parede: ROSA, lado: '#d9a9a0', piso: '#b98a68' }); tapete(o, .1, .5, 6.2, 6.2, '#e4c3b4', true);
        o.arco(-.2, 0, -3.94, 3.7, 4.6, .06, CREME, { t: 4 });
        o.cil(-.2, 2.6, -3.88, 1.15, .04, '#f3d9d2', { rx: Math.PI / 2, seg: 48, g: 1, e: .22 }).aro(-.2, 2.6, -3.82, 1.17, .08, OURO, { g: 1 });
        for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; o.tubo([-.2 + Math.cos(a) * 1.3, 2.6 + Math.sin(a) * 1.3, -3.86], [-.2 + Math.cos(a) * (i % 2 ? 1.5 : 1.72), 2.6 + Math.sin(a) * (i % 2 ? 1.5 : 1.72), -3.86], .016, OURO, { g: 1 }); }
        [[-3.4, 0], [3.2, 0]].forEach(([x]) => { o.arco(x, 1.4, -3.94, 1.15, 2.2, .06, BORDO); o.caixa(x, 1.4, -3.72, 1.2, .07, .36, OURO, { g: .9 }); vela(o, x - .28, 1.47, -3.7, .42); vela(o, x, 1.47, -3.68, .26); secas(o, x + .3, 1.47, -3.72, r, .75); });
        o.cil(.2, .42, .4, 1, .09, MADEIRA, { t: 5, g: .5, seg: 40 }).aro(.2, .47, .4, 1, .025, OURO, { rx: Math.PI / 2, g: 1 }).cil(.2, 0, .4, .5, .42, MADEIRA, { r1: .24, t: 5 });
        vela(o, -.25, .51, .3, .3); vela(o, -.05, .51, .05, .18); vela(o, -.4, .51, .6, .14); pilha(o, .55, .51, .25, 2, r, -.4); xicara(o, .45, .51, .85, ROSA); cerejas(o, .05, .51, .8, .8);
        almofada(o, -1.5, 0, .9, BORDO, .4, 1.7); almofada(o, 1.8, 0, 1.2, CEREJA, -.5, 1.6); almofada(o, .3, 0, 2.2, VINHO, 0, 1.6); almofada(o, 2.1, .2, -.2, CREME, -1, 1);
        /* banco baixo com mantas */
        o.caixa(-3.9, 0, .2, 1.7, .55, 3.4, CREME, { g: .1 }).caixa(-4.6, .55, .2, .35, .9, 3.4, CREME); almofada(o, -4.25, .55, -.8, ROSA, 1.5, 1.2); almofada(o, -4.2, .55, .5, BORDO, 1.6, 1.2); o.caixa(-3.6, .56, 1.3, 1.2, .06, .9, CEREJA, { t: 2 });
        cortina(o, -2.15, 0, 4.8, CREME, -3.8); cortina(o, 1.5, 0, 4.8, CREME, -3.8);
        planta(o, 4.2, -2.8, r, { h: 2.4, vaso: CREME, k: 1.35 }); planta(o, -4.2, 2.9, r, { h: 1, vaso: BORDO }); secas(o, 4.3, 0, 1.2, r, 2);
      } },
    { id: 'professora', nome: 'Professora e orientadora', sala: 'Biblioteca de estudo', faz: 'Organiza matérias, provas e um cronograma de estudo possível.',
      atalhos: [['Lousa das metas', 'metas', [1.3, 3.5, -3.8]], ['Mesa de estudo', 'tarefas', [.3, 1.6, .2]], ['Estante de leitura', 'leitura', [-4.4, 2.8, -.8]]],
      luzes: [[-.9, 2.2, .2], [1.6, 2.2, .2], [-3.6, 3.6, -1]],
      montar(o, r, hora) {
        casca(o, { parede: '#7c2331', lado: VINHO, piso: MADEIRA }); tapete(o, .3, .4, 6, 3.6, '#a8323f');
        estante(o, -4.7, -1.5, 3.4, 4.6, r, { lateral: true }); estante(o, -4.7, 2.2, 3.2, 4.6, r, { lateral: true });
        estante(o, -3.1, -3.7, 2.4, 4.6, r);
        /* escada da biblioteca */
        [-.3, .3].forEach(s => o.tubo([-3.4, 0, .5 + s], [-4.35, 4.1, .5 + s], .04, OURO, { g: 1 })); for (let i = 1; i < 9; i++) { const t = i / 9.4; o.tubo([-3.4 - .95 * t, 4.1 * t, .2], [-3.4 - .95 * t, 4.1 * t, .8], .03, OURO, { g: 1 }); }
        /* lousa */
        o.caixa(1.3, 1.75, -3.95, 3.5, 2.2, .07, MADEIRA2, { t: 5 }).caixa(1.3, 1.85, -3.9, 3.3, 2, .03, '#27352e', { t: 4 });
        const g = '#e9e3d3', L = (a, b, c, d) => o.tubo([a, b, -3.87], [c, d, -3.87], .011, g, { e: .12 });
        L(-.1, 2.1, -.1, 3.6); L(-.25, 2.3, 1.2, 2.3); let ant = [-.1, 2.35]; for (let i = 1; i <= 14; i++) { const x = -.1 + i * .09, y = 2.35 + Math.pow(i / 14, 2) * 1.15; L(ant[0], ant[1], x, y); ant = [x, y]; }
        for (let i = 0; i < 5; i++) { let x = 1.55; while (x < 2.75) { const w = .07 + r() * .18; L(x, 3.55 - i * .32, Math.min(2.8, x + w), 3.55 - i * .32 + (r() - .5) * .05); x += w + .06; } }
        o.caixa(1.3, 1.72, -3.84, 3.3, .05, .14, MADEIRA2);
        janela(o, 4.15, 1.6, 1.2, 2.6, hora, { r }); relogio(o, 4.15, 4.55, -3.9, .3);
        mesa(o, .3, .2, 4.6, 1.7, { cor: MADEIRA2 });
        [-.9, 1.6].forEach(x => { o.cil(x, 1.36, .2, .18, .05, OURO, { g: 1 }).tubo([x, 1.4, .2], [x, 1.86, .2], .025, OURO, { g: 1 }).cil(x - .28, 1.86, .2, .15, .56, BORDO, { rz: -Math.PI / 2, g: .9, e: .14 }); });
        pilha(o, -1.8, 1.36, -.2, 4, r); pilha(o, 2.25, 1.36, .35, 2, r, .5); papel(o, .35, 1.365, .35, .1); papel(o, .85, 1.362, .3, -.2); xicara(o, -.35, 1.36, .65); notebook(o, .4, 1.36, -.3);
        cadeira(o, -.2, -1.1, 0, VERDE2); cadeira(o, 1.1, 1.7, 3.3, VERDE2);
        /* globo */
        o.cil(3.8, 0, 1.4, .42, .07, MADEIRA, { g: .4 }).tubo([3.8, 0, 1.4], [3.8, 1, 1.4], .05, OURO, { g: 1 }).bola(3.8, 1.52, 1.4, .48, '#7fa0a6', { g: .5, seg: 24 }).aro(3.8, 1.52, 1.4, .55, .022, OURO, { rz: .4, g: 1 });
        for (let i = 0; i < 16; i++) { const a = r() * 6.28, b = (r() - .5) * 2.4; o.bola(3.8 + Math.cos(a) * Math.cos(b) * .44, 1.52 + Math.sin(b) * .44, 1.4 + Math.sin(a) * Math.cos(b) * .44, .1, '#b9a46a', { seg: 8, sy: .7 }); }
        planta(o, 4.4, -2.6, r, { h: 1.2 });
      } },
    { id: 'carreira', nome: 'Especialista em carreira', sala: 'Escritório executivo', faz: 'Currículo, LinkedIn, vagas e o plano até a próxima posição.',
      atalhos: [['Vista do futuro', 'metas', [-.4, 3.6, -3.9]], ['Mesa de trabalho', 'tarefas', [.2, 1.7, -.7]]],
      luzes: [[1.7, 2.3, -1], [-3.9, 3, .8]],
      montar(o, r, hora) {
        casca(o, { parede: '#4a121c', lado: '#4a121c', piso: '#d8c4b2', t: 3 });
        janela(o, -.4, 1.1, 4.4, 3.8, hora, { predios: true, r });
        for (let i = 0; i < 2; i++) [2.9, 4.2, -3.4, -4.6].forEach(x => { o.caixa(x, .45 + i * 2.3, -3.96, 1, 1.9, .04, OURO, { g: .8 }).caixa(x, .5 + i * 2.3, -3.93, .9, 1.8, .03, '#4a121c', { t: 5 }); });
        for (let i = 0; i < 3; i++) [-2.4, .2, 2.6].forEach(z => { o.caixa(-4.96, .45 + i * 1.5, z, .04, 1.2, 2.1, OURO, { g: .8 }).caixa(-4.93, .49 + i * 1.5, z, .03, 1.12, 2.02, '#4a121c', { t: 5 }); });
        tapete(o, .2, .2, 5.4, 4.4, VINHO);
        mesa(o, .2, -.7, 3.9, 1.65, { gavetas: true, cor: '#3b1510' }); cadeira(o, .2, -2, 0, NOITE); cadeira(o, -1, 1.15, 3.4, '#b07a62'); cadeira(o, 1.6, 1.15, 2.9, '#b07a62');
        notebook(o, .2, 1.37, -.8); abajur(o, 1.7, 1.36, -1, { cor: CREME }); papel(o, -.75, 1.362, -.45, .15); papel(o, -.7, 1.372, -.5, -.1); o.tubo([-.5, 1.39, -.2], [-.2, 1.39, -.3], .018, OURO, { g: 1 }); xicara(o, 1.05, 1.36, -.25); o.caixa(-1.35, 1.36, -1, .34, .2, .06, OURO, { g: 1 });
        [[3.5, 'foto'], [2.6, 'linhas']].forEach(([z, a], i) => moldura(o, -4.9, 2.3 + i * .1, .4 + i * 1.3 - .5, .9, .7, a, { lateral: true }));
        o.caixa(-4.45, 0, -2.2, .9, 1.1, 2.6, '#3b1510', { t: 5, g: .3 }); [-3.1, -2.3, -1.6].forEach((z, i) => { o.cil(-4.4, 1.1, z, .14, .08, NOITE).tubo([-4.4, 1.18, z], [-4.4, 1.38, z], .03, OURO, { g: 1 }); if (i % 2) o.bola(-4.4, 1.55, z, .17, OURO, { g: 1 }); else o.torno(-4.4, 1.36, z, [[.04, 0], [.18, .2], [.2, .42]], OURO, { g: 1 }); });
        /* pasta */
        o.caixa(2.75, 0, -.5, .8, .55, .24, '#7a3b26', { ry: -.25, g: .5 }).aro(2.75, .58, -.5, .16, .03, '#7a3b26', { ry: -.25 }).caixa(2.75, .36, -.5, .81, .05, .25, OURO, { ry: -.25, g: 1 });
        planta(o, 4.35, -2.9, r, { h: 2.2, vaso: NOITE, k: 1.2 }); o.tubo([4.4, 0, 1.6], [4.4, 3, 1.6], .03, OURO, { g: 1 }).cil(4.4, 0, 1.6, .3, .05, OURO, { g: 1 }).torno(4.4, 2.75, 1.6, [[.36, 0], [.2, .42]], CREME, { e: .35 });
      } },
    { id: 'pesquisadora', nome: 'Pesquisadora e analista', sala: 'Gabinete de pesquisa', faz: 'Investiga com fontes, compara opções e separa fato de opinião.',
      atalhos: [['Mapa de ideias', 'metas', [-.8, 3.4, -3.8]], ['Fichário', 'tarefas', [-4.3, 2.2, -.5]], ['Acervo de leituras', 'leitura', [1.2, 1.7, .2]]],
      luzes: [[1.7, 2.2, -.3], [-3.5, 3.2, 1]],
      montar(o, r, hora) {
        casca(o, { parede: BEGE, lado: '#b9877a', piso: MADEIRA2 });
        /* mapa com alfinetes e fios */
        o.caixa(-.8, 1.7, -3.95, 4.6, 2.7, .07, MADEIRA, { t: 5 }).caixa(-.8, 1.82, -3.91, 4.36, 2.46, .03, '#ecd9bd', { t: 4 });
        [[-2.2, 3.5, 20], [-1.8, 2.6, 14], [-.4, 3.4, 16], [-.2, 2.7, 18], [.6, 3.5, 24], [1, 2.4, 8]].forEach(([x, y, n]) => { for (let i = 0; i < n; i++) o.bola(x + (r() - .5) * .6, y + (r() - .5) * .45, -3.89, .1 + r() * .07, '#b08a6a', { seg: 8, sz: .08 }); });
        const pts = [[-2.3, 3.6], [-1.7, 2.5], [-.3, 3.5], [.7, 3.6], [1.1, 2.4], [-.2, 2.5]]; pts.forEach(([x, y], i) => { o.bola(x, y, -3.8, .06, CEREJA, { g: 1 }); const q = pts[(i + 1) % pts.length]; o.tubo([x, y, -3.81], [q[0], q[1], -3.81], .008, BORDO); });
        [[-2.6, 2, .05], [1.05, 3.9, -.08], [.25, 1.95, .1]].forEach(([x, y, a]) => o.caixa(x, y, -3.87, .5, .4, .01, BRANCO, { rz: a }));
        /* fichário de gavetinhas */
        o.caixa(-4.45, 0, -.5, .9, 2.9, 3.4, MADEIRA, { t: 5, g: .25 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { o.caixa(-3.98, .18 + i * .44, -1.94 + j * .48, .03, .38, .42, MADEIRA2, { t: 5 }); o.caixa(-3.955, .38 + i * .44, -1.94 + j * .48, .015, .08, .18, CREME); o.bola(-3.94, .28 + i * .44, -1.94 + j * .48, .03, OURO, { g: 1 }); }
        pilha(o, -4.35, 2.9, -1.4, 3, r, 1.5); secas(o, -4.4, 2.9, .6, r);
        mesa(o, 1.2, -.2, 3.4, 1.7); cadeira(o, 1.2, -1.5, 0, '#7a4a3a'); abajur(o, 2.4, 1.36, -.5, { cor: VERDE }); papel(o, .5, 1.362, .1, .3, .7, .55, '#ecd9bd'); papel(o, 1.4, 1.365, .2, -.15); pilha(o, .1, 1.36, -.55, 3, r); o.aro(1.9, 1.4, .25, .17, .022, OURO, { rx: Math.PI / 2, g: 1 }).tubo([2.02, 1.4, .37], [2.25, 1.4, .6], .028, MADEIRA);
        /* microscópio */
        o.caixa(1.15, 1.36, -.55, .3, .07, .42, NOITE, { g: .9 }).tubo([1.15, 1.4, -.7], [1.15, 1.85, -.62], .05, OURO, { g: 1 }).tubo([1.15, 1.82, -.62], [1.15, 2.05, -.35], .065, NOITE, { g: 1 }).tubo([1.15, 1.82, -.62], [1.15, 1.62, -.4], .045, OURO, { g: 1 }).caixa(1.15, 1.56, -.44, .24, .03, .22, NOITE);
        /* luneta */
        [[3.7, 1.4], [4.5, 1.6], [4.1, 2.3]].forEach(([x, z]) => o.tubo([x, 0, z], [4.1, 1.55, 1.75], .035, MADEIRA)); o.tubo([3.7, 1.5, 2.2], [4.6, 2.05, 1.2], .13, OURO, { g: 1 }).tubo([4.55, 2.02, 1.26], [4.8, 2.17, .98], .17, NOITE, { g: .8 });
        janela(o, 3.4, 1.5, 1.7, 2.9, hora, { r }); planta(o, 4.4, -2.9, r, { h: 1.3, vaso: BORDO }); tapete(o, 1.2, .3, 4, 3, '#8a4b55');
      } },
    { id: 'criativa', nome: 'Assistente criativa e audiovisual', sala: 'Estúdio de criação', faz: 'Roteiros, ideias de post, gravação e edição.',
      atalhos: [['Câmera e gravação', 'tarefas', [1.6, 2.6, 1.2]], ['Parede de inspiração', 'metas', [-4.9, 3, -.5]]],
      luzes: [[-3.3, 3.4, .2], [3.6, 3.4, -.8]],
      montar(o, r, hora) {
        casca(o, { parede: '#2c1016', lado: '#3a141d', piso: '#6a5a55', t: 4, rodape: CEREJA });
        /* fundo infinito */
        o.caixa(-.9, 0, -3.8, 4.4, 4.4, .06, CEREJA).caixa(-.9, .01, -2.5, 4.4, .02, 2.6, CEREJA); o.tubo([-3.2, 4.5, -3.75], [1.4, 4.5, -3.75], .07, OURO, { g: 1 });
        /* poltrona de set */
        const cx = -1, cz = -1.7; [-.4, .4].forEach(s => { o.tubo([cx + s, 0, cz - .35], [cx + s, 1.05, cz + .3], .035, MADEIRA2); o.tubo([cx + s, 0, cz + .35], [cx + s, 1.05, cz - .3], .035, MADEIRA2); o.tubo([cx + s, 1, cz - .3], [cx + s, 2.05, cz - .38], .035, MADEIRA2); }); o.caixa(cx, 1.02, cz, .9, .07, .7, CREME).caixa(cx, 1.65, cz - .36, .9, .36, .05, CREME);
        /* câmera no tripé */
        [[1.1, .8], [2.2, .9], [1.7, 2]].forEach(([x, z]) => o.tubo([x, 0, z], [1.65, 1.75, 1.2], .035, PRETO, { g: .8 }));
        o.caixa(1.65, 1.75, 1.2, .52, .38, .72, PRETO, { ry: .35, g: .8 }).tubo([1.5, 1.94, .8], [1.34, 1.94, .38], .17, '#15101a', { g: 1 }).tubo([1.36, 1.94, .43], [1.3, 1.94, .28], .19, PRETO, { g: 1 }).bola(1.78, 2.2, 1.4, .05, CEREJA, { e: 1 }).caixa(1.9, 1.9, 1.35, .3, .22, .04, '#f1cdd2', { ry: .35, e: .5 });
        /* caixas de luz */
        [[-3.9, .2, .75], [3.9, -1.4, -.75]].forEach(([x, z, a]) => { o.tubo([x, 0, z], [x, 3, z], .04, PRETO); for (let i = 0; i < 3; i++) o.tubo([x, .5, z], [x + Math.cos(i * 2.1) * .55, 0, z + Math.sin(i * 2.1) * .55], .03, PRETO); o.caixa(x, 2.9, z, 1.2, 1.2, .25, PRETO, { ry: a }); o.caixa(x + Math.sin(a) * .14, 2.96, z + Math.cos(a) * .14, 1.06, 1.06, .02, '#fff4dc', { ry: a, e: .75 }); });
        /* ilha de edição */
        mesa(o, 3.2, -2.8, 2.9, 1.1, { cor: NOITE }); [[2.55, .15], [3.85, -.15]].forEach(([x, a]) => { o.caixa(x, 1.36, -3.05, .22, .04, .2, PRETO).tubo([x, 1.38, -3.05], [x, 1.6, -3.08], .03, PRETO).caixa(x, 1.6, -3.1, 1.16, .72, .05, PRETO, { ry: a, g: .8 }).caixa(x, 1.65, -3.065, 1.06, .62, .008, '#3a1e30', { ry: a, e: .6 }); for (let i = 0; i < 4; i++) { let px = -.48; while (px < .4) { const w = .08 + r() * .22; o.caixa(x + px + w / 2, 1.7 + i * .08, -3.052, w * .9, .055, .004, [CEREJA, OURO, ROSA, '#8fb3a6'][i], { ry: a, e: .5 }); px += w; } } o.caixa(x, 1.97, -3.052, .6, .28, .004, ROSA, { ry: a, e: .55 }); });
        o.caixa(3.2, 1.36, -2.55, .8, .04, .26, '#c9bfb8', { g: .8 }); cadeira(o, 3.2, -1.7, Math.PI - .15, CEREJA);
        /* claquete, fita e fotos */
        o.caixa(-2.7, 0, 1.9, .9, .6, .06, PRETO, { ry: .5 }).caixa(-2.7, .62, 1.9, .9, .14, .07, BRANCO, { ry: .5, rz: 0 }); for (let i = 0; i < 4; i++) o.caixa(-2.98 + i * .22, .62, 2.06 - i * .12, .09, .141, .075, PRETO, { ry: .5 });
        o.aro(-.9, .06, 2.4, .42, .05, PRETO, { rx: Math.PI / 2 }).aro(-.9, .06, 2.4, .18, .05, OURO, { rx: Math.PI / 2, g: 1 });
        o.tubo([-4.9, 4.1, -2.8], [-4.9, 3.95, 2.4], .008, OURO); for (let i = 0; i < 7; i++) { const z = -2.5 + i * .75; o.caixa(-4.93, 3.2 - (i % 2) * .08, z, .02, .68, .55, BRANCO, { rx: (r() - .5) * .14 }); o.caixa(-4.915, 3.34 - (i % 2) * .08, z, .015, .48, .47, [CEREJA, ROSA, BORDO, OURO][i % 4], { e: .06 }); }
        moldura(o, -4.95, 1.3, -1.6, 1.3, 1.1, 'sol', { lateral: true }); moldura(o, -4.95, 1.3, .6, 1.8, 1.2, 'foto', { lateral: true });
        /* letreiro em arco */
        o.aro(3.3, 3.5, -3.9, .75, .045, '#ff8fab', { e: 1 }).aro(3.3, 3.5, -3.9, .5, .03, '#ffd38a', { e: 1 });
      } },
    { id: 'diario', nome: 'Assistente de diário e memória', sala: 'Recanto da memória', faz: 'Guarda o que você viveu, sentiu e não quer esquecer.',
      atalhos: [['Escrivaninha', 'revisao', [2.2, 2, -1.6]], ['Banco de leitura', 'leitura', [-2, 1.7, -3]]],
      luzes: [[2.9, 2.3, -2.2], [-4, 2.4, -.5], [-1.8, 3.4, -3]],
      montar(o, r, hora) {
        casca(o, { parede: '#d9b4ac', lado: '#6e1a28', piso: MADEIRA2 });
        /* janela com banco */
        janela(o, -1.9, 1.45, 2.8, 3.2, hora, { r }); o.caixa(-1.9, 0, -3.45, 3.6, .75, 1.05, CREME, { t: 4 }).caixa(-1.9, .75, -3.45, 3.5, .2, 1, BORDO, { g: .15 }); almofada(o, -3.2, .95, -3.5, ROSA, .3, 1.15); almofada(o, -.65, .95, -3.5, CREME, -.3, 1.15); almofada(o, -2.5, .95, -3.6, CEREJA, 0, .9); papel(o, -1.6, .96, -3.2, .5, .5, .36); cortina(o, -3.95, 0, 4.9, VINHO, -3.75); cortina(o, -.35, 0, 4.9, VINHO, -3.75);
        /* escrivaninha antiga */
        mesa(o, 2.6, -2.9, 2.5, 1.15, { cor: '#6a2a20' }); o.caixa(2.6, 1.36, -3.35, 2.4, .75, .25, '#6a2a20', { t: 5 }); for (let i = 0; i < 5; i++) { o.caixa(1.65 + i * .48, 1.45, -3.21, .4, .22, .02, MADEIRA2); o.bola(1.65 + i * .48, 1.56, -3.18, .028, OURO, { g: 1 }); } secas(o, 1.6, 2.11, -3.35, r, .8); abajur(o, 3.4, 1.36, -2.8, { cor: CEREJA });
        o.caixa(2.35, 1.36, -2.75, .95, .04, .6, VINHO, { ry: .06 }).caixa(2.12, 1.4, -2.75, .43, .02, .55, BRANCO, { ry: .06 }).caixa(2.59, 1.4, -2.78, .43, .02, .55, BRANCO, { ry: .06 }).caixa(2.36, 1.422, -2.76, .02, .004, .55, CEREJA, { ry: .06 }); o.tubo([2.95, 1.4, -2.5], [3.2, 1.75, -2.65], .016, OURO, { g: 1 }).cil(2.95, 1.36, -2.5, .08, .12, NOITE, { g: 1 });
        cadeira(o, 2.3, -1.65, Math.PI - .2, '#a8626a');
        /* parede de retratos */
        [[-2.6, 2.6, .8, 1, 'foto'], [-1.4, 3.3, .7, .6, 'sol'], [-1.3, 2.2, .6, .75, 'foto'], [-.3, 2.8, .85, 1.05, 'linhas'], [.8, 2.3, .6, .6, 'foto'], [.9, 3.25, .65, .8, 'sol'], [2.1, 2.8, .9, .7, 'foto']].forEach(([z, y, w, h, a]) => moldura(o, -4.95, y, z, w, h, a, { lateral: true }));
        o.caixa(-4.5, 0, -.2, .85, 1.3, 3, MADEIRA, { t: 5, g: .3 }); for (let i = 0; i < 3; i++) { o.caixa(-4.05, .25, -1.15 + i * .95, .03, .85, .85, MADEIRA2, { t: 5 }); o.bola(-4.02, .72, -1.15 + i * .95, .035, OURO, { g: 1 }); }
        abajur(o, -4.45, 1.3, -1, { cor: ROSA }); o.caixa(-4.45, 1.3, .1, .5, .28, .7, BORDO, { g: .6 }).caixa(-4.45, 1.7, -.2, .5, .06, .7, BORDO, { rx: -1.1, g: .6 }).caixa(-4.45, 1.58, .1, .4, .02, .6, OURO, { g: 1 }); vela(o, -4.4, 1.3, .85, .35); cerejas(o, -4.4, 1.3, 1.15, .9);
        tapete(o, .6, .4, 5, 5, '#9a3a48', true);
        o.torno(.9, 0, .7, [[0, 0], [.75, 0], [.85, .35], [.75, .55], [0, .58]], ROSA, { seg: 32 }); almofada(o, .9, .55, .7, CREME, .6, .9);
        for (let i = 0; i < 6; i++) papel(o, 3.4 + (i % 3) * .06, .02 + i * .035, 1.4, i * .25, .6, .4, i % 2 ? CREME : BRANCO); o.caixa(3.45, .23, 1.4, .66, .04, .05, CEREJA, { ry: .7 }).caixa(3.45, .23, 1.4, .05, .045, .46, CEREJA, { ry: .7 });
        planta(o, 4.4, -2.7, r, { h: 1.6, vaso: CREME });
      } },
    { id: 'financeira', nome: 'Assistente financeira', sala: 'Casa-forte e contabilidade', faz: 'Orçamento, gastos, cofrinhos e o que sobra para os seus planos.',
      atalhos: [['Cofre dos objetivos', 'metas', [2.5, 3.2, -3.6]], ['Livro-caixa', 'tarefas', [-.3, 1.7, -.4]]],
      luzes: [[-1.9, 2.3, -.7], [3, 3.6, -2]],
      montar(o, r, hora) {
        casca(o, { parede: '#3f4a36', lado: '#4e5b43', piso: '#dccab8', t: 3 });
        /* porta do cofre */
        o.cil(2.5, 2.3, -3.9, 1.75, .06, OURO, { rx: Math.PI / 2, seg: 48, g: .9 }).cil(2.5, 2.3, -3.8, 1.5, .12, '#8d8079', { rx: Math.PI / 2, seg: 48, g: 1 }).aro(2.5, 2.3, -3.66, 1.25, .06, '#b9aca4', { g: 1 });
        for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; o.bola(2.5 + Math.cos(a) * 1.4, 2.3 + Math.sin(a) * 1.4, -3.64, .075, OURO, { g: 1 }); }
        o.aro(2.5, 2.3, -3.45, .58, .055, OURO, { g: 1 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; o.tubo([2.5, 2.3, -3.47], [2.5 + Math.cos(a) * .74, 2.3 + Math.sin(a) * .74, -3.47], .04, OURO, { g: 1 }); o.bola(2.5 + Math.cos(a) * .76, 2.3 + Math.sin(a) * .76, -3.47, .07, OURO, { g: 1 }); } o.bola(2.5, 2.3, -3.42, .17, OURO, { g: 1 });
        moldura(o, -3.5, 2.2, -3.94, 1.6, 1.3, 'grafico'); moldura(o, -1.5, 2.5, -3.94, 1.1, .9, 'linhas'); relogio(o, -.1, 3.6, -3.9, .42);
        estante(o, -4.7, .2, 4.2, 3.1, r, { lateral: true, cor: '#3b1510' });
        mesa(o, -.4, -.4, 3.8, 1.7, { gavetas: true, cor: '#3b1510' }); cadeira(o, -.4, -1.75, 0, BORDO); o.caixa(-.4, 1.36, -.25, 1.7, .012, .95, VERDE2);
        o.caixa(-.75, 1.372, -.25, .6, .045, .75, BRANCO, { ry: .05 }).caixa(-.1, 1.372, -.28, .6, .045, .75, BRANCO, { ry: .05 }); for (let i = 0; i < 7; i++) { o.caixa(-.75, 1.42, -.53 + i * .09, .45, .002, .01, '#b79a92', { ry: .05 }); o.caixa(-.1, 1.42, -.56 + i * .09, .45, .002, .01, i % 3 ? '#b79a92' : CEREJA, { ry: .05 }); }
        abajur(o, -1.9, 1.36, -.7, { cor: VERDE }); xicara(o, .8, 1.36, .15);
        [[.65, -.75, 7], [.88, -.62, 4], [1.1, -.8, 10], [1.02, -.48, 2]].forEach(([x, z, n]) => { for (let i = 0; i < n; i++) o.cil(x, 1.36 + i * .036, z, .11, .03, OURO, { g: 1 }); });
        /* balança */
        o.cil(-1.35, 1.36, .05, .16, .05, OURO, { g: 1 }).tubo([-1.35, 1.4, .05], [-1.35, 2.05, .05], .024, OURO, { g: 1 }).tubo([-1.75, 2.02, .05], [-.95, 2.02, .05], .018, OURO, { g: 1 }); [-.4, .4].forEach(s => { o.tubo([-1.35 + s, 2.02, .05], [-1.35 + s, 1.75, .05], .005, OURO); o.torno(-1.35 + s, 1.7, .05, [[0, 0], [.18, .04], [.19, .07]], OURO, { g: 1 }); });
        /* potes dos sonhos */
        o.caixa(3.7, 0, -.4, 1.4, .9, 1.9, '#3b1510', { t: 5, g: .3 }); [-1, -.4, .2].forEach((z, i) => { o.torno(3.7, .9, z, [[0, 0], [.22, 0], [.25, .34], [.16, .44], [.17, .5]], '#e8d9d0', { g: 1, e: .06 }); for (let k = 0; k < 3 + i * 3; k++) o.cil(3.7 + (r() - .5) * .2, 1.36 + k * .012, z + (r() - .5) * .2, .09, .025, OURO, { g: 1, rx: (r() - .5) * .6 }); o.cil(3.7, 1.4, z, .18, .05, CEREJA); });
        tapete(o, -.2, .6, 4.6, 3.4, '#7a1f2c'); planta(o, 4.3, 2.4, r, { h: 1.4, vaso: CREME });
      } }
  ];

  function cena(id, hora = horaDoDia()) {
    const s = LISTA.find(x => x.id === id) || LISTA[0];
    return { montar: o => s.montar(o, acaso(11 + LISTA.indexOf(s) * 97), hora), cam: { yaw: .52, pitch: .42, dist: 20.5, alvo: [-.2, 1.7, -.4], asp: 1.4, fov: 31 }, luz: luz(hora, s.luzes) };
  }
  /* natureza-morta da capa: livros, laço, café, cerejas e flores secas */
  const capa = () => ({
    cam: { yaw: .08, pitch: .36, dist: 8.2, alvo: [0, .75, 0], asp: 1.5, fov: 30 },
    luz: { sol: [-.75, .7, .42], cor: [1.55, 1.2, .9], ceu: [.44, .37, .38], chao: [.28, .17, .14], raio: 4.5, pontos: [{ p: [2.6, 1.8, 1.4], c: [.5, .25, .18] }] },
    montar(o) {
      const r = acaso(5);
      o.caixa(0, -.4, .2, 16, .4, 6, '#6a3323', { t: 5, g: .35 }); o.caixa(0, -.4, -2.2, 16, 7, .2, '#e4cdb8', { t: 4 });
      for (let i = 0; i < 6; i++) o.caixa(-4.4 + i * .42, 0, -2.08, .17, 5, .02, '#f7e8d6', { rz: -.5, e: .05 });
      for (let i = 0; i < 9; i++) o.cil(3.2 + i * .24, 0, -1.7 + (i % 2) * .14, .15, 5, '#7c0f1f', { r1: .13, g: .25, seg: 12 });
      /* livros com laço de cetim */
      [[0, .22, BEGE, 2.3, 1.55, .06], [.22, .2, CREME, 2.05, 1.4, -.05], [.42, .18, VINHO, 1.85, 1.3, .1]].forEach(([y, h, c, w, d, a]) => { o.caixa(-.35, y, -.2, w, .035, d, c, { ry: a, g: .25 }).caixa(-.33, y + .035, -.2, w - .09, h - .07, d - .07, BRANCO, { ry: a }).caixa(-.35, y + h - .035, -.2, w, .035, d, c, { ry: a, g: .25 }).caixa(-.35 - w / 2 + .03, y, -.2, .07, h, d, c, { ry: a, g: .25 }); });
      o.caixa(-.35, .601, -.2, .2, .012, 1.34, BORDO, { ry: .1, g: .9 }).caixa(-.35, .603, -.2, 1.88, .012, .18, BORDO, { ry: .1, g: .9 });
      [-1, 1].forEach(s => { o.aro(-.35 + s * .19, .69, -.2, .16, .045, BORDO, { rx: 1.15, ry: s * .55, g: .9 }); o.tubo([-.35, .64, -.2], [-.35 + s * .38, .62, .42], .038, BORDO, { g: .9 }); }); o.bola(-.35, .66, -.2, .08, BORDO, { g: .9, sy: .7 });
      secas(o, -2.25, 0, -.65, r, 2.1);
      o.cil(1.55, 0, .35, .62, .05, '#8a1226', { g: .9, seg: 40 }); xicara(o, 1.55, .05, .35, '#8a1226'); o.torno(1.55, .05, .35, [[0, 0], [.24, 0], [.34, .46], [.31, .46], [.23, .06], [0, .06]], '#8a1226', { g: 1 }).cil(1.55, .43, .35, .3, .01, '#a9673f', { g: .8 }).aro(1.9, .3, .35, .13, .036, '#8a1226', { g: 1 });
      o.torno(.75, 0, 1.15, [[0, 0], [.3, 0], [.48, .1], [.5, .12], [.42, .08], [0, .06]], BRANCO, { g: .8 }); cerejas(o, .68, .06, 1.15, 1.25); cerejas(o, .9, .06, 1.22, 1.05); cerejas(o, -.9, 0, 1.25, 1.2);
      o.caixa(-1.9, 0, .85, 1.1, .09, 1.45, '#f1dccb', { ry: .42, g: .15 }).caixa(-1.9, .091, .85, .05, .012, 1.47, BORDO, { ry: .42 }); o.tubo([-1.5, .14, 1.45], [-.55, .14, 1.05], .032, OURO, { g: 1 });
    }
  });
  const pecas = { livros, estante, mesa, abajur, planta, secas, moldura, janela, cortina, xicara, pilha, papel, cerejas, notebook, relogio, tapete, almofada };
  return { pecas, LISTA, cena, capa, horaDoDia };
})();
