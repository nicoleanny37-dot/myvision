/* Meu escritório ilustrado: a imagem criada pela dona do site é o próprio cenário.
   As personagens ganham vida com pequenos deslocamentos suaves da própria imagem: nada é redesenhado. */
const Planta = (() => {
  /* medidas na imagem, numa grade de 1932 x 1932 */
  const LADO = 1932, CORTE = { x: 20, y: 160, w: 1892, h: 1650 };
  const ONDE = {
    executiva:     { sala: 'Sala executiva', ver: [1535, 1520, 600], cab: [1660, 1452, 44], corpo: [1662, 1492, 58, 62], maos: [1660, 1540, 48, 22], jeito: 'digitar' },
    analista:      { sala: 'Finanças', ver: [1475, 430, 560], cab: [1568, 450, 40], corpo: [1565, 498, 44, 58], maos: [1522, 492, 30, 20], jeito: 'digitar' },
    estrategista:  { sala: 'Sala de reunião · estratégia', ver: [430, 420, 590], cab: [553, 355, 46], corpo: [552, 430, 44, 80], maos: [502, 388, 26, 20], jeito: 'quadro' },
    mentora:       { sala: 'Sala de reunião · mentoria', ver: [430, 420, 590], cab: [366, 378, 42], corpo: [378, 432, 40, 70], maos: [412, 396, 22, 18], jeito: 'quadro' },
    criativa:      { sala: 'Ateliê criativo', ver: [1530, 1000, 650], cab: [1672, 1098, 46], corpo: [1660, 1145, 52, 60], maos: [1702, 1146, 30, 22], jeito: 'desenhar' },
    bibliotecaria: { sala: 'Sala de leitura', ver: [370, 1090, 600], cab: [337, 1018, 48], corpo: [346, 1072, 44, 66], maos: [360, 1082, 36, 22], jeito: 'ler' },
    treinadora:    { sala: 'Café e bem-estar', ver: [1030, 1140, 640], cab: [1104, 1102, 44], corpo: [1108, 1170, 40, 88], maos: [1140, 1146, 24, 22], jeito: 'conversar' }
  };
  const RECEPCAO = [352, 1330];
  const BALAO = { executiva: '✉️', analista: '📊', estrategista: '💡', criativa: '🎨', mentora: '📝', bibliotecaria: '📚', treinadora: '☕' };
  const FAZ = { digitar: 'digitando no computador', quadro: 'montando o quadro de planos', desenhar: 'desenhando ideias', ler: 'lendo', conversar: 'fazendo uma pausa no café' };
  const ids = Object.keys(ONDE);
  const imagem = new Image(); imagem.src = 'personagens/escritorio.webp';

  const VS = `#version 300 es
  uniform vec4 vista; out vec2 p;
  void main(){ vec2 q = vec2((gl_VertexID == 1 || gl_VertexID == 3) ? 1. : 0., gl_VertexID > 1 ? 1. : 0.);
    p = vista.xy + q * vista.zw; gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float; uniform sampler2D img; uniform float t; uniform vec4 c[21]; uniform vec2 d[21]; in vec2 p; out vec4 cor;
  float area(vec2 q, vec2 centro, vec2 raio){ return 1. - smoothstep(.75, 1.55, length((q - centro) / raio)); }
  float luz(vec2 centro, float r){ float k = max(0., 1. - length(p - centro) / r); return k * k; }
  void main(){
    vec2 q = p;
    for (int i = 0; i < 21; i++) q -= d[i] * area(p, c[i].xy, c[i].zw);
    vec3 C = texture(img, q / 1932.).rgb;
    /* fogo do forno */
    float f = .5 + .25 * sin(t * 11.) + .25 * sin(t * 17.3 + p.x * .09);
    C += vec3(.34, .15, 0.) * f * area(p, vec2(1532., 818.), vec2(40., 18.));
    /* luminárias e fitas de luz respirando */
    float r = .75 + .25 * sin(t * 1.3);
    C += vec3(.16, .11, .04) * r * (luz(vec2(1410., 732.), 90.) + luz(vec2(510., 525.), 70.) + luz(vec2(1745., 1556.), 60.) + luz(vec2(712., 1672.), 80.));
    /* vapor do café */
    for (int i = 0; i < 2; i++) { float sobe = fract(t * .28 + float(i) * .5); vec2 v = vec2(900. + float(i) * 34. + sin(sobe * 9. + float(i)) * 7., 912. - sobe * 60.);
      C = mix(C, vec3(1.), .32 * sin(sobe * 3.1416) * (1. - smoothstep(3., 15., length((p - v) * vec2(1., .55))))); }
    cor = vec4(C, 1.);
  }`;

  let tela = null, gl = null, plano = null, u = {}, quadro = 0, relogio = 0, antes = 0, vista = null, zoom = 1;
  const chamadas = {}; let ultimoQuem = '';

  function preparar() {
    tela = document.createElement('canvas'); tela.className = 'planta-tela';
    tela.setAttribute('aria-label', 'Escritório ilustrado com as sete assistentes'); tela.setAttribute('role', 'img');
    gl = tela.getContext('webgl2', { antialias: true });
    try {
      if (!gl) throw 0;
      const prog = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([tipo, codigo]) => { const s = gl.createShader(tipo); gl.shaderSource(s, codigo); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); });
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog); ['vista', 't', 'c', 'd', 'img'].forEach(n => u[n] = gl.getUniformLocation(prog, n)); plano = prog;
    } catch (e) { if (e) console.warn(e.message); gl = null; plano = null; tela = document.createElement('canvas'); tela.className = 'planta-tela'; }
    tela.addEventListener('click', e => {
      const r = tela.getBoundingClientRect(), x = vista[0] + (e.clientX - r.left) / r.width * vista[2], y = vista[1] + (e.clientY - r.top) / r.height * vista[3];
      let melhor = '', dist = 130;
      ids.forEach(id => { const [cx, cy] = ONDE[id].cab, dd = Math.hypot(x - cx, y - cy - 35); if (dd < dist) { dist = dd; melhor = id; } });
      if (melhor) Vivo.escolher(melhor); else if (Math.hypot(x - RECEPCAO[0], y - RECEPCAO[1] - 50) < 150) location.hash = 'central';
    });
  }
  let textura = false;
  function carregar() {
    if (textura || !gl || !imagem.complete || !imagem.naturalWidth) return textura;
    try {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, imagem); gl.generateMipmap(gl.TEXTURE_2D);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      textura = true;
    } catch (e) { gl = null; const nova = document.createElement('canvas'); nova.className = 'planta-tela'; tela.replaceWith(nova); tela = nova; }
    return textura;
  }

  /* os movimentos: cabeça, corpo e mãos de cada uma */
  function movimentos(t) {
    const c = new Float32Array(84), d = new Float32Array(42), agora = performance.now();
    ids.forEach((id, n) => {
      const o = ONDE[id], f = n * 1.9, desde = agora - (chamadas[id] || -1e5), pulo = desde < 1800 ? Math.abs(Math.sin(desde / 1000 * 7)) * (1 - desde / 1800) * 5 : 0;
      let cab = [Math.sin(t * .7 + f) * 1.1, Math.sin(t * 1.6 + f) * .9], corpo = [0, Math.sin(t * 1.6 + f) * .8], maos = [0, 0];
      if (o.jeito === 'digitar') maos = [Math.sin(t * 6 + f) * .6, Math.sin(t * 7 + f) * .9];
      else if (o.jeito === 'desenhar') maos = [Math.sin(t * 3 + f) * 1.6, Math.cos(t * 3 + f) * 1];
      else if (o.jeito === 'quadro') { maos = [Math.sin(t * 1.4 + f) * 2, Math.sin(t * 1.9 + f) * 1.4]; cab[0] += Math.sin(t * .6 + f) * .8; }
      else if (o.jeito === 'ler') { maos = [0, Math.sin(t * 1.1) * .7]; cab[1] += Math.sin(t * .7) * 1; }
      else { cab[0] += Math.sin(t * .5) * 1.4; maos = [Math.sin(t * 1.5) * 1, Math.sin(t * 1.9) * .8]; }
      cab[1] -= pulo; corpo[1] -= pulo * .8;
      [[o.cab[0], o.cab[1], o.cab[2], o.cab[2], cab], [...o.corpo, corpo], [...o.maos, maos]].forEach(([x, y, rx, ry, m], k) => { c.set([x, y, rx, ry], (n * 3 + k) * 4); d.set(m, (n * 3 + k) * 2); });
    });
    return [c, d];
  }

  function alvo(quem, asp) {
    let x = CORTE.x, y = CORTE.y, w = CORTE.w, h = CORTE.h;
    if (quem) { const [cx, cy, lado] = ONDE[quem].ver; w = lado; h = lado / asp; x = cx - w / 2; y = cy - h / 2; }
    const cx = x + w / 2, cy = y + h / 2; w *= zoom; h = w / asp;
    return [Math.max(0, Math.min(LADO - w, cx - w / 2)), cy - h / 2, w, h];
  }

  function passo(agora) {
    if (!tela.isConnected) return;
    quadro = requestAnimationFrame(passo);
    if (antes && agora - antes < 30) return;
    if (antes && !Vivo.parado()) relogio += Math.min(.2, (agora - antes) / 1000);
    antes = agora;
    const quem = Vivo.selecionada(), dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(tela.clientWidth * dpr), h = Math.round(tela.clientHeight * dpr);
    if (!w || !h) return;
    if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
    if (quem !== ultimoQuem) { if (quem) chamadas[quem] = performance.now(); ultimoQuem = quem; zoom = 1; }
    const meta = alvo(quem, w / h), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    vista = vista && !calmo ? vista.map((v, i) => v + (meta[i] - v) * .14) : meta;
    if (carregar()) {
      const [c, d] = movimentos(relogio);
      gl.viewport(0, 0, w, h); gl.uniform4fv(u.vista, vista); gl.uniform1f(u.t, relogio); gl.uniform4fv(u.c, c); gl.uniform2fv(u.d, d); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else if (!gl && imagem.complete && imagem.naturalWidth) {
      const k = imagem.naturalWidth / LADO; tela.getContext('2d').drawImage(imagem, vista[0] * k, vista[1] * k, vista[2] * k, vista[3] * k, 0, 0, w, h);
    }
    etiquetas(quem); $('#planta')?.classList.toggle('parado', Vivo.parado());
    const eu = ONDE[quem]; Vivo.painelVivo(eu ? eu.jeito : '', relogio);
    const ag = $('#agora'); if (ag && eu) { const txt = 'No escritório agora: ' + FAZ[eu.jeito]; if (ag.textContent !== txt) ag.textContent = txt; }
  }

  function etiquetas(quem) {
    const por = (el, x, y) => { const px = (x - vista[0]) / vista[2] * 100, py = (y - vista[1]) / vista[3] * 100, fora = px < 5 || px > 95 || py < 4 || py > 98; el.style.visibility = fora ? 'hidden' : 'visible'; if (!fora) { el.style.left = px + '%'; el.style.top = py + '%'; } };
    $$('.nomes-planta [data-v]').forEach(b => { const [x, y, r] = ONDE[b.dataset.v].cab; por(b, x, y - r - 2); b.classList.toggle('on', b.dataset.v === quem); });
    const rec = $('#tag-rec-p'); if (rec) { por(rec, ...RECEPCAO); if (quem) rec.style.visibility = 'hidden'; }
    const onde = $('#onde'), t = quem ? ONDE[quem].sala : 'Escritório inteiro'; if (onde && onde.textContent !== t) onde.textContent = t;
  }

  const ativa = () => { try { return localStorage.getItem('mw-escritorio') !== '3d'; } catch { return true; } };
  function montar() {
    const caixa = $('#planta'); if (!caixa) return;
    if (!tela) preparar();
    caixa.prepend(tela); cancelAnimationFrame(quadro); antes = 0; vista = null; ultimoQuem = Vivo.selecionada(); zoom = 1;
    passo(performance.now());
  }

  const botaoModo = () => `<button class="bt fino planta-modo" data-a="planta-modo">${ativa() ? 'Ver o prédio em 3D' : 'Ver o escritório ilustrado'}</button>`;
  const palco = () => `<div class="palco planta-palco" id="planta"><div class="nomes-planta">${Vivo.equipe.map(q => `<button data-a="vivo-quem" data-v="${q.id}"><i aria-hidden="true" style="animation-delay:-${(ids.indexOf(q.id) * .37).toFixed(2)}s">${BALAO[q.id]}</i>${q.nome}</button>`).join('')}<a id="tag-rec-p" class="tag-rec" href="#central">✦ Recepção</a></div></div>
    <span class="onde" id="onde">Escritório inteiro</span>
    <div class="lentes">${bt('vivo-pausa', Vivo.parado() ? '▶' : '❚❚', 'aria-label="Pausar ou continuar"', 'redondo')}${bt('planta-zoom', '+', 'data-v="0.8" aria-label="Aproximar"', 'redondo')}${bt('planta-zoom', '−', 'data-v="1.25" aria-label="Afastar"', 'redondo')}${bt('vivo-fechar', '⛶', 'aria-label="Ver tudo"', 'redondo')}</div>`;
  const acoes = {
    'planta-zoom': b => { zoom = Math.max(.45, Math.min(1.25, zoom * Number(b.dataset.v))); },
    'planta-modo': () => { try { localStorage.setItem('mw-escritorio', ativa() ? '3d' : 'ilustrado'); } catch {} desenhar(); }
  };
  return { ativa, montar, palco, botaoModo, acoes, ONDE };
})();
