from playwright.sync_api import sync_playwright
import base64,io,sys,time,math,json
from PIL import Image
def hx(h): return 'vec3(%.3f,%.3f,%.3f)'%tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
PELE_C,ESC='f8c6a1',None
CH={ # ordem dos cabelos no sombreador
 'executiva':dict(CHAR=0,PELE='d9956a',CABELO='26232a',SOBR='1c181b',BLUSA='d6232f',PUNHO='c81e2a',BAIXO='1f1d1e',SAPATO='1e1c1d',SOLAC='2c2827',SELO='ffffff',ARO='000000',ENFEITE='ffffff',P=(60,47,34),MP=13,SM=5,BADGE=(828,900)),
 'bibliotecaria':dict(CHAR=1,PELE='f8c6a1',CABELO='f3d06e',SOBR='e4b44c',BLUSA='8e2a44',PUNHO='86243d',BAIXO='c4a078',SAPATO='201c1c',SOLAC='332e2d',SELO='f4f0ea',ARO='c93a3c',ENFEITE='c93a3c',P=(52,46,41),MP=1,SM=8,BADGE=(900,911),SAIA=1515,SAIAW=240),
 'estrategista':dict(CHAR=2,PELE='9c5438',CABELO='222023',SOBR='1a1618',BLUSA='252b4e',PUNHO='222848',BAIXO='232947',SAPATO='222740',SOLAC='eceae6',SELO='d9b057',ARO='000000',ENFEITE='d4a844',P=(80,74,68),MP=13,SM=7,BADGE=(906,905),PUNHOW='d4a844'),
 'mentora':dict(CHAR=3+1,PELE='f6bd92',CABELO='b9b4b0',SOBR='a29d99',BLUSA='6f7a41',PUNHO='68723b',BAIXO='86262f',SAPATO='7a3434',SOLAC='7e3a39',SELO='efe8d6',ARO='8f8b89',ENFEITE='000000',P=(54,48,42),MP=1,SM=8,BADGE=(828,908),SAIA=1610,SAIAW=232),
 'analista':dict(CHAR=3,PELE='f9c8a2',CABELO='4a3029',SOBR='3a241f',BLUSA='dccfc2',PUNHO='d5c7b9',BAIXO='48222a',SAPATO='5a2c2d',SOLAC='4a2425',SELO='c92f32',ARO='4a2c27',ENFEITE='000000',P=(78,70,62),MP=13,SM=8,BADGE=(830,868)),
 'criativa':dict(CHAR=5,PELE='fbcfab',CABELO='d2582f',SOBR='bf5030',BLUSA='f25593',PUNHO='f4cc45',BAIXO='4670a0',SAPATO='efeeec',SOLAC='c9c6c3',SELO='f5ce42',ARO='000000',ENFEITE='000000',P=(82,72,62),MP=13,SM=10,BADGE=(828,944)),
 'treinadora':dict(CHAR=6,PELE='b26a43',CABELO='222024',SOBR='1a1618',BLUSA='dc2f3c',PUNHO='d02936',BAIXO='232123',SAPATO='efeeec',SOLAC='c9c6c3',SELO='000000',ARO='000000',ENFEITE='ee7d98',P=(74,62,44),MP=13,SM=10,BADGE=(828,900))}
# marina e teresa: só Teresa e Lia/Marina com óculos
def fonte(c):
    s=open('/home/claude/clara3d/turma.glsl').read()
    d=f"#define CHAR {c['CHAR']}\n"
    for k in ['PELE','CABELO','SOBR','BLUSA','PUNHO','BAIXO','SAPATO','SOLAC','SELO','ARO','ENFEITE']: d+=f"#define {k} {hx(c.get(k+'W',c[k]) if k=='PUNHO' else c[k])}\n"
    d+=f"#define PERNA0 {c['P'][0]}.\n#define PERNA1 {c['P'][1]}.\n#define PERNA2 {c['P'][2]}.\n#define MAT_PERNA {c['MP']}.\n#define SOLA_M {c['SM']}.\n"
    d+=f"#define BADGE_X {c['BADGE'][0]}.\n#define BADGE_Y {c['BADGE'][1]}.\n#define SAIA {c.get('SAIA',1500)}.\n#define SAIAW {c.get('SAIAW',230)}.\n"
    if c['CHAR'] in (3,4):  # saia só na Teresa; óculos na Marina e na Teresa
        s=s.replace('CHAR==1 || CHAR==3\n  { float t','CHAR==1 || CHAR==4\n  { float t').replace('CHAR==1 || CHAR==3 || CHAR==5\n  vec3 g','CHAR==1 || CHAR==3 || CHAR==4\n  vec3 g')
    else: s=s.replace('CHAR==1 || CHAR==3\n  { float t','CHAR==1 || CHAR==4\n  { float t').replace('CHAR==1 || CHAR==3 || CHAR==5\n  vec3 g','CHAR==1 || CHAR==3 || CHAR==4\n  vec3 g')
    return s.replace('precision highp float;\n','precision highp float;\n'+d,1)
