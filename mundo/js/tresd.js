/* motor 3D próprio (WebGL2): formas, luz do sol com sombra suave, abajures e texturas calculadas */
const Tres = (() => {
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  /* ---------- construtor de formas ---------- */
  function Obra() {
    const v = [];
    /* op: g brilho, e luz própria, t textura (1 tábuas, 2 tapete, 3 mármore, 4 reboco, 5 veio), rx ry rz */
    function gira(p, o) {
      let [x, y, z] = p;
      if (o.rx) { const c = Math.cos(o.rx), s = Math.sin(o.rx); [y, z] = [y * c - z * s, y * s + z * c]; }
      if (o.rz) { const c = Math.cos(o.rz), s = Math.sin(o.rz); [x, y] = [x * c - y * s, x * s + y * c]; }
      if (o.ry) { const c = Math.cos(o.ry), s = Math.sin(o.ry); [x, z] = [x * c + z * s, -x * s + z * c]; }
      return [x, y, z];
    }
    function tri(pts, ns, cor, o, c) {
      const k = rgb(cor);
      for (let i = 0; i < 3; i++) {
        const p = gira(pts[i], o), n = gira(ns[i], o);
        v.push(p[0] + c[0], p[1] + c[1], p[2] + c[2], n[0], n[1], n[2], k[0], k[1], k[2], o.g || 0, o.e || 0, o.t || 0);
      }
    }
    const quad = (a, b, c, d, n, cor, o, at) => { tri([a, b, c], [n, n, n], cor, o, at); tri([a, c, d], [n, n, n], cor, o, at); };
    const api = {
      v,
      /* x,z no centro; y é a base */
      caixa(x, y, z, w, h, d, cor, o = {}) {
        const a = w / 2, b = d / 2, at = [x, y, z];
        quad([-a, h, b], [a, h, b], [a, h, -b], [-a, h, -b], [0, 1, 0], cor, o, at);
        quad([-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [0, -1, 0], cor, o, at);
        quad([-a, 0, b], [a, 0, b], [a, h, b], [-a, h, b], [0, 0, 1], cor, o, at);
        quad([a, 0, -b], [-a, 0, -b], [-a, h, -b], [a, h, -b], [0, 0, -1], cor, o, at);
        quad([a, 0, b], [a, 0, -b], [a, h, -b], [a, h, b], [1, 0, 0], cor, o, at);
        quad([-a, 0, -b], [-a, 0, b], [-a, h, b], [-a, h, -b], [-1, 0, 0], cor, o, at);
        return api;
      },
      /* perfil [[raio, altura], ...] girado em torno do eixo */
      torno(x, y, z, perfil, cor, o = {}) {
        const s = o.seg || 24, at = [x, y, z];
        for (let i = 0; i < perfil.length - 1; i++) {
          const [r0, h0] = perfil[i], [r1, h1] = perfil[i + 1];
          const dr = r1 - r0, dh = h1 - h0, l = Math.hypot(dr, dh) || 1, nr = dh / l, ny = -dr / l;
          for (let j = 0; j < s; j++) {
            const a = j / s * Math.PI * 2, b = (j + 1) / s * Math.PI * 2;
            const P = (r, h, t) => [Math.cos(t) * r, h, Math.sin(t) * r], N = t => [Math.cos(t) * nr, ny, Math.sin(t) * nr];
            if (r0 > 0) tri([P(r0, h0, a), P(r1, h1, b), P(r0, h0, b)], [N(a), N(b), N(b)], cor, o, at);
            if (r1 > 0) tri([P(r0, h0, a), P(r1, h1, a), P(r1, h1, b)], [N(a), N(a), N(b)], cor, o, at);
          }
        }
        return api;
      },
      cil(x, y, z, r, h, cor, o = {}) { const r1 = o.r1 === undefined ? r : o.r1; return api.torno(x, y, z, [[0, 0], [r, 0], [r, 0.0001], [r1, h], [r1, h + 0.0001], [0, h + 0.0001]], cor, o); },
      bola(x, y, z, r, cor, o = {}) {
        const s = o.seg || 16, m = Math.max(8, s / 2 + 2 | 0), at = [x, y, z], ex = o.sx || 1, ey = o.sy || 1, ez = o.sz || 1;
        const P = (i, j) => { const a = i / m * Math.PI - Math.PI / 2, b = j / s * Math.PI * 2; return [Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)]; };
        const E = n => [n[0] * r * ex, n[1] * r * ey, n[2] * r * ez], N = n => norm([n[0] / ex, n[1] / ey, n[2] / ez]);
        for (let i = 0; i < m; i++) for (let j = 0; j < s; j++) {
          const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
          tri([E(a), E(b), E(c)], [N(a), N(b), N(c)], cor, o, at); tri([E(a), E(c), E(d)], [N(a), N(c), N(d)], cor, o, at);
        }
        return api;
      },
      /* haste entre dois pontos */
      tubo(a, b, r, cor, o = {}) {
        const d = norm(sub(b, a)), u = norm(cruz(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = cruz(d, u), s = o.seg || 8;
        const N = t => [u[0] * Math.cos(t) + w[0] * Math.sin(t), u[1] * Math.cos(t) + w[1] * Math.sin(t), u[2] * Math.cos(t) + w[2] * Math.sin(t)];
        const P = (p, t) => { const n = N(t); return [p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r]; };
        for (let j = 0; j < s; j++) {
          const t = j / s * Math.PI * 2, q = (j + 1) / s * Math.PI * 2;
          tri([P(a, t), P(b, t), P(b, q)], [N(t), N(t), N(q)], cor, o, [0, 0, 0]); tri([P(a, t), P(b, q), P(a, q)], [N(t), N(q), N(q)], cor, o, [0, 0, 0]);
        }
        return api;
      },
      /* aro (espelho, moldura redonda), de frente para +z antes de girar */
      aro(x, y, z, R, r, cor, o = {}) {
        const s = 36, k = 8, at = [x, y, z];
        const P = (i, j) => { const a = i / s * Math.PI * 2, b = j / k * Math.PI * 2, n = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]; return [[Math.cos(a) * R + n[0] * r, Math.sin(a) * R + n[1] * r, n[2] * r], n]; };
        for (let i = 0; i < s; i++) for (let j = 0; j < k; j++) {
          const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
          tri([a[0], b[0], c[0]], [a[1], b[1], c[1]], cor, o, at); tri([a[0], c[0], d[0]], [a[1], c[1], d[1]], cor, o, at);
        }
        return api;
      },
      /* placa em arco: retângulo com topo redondo, de frente para +z antes de girar */
      arco(x, y, z, w, h, esp, cor, o = {}) {
        const r = w / 2, base = Math.max(0, h - r), at = [x, y, z], s = 20, e = esp / 2;
        if (base > 0) { quad([-r, 0, e], [r, 0, e], [r, base, e], [-r, base, e], [0, 0, 1], cor, o, at); }
        for (let i = 0; i < s; i++) {
          const a = i / s * Math.PI, b = (i + 1) / s * Math.PI, A = [Math.cos(a) * r, base + Math.sin(a) * r], B = [Math.cos(b) * r, base + Math.sin(b) * r];
          tri([[0, base, e], [A[0], A[1], e], [B[0], B[1], e]], [[0, 0, 1], [0, 0, 1], [0, 0, 1]], cor, o, at);
          quad([A[0], A[1], e], [A[0], A[1], -e], [B[0], B[1], -e], [B[0], B[1], e], norm([Math.cos(a), Math.sin(a), 0]), cor, o, at);
        }
        quad([-r, 0, -e], [-r, 0, e], [-r, base, e], [-r, base, -e], [-1, 0, 0], cor, o, at);
        quad([r, 0, e], [r, 0, -e], [r, base, -e], [r, base, e], [1, 0, 0], cor, o, at);
        return api;
      }
    };
    return api;
  }

  /* ---------- sombreadores ---------- */
  const VS = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec3 m;
  uniform mat4 vp, luzM, mo; out vec3 P, N, C, M; out vec4 S;
  void main(){ vec4 w=mo*vec4(p,1.); P=w.xyz; N=mat3(mo)*n; C=c; M=m; S=luzM*w; gl_Position=vp*w; }`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 P, N, C, M; in vec4 S; out vec4 o;
  uniform vec3 olho, sol, corSol, ceu, chao, lp[4], lc[4]; uniform sampler2DShadow mapa; uniform float pisca, texel;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
  void main(){
    vec3 n=normalize(N); if(!gl_FrontFacing) n=-n;
    vec3 base=pow(C,vec3(2.2)); int t=int(M.z+.5);
    vec2 q = abs(n.y)>.5 ? P.xz : (abs(n.x)>.5 ? P.zy : P.xy);
    if(t==1){ float f=floor(q.y*2.6); float x=q.x*.75+h(vec2(f,1.))*3.; base*=.82+.32*h(vec2(floor(x),f));
      base*=.93+.12*ruido(vec2(q.x*3.,q.y*40.)); base*=1.-.35*step(.965,fract(q.y*2.6))-.25*step(.99,fract(x)); }
    else if(t==2){ float r=length((q-vec2(0.,.4))*vec2(.8,1.)); base*= mod(floor(r*3.2),2.)<1. ? 1. : .68; base*=.9+.2*ruido(q*30.); }
    else if(t==3){ float v=ruido(q*1.6+ruido(q*3.)*2.); base*=1.-.35*smoothstep(.06,0.,abs(v-.5)); base*=.95+.1*ruido(q*9.); }
    else if(t==4){ base*=.93+.09*ruido(q*3.)+.05*ruido(q*38.); }
    else if(t==5){ base*=.85+.25*ruido(vec2(q.x*2.5,q.y*28.)); }
    vec3 luz = mix(chao,ceu,n.y*.5+.5);
    float nd=max(dot(n,sol),0.), sombra=0.;
    vec3 s=S.xyz/S.w*.5+.5;
    if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.){ float vies=max(.0035*(1.-nd),.0008);
      for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++) sombra+=texture(mapa,vec3(s.xy+vec2(i,j)*texel*1.2,s.z-vies));
      sombra/=25.; } else sombra=1.;
    luz += corSol*nd*sombra;
    vec3 v=normalize(olho-P); float brilho=M.x;
    vec3 esp = corSol*pow(max(dot(n,normalize(sol+v)),0.),48.)*brilho*sombra;
    for(int i=0;i<4;i++){ vec3 d=lp[i]-P; float r=length(d); d/=r; float a=1./(1.+.35*r*r);
      luz+=lc[i]*max(dot(n,d),0.)*a*pisca; esp+=lc[i]*pow(max(dot(n,normalize(d+v)),0.),40.)*brilho*a; }
    vec3 cor = base*luz + esp + base*M.y*2.2*pisca;
    cor = cor*(2.51*cor+.03)/(cor*(2.43*cor+.59)+.14);
    o=vec4(pow(clamp(cor,0.,1.),vec3(1./2.2))+(h(gl_FragCoord.xy)-.5)/255.,1.);
  }`;
  const SVS = `#version 300 es
  layout(location=0) in vec3 p; uniform mat4 luzM, mo; void main(){ gl_Position=luzM*mo*vec4(p,1.); }`;
  const SFS = `#version 300 es
  precision highp float; void main(){}`;

  /* ---------- matrizes (colunas) ---------- */
  const mult = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k]; return r; };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const orto = (r, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  function mira(e, a) {
    const z = norm(sub(e, a)), x = norm(cruz([0, 1, 0], z)), y = cruz(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -ponto(x, e), -ponto(y, e), -ponto(z, e), 1]);
  }

  /* ---------- palco: um canvas, várias cenas ---------- */
  /* personagens desenhadas por imagem: um plano que fica sempre de frente para a câmera */
  const BVS = `#version 300 es
  uniform mat4 vp; uniform vec3 base, dx; uniform vec2 tam; uniform float chao, giro; out vec2 uv;
  void main(){ vec2 q = vec2((gl_VertexID == 1 || gl_VertexID == 3) ? 1. : 0., gl_VertexID > 1 ? 1. : 0.); uv = q;
    if (chao > .5) { gl_Position = vp * vec4(base + vec3((q.x - .5) * tam.x, .03, (q.y - .5) * tam.y), 1.); return; }
    vec2 p = vec2((q.x - .5) * tam.x, q.y * tam.y); float c = cos(giro), s = sin(giro); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    gl_Position = vp * vec4(base + dx * p.x + vec3(0., p.y, 0.), 1.); }`;
  const BFS = `#version 300 es
  precision highp float; uniform sampler2D img; uniform float chao; uniform vec3 tom; in vec2 uv; out vec4 cor;
  void main(){ if (chao > .5) { float d = length(uv - .5) * 2.; float a = .3 * (1. - smoothstep(.35, 1., d)); if (a < .01) discard; cor = vec4(0., 0., 0., a); return; }
    vec4 t = texture(img, vec2(uv.x, 1. - uv.y)); if (t.a < .08) discard; cor = vec4(t.rgb * tom, t.a); }`;

  function palco(canvas, opc = {}) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!opc.foto });
    if (!gl) return null;
    const faz = (vs, fs) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, c]) => { const s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.linkProgram(p); return p;
    };
    let prog, progS, progB;
    try { prog = faz(VS, FS); progS = faz(SVS, SFS); progB = faz(BVS, BFS); } catch (e) { console.warn(e.message); return null; }
    const U = {}; ['vp', 'luzM', 'olho', 'sol', 'corSol', 'ceu', 'chao', 'lp', 'lc', 'mapa', 'pisca', 'texel'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
    const uS = gl.getUniformLocation(progS, 'luzM'), uMo = gl.getUniformLocation(prog, 'mo'), uMoS = gl.getUniformLocation(progS, 'mo');
    const IDENT = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const LADO = opc.foto || innerWidth > 900 ? 2048 : 1024;
    const mapa = () => {
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, LADO, LADO, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { tex, fbo };
    };
    const fixo = mapa(); let movel = null; /* sombra do cenário (uma vez) e a que recebe quem se mexe (a cada quadro) */
    const malha = dados => {
      const vao = gl.createVertexArray(), buf = gl.createBuffer();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dados), gl.STATIC_DRAW);
      for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 48, i * 12); }
      gl.bindVertexArray(null);
      return { vao, buf, n: dados.length / 12 };
    };
    const desfaz = m => { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.buf); };
    let cenario = null; const partes = {};
    const UB = {}; ['vp', 'base', 'dx', 'tam', 'chao', 'giro', 'img', 'tom'].forEach(n => UB[n] = gl.getUniformLocation(progB, n));
    const vazio = gl.createVertexArray(), texturas = new Map();
    const textura = img => {
      const guardada = texturas.get(img);
      if (texturas.has(img) && (!guardada || img.versaoGl?.get(gl) === img.versao)) return guardada;
      const t = guardada || gl.createTexture();
      (img.versaoGl ||= new Map()).set(gl, img.versao); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      let ok = true; try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); } catch (e) { ok = false; img.falhou = true; }
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      gl.activeTexture(gl.TEXTURE0); texturas.set(img, ok ? t : null); return ok ? t : null;
    };
    const retratos = (lista, yaw) => {
      if (!lista.length) return;
      const para = [Math.sin(yaw), Math.cos(yaw)];
      gl.useProgram(progB); gl.bindVertexArray(vazio); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(UB.vp, false, vp); gl.uniform3f(UB.dx, Math.cos(yaw), 0, -Math.sin(yaw)); gl.uniform1i(UB.img, 1); gl.uniform3f(UB.tom, 1, .99, .97);
      gl.depthMask(false); gl.uniform1f(UB.chao, 1);
      lista.forEach(r => { gl.uniform3f(UB.base, r.x + para[0] * r.frente, 0, r.z + para[1] * r.frente); gl.uniform2f(UB.tam, 1.15, .75); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
      gl.depthMask(true); gl.uniform1f(UB.chao, 0);
      lista.map(r => ({ r, x: r.x + para[0] * r.frente, z: r.z + para[1] * r.frente })).sort((a, b) => (a.x * para[0] + a.z * para[1]) - (b.x * para[0] + b.z * para[1])).forEach(({ r, x, z }) => {
        const t = textura(r.retrato); if (!t) return;
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.uniform3f(UB.base, x, r.y, z); gl.uniform2f(UB.tam, r.h * (r.retrato.naturalWidth || r.retrato.width) / (r.retrato.naturalHeight || r.retrato.height), r.h); gl.uniform1f(UB.giro, r.giro); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
      gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0);
    };
    let cena = null, cam = null, luzM = null;
    const desenha = (m, mat, u) => { gl.uniformMatrix4fv(u, false, mat); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); };
    function carregar(c) {
      cena = c;
      const obra = Obra(); c.montar(obra);
      if (cenario) desfaz(cenario); cenario = malha(obra.v);
      Object.keys(partes).forEach(k => { desfaz(partes[k]); delete partes[k]; });
      Object.entries(c.partes || {}).forEach(([k, f]) => { const o = Obra(); f(o); partes[k] = malha(o.v); });
      if (c.animar && !movel) movel = mapa();
      cam = { yaw: c.cam.yaw, pitch: c.cam.pitch, dist: c.cam.dist, zoom: 1, alvo: c.cam.alvo.slice(), foco: null, f: 0 };
      const sol = norm(c.luz.sol), alvo = c.cam.alvo, raio = c.luz.raio || 9;
      luzM = mult(orto(raio, 1, 40), mira([alvo[0] + sol[0] * 18, alvo[1] + sol[1] * 18, alvo[2] + sol[2] * 18], alvo));
      gl.bindFramebuffer(gl.FRAMEBUFFER, fixo.fbo); gl.viewport(0, 0, LADO, LADO); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(progS); gl.uniformMatrix4fv(uS, false, luzM); desenha(cenario, IDENT, uMoS);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    let vp = null;
    function pintar(t = 0) {
      if (!cena) return;
      const lista = cena.animar ? cena.animar(t) : [];
      const dpr = opc.foto ? 1 : Math.min(2, devicePixelRatio || 1), w = opc.foto ? canvas.width : Math.round(canvas.clientWidth * dpr), h = opc.foto ? canvas.height : Math.round(canvas.clientHeight * dpr);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const asp = w / h, yaw = cam.yaw + (opc.foto || opc.calmo ? 0 : Math.sin(t / 4200) * .025);
      /* tela estreita: afasta a câmera para caber a sala inteira */
      const longe = cam.dist * (asp < (cena.cam.asp || 1.35) ? Math.pow((cena.cam.asp || 1.35) / asp, cena.cam.aperto || .7) : 1);
      /* a câmera desliza até quem foi escolhido */
      const meta = cam.foco ? cam.foco() : null, suave = opc.calmo ? 1 : .09;
      cam.f += ((meta ? 1 : 0) - cam.f) * suave;
      const para = meta ? meta.p : cena.cam.alvo;
      cam.alvo = cam.alvo.map((v, i) => v + (para[i] - v) * suave);
      const a = cam.alvo, d = (longe * (1 - cam.f) + (meta ? meta.d : longe) * cam.f) * cam.zoom;
      const e = [a[0] + d * Math.cos(cam.pitch) * Math.sin(yaw), a[1] + d * Math.sin(cam.pitch), a[2] + d * Math.cos(cam.pitch) * Math.cos(yaw)];
      vp = mult(persp((cena.cam.fov || 30) * Math.PI / 180, asp, .5, 160), mira(e, a));
      const L = cena.luz;
      let sombra = fixo.tex;
      if (lista.length) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fixo.fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, movel.fbo);
        gl.blitFramebuffer(0, 0, LADO, LADO, 0, 0, LADO, LADO, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, movel.fbo); gl.viewport(0, 0, LADO, LADO); gl.enable(gl.DEPTH_TEST);
        gl.useProgram(progS); gl.uniformMatrix4fv(uS, false, luzM); lista.forEach(x => x.p && desenha(partes[x.p], x.m, uMoS));
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); sombra = movel.tex;
      }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      gl.useProgram(prog); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sombra);
      gl.uniform1i(U.mapa, 0); gl.uniform1f(U.texel, 1 / LADO);
      gl.uniformMatrix4fv(U.vp, false, vp); gl.uniformMatrix4fv(U.luzM, false, luzM); gl.uniform3fv(U.olho, e); gl.uniform3fv(U.sol, norm(L.sol));
      gl.uniform3fv(U.corSol, L.cor); gl.uniform3fv(U.ceu, L.ceu); gl.uniform3fv(U.chao, L.chao);
      const lp = new Float32Array(12), lc = new Float32Array(12);
      (L.pontos || []).slice(0, 4).forEach((p, i) => { lp.set(p.p, i * 3); lc.set(p.c, i * 3); });
      gl.uniform3fv(U.lp, lp); gl.uniform3fv(U.lc, lc);
      gl.uniform1f(U.pisca, opc.foto || opc.calmo ? 1 : 1 + Math.sin(t / 130) * .012 + Math.sin(t / 47) * .008);
      desenha(cenario, IDENT, uMo); lista.forEach(x => x.p && desenha(partes[x.p], x.m, uMo));
      retratos(lista.filter(x => x.retrato), yaw);
    }
    return {
      focar(f) { if (cam) { cam.foco = f; cam.zoom = 1; } },
      carregar, pintar,
      get cam() { return cam; },
      girar(dx, dy) { const c = cena.cam; if (!c) return; cam.yaw = Math.max(c.yaw - .65, Math.min(c.yaw + .65, cam.yaw - dx * .006)); cam.pitch = Math.max(.12, Math.min(.85, cam.pitch + dy * .004)); },
      zoom(f) { cam.zoom = Math.max(.55, Math.min(1.35, cam.zoom * f)); },
      /* onde um ponto do mundo cai na tela, em % */
      projetar(p) {
        if (!vp) return null;
        const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
        return w > 0 ? [(x / w * .5 + .5) * 100, (.5 - y / w * .5) * 100] : null;
      },
      soltar() { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    };
  }
  /* fotografia parada de uma cena, para ilustrar páginas */
  function foto(cena, w, h) {
    const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
    const p = palco(c, { foto: true }); if (!p) return '';
    p.carregar(cena); p.pintar();
    const s = document.createElement('canvas'); s.width = w; s.height = h; s.getContext('2d').drawImage(c, 0, 0, w, h);
    p.soltar();
    return s.toDataURL('image/png');
  }
  return { palco, foto, mult };
})();
