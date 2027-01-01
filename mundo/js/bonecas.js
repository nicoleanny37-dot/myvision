/* Dá vida às personagens movendo a imagem original INTEIRA, sem recortar braços nem pernas:
   respiração, balanço leve do corpo, inclinação da cabeça e piscada. Nada é redesenhado (só a pálpebra). */
const Bonecas = (() => {
  const META = {"treinadora":{"w":450,"p":{"perna_e":[0,0,115,443,110,556],"perna_d":[119,0,116,443,225,556],"tronco":[239,0,220,359,115,242],"cabeca":[463,0,256,254,97,2],"braco_e":[723,0,97,172,55,306],"braco_d":[824,0,97,172,299,306],"ante_e":[925,0,108,238,3,434],"ante_d":[1037,0,108,237,339,434],"pisca":[1149,0,122,36,164,143]},"j":{"pescoco":[225.3,254.7],"quadril":[225.3,539.7],"ombro_e":[131.1,330.3],"ombro_d":[319.5,330.3],"cot_e":[77.0,455.4],"cot_d":[373.6,455.4],"perna_e":[187.5,556.0],"perna_d":[263.1,556.0],"chao":[225.3,999.1],"maos":[225.3,510.6]},"saia":false},"bibliotecaria":{"w":452,"p":{"perna_e":[0,0,139,307,87,692],"perna_d":[143,0,140,307,226,692],"tronco":[287,0,282,464,85,238],"cabeca":[573,0,277,288,87,2],"braco_e":[854,0,104,180,48,300],"braco_d":[962,0,104,180,300,300],"ante_e":[1070,0,122,241,3,429],"ante_d":[1196,0,123,241,326,429],"pisca":[1323,0,123,36,165,139]},"j":{"pescoco":[226.3,250.8],"quadril":[226.3,537.1],"ombro_e":[131.7,326.8],"ombro_d":[321.0,326.8],"cot_e":[77.3,452.4],"cot_d":[375.3,452.4],"perna_e":[188.3,700.6],"perna_d":[264.3,700.6],"chao":[226.3,998.6],"maos":[226.3,507.8]},"saia":true},"mentora":{"w":456,"p":{"perna_e":[0,0,138,257,90,742],"perna_d":[142,0,138,257,228,742],"tronco":[284,0,285,520,86,231],"cabeca":[573,0,285,289,86,2],"braco_e":[862,0,104,181,50,293],"braco_d":[970,0,104,181,303,293],"ante_e":[1078,0,121,243,3,424],"ante_d":[1203,0,121,244,333,423],"pisca":[1328,0,124,37,166,130]},"j":{"pescoco":[228.5,243.6],"quadril":[228.5,532.6],"ombro_e":[132.9,320.3],"ombro_d":[324.0,320.3],"cot_e":[78.1,447.1],"cot_d":[378.9,447.1],"perna_e":[190.2,750.8],"perna_d":[266.8,750.8],"chao":[228.5,998.5],"maos":[228.5,503.1]},"saia":true},"analista":{"w":460,"p":{"perna_e":[0,0,116,452,114,547],"perna_d":[120,0,120,452,230,547],"tronco":[244,0,247,365,108,228],"cabeca":[495,0,277,249,93,2],"braco_e":[776,0,101,182,55,292],"braco_d":[881,0,105,182,305,291],"ante_e":[990,0,124,242,6,423],"ante_d":[1118,0,126,244,332,421],"pisca":[1248,0,124,37,168,127]},"j":{"pescoco":[230.3,240.9],"quadril":[230.3,530.7],"ombro_e":[134.5,317.8],"ombro_d":[326.1,317.8],"cot_e":[79.5,444.9],"cot_d":[381.1,444.9],"perna_e":[191.8,547.3],"perna_d":[268.7,547.3],"chao":[230.3,998.0],"maos":[230.3,501.1]},"saia":false},"estrategista":{"w":427,"p":{"perna_e":[0,0,110,421,104,578],"perna_d":[114,0,110,421,213,578],"tronco":[228,0,209,340,109,281],"cabeca":[441,0,335,292,46,2],"braco_e":[780,0,96,171,48,339],"braco_d":[880,0,98,170,283,339],"ante_e":[982,0,118,226,3,462],"ante_d":[1104,0,117,227,307,461],"pisca":[1225,0,116,34,156,187]},"j":{"pescoco":[213.8,292.9],"quadril":[213.8,562.7],"ombro_e":[124.6,364.5],"ombro_d":[303.0,364.5],"cot_e":[73.4,482.8],"cot_d":[354.2,482.8],"perna_e":[178.0,578.1],"perna_d":[249.6,578.1],"chao":[213.8,997.6],"maos":[213.8,535.1]},"saia":false},"criativa":{"w":455,"p":{"perna_e":[0,0,118,449,110,550],"perna_d":[122,0,118,449,227,550],"tronco":[244,0,223,363,116,233],"cabeca":[471,0,259,246,98,2],"braco_e":[734,0,104,181,49,296],"braco_d":[842,0,105,182,302,296],"ante_e":[951,0,126,243,3,425],"ante_d":[1081,0,125,243,327,425],"pisca":[1210,0,123,37,166,133]},"j":{"pescoco":[227.6,246.0],"quadril":[227.6,533.9],"ombro_e":[132.4,322.4],"ombro_d":[322.8,322.4],"cot_e":[77.8,448.7],"cot_d":[377.4,448.7],"perna_e":[189.4,550.3],"perna_d":[265.8,550.3],"chao":[227.6,998.0],"maos":[227.6,504.5]},"saia":false},"executiva":{"w":437,"p":{"perna_e":[0,0,94,431,125,568],"perna_d":[98,0,94,431,218,568],"tronco":[196,0,214,349,112,263],"cabeca":[414,0,249,275,95,2],"braco_e":[667,0,99,172,48,324],"braco_d":[770,0,99,172,290,324],"ante_e":[873,0,115,234,3,448],"ante_d":[992,0,115,234,320,448],"pisca":[1111,0,119,35,159,168]},"j":{"pescoco":[218.7,276.0],"quadril":[218.7,552.6],"ombro_e":[127.3,349.4],"ombro_d":[310.2,349.4],"cot_e":[74.8,470.8],"cot_d":[362.7,470.8],"perna_e":[182.0,568.4],"perna_d":[255.4,568.4],"chao":[218.7,998.6],"maos":[218.7,524.4]},"saia":false}};
  const LARG = 640, ALT = 780, ESCALA = .66, BASE = ALT - 6;
  const fotos = {}, olhos = {}, fechadas = {}, telas = {}, texturas = new Map();
  Object.keys(META).forEach(id => {
    fotos[id] = new Image(); fotos[id].src = 'personagens/' + id + '.webp';
    olhos[id] = new Image(); olhos[id].src = 'personagens/' + id + '-partes.webp';
  });
  const carregada = i => !!(i && i.complete && i.naturalWidth);
  /* quadros renderizados dos modelos 3D (modelos/turma.glsl): 440 x 640 cada, 8 por linha */
  const QUADROS = { parada: 20, oi: 16, passos: 16, acao: 20, sentada: 12, passos_d: 12, passos_e: 12, passos_c: 12, s_trab: 12, s_ler: 12, s_papo: 12, s_pensa: 12, conversa_d: 12, conversa_e: 12, pega: 12, quadro: 12, agacha: 12, boxe: 12 }, folhas = {};
  function folha(id, clipe) { const k = id + '-' + clipe; if (!folhas[k]) { folhas[k] = new Image(); folhas[k].src = 'personagens/' + k + '.webp'; } return folhas[k]; }
  Object.keys(META).forEach(id => folha(id, 'parada'));
  const pronta = id => carregada(folha(id, 'parada')) || carregada(fotos[id]);
  const RITMO = { parada: 7, oi: 14, passos: 13, acao: 9, sentada: 5, passos_d: 10, passos_e: 10, passos_c: 10, s_trab: 9, s_ler: 4, s_papo: 7, s_pensa: 4, conversa_d: 7, conversa_e: 7, pega: 5, quadro: 6, agacha: 6, boxe: 12 };
  /* cada gesto tem o seu movimento; só anda quando está mesmo saindo do lugar */
  const SENTADA = { digitar: 's_trab', escrever: 's_trab', desenhar: 's_trab', ler: 's_ler', conversar: 's_papo', pensar: 's_pensa' };
  const DE_PE = { pegar: 'pega', quadro: 'quadro', agachar: 'agacha', boxe: 'boxe', alongar: 'acao' };
  function escolher(g, t, n, sentada, lado) {
    let clipe = 'parada';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return ['parada', 0];
    if (g === 'acenar') clipe = 'oi';
    else if (g === 'andar') clipe = lado === 'd' || lado === 'e' || lado === 'c' ? 'passos_' + lado : 'passos';
    else if (sentada === true) clipe = SENTADA[g] || 'sentada';
    else if (sentada === 'painel') clipe = (t + n * 2.3) % 14 < 6 ? 'acao' : 'parada';
    else if (g === 'conversar') clipe = lado === 'e' ? 'conversa_e' : 'conversa_d';
    else clipe = DE_PE[g] || 'parada';
    return [clipe, t * RITMO[clipe]];
  }
  function quadroDe(x, id, g, t, n, sentada, lado) {
    let [clipe, q] = escolher(g, t, n, sentada, lado), img = folha(id, clipe);
    if (!carregada(img)) { clipe = sentada === true ? 'sentada' : 'parada'; img = folha(id, clipe); if (!carregada(img)) return false; }
    const total = QUADROS[clipe], i = Math.floor(q) % total;
    x.drawImage(img, (i % 8) * 440, Math.floor(i / 8) * 640, 440, 640, (LARG - 525) / 2, 774 - 497.5 * 1.5, 525, 765);
    return true;
  }
  /* a mesma imagem com as pálpebras fechadas */
  function piscando(id) {
    if (fechadas[id] || !carregada(olhos[id])) return fechadas[id];
    const c = Object.assign(document.createElement('canvas'), { width: fotos[id].naturalWidth, height: fotos[id].naturalHeight }), x = c.getContext('2d');
    const [sx, sy, w, h, dx, dy] = META[id].p.pisca;
    x.drawImage(fotos[id], 0, 0); x.drawImage(olhos[id], sx, sy, w, h, dx, dy, w, h);
    return fechadas[id] = c;
  }

  const FS = `#version 300 es
  precision highp float; uniform sampler2D img; uniform vec2 tam; uniform float cx, pescoco, quadril, chao, balanco, folego, giro, pulo; out vec4 cor;
  void main(){
    /* posição na tela -> posição na imagem */
    vec2 p = (vec2(gl_FragCoord.x, 780. - gl_FragCoord.y) - vec2(320., 774.)) / .66 + vec2(cx, chao);
    p.y += pulo;
    float alto = clamp((chao - p.y) / chao, 0., 1.);
    p.x -= balanco * alto * alto;
    p.y += folego * smoothstep(quadril + 60., quadril - 160., p.y);
    /* cabeça: gira de leve no pescoço, com transição suave */
    float k = smoothstep(pescoco + 45., pescoco - 25., p.y) * (1. - smoothstep(130., 200., abs(p.x - cx)));
    float a = -giro * k; vec2 centro = vec2(cx, pescoco), d = p - centro;
    p = centro + mat2(cos(a), sin(a), -sin(a), cos(a)) * d;
    cor = (p.x < 0. || p.y < 0. || p.x > tam.x || p.y > tam.y) ? vec4(0.) : texture(img, p / tam);
  }`;
  let oficina = null;
  function preparar() {
    const tela = Object.assign(document.createElement('canvas'), { width: LARG, height: ALT }), gl = tela.getContext('webgl2', { preserveDrawingBuffer: true });
    if (!gl) return { gl: null };
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }'], [gl.FRAGMENT_SHADER, FS]]
      .forEach(([tipo, codigo]) => { const s = gl.createShader(tipo); gl.shaderSource(s, codigo); gl.compileShader(s); gl.attachShader(prog, s); });
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return { gl: null }; }
    gl.useProgram(prog); const u = {};
    ['tam', 'cx', 'pescoco', 'quadril', 'chao', 'balanco', 'folego', 'giro', 'pulo'].forEach(n => u[n] = gl.getUniformLocation(prog, n));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    return { tela, gl, u };
  }
  function textura(gl, fonte) {
    let t = texturas.get(fonte);
    if (!t) {
      t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte); gl.generateMipmap(gl.TEXTURE_2D);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      texturas.set(fonte, t);
    } else gl.bindTexture(gl.TEXTURE_2D, t);
  }

  /* movimentos pequenos e lentos; giro em graus, o resto em pontos da imagem (1000 de altura) */
  function pose(g, t, n) {
    const s = (v, f = 0) => Math.sin(t * v + n * 1.7 + f);
    const p = { balanco: s(.75) * 5, folego: (s(1.7) + 1) * 1.8, giro: s(.55, 1) * 1.3, pulo: 0 };
    if (g === 'acenar') { p.giro = s(2.6) * 2.6; p.balanco = s(2.6, 1) * 7; }
    else if (g === 'conversar') { p.giro = s(1.6) * 2.2; p.folego += Math.abs(s(2.2)) * 1.5; }
    else if (g === 'digitar' || g === 'escrever' || g === 'desenhar' || g === 'ler') { p.balanco *= .5; p.giro = s(.8) * 1.6; }
    else if (g === 'andar') { p.pulo = Math.abs(s(5)) * 7; p.balanco = s(5) * 5; }
    else if (g === 'boxe' || g === 'agachar' || g === 'alongar') { p.balanco = s(2.2) * 11; p.folego = (s(2.2) + 1) * 3.5; }
    return p;
  }

  /* a vida no retrato: o corpo inteiro se move junto (nunca entorta nem solta nada) */
  const suave = k => k * k * (3 - 2 * k);
  function danca(g, t, n) {
    const q = { x: 0, y: 0, giro: 0, sx: 1, sy: 1 };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return q;
    const pulo = (k, alto) => { /* agacha, sobe, cai e amortece */
      if (k < .2) { const a = Math.sin(k / .2 * Math.PI); q.sy = 1 - .06 * a; q.sx = 1 + .04 * a; }
      else if (k < .8) { const a = Math.sin((k - .2) / .6 * Math.PI); q.y = alto * a; q.sy = 1 + .025 * a; q.sx = 1 - .018 * a; }
      else { const a = Math.sin((k - .8) / .2 * Math.PI); q.sy = 1 - .05 * a; q.sx = 1 + .035 * a; }
    };
    if (g === 'acenar') { pulo((t * .95) % 1, 62); return q; }
    const c = (t + n * 1.9) % 13;
    if (c >= 2.5 && c < 7.5) { /* passeio: vai para um lado, para o outro e volta */
      const k = (c - 2.5) / 5, onda = Math.sin(k * Math.PI * 2), vai = Math.cos(k * Math.PI * 2), forca = Math.min(1, k * 8, (1 - k) * 8);
      q.x = onda * 100; q.y = Math.abs(Math.sin((c - 2.5) * Math.PI * 2)) * 16 * forca; q.giro = (vai * 2.2 + Math.sin((c - 2.5) * Math.PI * 2) * 2) * forca;
    } else if (c >= 8.5 && c < 9.7) pulo((c - 8.5) / 1.2, 70);
    else if (c >= 10.5 && c < 12.5) q.giro = Math.sin((c - 10.5) / 2 * Math.PI * 2) * 5 * suave(Math.min(1, (c - 10.5) * 2, (12.5 - c) * 2));
    return q;
  }

  const carregar = id => ['parada', 'oi', 'sentada', 'passos_d', 'passos_e', 'passos_c'].forEach(c => folha(id, c));
  function quadro(x, id, clipe, q, dx, dy, dw, dh) {
    let img = folha(id, clipe); if (!carregada(img)) { clipe = 'parada'; img = folha(id, clipe); if (!carregada(img)) return; }
    const i = Math.floor(q) % QUADROS[clipe];
    x.drawImage(img, (i % 8) * 440, Math.floor(i / 8) * 640, 440, 640, dx, dy, dw, dh);
  }
  function desenhar(id, g, t, n, sentada, lado) {
    const m = META[id], c = telas[id + (sentada === 'painel' ? '_p' : '')] ||= Object.assign(document.createElement('canvas'), { width: LARG, height: ALT, versao: 0 });
    const chave = g + '|' + Math.round(t * 30) + '|' + sentada + '|' + lado; if (c.chave === chave) return c; c.chave = chave; c.versao++;
    const x = c.getContext('2d'), fonte = ((t + n * 1.37) % 4.3 < .13 && piscando(id)) || fotos[id];
    x.clearRect(0, 0, LARG, ALT);
    if (carregada(folha(id, 'parada'))) {
      if (sentada === 'painel') { x.fillStyle = 'rgba(70,30,20,.14)'; x.beginPath(); x.ellipse(LARG / 2, 772, 105, 11, 0, 0, Math.PI * 2); x.fill(); }
      quadroDe(x, id, g, t, n, sentada, lado); return c;
    }
    oficina ||= preparar();
    const { gl, u, tela } = oficina;
    const q = sentada === 'painel' ? danca(g, t, n) : { x: 0, y: 0, giro: 0, sx: 1, sy: 1 };
    const colocar = (imagem, ...onde) => {
      if (sentada === 'painel') { /* sombra no chão, menor quando ela pula */
        const r = 120 * (1 - q.y / 260); x.fillStyle = 'rgba(70,30,20,.16)'; x.beginPath(); x.ellipse(LARG / 2 + q.x, BASE - 2, r, r * .11, 0, 0, Math.PI * 2); x.fill();
      }
      x.save(); x.translate(LARG / 2 + q.x, BASE - q.y); x.rotate(q.giro * Math.PI / 180); x.scale(q.sx, q.sy); x.translate(-LARG / 2, -BASE); x.drawImage(imagem, ...onde); x.restore();
    };
    if (!gl) { colocar(fonte, LARG / 2 - m.w * ESCALA / 2, BASE - m.j.chao[1] * ESCALA, fonte.width * ESCALA, fonte.height * ESCALA); return c; }
    const p = pose(g, t, n);
    textura(gl, fonte);
    gl.uniform2f(u.tam, m.w, fotos[id].naturalHeight); gl.uniform1f(u.cx, m.j.pescoco[0]); gl.uniform1f(u.pescoco, m.j.pescoco[1]);
    gl.uniform1f(u.quadril, m.j.quadril[1]); gl.uniform1f(u.chao, m.j.chao[1]);
    gl.uniform1f(u.balanco, p.balanco); gl.uniform1f(u.folego, p.folego); gl.uniform1f(u.giro, p.giro * Math.PI / 180); gl.uniform1f(u.pulo, p.pulo);
    gl.drawArrays(gl.TRIANGLES, 0, 3); colocar(tela, 0, 0);
    return c;
  }

  return { pronta, desenhar, quadro, carregar, LARG, ALT, PIXELS: 660 };
})();