# ---------- poses: direções dos braços (lado direito; o esquerdo é espelhado) ----------
def nz(v): n=math.sqrt(sum(a*a for a in v)); return [a/n for a in v]
def mix(a,b,k): return [x+(y-x)*k for x,y in zip(a,b)]
REST=dict(u=(80,-180,4),f=(100,-195,10),h=(30,-210,8))
def braco(lado,u,f,h,dy=0):
    S=[128*lado,2212-884+dy,0]
    u,f,h=nz(u),nz(f),nz(h)
    E=[S[0]+u[0]*197*lado,S[1]+u[1]*197,S[2]+u[2]*197]
    W=[E[0]+f[0]*219*lado,E[1]+f[1]*219,E[2]+f[2]*219]
    H=[W[0]+h[0]*200*lado,W[1]+h[1]*200,W[2]+h[2]*200]
    return S,E,W,H
def suave(k): k=max(0,min(1,k)); return k*k*(3-2*k)
def pose_base(clip,ident,i,N):
    k=i/N; s=math.sin(2*math.pi*k); c=math.cos(2*math.pi*k); s2=math.sin(4*math.pi*k)
    A=[dict(REST),dict(REST)]  # 0 = esquerda da tela, 1 = direita
    P=dict(sentada=0,roll=0,yaw=0,nod=0,pisca=0,folego=(1-c)*4,salto=[0,0,0],F=[[0,0,0],[0,0,0]],livro=0,lp=[0,0,0])
    def arm(j,u,f,h,w=1): A[j]=dict(u=mix(nz(A[j]['u']),nz(u),w),f=mix(nz(A[j]['f']),nz(f),w),h=mix(nz(A[j]['h']),nz(h),w))
    if clip=='parada':
        P['roll']=s*2.6; P['yaw']=math.sin(2*math.pi*k+1)*9
        P['pisca']={13:.6,14:1,15:.5}.get(i,0)
        for j in (0,1): arm(j,(80+s*7,-180,4),(100+s*9,-195,10+s*8),(30,-210,8))
    elif clip=='oi':
        w=math.sin(4*math.pi*k)
        arm(1,(.9,.08,.1),(.42+w*.3,1,.12),(.4+w*.45,1,.1))
        P['roll']=-6+w*1.5; P['yaw']=8
    elif clip=='passos':
        for j,fase in ((0,0),(1,math.pi)):
            v=math.sin(2*math.pi*k+fase); P['F'][j]=[0,max(0,v)*80,max(0,v)*35]
            arm(j,(80,-180,-v*80),(100,-195,-v*120+20),(30,-210,-v*90))
        P['salto']=[math.sin(2*math.pi*k)*34,abs(s)*26,0]; P['roll']=-s*4
    elif clip=='sentada':
        P['sentada']=1; P['salto']=[0,-370,0]; P['F']=[[0,370,215],[0,370,215]]
        P['roll']=s*3.5; P['yaw']=math.sin(2*math.pi*k+1)*11; P['nod']=s2*1.5
        P['pisca']={8:.6,9:1}.get(i,0)
        for j in (0,1): arm(j,(.3,-1,.22),(-.22,-.62+s*.03,.78),(-.3,-.5,.75))
    else:
        if ident=='executiva':  # digitando
            for j,fase in ((0,0),(1,2.4)):
                t=math.sin(8*math.pi*k+fase)
                arm(j,(.28,-1,.28),(-.38,-.12+t*.06,1),(-.25,-.18+t*.2,1))
            P['nod']=9+s2*2; P['yaw']=s*6
        elif ident=='analista':  # pensando
            arm(1,(.2,-.82,.55),(-.72,.9,.36),(-.55,.78,-.02)); arm(0,(.28,-1,.2),(-.9,-.08,.62),(-1,0,.25))
            P['roll']=7+s*2; P['yaw']=-9+s*5; P['nod']=-3
        elif ident=='estrategista':  # apontando o plano
            w=s2*.12
            arm(1,(.88,-.28,.25),(.75,.72+w,.28),(.7,.74+w,.2)); arm(0,(.75,-.65,0),(-.62,-.72,.3),(-.3,-.9,.2))
            P['yaw']=14+s*6; P['roll']=-3
        elif ident=='mentora':  # conversando
            arm(1,(.34,-.94,.22),(.2,.02+s*.28,1),(.25,.12+s*.35,1)); arm(0,(.34,-.94,.22),(.2,.02-s*.28,1),(.25,.12-s*.35,1))
            P['roll']=s*5; P['nod']=s2*5
        elif ident=='criativa':  # tive uma ideia
            p_=abs(s)
            for j in (0,1): arm(j,(.72,.46,.08),(.28,1,.14),(.2,1,.1))
            P['salto']=[0,p_*95,0]; P['F']=[[-p_*14,p_*100,0],[p_*14,p_*100,0]]; P['roll']=s*6
        elif ident=='bibliotecaria':  # lendo
            for j in (0,1): arm(j,(.3,-1,.28),(-.5,.1,.9),(-.75,.2,.6))
            P['livro']=1; P['lp']=[0,2212-1095,300]; P['nod']=13+s*2; P['yaw']=s*7
        else:  # alongando
            e=(1-c)/2
            for j in (0,1): arm(j,mix((.4,-.75,.25),(.34,1,.05),e),mix((.4,-.6,.3),(-.2,1,.1),e),mix((.4,-.5,.3),(-.35,1,.1),e))
            P['roll']=s*6; P['salto']=[s*22,0,0]
    return A,P
