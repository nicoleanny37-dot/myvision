/* o prédio: recepção, corredor e uma sala própria para cada assistente, todas com gente trabalhando */
const Predio = (() => {
  const LENHO = '#8a4a2a', CAPA = '#f3e7d6', VINHO = '#5c0a14', BORDO = '#8a1226', CEREJA = '#d8506e', CREME = '#f6e7d8', BEGE = '#e9d9c9', OURO = '#b08a52', PRETO = '#161012',
    ROXO = '#3d2148', AMEIXA = '#5b2f57', MADEIRA = '#4a2218', CLARA = '#9a5c45', BRANCO = '#fbf6ee', VERDE = '#56684a', CROMO = '#d3d6dd';
  const X = [-9, -3, 3, 9], ZF = -3.6, ZT = 3.6;
  const SALAS = {
    executiva: { nome: 'Sala executiva', cx: X[0], cz: ZF, parede: BORDO, chao: '#d9b08a', tapete: VINHO },
    analista: { nome: 'Finanças', cx: X[1], cz: ZF, parede: '#241a1c', chao: '#c9a184', tapete: OURO },
    estrategista: { nome: 'Estratégia', cx: X[2], cz: ZF, parede: ROXO, chao: '#cbb0c4', tapete: AMEIXA },
    bibliotecaria: { nome: 'Biblioteca e estudos', cx: X[3], cz: ZF, parede: '#4d1621', chao: '#b98563', tapete: BORDO },
    criativa: { nome: 'Ateliê criativo', cx: X[0], cz: ZT, parede: AMEIXA, chao: '#ecc9b8', tapete: CEREJA },
    recepcao: { nome: 'Recepção', cx: X[1], cz: ZT, parede: PRETO, chao: '#e6d5c3', tapete: VINHO },
    mentora: { nome: 'Mentoria', cx: X[2], cz: ZT, parede: '#3f4a38', chao: '#d9c3a0', tapete: '#c98b86' },
    treinadora: { nome: 'Saúde e bem-estar', cx: X[3], cz: ZT, parede: PRETO, chao: '#8f7780', tapete: BORDO }
  };
  const frente = id => SALAS[id].cz > 0;
  const lugar = id => { const s = SALAS[id]; return [s.cx - .5, frente(id) ? 3 : -4.2]; };

  /* ---------- rotinas: cada uma na própria sala, com visitas pelo corredor ---------- */
  const s = (d, g) => ({ t: 'sentar', d, g }), f = (d, g, olha, fala) => ({ t: 'ficar', d, g, olha, fala }), a = (...c) => ({ t: 'andar', c });
  const L = {}, ROTINAS = {};
  Object.keys(SALAS).filter(id => id !== 'recepcao').forEach(id => { const [x, z] = lugar(id); L[id] = { s: [x, z, 0] }; });
  const pontos = id => {
    const { cx } = SALAS[id], [sx, sz] = lugar(id), zi = frente(id) ? 2.15 : -4.95, porta = frente(id) ? 1.1 : -1.1, dentro = frente(id) ? 2 : -2;
    return {
      casa: [sx, sz],
      estante: [[sx - 1.5, sz], [cx - 1.9, zi]], quadro: [[sx + 1.7, sz], [cx + .7, zi]],
      sair: [[sx + 1.7, sz], [cx + 1.9, dentro], [cx + 1.9, porta], [cx + 1.9, 0]]
    };
  };
  const volta = (id, nome) => a(...pontos(id)[nome].slice(0, -1).reverse(), pontos(id).casa);
  const ida = (id, nome) => a(...pontos(id)[nome]);
  /* visita: sai da sala, segue o corredor, entra pela porta do destino e para no ponto combinado */
  const visita = (id, destino, ponto, d, olha, fala) => {
    const porta = pontos(destino).sair.slice(1).reverse(), saida = pontos(id).sair;
    return [a(...saida, [porta[0][0], 0], porta[1], ponto), f(d, 'conversar', olha, fala), a(porta[1], porta[0], ...saida.slice(0, -1).reverse(), pontos(id).casa)];
  };
  ROTINAS.executiva = [s(6, 'digitar'), s(4, 'escrever'), ...visita('executiva', 'recepcao', [-2.4, 2.4], 9, 'estrategista', 'reuniao'), s(6, 'ler'), ida('executiva', 'quadro'), f(5, 'quadro'), volta('executiva', 'quadro'), s(6, 'digitar')];
  ROTINAS.estrategista = [ida('estrategista', 'quadro'), f(8, 'quadro'), volta('estrategista', 'quadro'), s(7, 'digitar'), ...visita('estrategista', 'recepcao', [-.9, 2.5], 9, 'executiva', 'metas'), s(8, 'ler')];
  ROTINAS.analista = [s(9, 'digitar'), s(5, 'escrever'), ida('analista', 'estante'), f(5, 'pegar', [-4.9, -5.8]), volta('analista', 'estante'), ...visita('analista', 'criativa', [-7.6, 2.5], 7, 'criativa', 'dinheiro'), s(8, 'digitar')];
  ROTINAS.criativa = [s(11, 'desenhar'), s(5, 'pensar'), { t: 'sentar', d: 7, g: 'conversar', olha: 'analista', fala: 'ideias' }, ida('criativa', 'quadro'), f(8, 'quadro'), volta('criativa', 'quadro'), s(10, 'desenhar')];
  ROTINAS.bibliotecaria = [s(9, 'ler'), ida('bibliotecaria', 'estante'), f(6, 'pegar', [7.1, -5.8]), volta('bibliotecaria', 'estante'), s(5, 'ler'), ...visita('bibliotecaria', 'mentora', [4.1, 2.5], 7, 'mentora', 'estudo'), s(8, 'escrever')];
  ROTINAS.mentora = [s(13, 'ler'), s(8, 'escrever'), { t: 'sentar', d: 7, g: 'conversar', olha: 'bibliotecaria', fala: 'vitoria' }, s(6, 'pensar'), ida('mentora', 'estante'), f(6, 'pegar', [1.1, 1.3]), volta('mentora', 'estante'), s(9, 'ler')];
  ROTINAS.treinadora = [s(8, 'digitar'), a([8.5, 4.55], [6.9, 4.6], [7.1, 5.1]), f(8, 'alongar'), f(8, 'agachar'), a([9.6, 5.25]), f(10, 'boxe', [11.2, 4.7]), a([10.2, 3], pontos('treinadora').casa), s(8, 'ler')];
  /* a treinadora sai pela lateral da mesa, sem atravessá-la */
  ROTINAS.treinadora[1] = a([10.2, 3], [10, 4.9], [7.4, 5]);
  ROTINAS.treinadora[6] = a([10.2, 3.6], [10.2, 3], pontos('treinadora').casa);

  const ONDE = {};
  let animar = null;
  const quadroVivo = () => animar || (animar = Vivo.animador(Vivo.motor(L, ROTINAS, [['executiva', 'estrategista'], ['analista', 'criativa'], ['bibliotecaria', 'mentora']]), ONDE, [11.2, 4.7]));

  /* ---------- enfeites em 3D, desenhados aqui ---------- */
  const estrela = (o, x, y, z, k = 1) => o.bola(x, y, z, .09 * k, CROMO, { sy: 3.4, sz: .5, sx: .55, g: 1 }).bola(x, y, z, .09 * k, CROMO, { sx: 2.6, sy: .55, sz: .5, g: 1 }).bola(x, y, z, .09 * k, CROMO, { g: 1 });
  const laco = (o, x, y, z, cor = BORDO, k = 1) => {
    [-1, 1].forEach(l => { o.bola(x + l * .19 * k, y + .03 * k, z, .13 * k, cor, { sx: 1.5, sy: .85, sz: .35, g: .6 }); o.tubo([x, y, z], [x + l * .18 * k, y - .42 * k, z + .02], .035 * k, cor, { g: .5 }); });
    o.bola(x, y, z + .03, .07 * k, cor, { g: .6 });
  };
  const alfinete = (o, x, y, z, cor = BORDO) => o.bola(x, y, z + .07, .075, cor, { g: 1 }).bola(x, y, z + .02, .05, cor, { sz: .6, g: 1 });
  const hibisco = (o, x, y, z, k = 1) => {
    for (let i = 0; i < 5; i++) { const g = i * Math.PI * .4; o.bola(x + Math.cos(g) * .15 * k, y, z + Math.sin(g) * .15 * k, .14 * k, i % 2 ? BORDO : '#9c1830', { sy: .28, g: .35 }); }
    o.tubo([x, y, z], [x + .07 * k, y + .22 * k, z + .05], .014, '#f2c14e', { g: 1 }).bola(x + .07 * k, y + .23 * k, z + .05, .035 * k, '#f2c14e');
  };
  const camera = (o, x, y, z) => { o.caixa(x, y, z, .5, .28, .18, BORDO, { g: .4 }).caixa(x, y + .28, z, .5, .08, .18, CROMO, { g: 1 }); o.cil(x + .04, y + .14, z + .08, .11, .12, '#1b1416', { rx: Math.PI / 2, g: 1 }); o.cil(x + .04, y + .14, z + .18, .065, .03, '#6c7c90', { rx: Math.PI / 2, g: 1 }); };
  const disco = (o, x, y, z, k = 1) => { o.cil(x, y, z, .46 * k, .04, '#0e0a0b', { rx: Math.PI / 2, g: 1 }); o.cil(x, y, z + .045, .16 * k, .01, BORDO, { rx: Math.PI / 2 }); o.cil(x, y, z + .058, .025, .01, CREME, { rx: Math.PI / 2 }); };
  const bilhar = (o, x, y, z) => { o.bola(x, y, z, .17, BORDO, { g: 1 }); o.bola(x, y + .02, z + .14, .075, CREME, { sz: .45, g: .8 }); };
  const teclas = (o, x, y, z, n) => { for (let i = 0; i < n; i++) { o.caixa(x + i * .13, y, z, .115, .02, .42, BRANCO, { g: .7 }); if (i % 7 !== 2 && i % 7 !== 6 && i < n - 1) o.caixa(x + i * .13 + .065, y + .018, z - .08, .07, .02, .26, PRETO, { g: .8 }); } };

  /* ---------- a construção ---------- */
  function montar(o, r, hora) {
    const P = Salas.pecas;
    o.caixa(0, -.55, 0, 25, .52, 13, '#c9b3a4');
    o.caixa(0, -.04, 0, 24.2, .045, 2.2, '#8c6a63', { g: .35 });
    [-.72, .72].forEach(z => o.caixa(0, .006, z, 24, .008, .04, OURO, { g: 1 }));
    Object.entries(SALAS).forEach(([id, s]) => {
      o.caixa(s.cx, -.04, s.cz, 5.96, .045, 4.96, s.chao, { t: id === 'recepcao' || id === 'treinadora' ? 0 : 1, g: .28 });
      if (id !== 'treinadora') P.tapete(o, s.cx - .3, s.cz + (s.cz > 0 ? .2 : .1), 3.6, 2.7, s.tapete);
    });
    /* paredes do fundo, uma cor por sala */
    X.forEach((x, i) => {
      const s = SALAS[['executiva', 'analista', 'estrategista', 'bibliotecaria'][i]];
      o.caixa(x, -.05, -6.2, 6.05, 3.4, .18, s.parede, { t: 4 }).caixa(x, 3.35, -6.2, 6.05, .08, .22, OURO, { g: .9 }).caixa(x, 0, -6.08, 6, .18, .05, OURO, { g: .6 });
    });
    /* divisórias: rodapé de madeira e topo creme; as que ficam na frente da câmera são mais baixas */
    const divisoria = (x, z, w, d, h, cor) => { o.caixa(x, -.05, z, w, h, d, cor, { g: .1 }).caixa(x, -.05, z, w + .04, .3, d + .04, LENHO, { t: 5 }).caixa(x, h - .05, z, w + .07, .09, d + .07, CAPA, { g: .3 }); };
    divisoria(-12.1, -3.65, .2, 5.1, 2.1, CAPA); divisoria(-12.1, 3.6, .2, 5.1, 1.5, CAPA); divisoria(12.1, -3.65, .2, 5.1, .9, CAPA); divisoria(12.1, 3.6, .2, 5.1, .7, CAPA);
    [-6, 0, 6].forEach(x => { divisoria(x, -3.65, .18, 5.1, 1.15, CAPA); divisoria(x, 3.6, .18, 5.1, .85, CAPA); });
    Object.values(SALAS).forEach(s => {
      const z = s.cz > 0 ? 1.1 : -1.1, h = s.cz > 0 ? 1.05 : .75, porta = s.cx + 1.9;
      [[s.cx - 3, porta - .65], [porta + .65, s.cx + 3]].forEach(([de, ate]) => divisoria((de + ate) / 2, z, ate - de, .16, h, s.parede));
      [-.65, .65].forEach(d => o.caixa(porta + d, -.05, z, .11, 1.5, .2, LENHO, { t: 5 }).bola(porta + d, 1.49, z, .08, OURO, { g: 1 }));
      /* folha da porta aberta para dentro da sala */
      const fz = z + (s.cz > 0 ? .55 : -.55);
      o.caixa(porta + .66, 0, fz, .08, 1.38, 1.05, LENHO, { t: 5 }).caixa(porta + .61, .75, fz, .02, .45, .7, '#cfdde2', { g: 1, e: .1 }).bola(porta + .6, .66, fz + (s.cz > 0 ? .38 : -.38), .045, OURO, { g: 1 });
    });
    o.caixa(0, -.05, 6.15, 24.4, .14, .14, LENHO, { t: 5 });

    /* o miúdo do escritório: fichários, telefone, papéis, bebedouro, impressora e cadeiras */
    const fichario = (x, y, z, n) => { for (let i = 0; i < n; i++) o.caixa(x + i * .1, y, z, .08, .3 + (i % 3) * .03, .24, [BORDO, CREME, CEREJA, ROXO, OURO, '#6c8c86'][i % 6], { g: .25 }).caixa(x + i * .1, y + .1, z + .122, .045, .09, .008, BRANCO); };
    const telefone = (x, y, z) => o.caixa(x, y, z, .24, .07, .2, '#231a1b', { g: .7 }).caixa(x - .02, y + .07, z - .04, .26, .05, .06, '#231a1b', { g: .7 }).bola(x - .15, y + .095, z - .04, .04, '#231a1b').bola(x + .11, y + .095, z - .04, .04, '#231a1b');
    const balcao = (x, z, w) => { o.caixa(x, 0, z, w, .72, .5, LENHO, { t: 5 }).caixa(x, .72, z, w + .06, .06, .56, CAPA, { g: .4 }); fichario(x - w / 2 + .12, .78, z, Math.floor((w - .2) / .1)); };
    const cadeira = (x, z, ry, cor) => { o.caixa(x, .42, z, .55, .1, .52, cor, { ry, g: .15 }).caixa(x - Math.sin(ry) * .25, .5, z - Math.cos(ry) * .25, .55, .55, .09, cor, { ry, g: .15 }); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => o.cil(x + a, 0, z + b, .025, .42, '#a7acb6', { g: 1 })); };
    Vivo.equipe.forEach((q, i) => { const [x, z] = lugar(q.id), y = q.id === 'treinadora' ? 1.28 : 1.28, w = q.id === 'treinadora' ? .6 : .88; telefone(x + w, y, z + .75); o.caixa(x - w, y, z + 1.22, .34, .05, .26, [BORDO, ROXO, CEREJA, OURO][i % 4], { ry: .2 }).caixa(x - w + .02, y + .05, z + 1.22, .32, .04, .25, CREME, { ry: -.1 }); });
    balcao(-10.6, -1.65, 1.5); balcao(-4.6, -1.65, 1.5); balcao(1.4, -1.65, 1.5);
    /* bebedouro e impressora no corredor; espera na recepção */
    o.caixa(-11.55, 0, .45, .5, .85, .5, CAPA, { g: .4 }).cil(-11.55, .85, .45, .2, .5, '#8fc3e0', { g: 1 }).cil(-11.55, 1.35, .45, .09, .08, BRANCO);
    o.caixa(11.4, 0, .45, .75, .6, .55, LENHO, { t: 5 }).caixa(11.4, .6, .45, .66, .32, .48, CAPA, { g: .4 }).caixa(11.4, .92, .38, .5, .02, .3, BRANCO).caixa(11.4, .72, .7, .4, .02, .06, '#231a1b');
    cadeira(X[1] + 1.9, 3.7, -1.4, ROXO); cadeira(X[1] + 2, 4.6, -1.7, BORDO);

    const mesa = (id, w, cor, assento) => {
      const [x, z] = lugar(id), mz = z + .95;
      P.mesa(o, x, mz, w, 1.05, { h: 1.17, cor });
      o.caixa(x, .58, z - .02, .74, .15, .68, assento, { g: .15 }).arco(x, .78, z - .4, .72, .98, .13, assento, { g: .15 }).cil(x, .08, z, .055, .5, OURO, { g: .9 });
      for (let i = 0; i < 5; i++) { const g = i * Math.PI * .4; o.tubo([x, .12, z], [x + Math.cos(g) * .4, .05, z + Math.sin(g) * .4], .032, OURO, { g: .9 }); }
      return [x, mz];
    };
    let x, z, cx;

    /* executiva: calendário, relógio, arquivo */
    [x, z] = mesa('executiva', 2.3, MADEIRA, VINHO); cx = X[0];
    P.notebook(o, x - .05, 1.29, z + .12, Math.PI); P.abajur(o, x - .85, 1.28, z - .1, { cor: CEREJA }); P.xicara(o, x + .7, 1.28, z - .2); P.papel(o, x + .7, 1.282, z + .2, .3);
    o.caixa(cx + .2, 1.35, -6.08, 1.9, 1.5, .06, OURO, { g: 1 }).caixa(cx + .2, 1.4, -6.04, 1.8, 1.4, .03, BRANCO);
    for (let i = 0; i < 28; i++) o.caixa(cx - .52 + (i % 7) * .24, 2.35 - Math.floor(i / 7) * .24, -6.01, .18, .18, .015, i === 11 || i === 24 ? BORDO : i % 9 === 0 ? CEREJA : BEGE);
    P.relogio(o, cx - 1.7, 2.5, -6.05, .36); o.caixa(cx - 1.9, 0, -5.75, 1.1, 1.3, .6, MADEIRA, { t: 5 }); [.2, .6, 1].forEach(y => o.caixa(cx - 1.9, y, -5.43, .3, .05, .03, OURO, { g: 1 }));
    estrela(o, cx + 2, 2.5, -6, 1.5); P.planta(o, cx + 2.4, -5.5, r, { h: 1.5 });

    /* finanças: dois monitores, cofre, gráfico, moedas */
    [x, z] = mesa('analista', 2.4, '#241a1c', BORDO); cx = X[1];
    [-1, 1].forEach(l => { o.cil(x + l * .8, 1.28, z + .2, .13, .03, PRETO).tubo([x + l * .8, 1.28, z + .2], [x + l * .8, 1.6, z + .2], .03, PRETO); o.caixa(x + l * .8, 1.46, z + .18, .72, .48, .05, PRETO, { ry: -l * .4, g: .8 }).caixa(x + l * .785, 1.5, z + .145, .64, .4, .01, '#f3d9d6', { ry: -l * .4, e: .3 }); });
    o.caixa(cx - 1.9, 0, -5.65, 1, 1.2, .75, PRETO, { g: .8 }); o.aro(cx - 1.9, .65, -5.25, .22, .03, OURO, { g: 1 }); o.cil(cx - 1.9, .65, -5.28, .07, .08, OURO, { rx: Math.PI / 2, g: 1 });
    o.caixa(cx + .3, 1.3, -6.08, 2.3, 1.7, .07, OURO, { g: 1 }).caixa(cx + .3, 1.36, -6.04, 2.18, 1.58, .03, '#140d0f');
    [.35, .55, .45, .8, .7, 1.05, 1.25].forEach((h, i) => o.caixa(cx - .6 + i * .3, 1.5, -6, .17, h, .02, i > 4 ? OURO : CEREJA, { e: .3 }));
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3 + i; k++) o.cil(cx - 2.25 + i * .25, 1.2 + k * .045, -5.55, .1, .035, OURO, { g: 1 });
    bilhar(o, x - 1, 1.45, z - .1); estrela(o, cx + 2.2, 2.6, -6); P.planta(o, cx + 2.4, -5.5, r, { h: 1.2, vaso: PRETO });

    /* estratégia: mural com fluxo e alfinetes */
    [x, z] = mesa('estrategista', 2.3, '#2c1b30', AMEIXA); cx = X[2];
    P.notebook(o, x, 1.29, z + .1, Math.PI); P.papel(o, x - .7, 1.282, z - .1, -.2); P.xicara(o, x + .8, 1.28, z + .2, VINHO);
    o.caixa(cx - .1, 1.15, -6.08, 3.6, 1.95, .07, OURO, { g: .9 }).caixa(cx - .1, 1.22, -6.04, 3.48, 1.82, .03, '#b88a62');
    const nos = [[-1.4, 1.6], [-.65, 2.35], [.15, 1.75], [.9, 2.6], [1.35, 1.65]];
    nos.forEach(([dx, y], i) => { o.caixa(cx - .1 + dx, y - .2, -6, .52, .4, .02, [BRANCO, '#f4c6cf', CREME][i % 3], { rz: (i % 2 ? .08 : -.08) }); alfinete(o, cx - .1 + dx, y + .14, -6); if (i) o.tubo([cx - .1 + nos[i - 1][0], nos[i - 1][1], -5.97], [cx - .1 + dx, y, -5.97], .012, BORDO); });
    estrela(o, cx + 2.3, 2.6, -6, 1.3); P.planta(o, cx - 2.4, -5.5, r, { h: 1.6, vaso: ROXO });

    /* biblioteca: estantes cheias, escada e laços */
    [x, z] = mesa('bibliotecaria', 2.3, MADEIRA, '#6d2f45'); cx = X[3];
    P.pilha(o, x - .8, 1.28, z, 3, r); P.abajur(o, x + .7, 1.28, z + .1, { cor: CREME }); P.papel(o, x + .1, 1.282, z - .2, 0);
    P.estante(o, cx - 1.6, -5.85, 2.3, 2.9, r); P.estante(o, cx + 1.1, -5.85, 2.3, 2.9, r);
    [-.28, .28].forEach(d => o.tubo([cx - .25 + d, 0, -5.15], [cx - .25 + d, 2.6, -5.6], .03, OURO, { g: 1 }));
    for (let i = 1; i < 7; i++) o.tubo([cx - .53, i * .37, -5.15 - i * .064], [cx + .03, i * .37, -5.15 - i * .064], .022, OURO, { g: 1 });
    laco(o, cx - .25, 3.05, -6.04, BORDO, 1.1); P.livros(o, cx + 2.4, 0, -2.2, 1, r);

    /* ateliê: cavalete, disco, teclas, câmera, hibiscos */
    [x, z] = mesa('criativa', 2.3, '#b9785a', CEREJA); cx = X[0];
    o.caixa(x, 1.285, z - .18, .74, .03, .5, PRETO, { g: .8 }).caixa(x, 1.318, z - .18, .64, .006, .41, '#f6dfe2', { e: .18 });
    camera(o, x + .85, 1.28, z + .1); hibisco(o, x - .85, 1.33, z + .15, .9);
    [-.5, .5].forEach(d => o.tubo([cx + .7 + d, 0, 1.75], [cx + .7, 2.1, 1.35], .035, MADEIRA)); o.caixa(cx + .7, .95, 1.5, 1.1, .85, .06, BRANCO, { rx: -.1 });
    o.bola(cx + .5, 1.5, 1.56, .2, CEREJA, { sz: .15 }).bola(cx + .9, 1.25, 1.57, .16, OURO, { sz: .15 }).bola(cx + .75, 1.65, 1.53, .12, ROXO, { sz: .15 });
    o.caixa(cx - 1.9, 0, 1.55, 1.6, .75, .55, MADEIRA, { t: 5 }); disco(o, cx - 2.3, 1.22, 1.5); disco(o, cx - 1.6, 1.15, 1.45, .8); teclas(o, cx - 2.75, .76, 1.6, 13);
    laco(o, cx - 2.6, 1.9, 1.2, CEREJA, .8); estrela(o, cx - 2.6, 1.5, 4.9, 1.2); P.almofada(o, cx + 2.1, 0, 4.9, CEREJA, .4, 1.1);

    /* recepção: central de comando, sofá, emblema */
    cx = X[1];
    o.torno(cx - .3, 0, 3.7, [[0, 0], [1.15, 0], [1.05, .12], [1.1, 1.05], [1.25, 1.1], [1.25, 1.18], [0, 1.18]], PRETO, { g: .9, seg: 36 });
    o.aro(cx - .3, 1.19, 3.7, 1.22, .03, OURO, { rx: Math.PI / 2, g: 1 }).aro(cx - .3, .6, 3.7, 1.12, .022, OURO, { rx: Math.PI / 2, g: 1 });
    [-.55, 0, .55].forEach(d => { o.caixa(cx - .3 + d, 1.2, 3.7 - Math.abs(d) * .3, .5, .36, .04, PRETO, { ry: -d * .8, g: .9 }).caixa(cx - .3 + d, 1.24, 3.725 - Math.abs(d) * .3, .43, .27, .01, '#c98ba8', { ry: -d * .8, e: .45 }); });
    hibisco(o, cx + .55, 1.24, 4.15);
    o.caixa(cx - 2.35, .15, 4.6, .8, .42, 1.9, BORDO, { g: .2 }).caixa(cx - 2.68, .15, 4.6, .22, 1, 1.9, BORDO, { g: .2 }); [3.72, 5.48].forEach(zz => o.caixa(cx - 2.35, .15, zz, .8, .68, .18, BORDO));
    o.caixa(cx - 1.9, 0, 1.5, 1.2, .5, .6, PRETO, { g: .8 }); estrela(o, cx - 1.9, 1.35, 1.5, 2.2); P.planta(o, cx + 2.45, 5.4, r, { h: 1.4, vaso: PRETO });

    /* desenvolvimento pessoal: poltrona, abajur, cartas */
    cx = X[2]; [x, z] = lugar('mentora');
    o.caixa(x, .22, z - .02, 1.05, .5, .88, BORDO, { g: .12 }).arco(x, .22, z - .47, 1.1, 1.75, .24, BORDO, { g: .12 });
    [-1, 1].forEach(l => { o.caixa(x + l * .6, .22, z, .2, .85, .88, BORDO); o.bola(x + l * .6, 1.08, z, .12, BORDO, { sz: 3.6 }); });
    P.mesa(o, x + 1.2, z + .75, .9, .9, { redonda: true, h: .9 }); P.xicara(o, x + 1.15, 1.01, z + .75); P.secas(o, x + 1.35, 1.01, z + .95, r, .55);
    P.estante(o, cx - 1.9, 1.4, 1.7, 1.6, r); o.caixa(cx + .4, .35, 1.2, .9, .75, .05, OURO, { g: 1 }).caixa(cx + .4, .4, 1.23, .8, .65, .02, CREME);
    laco(o, cx + .4, 1.22, 1.26, '#c98b86', .7); P.abajur(o, cx - 2.2, 1.6, 1.4, { cor: CREME }); P.planta(o, cx + 2.45, 5.3, r, { h: 1.8 }); P.almofada(o, cx - 2.3, 0, 5, '#c98b86', .4, 1.1);

    /* bem-estar: mesa pequena, tatame, espelho, halteres e saco */
    [x, z] = mesa('treinadora', 1.7, '#2c1b20', '#a3122e'); cx = X[3];
    P.notebook(o, x - .1, 1.29, z + .1, Math.PI); P.xicara(o, x + .55, 1.28, z - .15, CEREJA);
    o.caixa(cx - 1.8, .01, 5, 2.2, .045, 1.9, CEREJA, { g: .2 }).caixa(cx - 1.8, .056, 5, 1.9, .008, 1.6, '#b2334f');
    o.caixa(cx - 1.6, .25, 1.2, 1.5, 1.7, .05, OURO, { g: 1 }).caixa(cx - 1.6, .31, 1.23, 1.38, 1.58, .02, '#cfdde2', { g: 1, e: .12 });
    o.caixa(cx + .3, 0, 1.55, 1.5, .5, .45, PRETO, { g: .6 }); [-.45, 0, .45].forEach((d, i) => { o.tubo([cx + .3 + d - .14, .62, 1.55], [cx + .3 + d + .14, .62, 1.55], .03, CROMO, { g: 1 }); [-.14, .14].forEach(e => o.cil(cx + .3 + d + e, .62, 1.55, .1, .08, [BORDO, CEREJA, '#c98b86'][i], { rz: Math.PI / 2, g: .6 })); });
    o.bola(cx - 2.4, .4, 2.6, .4, '#c98b86', { g: .8, seg: 22 });
    o.tubo([11.65, 0, 4.7], [11.65, 4.2, 4.7], .06, PRETO, { g: .8 }).tubo([11.65, 4.15, 4.7], [11.15, 4.15, 4.7], .05, PRETO, { g: .8 }).cil(11.65, 0, 4.7, .3, .08, PRETO);
    o.cil(cx - .4, 0, 5.6, .09, .38, '#dfe8ea', { g: 1 }).cil(cx - .4, .38, 5.6, .05, .07, CEREJA);
  }

  function cena(hora = Salas.horaDoDia()) {
    const luz = hora === 'noite' ? { sol: [.35, .8, .5], cor: [.55, .56, .85], ceu: [.34, .3, .46], chao: [.2, .13, .16], c: [2.4, 1.5, .85] }
      : hora === 'tarde' ? { sol: [.6, .7, .45], cor: [1.22, .84, .6], ceu: [.55, .45, .5], chao: [.3, .19, .17], c: [1.1, .65, .38] }
        : { sol: [.45, .9, .45], cor: [.98, .92, .85], ceu: [.74, .7, .72], chao: [.48, .38, .34], c: [.3, .22, .14] };
    return {
      montar: o => { let n = 11; montar(o, () => (n = (n * 16807) % 2147483647) / 2147483647, hora); },
      partes: Vivo.partesCorpo(), animar: quadroVivo(),
      cam: innerWidth < 640 ? { yaw: 1.08, pitch: .85, dist: 43, alvo: [0, 0, 0], asp: .8, fov: 32, aperto: .6 } : { yaw: .46, pitch: .84, dist: 35, alvo: [0, 0, .3], asp: 1.6, fov: 32, aperto: .85 },
      luz: { ...luz, raio: 15, pontos: [[-7, 3, -3.4], [5, 3, -3.4], [-4, 3, 3.4], [7, 3, 3.4]].map(p => ({ p, c: luz.c })) }
    };
  }

  /* ---------- quem foi escolhido: a câmera entra na sala ---------- */
  Vivo.ambiente('predio', {
    cena, onde: ONDE,
    foco: (id, tela) => { const s = SALAS[id]; if (!s) return null; const asp = tela.clientWidth / Math.max(1, tela.clientHeight); return { p: [s.cx + .1, .8, s.cz + .1], d: 14 * (asp < 1.3 ? Math.pow(1.3 / asp, .75) : 1) }; },
    tocar: (palco, px, py, r) => {
      let melhor = '', d = r.width * .11;
      Object.entries(SALAS).forEach(([id, s]) => { const p = palco.projetar([s.cx, .4, s.cz]); if (!p) return; const dd = Math.hypot(p[0] / 100 * r.width - px, p[1] / 100 * r.height - py); if (dd < d) { d = dd; melhor = id; } });
      if (melhor === 'recepcao') { location.hash = 'central'; return ''; }
      return melhor;
    },
    etiquetas: (palco, quem) => {
      const rec = $('#tag-rec'); if (!rec) return;
      const p = palco.projetar([X[1] - .3, 2.1, 3.7]), fora = !p || !!quem || p[0] < 3 || p[0] > 97 || p[1] < 3 || p[1] > 97;
      rec.style.visibility = fora ? 'hidden' : 'visible'; if (!fora) { rec.style.left = p[0] + '%'; rec.style.top = p[1] + '%'; }
      $('#vivo').classList.toggle('dentro', !!quem);
      const onde = $('#onde'), t = quem ? SALAS[quem].nome : 'Vista do prédio'; if (onde && onde.textContent !== t) onde.textContent = t;
    }
  });

  function tela() {
    const quem = Vivo.selecionada();
    return `<header class="cab"><p class="sobre">Anny’s World · ${{ dia: 'agora é dia', tarde: 'fim de tarde', noite: 'agora é noite' }[Salas.horaDoDia()]}</p><h1>Meu escritório</h1><p class="nota">Toque em uma sala ou em uma pessoa para entrar.</p></header>
      <div class="vivo"><div class="v-cena">${Sede.ativa() ? `<div class="sede-caixa">${Sede.palco()}</div>` : `<div class="palco v-palco predio-palco" id="vivo"><div class="nomes">${Vivo.equipe.map(q => `<button data-a="vivo-quem" data-v="${q.id}" data-q="${q.id}"><b>${q.nome}</b><span hidden></span></button>`).join('')}<a id="tag-rec" class="tag-rec" href="#central">✦ Recepção</a></div>
        <span class="onde" id="onde">Vista do prédio</span>${Vivo.controles()}</div>`}
        <nav class="elenco salas-nav" aria-label="Salas">${Vivo.equipe.map((q, i) => `<button data-a="vivo-quem" data-v="${q.id}" aria-pressed="${quem === q.id}" style="--c:${q.roupa};--p:${q.pele}"><i data-rosto="${q.id}"></i><em>0${i + 1}</em><b>${Sede.ativa() ? Sede.ONDE[q.id].sala : SALAS[q.id].nome}</b><small>${q.nome} · ${q.cargo}</small><small class="situacao">${Bots.situacao(q.id)}</small></button>`).join('')}<a href="#central" style="--c:${PRETO}"><em>✦</em><b>Recepção</b><small>Central de comando</small></a></nav></div>
        <aside class="cartao painel" id="painel">${Vivo.painel()}</aside></div>`;
  }
  return { tela, cena, SALAS, onde: ONDE };
})();
