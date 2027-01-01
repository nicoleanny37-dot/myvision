/* o escritório vivo: sete personagens em 3D, cada uma com rotina, aparência e área de trabalho */
const Vivo = (() => {
  const VINHO = '#5c0a14', BORDO = '#8a1226', CEREJA = '#d8506e', CREME = '#f6e7d8', BEGE = '#e9d9c9', ROSA = '#c98b86', OURO = '#b08a52',
    MADEIRA = '#5a2a1e', CLARA = '#a4644a', BRANCO = '#fbf6ee', VERDE = '#56684a', VERDE2 = '#3f5138', PRETO = '#231a1b';
  const PERIODO = 64, PASSO = 1.55; /* segundos da rotina; unidades por segundo andando */
  const est = { quem: '', parado: false, consulta: '' };

  /* ---------- matrizes ---------- */
  const T = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const RX = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const RY = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const RZ = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const S = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  const M = (...l) => l.reduce((a, b) => Tres.mult(a, b));

  /* ---------- quem trabalha aqui ---------- */
  const EQUIPE = [
    { id: 'executiva', nome: 'Helena', cargo: 'Assistente executiva', jeito: 'Calma, direta e pontual. Não deixa nada escapar.', pele: '#c4875c', cabelo: '#1c1718', corte: 'coque', roupa: '#c81e2e', detalhe: '#fbf7f2', baixo: '#1f1c1d', saia: false, oculos: false, sapato: '#211d1e', alt: 1.02 },
    { id: 'analista', nome: 'Marina', cargo: 'Analista financeira', jeito: 'Precisa e paciente. Gosta de número conferido.', pele: '#f3c9a4', cabelo: '#45281f', corte: 'chanel', roupa: '#d6cdc3', detalhe: '#c22f36', baixo: '#3f1a21', saia: false, oculos: true, sapato: '#57262b', alt: .98 },
    { id: 'estrategista', nome: 'Dandara', cargo: 'Estrategista', jeito: 'Enxerga longe e transforma meta em próximo passo.', pele: '#80462f', cabelo: '#1a1617', corte: 'cachos', roupa: '#232a4a', detalhe: '#d9a83c', baixo: '#232a4a', saia: false, oculos: false, sapato: '#262c49', alt: 1.05 },
    { id: 'criativa', nome: 'Lia', cargo: 'Criativa', jeito: 'Curiosa e colorida. Anota ideia antes que fuja.', pele: '#f5cdaa', cabelo: '#c0492a', corte: 'rabo', roupa: '#e8488a', detalhe: '#f6cf45', baixo: '#3f5f8e', saia: false, oculos: false, sapato: '#eceae7', alt: .97 },
    { id: 'mentora', nome: 'Teresa', cargo: 'Mentora', jeito: 'Acolhedora e honesta. Lembra do que você já venceu.', pele: '#eab088', cabelo: '#a8a5a6', corte: 'longo', roupa: '#66703e', detalhe: '#f4efe2', baixo: '#84212b', saia: true, oculos: true, sapato: '#6c2d31', alt: 1 },
    { id: 'bibliotecaria', nome: 'Clara', cargo: 'Bibliotecária', jeito: 'Organizada e gentil. Sabe onde está cada coisa.', pele: '#f6cfae', cabelo: '#efcf68', corte: 'longo', roupa: '#7a1f37', detalhe: '#fbf7f2', baixo: '#b4926b', saia: true, oculos: true, sapato: '#211d1e', alt: .99 },
    { id: 'treinadora', nome: 'Bruna', cargo: 'Personal trainer e bem-estar', jeito: 'Confiante e acolhedora. Parceira de disciplina, sem exageros.', pele: '#a96240', cabelo: '#19151a', corte: 'rabo', roupa: '#d62a3c', detalhe: '#f08aa8', baixo: '#201e21', saia: false, oculos: false, sapato: '#eeece9', alt: 1.03, esporte: true }
  ];

  /* tom mais claro (f>1) ou mais escuro (f<1) da mesma cor */
  const tom = (h, f) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('');
  const distintivo = (o, x, y, z, cor) => { o.caixa(x, y - .018, z, .078, .026, .014, cor, { g: .7 }); [-1, 1].forEach(s => o.caixa(x + s * .02, y - .004, z, .03, .03, .012, cor, { rz: Math.PI / 4, g: .7 })); };
  const anelH = (o, y, z, R, r, cor, inc = 0, op = {}) => o.aro(0, y, z, R, r, cor, { rx: Math.PI / 2 + inc, ...op });

  /* ---------- cabelo de cada uma ---------- */
  const calota = (o, c, y = .33, z = -.035) => o.bola(0, y, z, .258, c, { seg: 28, g: .25 });
  const ondas = (o, c) => { o.bola(0, .12, -.13, .2, c, { sy: 1.25, sz: .65, g: .35 }); [-1, 1].forEach(s => [[.225, .25, -.075, .085], [.25, .16, -.065, .088], [.228, .08, -.06, .08], [.256, .01, -.06, .072]].forEach(([x, y, z, r]) => o.bola(s * x, y, z, r, c, { sy: 1.2, g: .35 }))); };
  const CABELO = {
    executiva(o, c) { calota(o, c);
      o.bola(0, .615, -.05, .115, c, { sy: .9, g: .35 }).bola(-.02, .665, -.03, .075, c, { sy: .6, sx: 1.2, g: .35 });
      o.bola(-.075, .455, .15, .068, c, { sx: 2.05, sy: .78, rz: .16, g: .35 }).bola(.12, .45, .14, .064, c, { sx: 1.65, sy: .8, rz: -.3, g: .35 }).bola(.015, .385, .205, .026, c, { sx: 2.5, sy: .75, rz: .55, g: .35 }); },
    analista(o, c) { calota(o, c, .335);
      for (let i = -2; i <= 2; i++) o.caixa(i * .066, .3, .221 - i * i * .009, .063, .125, .03, c, { ry: i * .25, g: .25 });
      o.bola(0, .19, -.11, .225, c, { sy: 1.02, sz: .78, g: .3 });
      [-1, 1].forEach(s => { o.bola(s * .21, .235, -.055, .12, c, { sy: 1.72, sx: .92, g: .3 }).bola(s * .19, .072, -.015, .058, c, { sx: 1.45, sy: .7, rz: s * .45, g: .3 }); }); },
    estrategista(o, c) {
      const N = 150; for (let i = 0; i < N; i++) { const h = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - h * h), a = i * 2.39996, x = Math.cos(a) * r * .335, y = .37 + h * .31, z = -.06 + Math.sin(a) * r * .27;
        if (y < .07 || (z > .06 && y < .43 && Math.abs(x) < .25) || (z > .14 && y < .47 && Math.abs(x) < .2)) continue; o.bola(x, y, z, .066, c, { seg: 9, g: .25 }); }
      calota(o, c);
      for (let i = -4; i <= 4; i++) o.bola(i * .042, .388 - i * i * .0048, .205 - i * i * .0042, .034, c, { seg: 9, g: .25 });
      let ant = null; for (let i = 0; i <= 16; i++) { const a = -.12 + i / 16 * (Math.PI + .24), p = [Math.cos(a) * .24, .27 + Math.sin(a) * .205, .11 + Math.max(0, Math.sin(a)) * .12]; if (ant) o.tubo(ant, p, .017, '#d9a83c', { g: 1 }); ant = p; } },
    criativa(o, c) { calota(o, c);
      o.bola(0, .2, -.12, .2, c, { sy: 1.1, sz: .7, g: .45 }); [-1, 1].forEach(s => o.bola(s * .21, .23, -.07, .105, c, { sy: 1.45, g: .45 }));
      o.bola(-.07, .465, .165, .064, c, { sx: 2.25, sy: .68, rz: .2, g: .35 }).bola(.14, .445, .15, .052, c, { sx: 1.5, sy: .82, rz: -.25, g: .35 }).bola(-.02, .39, .196, .036, c, { sx: 2.3, sy: .68, rz: .28, g: .6 }).bola(.11, .375, .192, .03, c, { sx: 1.4, sy: .8, rz: -.5, g: .6 });
      o.caixa(.198, .365, .17, .036, .11, .024, '#f4f3f1', { rz: .55, g: .9 }).caixa(.198, .385, .184, .012, .055, .006, tom(c, .8), { rz: .55 }); },
    mentora(o, c) { calota(o, c, .35, -.05);
      [-1, 1].forEach(s => { o.bola(s * .108, .452, .105, .11, c, { sx: 1.2, sy: .66, rz: -s * .5, g: .4 }).bola(s * .19, .37, .1, .065, c, { sx: .8, sy: 1.45, rz: -s * .35, g: .4 }); });
      o.tubo([0, .6, -.06], [0, .52, .13], .006, tom(c, .78)); ondas(o, c); },
    bibliotecaria(o, c) { calota(o, c);
      for (let i = -3; i <= 3; i++) o.bola(i * .053, .38 - Math.abs(i) * .007, .2 - i * i * .0055, .038, c, { sy: 1.8, sz: .62, rz: -i * .1 + .14, g: .4 });
      ondas(o, c);
      [-1, 1].forEach(s => o.bola(.17 + s * .062, .515 - s * .03, .13, .045, '#c4303a', { sx: 1.45, sy: .9, sz: .5, rz: -.45, g: .35 })); o.bola(.17, .515, .15, .03, '#a4222c', { g: .35 }); },
    treinadora(o, c) { calota(o, c);
      o.bola(0, .615, -.035, .085, c, { sy: .85, g: .35 }); anelH(o, .575, -.035, .062, .017, '#f08aa8');
      anelH(o, .43, -.035, .243, .026, '#f08aa8', -.14, { g: .3 });
      o.bola(-.11, .45, .165, .05, c, { sx: 1.9, sy: .75, rz: .5, g: .35 }).bola(.045, .385, .19, .052, c, { sx: 2.3, sy: .72, rz: -.22, g: .35 }).bola(.155, .36, .16, .034, c, { sx: 1.5, sy: .8, rz: -.75, g: .35 }).bola(.14, .455, .16, .036, c, { sx: 1.7, sy: .7, rz: .25, g: .35 }); }
  };

  /* ---------- corpo em partes que se articulam ---------- */
  const OCULOS = { analista: '#4a2c28', mentora: '#8c8b92', bibliotecaria: '#b8313d' };
  const PECAS = {
    quadril(o, p) {
      if (p.saia) { const b = p.id === 'mentora' ? -.58 : -.46; o.torno(0, b, 0, [[0, .005], [.35, 0], [.3, -b * .35], [.222, -b * .8], [.19, .13 - b]], p.baixo, { g: .1, seg: 28 }); return; }
      o.bola(0, .01, 0, .215, p.baixo, { sy: .82, sz: .76 }); anelH(o, .085, 0, .19, .022, p.esporte ? tom(p.baixo, 1.5) : tom(p.baixo, .82));
    },
    tronco(o, p) {
      const pele = p.pele, r = p.roupa;
      const pescoco = () => o.cil(0, .72, 0, .064, .22, pele);
      if (p.esporte) { /* regata curta e cintura à mostra */
        o.torno(0, .08, 0, [[0, 0], [.19, 0], [.17, .13], [.19, .28]], pele, { seg: 24 }).bola(0, .17, .17, .012, tom(pele, .72), { sz: .4 });
        o.torno(0, .33, 0, [[0, .005], [.215, 0], [.212, .1], [.248, .24], [.232, .34], [.15, .43], [0, .45]], r, { g: .15, seg: 24 });
        [-1, 1].forEach(s => o.bola(s * .235, .675, 0, .082, pele, { sy: .95 })); anelH(o, .768, 0, .096, .016, r, .25); pescoco(); return;
      }
      o.torno(0, .08, 0, [[0, 0], [.225, 0], [.21, .16], [.25, .5], [.255, .63], [.215, .725], [.09, .778], [0, .782]], r, { g: .1, seg: 26 });
      o.cil(0, .075, 0, .228, .09, tom(r, .88), { g: .1, seg: 26 });
      [-1, 1].forEach(s => o.bola(s * .225, .645, 0, .09, r, { sy: .9 }));
      anelH(o, .778, 0, .08, .018, tom(r, .88)); pescoco();
      if (p.id === 'executiva') { anelH(o, .782, 0, .092, .024, '#fbf7f2'); [-1, 1].forEach(s => { o.bola(s * .052, .752, .19, .042, '#fbf7f2', { sx: 1.4, sy: .6, sz: .5, rz: -s * .45, g: .5 }); }); o.bola(0, .755, .205, .022, '#fbf7f2', { g: .5 }); o.caixa(0, .42, .238, .085, .3, .014, tom(r, .9), { rx: -.07 }); [.66, .575, .49].forEach(y => o.bola(0, y, .266 - (.66 - y) * .08, .019, '#fbf7f2', { sz: .6, g: .9 })); }
      if (p.id === 'estrategista') { o.cil(0, .74, 0, .1, .1, r, { r1: .085, seg: 22 }); o.tubo([0, .09, .232], [0, .4, .236], .008, tom(r, .6), { g: .8 }).tubo([0, .4, .236], [0, .64, .266], .008, tom(r, .6), { g: .8 }).tubo([0, .64, .266], [0, .82, .1], .008, tom(r, .6), { g: .8 }); o.caixa(0, .73, .17, .025, .07, .02, '#3a3f5c', { rx: -.5, g: 1 }); [-1, 1].forEach(s => o.tubo([s * .13, .36, .19], [s * .17, .2, .15], .01, tom(r, .65))); distintivo(o, .115, .6, .228, '#d9a83c'); }
      if (p.id === 'criativa') distintivo(o, 0, .55, .254, '#f6cf45');
      if (p.id === 'analista') distintivo(o, 0, .645, .266, '#c22f36');
      if (p.id === 'mentora') distintivo(o, 0, .6, .262, '#f4efe2');
      if (p.id === 'bibliotecaria') distintivo(o, .115, .6, .228, '#fbf7f2');
    },
    cabeca(o, p) {
      const pele = p.pele, fio = p.id === 'bibliotecaria' ? '#d9ab45' : p.cabelo;
      o.bola(0, .25, 0, .235, pele, { sy: 1.08, seg: 28 });
      o.bola(0, .182, .228, .024, tom(pele, .97), { sy: .95 });
      [-1, 1].forEach(s => {
        o.bola(s * .243, .215, 0, .062, pele, { sx: .62, sy: 1.15 }).bola(s * .266, .215, .024, .032, tom(pele, .82), { sx: .35, sy: 1.15 });
        o.tubo([s * .06, .283, .218], [s * .093, .297, .214], .0085, fio).tubo([s * .093, .297, .214], [s * .128, .282, .199], .0075, fio);
        o.bola(s * .135, .158, .176, .038, tom(pele, 1).replace(/^#(..)(..)(..)$/, (m, a, b, c) => '#' + [parseInt(a, 16) * .98, parseInt(b, 16) * .86, parseInt(c, 16) * .88].map(v => Math.round(v).toString(16).padStart(2, '0')).join('')), { sz: .28, sy: .62 });
      });
      o.tubo([-.042, .134, .213], [-.016, .12, .22], .0065, '#a9554a').tubo([-.016, .12, .22], [.016, .12, .22], .0065, '#a9554a').tubo([.016, .12, .22], [.042, .134, .213], .0065, '#a9554a');
      CABELO[p.id](o, p.cabelo);
      if (p.oculos) { const a = OCULOS[p.id]; [-1, 1].forEach(s => { o.aro(s * .098, .21, .246, .067, .01, a, { ry: s * .16, g: 1 }); o.tubo([s * .163, .22, .232], [s * .238, .232, .05], .008, a, { g: 1 }); }); o.tubo([-.032, .22, .248], [0, .232, .254], .008, a, { g: 1 }).tubo([0, .232, .254], [.032, .22, .248], .008, a, { g: 1 }); }
    },
    olhos(o) { [-1, 1].forEach(s => { o.bola(s * .095, 0, .004, .027, '#1a1213', { sy: 1.22, sz: .45, g: 1 }); o.bola(s * .087, .012, .017, .0065, '#ffffff', { e: 1, seg: 6 }); o.tubo([s * .11, .022, .006], [s * .132, .038, -.002], .0045, '#1a1213').tubo([s * .114, .01, .006], [s * .14, .018, -.006], .004, '#1a1213'); }); },
    braco(o, p) {
      const c = p.esporte ? p.pele : p.roupa;
      o.tubo([0, 0, 0], [0, -.46, 0], p.esporte ? .064 : .074, c, { g: .1, seg: 12 }).bola(0, 0, 0, p.esporte ? .072 : .082, c).bola(0, -.46, 0, p.esporte ? .064 : .074, c);
    },
    antebraco(o, p) {
      const mao = () => { o.bola(0, -.485, .004, .056, p.pele, { sy: 1.35, sz: .62 }).tubo([0, -.5, .008], [0, -.575, .016], .022, p.pele).tubo([.03, -.46, .02], [.05, -.52, .038], .017, p.pele); };
      if (p.esporte) { o.tubo([0, 0, 0], [0, -.44, 0], .052, p.pele, { seg: 10 }).cil(0, -.43, 0, .062, .095, p.roupa, { g: .2, seg: 16 }); mao(); return; }
      o.tubo([0, 0, 0], [0, -.35, 0], .068, p.roupa, { g: .1, seg: 12 }).tubo([0, -.35, 0], [0, -.46, 0], .036, p.pele); mao();
      const punho = p.id === 'estrategista' ? '#d9a83c' : p.id === 'criativa' ? '#f6cf45' : tom(p.roupa, .88);
      o.cil(0, -.42, 0, .066, .095, punho, { g: p.id === 'estrategista' ? 1 : .1, seg: 16 });
    },
    coxa(o, p) {
      if (p.saia) { o.tubo([0, 0, 0], [0, -.68, 0], .078, p.pele, { seg: 12 }).bola(0, -.68, 0, .072, p.pele).tubo([0, 0, 0], [0, -.36, 0], .11, p.baixo, { seg: 12 }); return; }
      const r = LARGURA[p.id][0]; o.tubo([0, 0, 0], [0, -.68, 0], r, p.baixo, { g: .08, seg: 14 }).bola(0, -.68, 0, r * .94, p.baixo);
    },
    canela(o, p) {
      if (p.saia) o.tubo([0, 0, 0], [0, -.8, 0], .067, p.pele, { seg: 12 });
      else {
        const [, r, fim] = LARGURA[p.id]; o.tubo([0, 0, 0], [0, fim, 0], r, p.baixo, { g: .08, seg: 14 });
        if (p.id === 'treinadora') o.cil(0, fim - .02, 0, r * .92, .09, tom(p.baixo, 1.35), { seg: 16 });
        if (p.id === 'executiva' || p.id === 'analista') o.cil(0, fim - .005, 0, r * 1.1, .055, tom(p.baixo, .85), { seg: 16 });
        if (fim > -.78) o.tubo([0, fim, 0], [0, -.8, 0], .05, p.pele);
      }
      const s = p.sapato, sola = { treinadora: '#cfccc9', criativa: '#d5d2ce', estrategista: '#f0eeea' }[p.id] || tom(s, .68);
      const laco = p.id === 'treinadora' || p.id === 'criativa' ? '#b9b6b3' : tom(s, 1.6);
      o.caixa(0, -.895, .065, .19, .05, .27, sola, { g: .3 }).cil(0, -.895, .2, .095, .05, sola, { g: .3, seg: 18 }).cil(0, -.895, -.07, .095, .05, sola, { g: .3, seg: 18 });
      o.bola(0, -.828, .075, .108, s, { sy: .72, sz: 1.62, g: .55, seg: 20 }).bola(0, -.785, -.005, .09, s, { sy: .8, g: .55 });
      for (let i = 0; i < 3; i++) o.tubo([-.045, -.762 - i * .012, .07 + i * .045], [.045, -.762 - i * .012, .07 + i * .045], .008, laco);
    },
    livro(o, p) { o.caixa(0, -.02, 0, .46, .04, .34, p.id === 'bibliotecaria' ? VINHO : p.id === 'mentora' ? BORDO : PRETO, { g: .4 }).caixa(-.11, .022, 0, .21, .012, .31, BRANCO).caixa(.11, .022, 0, .21, .012, .31, BRANCO); },
    caneta(o) { o.tubo([0, 0, 0], [0, .2, .04], .014, OURO, { g: 1 }); }
  };
  /* calça: raio na coxa, raio na canela e onde a barra termina */
  const LARGURA = { executiva: [.094, .07, -.73], analista: [.112, .098, -.74], estrategista: [.118, .108, -.8], criativa: [.108, .09, -.78], treinadora: [.108, .084, -.75], mentora: [.08, .067, -.8], bibliotecaria: [.08, .067, -.8] };

  /* ---------- lugares ---------- */
  const L = {
    executiva: { s: [-4.4, -3.35, 0] }, analista: { s: [0, -3.55, 0] }, estrategista: { s: [4.6, -2.75, 0] },
    criativa: { s: [-4.4, 1.35, 0] }, mentora: { s: [4.7, 1.7, -.85] }, bibliotecaria: { s: [0, 1.15, 0] }, treinadora: { s: [8.3, -3.35, 0] }
  };
  /* rotinas: sentar(gesto), andar(caminho), ficar(gesto). Somam PERIODO; o que sobra é sentada */
  const s = (d, g) => ({ t: 'sentar', d, g }), f = (d, g, olha, fala) => ({ t: 'ficar', d, g, olha, fala }), a = (...c) => ({ t: 'andar', c });
  const ROTINAS = {
    executiva: [s(10, 'digitar'), s(5, 'escrever'), a([-2.9, -3.35], [-2.6, -1.6], [-1.2, -2.0]), f(7, 'conversar', 'analista', 'hoje'), a([-2.6, -1.6], [-2.9, -3.35], L.executiva.s), s(9, 'digitar'), s(6, 'ler'), s(8, 'digitar')],
    analista: [s(9, 'digitar'), s(6, 'escrever'), s(5, 'digitar'), { t: 'sentar', d: 7, g: 'conversar', olha: 'executiva', fala: 'dinheiro' }, s(8, 'digitar'), s(7, 'ler'), s(10, 'digitar'), s(6, 'pensar')],
    estrategista: [f(0, 'ler'), s(8, 'digitar'), a([3.2, -2.75], [2.6, -4.3], [3.9, -4.55]), f(9, 'quadro'), a([2.6, -4.3], [2.6, -.5], [3.8, .9]), f(8, 'conversar', 'mentora', 'metas'), a([3.0, -.4], [3.2, -2.75], L.estrategista.s), s(10, 'ler')],
    criativa: [s(12, 'desenhar'), s(5, 'pensar'), s(9, 'desenhar'), a([-2.9, 1.35], [-2.2, 3.4], [-1.3, 2.9]), f(7, 'conversar', 'bibliotecaria', 'ideias'), a([-2.2, 3.4], [-2.9, 1.35], L.criativa.s), s(8, 'digitar')],
    mentora: [s(14, 'ler'), s(8, 'escrever'), s(6, 'pensar'), { t: 'sentar', d: 12, g: 'conversar', olha: 'estrategista', fala: 'vitoria' }, s(10, 'ler'), { t: 'sentar', d: 7, g: 'conversar', olha: 'treinadora', fala: 'rotina' }, s(7, 'escrever')],
    bibliotecaria: [s(9, 'ler'), a([-1.7, 1.15], [-2.4, -.55], [-5.75, -.55]), f(6, 'pegar', [-7, -.55]), a([-2.4, -.55], [-1.7, 1.15], L.bibliotecaria.s), s(8, 'ler'), { t: 'sentar', d: 7, g: 'conversar', olha: 'criativa', fala: 'estudo' }, s(9, 'escrever')],
    treinadora: [s(6, 'digitar'), a([9.7, -3.35], [9.6, -1.4], [8.9, .9]), f(8, 'alongar'), f(7, 'agachar'), a([9.4, 2.9]), f(8, 'boxe', [10.5, 3.3]), a([7.8, 4.3], [4.2, 4.2], [3.4, 2.9]), f(7, 'conversar', 'mentora', 'corpo'), a([4.2, 4.2], [7.4, 4.1], [7.3, -1.6], [7.2, -3.35], [8.3, -3.35]), s(5, 'ler')]
  };
  /* as conversas precisam acontecer no mesmo instante para as duas */
  const ENCONTROS = [['executiva', 'analista'], ['estrategista', 'mentora'], ['criativa', 'bibliotecaria']];

  function preparar(L, ROTINAS, id) {
    const passos = []; let pos = [L[id].s[0], L[id].s[1]], t = 0;
    for (const p of ROTINAS[id]) {
      if (p.t === 'andar') {
        p.c.forEach(c => { const d = Math.hypot(c[0] - pos[0], c[1] - pos[1]) / PASSO; if (d > .01) passos.push({ t: 'andar', de: pos, ate: [c[0], c[1]], ini: t, d }); t += d; pos = [c[0], c[1]]; });
      } else if (p.d) { passos.push({ ...p, em: pos, ini: t }); t += p.d; }
    }
    /* a última parte sentada estica ou encolhe para fechar o ciclo */
    const ultimo = passos[passos.length - 1]; ultimo.d = Math.max(1, ultimo.d + PERIODO - t);
    return passos;
  }
  const angulo = (a, b, k) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };
  const mix = (a, b, k) => a + (b - a) * k;
  const suave = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

  /* um motor por ambiente: lugares, rotinas e os encontros que precisam acontecer juntos */
  function motor(L, ROTINAS, encontros, extras = []) {
  const PLANOS = Object.fromEntries(EQUIPE.map(p => [p.id, preparar(L, ROTINAS, p.id)]));
  const DESVIO = {};
  encontros.forEach(([x, y]) => { const q = id => PLANOS[id].find(p => p.g === 'conversar' && p.olha === (id === x ? y : x)); DESVIO[x] = DESVIO[x] || 0; DESVIO[y] = q(y).ini - (q(x).ini - DESVIO[x]); });
  const passoEm = (id, t) => { const u = ((t + (DESVIO[id] || 0)) % PERIODO + PERIODO) % PERIODO, l = PLANOS[id]; let i = l.length - 1; while (i > 0 && l[i].ini > u) i--; return [l, i, u - l[i].ini]; };
  /* onde está e para onde olha */
  function estado3d(id, t) {
    const [l, i, dt] = passoEm(id, t), p = l[i], ant = l[(i - 1 + l.length) % l.length], casa = L[id].s;
    let x, z, ry, sent = p.t === 'sentar' ? 1 : 0, cabeca = 0;
    const rumo = q => Math.atan2(q.ate[0] - q.de[0], q.ate[1] - q.de[1]);
    if (p.t === 'andar') { const k = dt / p.d; x = mix(p.de[0], p.ate[0], k); z = mix(p.de[1], p.ate[1], k); ry = rumo(p); if (ant.t === 'andar') ry = angulo(rumo(ant), ry, suave(dt / .35)); }
    else {
      [x, z] = p.em;
      let alvo = p.t === 'sentar' ? casa[2] : 0;
      if (p.olha) { const o = Array.isArray(p.olha) ? p.olha : posicao(p.olha, t); const dir = Math.atan2(o[0] - x, o[1] - z); if (p.t === 'sentar') { let d = angulo(alvo, dir, 1) - alvo; cabeca = Math.max(-1.15, Math.min(1.15, d)) * suave(dt / .6) * suave((p.d - dt) / .6); } else alvo = dir; }
      if (p.g === 'quadro') alvo = Math.PI;
      ry = ant.t === 'andar' ? angulo(rumo(ant), alvo, suave(dt / .5)) : alvo;
    }
    const antSent = ant.t === 'sentar' ? 1 : 0; sent = mix(antSent, sent, suave(dt / .8));
    return { x, z, ry, sent, cabeca, p, dt };
  }
  const posicao = (id, t) => { const [l, i, dt] = passoEm(id, t), p = l[i]; return p.t === 'andar' ? [mix(p.de[0], p.ate[0], dt / p.d), mix(p.de[1], p.ate[1], dt / p.d)] : p.em; };

  return estado3d;
  }

  /* pose das articulações: ombros e cotovelos [esq, dir] */
  function pose(id, e, t, n) {
    const g = e.p.t === 'andar' ? 'andar' : e.p.g, r = t * 2 * Math.PI, fase = n * 1.7;
    let om = [-.08, -.08], co = [-.18, -.18], ab = [-.11, .11], cab = .02, vira = e.cabeca, tronco = 0, livro = false, caneta = false, inclina = 0, giro = 0, agacha = 0;
    const sent = e.sent;
    if (g === 'digitar') { om = [-.36, -.36]; co = [-1.12 + Math.sin(r * 3.1 + fase) * .09 * sent, -1.12 + Math.sin(r * 2.7 + 2) * .09 * sent]; cab = .16 + Math.sin(r * .13 + fase) * .05; vira += Math.sin(r * .09 + fase) * .12; }
    else if (g === 'ler') { om = [-.42, -.42]; co = [-1.35, -1.35]; ab = [-.06, .06]; cab = .36; vira += Math.sin(r * .35 + fase) * .09; livro = true; }
    else if (g === 'escrever') { om = [-.34, -.42]; co = [-1.1, -1.12 + Math.sin(r * 2.2) * .05]; ab = [.06, -.06 + Math.sin(r * 1.4) * .09]; cab = .34; caneta = true; tronco = .07; }
    else if (g === 'desenhar') { om = [-.34, -.55 + Math.sin(r * .8) * .12]; co = [-1.1, -1.05 + Math.cos(r * 1.1) * .16]; ab = [.08, -.08 + Math.sin(r * .6) * .18]; cab = .28; caneta = true; tronco = .09; }
    else if (g === 'pensar') { om = [-.36, -.62]; co = [-1.1, -2.28]; ab = [.06, .24]; cab = -.08 + Math.sin(r * .18) * .06; vira += Math.sin(r * .11 + fase) * .35; }
    else if (g === 'conversar') { const m = Math.sin(r * .55 + fase); om = [sent > .5 ? -.34 : -.1, -.5 - .25 * m]; co = [sent > .5 ? -1.1 : -.35, -1.25 - .4 * Math.sin(r * .8 + fase)]; ab = [.1, -.22 - .1 * m]; cab = .02 + Math.sin(r * .75 + fase) * .07; }
    else if (g === 'alongar') { const k = suave(e.dt / 1.2) * suave((e.p.d - e.dt) / 1.2), lado = Math.sin(e.dt * 1.5) * .32 * k; om = [mix(-.08, -2.95, k), mix(-.08, -2.95, k)]; co = [-.15, -.15]; ab = [mix(.1, .22, k), mix(-.1, -.22, k)]; inclina = lado; cab = -.12 * k; }
    else if (g === 'boxe') { const w = Math.sin(e.dt * 5.2), a1 = Math.max(0, w) ** 3, a2 = Math.max(0, -w) ** 3; om = [mix(-.75, -1.55, a1), mix(-.75, -1.55, a2)]; co = [mix(-2.05, -.08, a1), mix(-2.05, -.08, a2)]; ab = [-.12, .12]; cab = .1; giro = (a2 - a1) * .22; tronco = .08; }
    else if (g === 'pegar') { const k = suave(e.dt / 1.4) * suave((e.p.d - e.dt) / 1.4); om = [-.1, mix(-.1, -2.35, k)]; co = [-.2, mix(-.2, -.35, k)]; cab = -.28 * k; livro = e.dt > e.p.d / 2; }
    else if (g === 'quadro') { om = [-.1, -1.75 + Math.sin(r * .4) * .22]; co = [-.2, -.35 + Math.cos(r * .7) * .2]; ab = [.1, -.15 + Math.sin(r * .3) * .25]; cab = -.08; vira += Math.sin(r * .2) * .2; }
    let coxa = [mix(0, -Math.PI / 2, sent), mix(0, -Math.PI / 2, sent)], joelho = [mix(0, Math.PI / 2, sent), mix(0, Math.PI / 2, sent)], sobe = 0;
    if (g === 'agachar') {
      agacha = (.5 - .5 * Math.cos(e.dt * 2.3)) * suave(e.dt / .6) * suave((e.p.d - e.dt) / .6);
      coxa = [-1.1 * agacha, -1.1 * agacha]; joelho = [1.9 * agacha, 1.9 * agacha]; sobe = -.6 * agacha; tronco = .42 * agacha; om = [-1.5 * agacha, -1.5 * agacha]; co = [-.15, -.15]; cab = -.25 * agacha;
    }
    if (g === 'andar') {
      const w = t * 6.4 + fase, k = 1 - sent;
      coxa = [mix(coxa[0], Math.sin(w) * .48, k), mix(coxa[1], -Math.sin(w) * .48, k)];
      joelho = [mix(joelho[0], Math.max(0, Math.cos(w)) * .75, k), mix(joelho[1], Math.max(0, -Math.cos(w)) * .75, k)];
      om = [-Math.sin(w) * .42, Math.sin(w) * .42]; co = [-.32, -.32]; sobe = Math.abs(Math.cos(w)) * .045 * k; tronco = .05; livro = n === 5;
      if (livro) { om = [-.4, -.4]; co = [-1.3, -1.3]; ab = [-.08, .08]; }
    }
    return { om, co, ab, cab, vira, tronco, coxa, joelho, sobe, livro, caneta, inclina, giro };
  }

  /* ---------- a aparência de cada uma são as imagens criadas pela dona do site (ver bonecas.js) ---------- */
  const ALTURA = { executiva: 3.32, analista: 3.17, estrategista: 3.4, criativa: 3.19, mentora: 3.18, bibliotecaria: 3.2, treinadora: 3.22 };
  const acenos = {}; /* quem foi chamada acena */

  /* devolve cada parte com a sua posição neste instante */
  const ONDE = {}; /* altura e lugar da cabeça, para as etiquetas */
  const animador = (estado3d, ONDE, saco) => ms => {
    const t = est.parado ? 20 : ms / 1000, lista = [];
    EQUIPE.forEach((q, n) => {
      const e = estado3d(q.id, t);
      if (typeof Bots !== 'undefined' && Bots.ocupada === q.id && e.p.t !== 'andar') e.p = { ...e.p, g: 'digitar' }; /* ela trabalha enquanto responde */
      if (Bonecas.pronta(q.id)) {
        let g = e.p.t === 'andar' ? 'andar' : e.p.g;
        if (g !== 'andar' && acenos[q.id] && performance.now() - acenos[q.id] < 2600) g = 'acenar';
        const sentada = e.sent > .5 && g !== 'acenar';
        const alto = ALTURA[q.id] * Bonecas.ALT / Bonecas.PIXELS;
        /* para que lado ela está virada, do ponto de vista de quem olha (a câmera fica em 0,18) */
        const giroRel = Math.atan2(Math.sin(e.ry - .18), Math.cos(e.ry - .18));
        const lado = g === 'conversar' ? (giroRel < 0 ? 'e' : 'd') : Math.abs(giroRel) < .8 ? 'f' : Math.abs(giroRel) > 2.35 ? 'c' : giroRel > 0 ? 'd' : 'e';
        lista.push({ retrato: Bonecas.desenhar(q.id, g, t, n, sentada, lado), x: e.x, z: e.z, y: -alto * 6 / Bonecas.ALT, giro: 0, h: alto, frente: (sentada ? (q.id === 'mentora' ? .42 : .38) : .35) * e.sent });
        if (q.id === 'treinadora') lista.push({ p: 'saco', m: M(T(saco[0], 3.9, saco[1]), RZ(g === 'boxe' ? -Math.abs(Math.sin(t * 6 + n * 1.7) * .09) : 0)) });
        ONDE[q.id] = { x: e.x, z: e.z, y: ALTURA[q.id] * (sentada ? .84 : 1) - .05, gesto: e.p.t === 'andar' ? 'andar' : e.p.g, fala: e.p.fala && e.dt > .6 ? e.p.fala : '' };
        return;
      }
      const j = pose(q.id, e, t, n), k = q.alt, y = mix(1.55, .88, e.sent) + j.sobe;
      const base = M(T(e.x, 0, e.z), RY(e.ry), S(k, k, k));
      const bacia = M(base, T(0, y, 0));
      const respira = 1 + Math.sin(ms / 620 + n) * .008;
      const tronco = M(bacia, RY(j.giro), RZ(j.inclina), RX(j.tronco));
      const cab = M(tronco, T(0, .85, 0), RY(j.vira), RX(j.cab), S(1.52, 1.51, 1.52)); /* proporção de boneca */
      const pisca = (ms / 1000 + n * 1.37) % 4.3 < .12 ? .1 : 1;
      const p = (parte, m) => lista.push({ p: q.id + '.' + parte, m });
      p('quadril', bacia); p('tronco', M(tronco, S(respira * 1.1, 1, respira * .9))); p('cabeca', cab); p('olhos', M(cab, T(0, .21, .212), S(1, pisca, 1)));
      [0, 1].forEach(i => {
        const lado = i ? 1 : -1;
        const ombro = M(tronco, T(lado * .3, .68, 0), RZ(-j.ab[i] * -1), RX(j.om[i])), cot = M(ombro, T(0, -.46, 0), RX(j.co[i]));
        p('braco', ombro); p('antebraco', cot);
        if (i && j.caneta) p('caneta', M(cot, T(0, -.5, .04), RX(1.7)));
        const perna = M(bacia, T(lado * .125, 0, 0), RX(j.coxa[i])); p('coxa', perna); p('canela', M(perna, T(0, -.68, 0), RX(j.joelho[i])));
      });
      if (j.livro) p('livro', M(tronco, T(0, .22, .56), RX(-.75)));
      if (q.id === 'treinadora') { const bate = e.p.g === 'boxe' ? Math.sin(e.dt * 5.2 - .6) * .09 : Math.sin(ms / 900) * .008; lista.push({ p: 'saco', m: M(T(saco[0], 3.9, saco[1]), RZ(-Math.abs(bate)), RX(bate * .5)) }); }
      ONDE[q.id] = { x: e.x, z: e.z, y: (y + 1.9) * k, gesto: e.p.t === 'andar' ? 'andar' : e.p.g, fala: e.p.fala && e.dt > .6 ? e.p.fala : '' };
    });
    return lista;
  };
  const partesCorpo = () => { const partes = { saco: o => { o.tubo([0, 0, 0], [0, -1.1, 0], .018, '#c9bfb8', { g: 1 }); o.torno(0, -2.9, 0, [[0, 0], [.26, .04], [.34, .25], [.34, 1.55], [.26, 1.76], [0, 1.8]], BORDO, { g: .45, seg: 22 }).cil(0, -1.65, 0, .348, .14, OURO, { g: .8, seg: 22 }); } }; EQUIPE.forEach(q => Object.entries(PECAS).forEach(([k, f]) => { partes[q.id + '.' + k] = o => f(o, q); })); return partes; };
  const animar = animador(motor(L, ROTINAS, ENCONTROS.concat([['mentora', 'treinadora']])), ONDE, [10.5, 3.3]);

  /* ---------- o cenário ---------- */
  function montar(o, r, hora) {
    const { estante, mesa, abajur, planta, secas, moldura, janela, cortina, xicara, pilha, papel, cerejas, notebook, relogio, tapete, almofada, livros } = Salas.pecas;
    o.caixa(2, -.5, 0, 18.4, .5, 11.4, '#2a0710').caixa(0, -.04, 0, 14, .05, 11, CLARA, { t: 1, g: .25 }).caixa(9, -.04, 0, 4, .05, 11, '#4a2a33', { g: .2 });
    o.caixa(7.02, .012, 0, .06, .012, 11, OURO, { g: .9 });
    o.caixa(2, -.5, -5.6, 18.4, 5.4, .2, '#ead3c2', { t: 4 }).caixa(-7.1, -.5, 0, .2, 5.4, 11.4, '#7c1a2c', { t: 4 });
    o.caixa(2, 0, -5.47, 18, .22, .06, OURO, { g: .6 }).caixa(-6.97, 0, 0, .06, .22, 11, OURO, { g: .6 });
    o.caixa(2, 4.9, -5.6, 18.4, .1, .24, OURO, { g: .8 }).caixa(-7.1, 4.9, 0, .24, .1, 11.4, OURO, { g: .8 });
    janela(o, -2.2, 1.6, 2, 2.9, hora, { z: -5.48, r, predios: true }); janela(o, 1.5, 1.6, 2, 2.9, hora, { z: -5.48, r, predios: true });
    cortina(o, -3.75, 0, 4.6, CEREJA, -5.28); cortina(o, 2.65, 0, 4.6, CEREJA, -5.28); relogio(o, -.35, 4.25, -5.42, .32);
    tapete(o, 0, 1.2, 4.6, 3.4, BORDO); tapete(o, 4.7, 2, 3, 3, ROSA, true);
    /* quadro de metas da estrategista */
    o.caixa(4.9, 1.45, -5.45, 3.2, 2.5, .08, OURO, { g: .8 }).caixa(4.9, 1.53, -5.39, 3.06, 2.34, .04, BRANCO);
    for (let i = 0; i < 6; i++) o.caixa(3.75 + i * .46, 1.75, -5.35, .22, .3 + i * .24, .02, i % 2 ? BORDO : CEREJA);
    o.tubo([3.75, 2.25, -5.32], [6.1, 3.65, -5.32], .016, OURO).bola(6.1, 3.65, -5.32, .06, VINHO);
    /* ala de treino: espelho, painel de evolução, halteres, tatame, bola e saco */
    o.caixa(8.15, .35, -5.47, 1.7, 3.6, .06, OURO, { g: 1 }).caixa(8.15, .42, -5.42, 1.58, 3.46, .02, '#cfdde2', { g: 1, e: .12 });
    o.caixa(9.95, 2.1, -5.46, 1.75, 1.9, .07, '#231a24', { g: .7 }); [.35, .6, .52, .85, 1.1, 1.3].forEach((h, i) => o.caixa(9.3 + i * .27, 2.3, -5.4, .16, h, .02, i > 3 ? '#e7c98f' : CEREJA, { e: .3 }));
    o.caixa(10.55, 0, -2.2, .5, .08, 1.9, PRETO, { g: .6 }); [.45, .95].forEach((yy, n) => { o.caixa(10.55, yy - .12, -2.2, .42, .05, 1.9, OURO, { g: .9 }); for (let i = 0; i < 3; i++) { const zz = -2.8 + i * .6, c = [BORDO, CEREJA, ROSA][(i + n) % 3]; o.tubo([10.55, yy, zz - .18], [10.55, yy, zz + .18], .035, '#c9bfb8', { g: 1 }); [-.18, .18].forEach(a => o.cil(10.55, yy, zz + a, .12, .1, c, { rx: Math.PI / 2, g: .6 })); } });
    [-.9, .9].forEach(a => o.caixa(10.55, 0, -2.2 + a, .08, 1, .08, PRETO));
    o.caixa(8.9, .01, .9, 2.2, .04, 2.6, CEREJA, { g: .2 }).caixa(8.9, .052, .9, 1.9, .008, 2.3, '#c23a58');
    o.bola(9.9, .48, -.35, .48, ROSA, { g: .8, seg: 24 }); o.cil(7.7, .12, 2.1, .12, .9, '#8f9f6a', { rz: Math.PI / 2, g: .3 });
    o.tubo([10.9, 0, 3.3], [10.9, 4.2, 3.3], .07, PRETO, { g: .8 }).tubo([10.9, 4.15, 3.3], [10.45, 4.15, 3.3], .06, PRETO, { g: .8 }).cil(10.9, 0, 3.3, .45, .08, PRETO);
    [[8.4, 2.7, BORDO], [8.75, 2.95, BORDO]].forEach(([a, b, c]) => { o.bola(a, .15, b, .17, c, { sy: .85, sz: 1.2, g: .8 }); o.cil(a, .06, b - .2, .09, .12, BRANCO); });
    o.cil(8.1, 0, .1, .09, .38, '#dfe8ea', { g: 1 }).cil(8.1, .38, .1, .05, .07, CEREJA);
    planta(o, 7.5, -4.8, r, { h: 1.4, vaso: BORDO });
    /* cadeira de trabalho baixa */
    const banco = (x, z, ry, cor) => {
      const p = (dx, dz) => [x + dx * Math.cos(ry) + dz * Math.sin(ry), z - dx * Math.sin(ry) + dz * Math.cos(ry)];
      o.caixa(x, .58, z - .02, .74, .15, .68, cor, { ry, g: .15 }); const e = p(0, -.38); o.arco(e[0], .78, e[1], .72, .98, .13, cor, { ry, g: .15 });
      o.tubo([e[0], .66, e[1]], [e[0], .86, e[1]], .05, OURO, { g: 1 }); o.cil(x, .08, z, .055, .5, OURO, { g: .9 });
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4 + ry; o.tubo([x, .12, z], [x + Math.cos(a) * .4, .05, z + Math.sin(a) * .4], .032, OURO, { g: .9 }); }
    };
    const posto = (id, w, cor, assento) => { const [x, z, ry] = L[id].s; const mz = z + .95; mesa(o, x, mz, w, 1.05, { h: 1.17, cor }); banco(x, z, ry, assento); return [x, mz]; };
    let [x, z] = posto('executiva', 2.5, MADEIRA, BORDO);
    notebook(o, x - .05, 1.29, z + .12, Math.PI); abajur(o, x - 1, 1.28, z - .1, { cor: CEREJA }); xicara(o, x + .75, 1.28, z - .2); papel(o, x + .8, 1.282, z + .2, .3); pilha(o, x - .65, 1.28, z + .2, 2, r);
    [x, z] = posto('analista', 2.7, MADEIRA, VINHO);
    [-1, 1].forEach(s => { o.cil(x + s * .92, 1.28, z + .2, .14, .03, PRETO).tubo([x + s * .92, 1.28, z + .2], [x + s * .92, 1.6, z + .2], .03, PRETO); o.caixa(x + s * .92, 1.48, z + .18, .82, .55, .05, PRETO, { ry: -s * .45, g: .8 }); o.caixa(x + s * .905, 1.52, z + .145, .74, .47, .01, '#f3d9d6', { ry: -s * .45, e: .3 }); for (let i = 0; i < 4; i++) o.caixa(x + s * .905 - .21 + i * .14, 1.56, z + .13 - s * (i - 1.5) * .065, .07, .1 + ((i * 3 + (s > 0 ? 1 : 0)) % 4) * .08, .012, BORDO, { ry: -s * .45, e: .25 }); });
    o.caixa(x, 1.28, z - .22, .74, .03, .26, '#e6ddd6', { g: .7 }); o.caixa(x + .55, 1.28, z - .24, .22, .04, .3, PRETO, { g: .6 });
    [x, z] = posto('estrategista', 2.4, '#3d2a33', '#3d3650');
    notebook(o, x, 1.29, z + .1, Math.PI); papel(o, x - .75, 1.282, z - .1, -.2); papel(o, x + .7, 1.282, z - .15, .35); xicara(o, x + .95, 1.28, z + .2, VINHO);
    [x, z] = posto('criativa', 2.5, '#b9785a', CEREJA);
    o.caixa(x, 1.285, z - .18, .78, .03, .52, PRETO, { g: .8 }).caixa(x, 1.318, z - .18, .68, .006, .43, '#f6dfe2', { e: .18 });
    abajur(o, x + 1, 1.28, z, { cor: '#f2c14e' }); for (let i = 0; i < 7; i++) o.cil(x - .95 + (i % 3) * .07, 1.28, z + .15 + (i % 2) * .07, .022, .22 + r() * .16, [BORDO, CEREJA, OURO, VERDE][i % 4]); papel(o, x - .6, 1.282, z - .2, .4, .4, .4, '#f4c6cf');
    o.caixa(x - 2.35, 0, z - .6, .1, 2.3, 1.7, MADEIRA, { t: 5 }); [[1.5, -1.1, CEREJA], [1.65, -.55, '#f2c14e'], [1.4, 0, BEGE], [.8, -.9, ROSA], [.75, -.3, VERDE]].forEach(([yy, dz, c]) => o.caixa(x - 2.27, yy, z + dz, .02, .45, .38, c));
    [x, z] = posto('bibliotecaria', 2.8, MADEIRA, '#6d2f45');
    pilha(o, x - 1, 1.28, z, 4, r); pilha(o, x + .95, 1.28, z + .1, 3, r, .5); abajur(o, x + .45, 1.28, z + .2, { cor: CREME }); papel(o, x + .45, 1.282, z - .25, 0);
    [x, z] = posto('treinadora', 1.9, '#3d2a33', '#a3122e');
    notebook(o, x - .1, 1.29, z + .1, Math.PI); papel(o, x - .65, 1.282, z - .05, -.25); xicara(o, x + .6, 1.28, z - .15, CEREJA); cerejas(o, x + .65, 1.29, z + .25);
    /* sofá da mentora: virado para a câmera, assento na altura do quadril e braços ao lado do corpo */
    const [mx, mz] = L.mentora.s, mry = .18, pm = (dx, dz) => [mx + dx * Math.cos(mry) + dz * Math.sin(mry), mz - dx * Math.sin(mry) + dz * Math.cos(mry)];
    const SOFA = '#7c1a2c', ASSENTO = '#d58f9b';
    let q = pm(0, -.06); o.caixa(q[0], .14, q[1], 1.16, .3, .64, SOFA, { ry: mry, g: .12 }); o.caixa(q[0], .44, q[1], 1.12, .13, .62, ASSENTO, { ry: mry, g: .12 });
    q = pm(0, -.48); o.arco(q[0], .14, q[1], 1.5, 1.6, .24, SOFA, { ry: mry, g: .12 });
    [-1, 1].forEach(s => { q = pm(s * .69, .05); o.caixa(q[0], .14, q[1], .24, .76, 1.04, SOFA, { ry: mry }); o.bola(q[0], .9, q[1], .13, SOFA, { sz: 4, sx: 1, ry: mry }); [-.34, .44].forEach(dz => { const a = pm(s * .66, dz); o.cil(a[0], 0, a[1], .04, .14, OURO, { g: 1 }); }); });
    mesa(o, 6.1, 2.9, 1, 1, { redonda: true, h: .95 }); xicara(o, 6, 1.06, 2.95); cerejas(o, 6.3, 1.07, 2.75); secas(o, 6.2, 1.06, 3.15, r, .6);
    /* estantes, arquivo e plantas */
    estante(o, -6.65, -.55, 3.2, 3.9, r, { lateral: true }); estante(o, -6.65, 3.2, 2.2, 2.3, r, { lateral: true });
    moldura(o, -6.96, 2.7, -3.4, 1.4, 1.2, 'sol', { lateral: true }); moldura(o, -6.96, 3, 3.2, 1.2, 1.3, 'foto', { lateral: true });
    o.caixa(6.35, 0, -4.9, 1, 1.5, .8, MADEIRA, { t: 5 }); [.15, .6, 1.05].forEach(y => { o.caixa(6.35, y, -4.48, .86, .36, .03, CLARA, { t: 5 }); o.caixa(6.35, y + .17, -4.45, .22, .04, .03, OURO, { g: 1 }); });
    planta(o, -6.2, -4.7, r, { h: 2.4, k: 1.4 }); planta(o, 6.4, .2, r, { h: 1.3, k: .9 }); planta(o, -5.9, 4.7, r, { h: 1.3 }); planta(o, 2.5, 4.4, r, { h: .9, k: .8, vaso: BORDO });
    almofada(o, 3.3, 0, 3.7, CEREJA, .4, 1.2); livros(o, -1.6, 0, 4.4, 1, r);
  }
  function cena(hora = Salas.horaDoDia()) {
    const partes = partesCorpo();
    const luz = hora === 'noite' ? { sol: [.35, .75, .55], cor: [.5, .52, .8], ceu: [.28, .25, .4], chao: [.17, .1, .12], c: [2.6, 1.6, .85] }
      : hora === 'tarde' ? { sol: [.7, .6, .45], cor: [1.25, .8, .55], ceu: [.54, .43, .46], chao: [.3, .18, .15], c: [1.2, .7, .38] }
        : { sol: [.45, .85, .55], cor: [1.05, .94, .84], ceu: [.6, .55, .58], chao: [.34, .25, .22], c: [.6, .4, .22] };
    return {
      montar: o => { let n = 7; montar(o, () => (n = (n * 16807) % 2147483647) / 2147483647, hora); },
      partes, animar,
      cam: { yaw: .18, pitch: .62, dist: 30, alvo: [1.8, 1.1, -.3], asp: 1.55, fov: 32, aperto: .66 },
      luz: { ...luz, raio: 13, pontos: [[-5.4, 2.3, -2.3], [8.8, 3.2, -1.5], [-3.4, 2.3, 2.3], [.5, 2.3, 2.3]].map(p => ({ p, c: luz.c })) }
    };
  }

  /* ---------- palco ---------- */
  let canvas = null, palco = null, horaNoPalco = '', quadro = 0, relogioMs = 0, ultimo = 0, amb = 'escritorio';
  const AMBIENTES = {};
  const atualAmb = () => AMBIENTES[amb];
  const ambiente = (nome, a) => { AMBIENTES[nome] = a; };
  const FAZENDO = { digitar: 'digitando no computador', escrever: 'fazendo anotações', ler: 'lendo', pensar: 'concentrada, pensando', desenhar: 'desenhando ideias', conversar: 'conversando', pegar: 'buscando um livro', quadro: 'explicando o quadro de metas', andar: 'caminhando pelo escritório', alongar: 'alongando', agachar: 'fazendo agachamentos', boxe: 'treinando no saco' };
  function montarPalco(nome = 'escritorio') {
    if (nome !== amb) { amb = nome; est.quem = ''; est.consulta = ''; atualizar(); }
    const caixa = $('#vivo'); if (!caixa) return;
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canvas) {
      if (calmo) est.parado = true;
      canvas = document.createElement('canvas'); canvas.setAttribute('aria-label', 'Escritório em três dimensões com sete personagens');
      palco = Tres.palco(canvas, {});
      let x = null, y = 0, x0 = 0, y0 = 0;
      canvas.addEventListener('pointerdown', e => { x = x0 = e.clientX; y = y0 = e.clientY; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener('pointermove', e => { if (x === null || !palco) return; palco.girar(e.clientX - x, e.pointerType === 'mouse' ? e.clientY - y : 0); x = e.clientX; y = e.clientY; });
      canvas.addEventListener('pointercancel', () => { x = null; });
      canvas.addEventListener('pointerup', e => {
        const toque = x !== null && Math.hypot(e.clientX - x0, e.clientY - y0) < 8; x = null;
        if (!toque || !palco) return;
        const r = canvas.getBoundingClientRect(); let melhor = '', d = Math.max(44, r.width * .07);
        EQUIPE.forEach(q => { const o = atualAmb().onde[q.id]; if (!o) return; [o.y - .5, o.y - 1.3].forEach(h => { const p = palco.projetar([o.x, h, o.z]); if (!p) return; const dd = Math.hypot(p[0] / 100 * r.width - (e.clientX - r.left), p[1] / 100 * r.height - (e.clientY - r.top)); if (dd < d) { d = dd; melhor = q.id; } }); });
        if (!melhor && atualAmb().tocar) melhor = atualAmb().tocar(palco, e.clientX - r.left, e.clientY - r.top, r);
        if (melhor) escolher(melhor);
      });
    }
    if (!palco) { caixa.insertAdjacentHTML('afterbegin', '<p class="sem3d">Este navegador não conseguiu abrir o 3D. Toque no nome de uma personagem abaixo para abrir a área dela.</p>'); $('.nomes', caixa).hidden = true; return; }
    caixa.prepend(canvas);
    const hora = Salas.horaDoDia(), chave = amb + hora;
    if (chave !== horaNoPalco) { palco.carregar(atualAmb().cena(hora)); horaNoPalco = chave; }
    focar(); cancelAnimationFrame(quadro); ultimo = 0;
    const passo = agora => {
      if (!canvas.isConnected) return;
      quadro = requestAnimationFrame(passo);
      if (ultimo && agora - ultimo < 30) return; /* ~30 quadros por segundo poupam bateria */
      if (ultimo && !est.parado) relogioMs += Math.min(200, agora - ultimo);
      ultimo = agora;
      palco.pintar(relogioMs); etiquetas(); animarPainel();
    };
    passo(performance.now());
  }
  function etiquetas() {
    const falas = falasDe();
    $$('.nomes [data-q]').forEach(b => {
      const o = atualAmb().onde[b.dataset.q], p = o && palco.projetar([o.x, o.y + .12, o.z]);
      const fora = !p || p[0] < 2 || p[0] > 98 || p[1] < 3 || p[1] > 99;
      b.style.visibility = fora ? 'hidden' : 'visible'; if (fora) return;
      b.style.left = p[0] + '%'; b.style.top = p[1] + '%';
      const fala = o.fala ? falas[o.fala] : '', balao = b.lastElementChild;
      if (balao.textContent !== fala) balao.textContent = fala; balao.hidden = !fala;
    });
    if (atualAmb().etiquetas) atualAmb().etiquetas(palco, est.quem);
    const ag = $('#agora'), eu = atualAmb().onde[est.quem]; if (ag && eu) { const t = 'No escritório agora: ' + FAZENDO[eu.gesto]; if (ag.textContent !== t) ag.textContent = t; }
  }
  function focar() {
    if (!palco) return;
    palco.focar(est.quem ? () => atualAmb().foco(est.quem, canvas) : null);
  }
  ambiente('escritorio', { cena: h => cena(h), onde: ONDE, foco: id => { const o = ONDE[id]; return o ? { p: [o.x, o.y - .9, o.z], d: innerWidth < 640 ? 12 : 10.5 } : null; } });

  /* ---------- o que cada uma sabe, tirado só dos seus registros ---------- */
  const din = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const doMes = () => Dados.todos('lanc').filter(x => x.data.startsWith(hoje().slice(0, 7)));
  const soma_ = (l, tipo) => l.filter(x => x.tipo === tipo).reduce((s, x) => s + x.valor, 0);
  const lista = (l, nada) => l.length ? `<ul class="simples">${l.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p class="nota">${nada}</p>`;
  const abertas = () => Dados.todos('tarefa').filter(t => !t.feito && t.data && t.data <= hoje()).sort((a, b) => a.prioridade - b.prioridade);
  const conquistas = () => [...Dados.todos('conquista').map(c => [c.data, c.texto]), ...Dados.todos('tarefa').filter(t => t.feito && t.feitoEm).map(t => [t.feitoEm, t.titulo])].sort((a, b) => b[0].localeCompare(a[0]));
  function falasDe() {
    const ev = eventosDe(hoje()).length, sai = soma_(doMes(), 'saida'), metas = Dados.todos('meta').filter(m => m.status === 'ativa').length, c = conquistas().length, ideias = Dados.todos('ideia').length, livro = Dados.todos('livro').find(l => l.status === 'lendo');
    return { hoje: ev ? 'Hoje: ' + plural(ev, 'compromisso', 'compromissos') : 'Agenda livre hoje', dinheiro: sai ? 'Saídas do mês: ' + din(sai) : 'Sem gastos anotados', metas: metas ? plural(metas, 'meta ativa', 'metas ativas') : 'Vamos criar uma meta?', vitoria: c ? plural(c, 'conquista', 'conquistas') + ' até aqui' : 'A primeira vitória vem', reuniao: 'Reunião rápida na recepção', ideias: ideias ? plural(ideias, 'ideia guardada', 'ideias guardadas') : 'Anotar ideias novas', estudo: livro ? 'Lendo: ' + livro.titulo.slice(0, 26) : 'Escolher a próxima leitura', rotina: 'Descanso também é treino', corpo: (c => c.feitos ? `Treinos na semana: ${c.feitos} de ${c.meta}` : 'Vamos montar sua semana?')(Treino.constancia()) };
  }
  const AREAS = {
    executiva: { tarefas: [['Dia', 'dia'], ['Semana', 'semana'], ['Mês', 'mes'], ['Tarefas', 'tarefas']], consultas: {
      'Agenda de hoje': () => lista([...eventosDe(hoje()).map(e => `<time>${e.inicio || 'dia'}</time>${esc(e.titulo)}`), ...tarefasDe(hoje()).filter(t => !t.feito).map(t => `<time>${t.hora || '—'}</time>${esc(t.titulo)}`)], 'Nada marcado para hoje.'),
      'Três prioridades': () => lista(abertas().slice(0, 3).map(t => esc(t.titulo)), 'Nenhuma pendência para hoje.'),
      'Há conflito?': () => lista(conflitos(eventosDe(hoje())).map(([a, b]) => `${esc(a.titulo)} e ${esc(b.titulo)}`), 'Nenhum horário sobreposto hoje.') } },
    analista: { tarefas: [['Finanças', 'financas']], consultas: {
      'Resumo do mês': () => { const l = doMes(); return l.length ? lista([`Entradas: ${din(soma_(l, 'entrada'))}`, `Saídas: ${din(soma_(l, 'saida'))}`, `Saldo: ${din(soma_(l, 'entrada') - soma_(l, 'saida'))}`]) : lista([], 'Nenhum lançamento neste mês.'); },
      'Maiores gastos': () => { const p = {}; doMes().filter(x => x.tipo === 'saida').forEach(x => p[x.cat] = (p[x.cat] || 0) + x.valor); return lista(Object.entries(p).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, v]) => `${esc(c)}: ${din(v)}`), 'Nenhuma saída anotada.'); },
      'Dinheiro guardado': () => lista(Dados.todos('cofre').map(c => `${esc(c.nome)}: ${din(c.atual)}${c.alvo ? ' de ' + din(c.alvo) : ''}`), 'Nenhum objetivo criado.') } },
    estrategista: { tarefas: [['Metas', 'metas'], ['Roda da vida', 'roda'], ['Revisão', 'revisao']], consultas: {
      'Indicadores das metas': () => lista(Dados.todos('meta').filter(m => m.status === 'ativa').map(m => `${esc(m.nome)}: ${progresso(m)}%`), 'Nenhuma meta ativa.'),
      'Próximo passo de cada meta': () => lista(Dados.todos('meta').filter(m => m.status === 'ativa').map(m => { const e = m.etapas.find(x => !x.feito); return `${esc(m.nome)}: ${e ? esc(e.texto) : 'falta dividir em etapas'}`; }), 'Nenhuma meta ativa.'),
      'Áreas sem meta': () => lista(CATEGORIAS.filter(c => !Dados.todos('meta').some(m => m.categoria === c)), 'Todas as áreas têm meta.') } },
    criativa: { tarefas: [['Vision board', 'metas']], guarda: ['ideia', 'Guardar uma ideia'], consultas: {
      'Minhas ideias': () => lista(Dados.todos('ideia').sort((a, b) => b.data.localeCompare(a.data)).slice(0, 8).map(x => `<time>${curta(x.data)}</time>${esc(x.texto)}`), 'Nenhuma ideia guardada ainda.'),
      'Minhas inspirações': () => lista([...Dados.todos('meta').filter(m => m.imagem).map(m => esc(m.nome)), ...Dados.todos('legado_visao').filter(x => x.texto).map(x => esc(x.texto))].slice(0, 8), 'Adicione imagens às metas para montar o mural.') } },
    mentora: { tarefas: [['Conquistas', 'conquistas'], ['Hábitos', 'habitos'], ['Roda da vida', 'roda']], consultas: {
      'O que já venci': () => lista(conquistas().slice(0, 6).map(([d, t]) => `<time>${curta(d)}</time>${esc(t)}`), 'Ainda sem registros. Uma vitória pequena já conta.'),
      'Meus hábitos de hoje': () => lista(Dados.todos('habito').filter(h => h.dias.includes(data(hoje()).getDay())).map(h => `${Dados.um('marcaH', h.id + '_' + hoje()) ? '✓' : '○'} ${esc(h.nome)}`), 'Nenhum hábito para hoje.'),
      'Minha frase do ano': () => pref().frase ? `<p class="h-frase">“${esc(pref().frase)}”</p>` : lista([], 'Escreva a sua frase na tela de início.') } },
    bibliotecaria: { tarefas: [['Leitura', 'leitura']], guarda: ['saber', 'Guardar uma anotação de estudo'], consultas: {
      'O que estou lendo': () => lista(Dados.todos('livro').filter(l => l.status === 'lendo').map(l => `${esc(l.titulo)}: página ${l.pagina}${l.paginas ? ' de ' + l.paginas : ''}`), 'Nenhum livro aberto.'),
      'Trechos recentes': () => lista(Dados.todos('trecho').sort((a, b) => b.data.localeCompare(a.data)).slice(0, 5).map(x => esc(x.texto)), 'Nenhum trecho guardado.'),
      'Anotações de estudo': () => lista(Dados.todos('saber').sort((a, b) => b.data.localeCompare(a.data)).slice(0, 8).map(x => `<time>${curta(x.data)}</time>${esc(x.texto)}`), 'Nenhuma anotação ainda.') } }
  };

  AREAS.treinadora = { tarefas: [['Abrir o espaço de treino', 'treino'], ['Hábitos', 'habitos']], consultas: {
      'Treino de hoje': () => lista(Treino.doDia(hoje()).map(t => `${t.feito ? '✓' : '○'} ${esc(t.mod)} ${t.hora || ''}`), 'Nada marcado hoje. Pode ser dia de descanso.'),
      'Minha semana': () => { const c = Treino.constancia(); return lista([`${c.feitos} de ${c.meta} treinos feitos`, `${c.min} minutos somados`, `${c.planejados} ainda planejados`]); },
      'Meus objetivos': () => { const f = Treino.ficha(); return lista([f.objetivo && esc(f.objetivo), f.mods.length && f.mods.join(', '), f.cuidados && 'Cuidados: ' + esc(f.cuidados)].filter(Boolean), 'Preencha a sua ficha no espaço de treino.'); } } };
  function painel() {
    const q = EQUIPE.find(x => x.id === est.quem);
    if (!q && atualAmb().semNinguem) return atualAmb().semNinguem(est.quem);
    if (!q) return '<p class="nota">Toque em uma personagem, no escritório ou na lista, para abrir a área dela.</p>';
    const a = AREAS[q.id], nomes = Object.keys(a.consultas), pedidos = Dados.todos('tarefa').filter(t => t.com === q.id).sort((x, y) => x.feito - y.feito);
    return `<header class="p-cab" style="--c:${q.roupa}"><i data-rosto="${q.id}"></i><div><p class="sobre">${q.cargo}</p><h2>${q.nome}</h2><p>${q.jeito}</p><small id="agora"></small></div><button class="bt redondo" data-a="vivo-fechar" aria-label="Fechar">✕</button></header>
      <canvas class="vida" data-vida="${q.id}" width="640" height="780" role="img" aria-label="${q.nome} se movimentando"></canvas>
      ${Bots.janela(q.id)}
      <h3>Consultar</h3><div class="p-botoes">${nomes.map(n => `<button class="bt fino${est.consulta === n ? ' on' : ''}" data-a="vivo-consulta" data-v="${n}">${n}</button>`).join('')}</div>
      ${est.consulta && a.consultas[est.consulta] ? `<div class="p-resposta" role="status">${a.consultas[est.consulta]()}</div>` : ''}
      <h3>Pedir uma tarefa</h3><form class="linha-form" data-vv="pedido"><input name="texto" required maxlength="160" placeholder="O que ${q.nome} deve acompanhar?"><input type="date" name="data" value="${hoje()}" aria-label="Para quando"><button class="bt cheio">Pedir</button></form>
      ${a.guarda ? `<h3>${a.guarda[1]}</h3><form class="linha-form" data-vv="${a.guarda[0]}"><input name="texto" required maxlength="500" placeholder="Escreva aqui"><button class="bt cheio">Guardar</button></form>` : ''}
      <h3>Acompanhar</h3>${pedidos.length ? `<ul class="lista">${pedidos.slice(0, 8).map(t => linhaTarefa(t, true)).join('')}</ul>` : '<p class="nota">Nenhum pedido para ela ainda.</p>'}
      <h3>Abrir</h3><div class="p-botoes">${a.tarefas.map(([n, r]) => `<a class="bt fino" href="#${r}">${n}</a>`).join('')}</div>
      <p class="nota">Consultas e pedidos usam os seus registros. Nenhuma assistente faz nada sem você confirmar.</p>`;
  }
  function atualizar() {
    const p = $('#painel'); if (!p) return;
    const digitando = document.activeElement && document.activeElement.closest('[data-vb]');
    p.innerHTML = painel(); Bots.rolar();
    if (digitando) { const i = $('[data-vb] input', p); if (i) i.focus({ preventScroll: true }); }
    $$('.elenco [data-v]').forEach(b => { const s = $('.situacao', b); if (s) s.textContent = Bots.situacao(b.dataset.v); });
    $$('.elenco button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === est.quem));
    if (palco) etiquetas();
  }
  /* retrato vivo no painel: acena ao ser chamada e depois faz o que estiver fazendo na sala */
  function animarPainel(gestoDaqui, tempo) {
    const c = $('#painel canvas[data-vida]'); if (!c) return;
    const id = c.dataset.vida, n = EQUIPE.findIndex(q => q.id === id); if (!Bonecas.pronta(id)) return;
    const eu = gestoDaqui !== undefined ? { gesto: { quadro: 'conversar' }[gestoDaqui] || gestoDaqui || 'nada' } : atualAmb().onde[id], desde = performance.now() - (acenos[id] || 0);
    const g = desde < 2600 ? 'acenar' : typeof Bots !== 'undefined' && Bots.ocupada === id ? 'digitar' : eu ? eu.gesto : 'nada';
    const quadroDela = Bonecas.desenhar(id, g, est.parado ? 20 : tempo !== undefined ? tempo : relogioMs / 1000, n, 'painel');
    const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(quadroDela, 0, 0);
  }

  function escolher(id) { acenos[id] = performance.now(); if (est.quem !== id) est.consulta = ''; est.quem = id; focar(); atualizar(); if (innerWidth < 900) ($('#vivo') || $('#planta'))?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  const lentes = () => `<div class="lentes">${bt('vivo-pausa', est.parado ? '▶' : '❚❚', `aria-label="${est.parado ? 'Continuar' : 'Pausar'} animação"`, 'redondo')}${bt('vivo-zoom', '+', 'data-v="0.85" aria-label="Aproximar"', 'redondo')}${bt('vivo-zoom', '−', 'data-v="1.18" aria-label="Afastar"', 'redondo')}${bt('vivo-fechar', '⛶', 'aria-label="Ver tudo"', 'redondo')}</div>`;
  function tela() {
    return `<header class="cab"><p class="sobre">Minha equipe · ${{ dia: 'agora é dia', tarde: 'fim de tarde', noite: 'agora é noite' }[Salas.horaDoDia()]}</p><h1>Sala de convivência</h1></header>
      <div class="vivo"><div class="v-cena"><div class="palco v-palco" id="vivo"><div class="nomes">${EQUIPE.map(q => `<button data-a="vivo-quem" data-v="${q.id}" data-q="${q.id}"><b>${q.nome}</b><span hidden></span></button>`).join('')}</div>
        ${lentes()}</div>
        <div class="elenco">${EQUIPE.map(q => `<button data-a="vivo-quem" data-v="${q.id}" aria-pressed="${est.quem === q.id}" style="--c:${q.roupa};--p:${q.pele}"><i data-rosto="${q.id}"></i><b>${q.nome}</b><small>${q.cargo}</small><small class="situacao">${Bots.situacao(q.id)}</small></button>`).join('')}</div></div>
        <aside class="cartao painel" id="painel">${painel()}</aside></div>`;
  }
  const acoes = {
    'vivo-quem': b => escolher(b.dataset.v),
    'vivo-fechar': () => { est.quem = ''; est.consulta = ''; focar(); if (palco) palco.focar(null); atualizar(); },
    'vivo-consulta': b => { est.consulta = b.dataset.v; atualizar(); },
    'vivo-zoom': b => { if (palco) palco.zoom(Number(b.dataset.v)); },
    'vivo-pausa': b => { est.parado = !est.parado; b.textContent = est.parado ? '▶' : '❚❚'; b.setAttribute('aria-label', (est.parado ? 'Continuar' : 'Pausar') + ' animação'); }
  };
  function enviar(form) {
    const v = Object.fromEntries(new FormData(form)), texto = String(v.texto || '').trim(), tipo = form.dataset.vv;
    if (!texto || !EQUIPE.some(q => q.id === est.quem)) return;
    const ok = tipo === 'pedido' ? salvar('tarefa', { titulo: texto, data: v.data || '', hora: '', prioridade: 2, feito: false, subtarefas: [], repete: 'nao', meta: '', notas: '', com: est.quem, historico: [{ em: hoje(), o: 'Pedida no escritório' }] }) : salvar(tipo, { texto, data: hoje() });
    if (!ok) return;
    if (tipo !== 'pedido') est.consulta = tipo === 'ideia' ? 'Minhas ideias' : 'Anotações de estudo';
    atualizar(); aviso(tipo === 'pedido' ? 'Pedido anotado nas suas tarefas' : 'Guardado');
  }
  return { tela, montarPalco, acoes, enviar, atualizar, cena, equipe: EQUIPE, onde: ONDE, motor, animador, partesCorpo, ambiente, painel, escolher, areas: AREAS, controles: () => lentes(), selecionada: () => est.quem, parado: () => est.parado, painelVivo: animarPainel };
})();