def pose(clip,ident,i,N):
    """movimentos com lógica: de lado e de costas ao andar; sentada fazendo a tarefa; gestos próprios"""
    k=i/N; s=math.sin(2*math.pi*k); c=math.cos(2*math.pi*k); s2=math.sin(4*math.pi*k); e=(1-c)/2
    base='sentada' if clip.startswith('s_') else 'passos' if clip.startswith('passos_') else 'parada' if clip not in ('parada','oi','passos','acao','sentada') else clip
    A,P=pose_base(base,ident,i,N)
    def arm(j,u,f,h): A[j]=dict(u=nz(u),f=nz(f),h=nz(h))
    if clip in ('passos_d','passos_e'):
        for j,fase in ((0,0),(1,math.pi)):
            v=math.sin(2*math.pi*k+fase); P['F'][j]=[0,max(0,math.cos(2*math.pi*k+fase))*75,v*120]
            arm(j,(.14,-1,-v*.42),(.08,-1,-v*.55+.18),(.05,-1,-v*.45+.15))
        P['salto']=[0,abs(c)*22,0]; P['roll']=0
    elif clip=='s_trab':
        for j,fase in ((0,0),(1,2.4)):
            t=math.sin(6*math.pi*k+fase); arm(j,(.3,-.9,.42),(-.36,.08+t*.08,1),(-.25,0+t*.22,1))
        P['nod']=8+s2*1.5; P['yaw']=s*5; P['roll']=s*1.5
    elif clip=='s_ler':
        for j in (0,1): arm(j,(.3,-1,.28),(-.5,.1,.9),(-.75,.2,.6))
        P['livro']=1; P['lp']=[0,2212-1095-370,300]; P['nod']=12+s*2; P['yaw']=s*6; P['roll']=s*1.5
    elif clip=='s_papo':
        arm(1,(.34,-.9,.3),(.22,.16+s*.3,1),(.25,.25+s*.35,1))
        P['yaw']=s*10; P['nod']=s2*5; P['roll']=s*4
    elif clip=='s_pensa':
        arm(1,(.2,-.82,.55),(-.72,.9,.36),(-.55,.78,-.02)); P['roll']=7+s*2; P['yaw']=-9+s*5; P['nod']=-3
    elif clip in ('conversa_d','conversa_e'):
        j=1 if clip=='conversa_d' else 0
        arm(j,(.32,-.94,.25),(.18,.05+s*.3,1),(.25,.18+s*.35,1))
        P['nod']=s2*5; P['roll']=s*3; P['yaw']=s*6
    elif clip=='pega':
        arm(1,(.55,.55+e*.3,.35),(.18,1,.25),(.1,1,.2)); P['nod']=-9*e; P['salto']=[0,e*40,0]
    elif clip=='quadro':
        arm(1,(.85,-.1+s*.12,.35),(.6,.6+s2*.18,.45),(.5,.7+s2*.2,.35)); P['yaw']=10+s*8
    elif clip=='agacha':
        P['sentada']=e*.8; P['salto']=[0,-300*e,0]; P['F']=[[0,300*e,170*e],[0,300*e,170*e]]
        for j in (0,1): arm(j,mix((.3,-1,.1),(.18,-.2,1),e),mix((.15,-1,.15),(0,0,1),e),mix((.1,-1,.2),(0,0,1),e))
    elif clip=='boxe':
        soco=[max(0,math.sin(4*math.pi*k)),max(0,-math.sin(4*math.pi*k))]
        for j in (0,1): arm(j,mix((.45,-.85,.25),(.2,-.08,1),soco[j]),mix((-.35,.8,.55),(-.05,.08,1),soco[j]),mix((-.3,.85,.4),(0,.05,1),soco[j]))
        P['salto']=[s*18,abs(s2)*18,0]; P['nod']=4
    return A,P
def uniformes(A,P):
    r={n:[] for n in 'SEWH'}
    for j,lado in ((0,-1),(1,1)):
        S,E,W,H=braco(lado,A[j]['u'],A[j]['f'],A[j]['h'])
        for n,v in zip('SEWH',(S,E,W,H)): r[n]+=v
    # cabeça: matriz inversa (mundo -> cabeça)
    def rot(ax,g):
        c,s=math.cos(g),math.sin(g)
        return {0:[[1,0,0],[0,c,-s],[0,s,c]],1:[[c,0,s],[0,1,0],[-s,0,c]],2:[[c,-s,0],[s,c,0],[0,0,1]]}[ax]
    mm=lambda a,b:[[sum(a[i][k]*b[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    R=mm(rot(2,math.radians(P['roll'])),mm(rot(1,math.radians(P['yaw'])),rot(0,math.radians(P['nod']))))
    # inversa = transposta; WebGL lê por colunas
    r['cab']=[R[i][j] for i in range(3) for j in range(3)]
    r.update(F=P['F'][0]+P['F'][1],pisca=P['pisca'],folego=P['folego'],salto=P['salto'],sentada=P['sentada'],livro=P['livro'],lp=P['lp'])
    return r
CLIPS={'parada':20,'oi':16,'passos':16,'acao':20,'sentada':12}
ANG={'passos_d':-1.4,'passos_e':1.4,'passos_c':math.pi,'conversa_d':-.75,'conversa_e':.75,'quadro':2.5}
NOVOS={'passos_d':12,'passos_e':12,'passos_c':12,'s_trab':12,'s_ler':12,'s_papo':12,'s_pensa':12,'conversa_d':12,'conversa_e':12}
PROPRIOS={'bibliotecaria':{'pega':12},'estrategista':{'quadro':12},'treinadora':{'agacha':12,'boxe':12}}
import os
if os.environ.get('SO'): CLIPS={k:CLIPS[k] for k in os.environ['SO'].split(',')}
JS='''([src,W,H])=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('webgl2',{preserveDrawingBuffer:true});window.g=g;window.c=c;
const p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,'#version 300 es\\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}'],[g.FRAGMENT_SHADER,src]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))return g.getShaderInfoLog(h);g.attachShader(p,h);}
g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return g.getProgramInfoLog(p);g.useProgram(p);window.u=n=>g.getUniformLocation(p,n);return 'ok';}'''
DRAW='''([r,jan,a])=>{g.viewport(0,0,c.width,c.height);g.uniform2f(u('res'),c.width,c.height);g.uniform1f(u('ang'),a);g.uniform4fv(u('janela'),jan);
for(const n of ['S','E','W','H','F'])g.uniform3fv(u(n+'[0]'),r[n]);g.uniformMatrix3fv(u('cab_r'),false,r.cab);g.uniform1f(u('pisca'),r.pisca);g.uniform1f(u('folego'),r.folego);g.uniform1f(u('livro'),r.livro);g.uniform1f(u('sentada'),r.sentada);g.uniform3fv(u('livro_p'),r.lp);g.uniform3fv(u('salto'),r.salto);
g.drawArrays(g.TRIANGLES,0,3);return c.toDataURL();}'''
JAN=[128,40,1400,2040]; FW,FH=440,640
def roda(ids,modo):
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog'])
        for ident in ids:
            pg=b.new_page();pg.set_default_timeout(600000);t0=time.time()
            W,H=(700,1020) if modo=='foto' else (FW,FH)
            r=pg.evaluate(JS,[fonte(CH[ident]),W,H])
            if r!='ok': print(ident,r[:1200]); return
            def quadro(clip,i,N,ang=0):
                d=pg.evaluate(DRAW,[uniformes(*pose(clip,ident,i,N)),JAN,ang]);return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
            if modo=='foto': quadro('parada',0,20).save(f'/home/claude/clara3d/f_{ident}.png')
            else:
                for clip,N in (({**NOVOS,**PROPRIOS.get(ident,{})}) if modo=='novos' else CLIPS).items():
                    folha=Image.new('RGBA',(FW*8,FH*((N+7)//8)))
                    for i in range(N): folha.paste(quadro(clip,i,N,ANG.get(clip,0)),((i%8)*FW,(i//8)*FH))
                    folha.save(f'/home/claude/atelier/personagens/{ident}-{clip}.webp',quality=86,method=4)
            print(ident,round(time.time()-t0),flush=True);pg.close()
        b.close()
if __name__=='__main__': roda(sys.argv[2:],sys.argv[1])
