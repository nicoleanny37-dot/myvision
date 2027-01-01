#version 300 es
precision highp float; uniform vec2 res; out vec4 O;
#define A .6981
float bx(vec3 p,vec3 c,vec3 h,float r){vec3 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cy(vec3 p,vec3 c,float r,float h){vec3 q=p-c;vec2 d=vec2(length(q.xz)-r,abs(q.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.))-.015;}
float sp(vec3 p,vec3 c,float r){return length(p-c)-r;}
float cp(vec3 p,vec3 a,vec3 b,float r){vec3 ba=b-a;return length(p-a-ba*clamp(dot(p-a,ba)/dot(ba,ba),0.,1.))-r;}
vec2 R; vec3 Q;
void U(float d,float m){if(d<R.x)R=vec2(d,m);}
/* móveis (q = posição dentro da sala: x -3..3, z -3..3, y a partir do chão) */
void planta_(vec3 q,vec3 c,float s){U(cy(q,c+vec3(0,.2*s,0),.2*s,.2*s),21.);
  for(int i=0;i<7;i++){float a=float(i)*2.4,h=.5+fract(float(i)*.37)*.45;vec3 t=c+vec3(cos(a)*.24,h,sin(a)*.24)*s;
    U(min(cp(q,c+vec3(0,.38*s,0),t,.018*s),(length((q-t)*vec3(1,1.9,1))-.17*s)/1.9),20.);}}
void mesa(vec3 q,vec3 c,vec2 h,float m){U(bx(q,c+vec3(0,.74,0),vec3(h.x,.035,h.y),.02),m);
  for(int i=0;i<4;i++){vec2 s=vec2(i%2==0?-1.:1.,i<2?-1.:1.);U(bx(q,c+vec3(s.x*(h.x-.07),.36,s.y*(h.y-.07)),vec3(.04,.36,.04),.01),m);}}
void cadeira(vec3 q,vec3 c,float m){U(bx(q,c+vec3(0,.47,0),vec3(.26,.06,.25),.05),m);U(bx(q,c+vec3(0,.84,-.24),vec3(.25,.3,.05),.05),m);
  U(cy(q,c+vec3(0,.22,0),.035,.22),18.);U(cy(q,c+vec3(0,.04,0),.24,.02),18.);}
void tela_(vec3 q,vec3 c){U(bx(q,c+vec3(0,.28,0),vec3(.34,.22,.02),.015),18.);U(bx(q,c+vec3(0,.28,.022),vec3(.31,.19,.005),.004),22.);U(cy(q,c+vec3(0,.04,0),.025,.06),18.);U(cy(q,c,.13,.01),18.);}
void estante(vec3 q,vec3 c,float w,int niveis){U(bx(q,c+vec3(0,.75,-.16),vec3(w,.76,.03),.01),11.);
  for(int i=0;i<=niveis;i++)U(bx(q,c+vec3(0,.05+float(i)*.46,0),vec3(w,.025,.18),.008),11.);
  U(bx(vec3(abs(q.x-c.x),q.y,q.z),vec3(w,c.y+.75,c.z),vec3(.03,.76,.18),.008),11.);
  for(int i=0;i<niveis;i++){float y=c.y+.08+float(i)*.46;vec3 l=q-vec3(c.x,y,c.z+.02);
    float n=floor(l.x/.09+.5);float alt=.13+.04*fract(sin(n*7.3+float(i)*3.1)*43.7);
    if(abs(l.x)<w-.09){float d=bx(vec3(l.x-n*.09,l.y,l.z),vec3(0,alt,0),vec3(.036,alt,.11),.008);U(d,30.+mod(n*3.+float(i)*2.,5.));}}}
void luminaria(vec3 q,vec3 c){U(cy(q,c+vec3(0,.02,0),.16,.02),17.);U(cp(q,c,c+vec3(0,1.35,0),.018),17.);U(max(sp(q,c+vec3(0,1.35,0),.2),(c.y+1.33)-q.y),23.);}
void sofa(vec3 q,vec3 c,float w,float m){U(bx(q,c+vec3(0,.25,0),vec3(w,.17,.42),.12),m);U(bx(q,c+vec3(0,.6,-.34),vec3(w,.3,.13),.12),m);
  U(bx(vec3(abs(q.x-c.x),q.y,q.z),vec3(w,c.y+.4,c.z),vec3(.13,.25,.43),.11),m);}
float BAIXO_=0.;
void quadro(vec3 q,vec3 c,vec2 h,float m){c.y-=BAIXO_*.34;h.y*=1.-BAIXO_*.2;U(bx(q,c,vec3(h.x+.05,h.y+.05,.025),.01),17.);U(bx(q,c+vec3(0,0,.028),vec3(h,.004),.002),m);}
void sala(int id,vec3 q){
  if(id==0){ /* finanças */ mesa(q,vec3(-1.4,0,-1.9),vec2(.85,.42),11.);tela_(q,vec3(-1.6,.78,-2.0));tela_(q,vec3(-.95,.78,-2.0));cadeira(q,vec3(-1.4,0,-1.2),13.);
    estante(q,vec3(1.6,0,-2.7),.9,3);quadro(q,vec3(-.2,1.25,-2.9),vec2(.55,.35),40.);planta_(q,vec3(2.45,0,.2),1.1);U(bx(q,vec3(-2.6,.35,-.6),vec3(.28,.35,.4),.03),12.); }
  else if(id==1){ /* mentoria */ mesa(q,vec3(0,0,-1.6),vec2(1.25,.55),11.);for(int i=-1;i<=1;i++)cadeira(q,vec3(float(i)*.85,0,-2.35),15.);
    U(cy(q,vec3(-.6,.82,-1.6),.06,.05),16.);U(bx(q,vec3(.5,.8,-1.55),vec3(.22,.012,.16),.005),16.);quadro(q,vec3(0,1.3,-2.9),vec2(1.0,.4),41.);planta_(q,vec3(-2.4,0,-2.3),1.2);luminaria(q,vec3(2.4,0,-2.2)); }
  else if(id==2){ /* estratégia */ quadro(q,vec3(-.6,1.15,-2.9),vec2(1.3,.55),42.);mesa(q,vec3(1.8,0,-1.6),vec2(.6,.6),12.);U(cy(q,vec3(1.8,.86,-1.6),.14,.09),17.);
    cadeira(q,vec3(1.8,0,-.8),14.);planta_(q,vec3(-2.45,0,-1.6),1.25);estante(q,vec3(2.0,0,-2.7),.6,2); }
  else if(id==3){ /* biblioteca */ estante(q,vec3(-1.6,0,-2.7),1.05,3);estante(q,vec3(.7,0,-2.7),1.05,3);sofa(q,vec3(-1.5,0,-1.4),.85,14.);
    U(cy(q,vec3(.25,.45,-1.35),.3,.02),11.);U(cy(q,vec3(.25,.22,-1.35),.04,.22),17.);U(bx(q,vec3(.25,.5,-1.35),vec3(.17,.03,.12),.01),32.);luminaria(q,vec3(2.35,0,-2.0));planta_(q,vec3(2.45,0,.4),.9); }
  else if(id==4){ /* recepção */ U(bx(q,vec3(0,.5,-1.5),vec3(1.5,.5,.35),.25),15.);U(bx(q,vec3(0,1.03,-1.5),vec3(1.58,.035,.42),.03),11.);U(bx(q,vec3(0,.5,-1.135),vec3(1.2,.025,.01),.008),17.);
    tela_(q,vec3(-.7,1.07,-1.55));U(sp(q,vec3(.85,1.17,-1.45),.11),23.);quadro(q,vec3(0,1.3,-2.9),vec2(.85,.38),43.);planta_(q,vec3(-2.4,0,-1.8),1.35);planta_(q,vec3(2.4,0,-1.8),1.35); }
  else if(id==5){ /* ateliê */ for(int i=-1;i<=1;i+=2){U(cp(q,vec3(-1.4+float(i)*.4,0,-1.7),vec3(-1.4,1.65,-2.0),.025),11.);}U(cp(q,vec3(-1.4,0,-2.4),vec3(-1.4,1.65,-2.0),.025),11.);
    quadro(q,vec3(-1.4,1.05,-1.84),vec2(.42,.34),44.);mesa(q,vec3(1.3,0,-1.9),vec2(.9,.45),16.);tela_(q,vec3(1.5,.78,-2.05));
    for(int i=0;i<4;i++)U(cy(q,vec3(.65+float(i)*.15,.86,-1.75),.05,.08),30.+float(i));cadeira(q,vec3(1.3,0,-1.15),34.);quadro(q,vec3(.2,1.4,-2.9),vec2(.3,.3),45.);quadro(q,vec3(2.3,1.35,-2.9),vec2(.26,.36),40.);planta_(q,vec3(-2.5,0,-.2),.9); }
  else if(id==6){ /* bem-estar */ U(bx(q,vec3(-1.3,.025,-.6),vec3(.55,.02,1.05),.02),34.);U(bx(q,vec3(1.5,.025,-.9),vec3(.5,.02,.95),.02),33.);
    for(int i=0;i<3;i++){float y=.25+float(i)*.28;U(cp(q,vec3(1.0,y,-2.6),vec3(2.4,y,-2.6),.025),18.);for(int k=0;k<4;k++){float x=1.2+float(k)*.34;U(sp(q,vec3(x,y+.08,-2.68),.085),i==1?31.:18.);U(sp(q,vec3(x,y+.08,-2.52),.085),i==1?31.:18.);}}
    U(sp(q,vec3(-2.3,.36,-2.1),.36),33.);quadro(q,vec3(-.5,1.25,-2.9),vec2(.75,.4),46.);planta_(q,vec3(2.5,0,.6),.9);U(cy(q,vec3(-2.5,.5,-.4),.16,.5),16.);U(cy(q,vec3(-2.5,1.12,-.4),.13,.14),24.); }
  else if(id==7){ /* café */ U(bx(q,vec3(-.4,.46,-2.45),vec3(1.9,.46,.38),.05),11.);U(bx(q,vec3(-.4,.95,-2.45),vec3(1.96,.035,.42),.02),16.);
    U(bx(q,vec3(-1.5,1.23,-2.5),vec3(.32,.25,.22),.06),18.);U(cy(q,vec3(-1.5,1.06,-2.22),.05,.06),16.);for(int i=0;i<4;i++)U(cy(q,vec3(-.6+float(i)*.2,1.06,-2.35),.065,.07),i%2==0?16.:15.);
    U(bx(q,vec3(.9,1.08,-2.5),vec3(.3,.09,.2),.08),35.);quadro(q,vec3(.6,1.55,-2.9),vec2(.6,.25),47.);
    for(int s=-1;s<=1;s+=2){vec3 c=vec3(float(s)*1.35,0,.2);U(cy(q,c+vec3(0,.72,0),.48,.025),16.);U(cy(q,c+vec3(0,.36,0),.04,.36),17.);U(cy(q,c+vec3(0,.02,0),.28,.015),17.);
      cadeira(q,c+vec3(0,0,-.72),13.);U(cy(q,c+vec3(.12,.8,.05),.06,.055),15.);}planta_(q,vec3(2.5,0,-2.2),1.2); }
  else { /* sala da Helena */ mesa(q,vec3(0,0,-1.6),vec2(1.1,.5),12.);tela_(q,vec3(-.35,.78,-1.75));U(bx(q,vec3(.5,.79,-1.5),vec3(.2,.012,.15),.005),16.);
    cadeira(q,vec3(0,0,-2.25),15.);estante(q,vec3(-2.1,0,-2.7),.65,3);quadro(q,vec3(.9,1.3,-2.9),vec2(.7,.42),48.);luminaria(q,vec3(2.4,0,-2.1));planta_(q,vec3(2.45,0,.1),1.2);sofa(q,vec3(-2.35,0,-.9),.42,13.); }
}
vec2 mapa(vec3 p){
  R=vec2(1e5,0.);
  vec2 g=clamp(floor((p.xz+9.)/6.),0.,2.); vec3 q=vec3(p.x-(-6.+g.x*6.),p.y,p.z-(-6.+g.y*6.));
  int id=int(g.x+.5)+3*int(g.y+.5);
  /* piso, base */
  U(bx(p,vec3(0,-.25,0),vec3(9.15,.25,9.15),.06),1.);
  float alto=g.y<.5?2.1:1.42; BAIXO_=g.y<.5?0.:1.;
  U(bx(q,vec3(0,alto*.5,-2.94),vec3(3.,alto*.5,.07),.015),2.);
  U(bx(q,vec3(0,alto+.025,-2.94),vec3(3.01,.03,.09),.01),3.);
  U(bx(vec3(abs(q.x),q.y,q.z),vec3(2.96,.32,-1.1),vec3(.055,.32,1.9),.015),2.);
  U(bx(vec3(abs(q.x),q.y,q.z),vec3(2.96,.65,-1.1),vec3(.07,.02,1.91),.008),3.);
  if(g.y<.5&&(id==0||id==2)){quadro(q,vec3(id==0?-2.15:-2.45,1.35,-2.9),vec2(.36,.45),50.);}
  vec2 fora=abs(q.xz)-vec2(3.);
  if(p.y<2.6) sala(id,q);
  /* nunca passar da divisa da sala num passo */
  float borda=min(3.-abs(q.x),3.-abs(q.z)); if(abs(p.x)<8.9&&abs(p.z)<8.9) R.x=min(R.x,max(borda,0.)+.12);
  return R;}
vec3 cor(float m,vec3 p){
  vec2 g=clamp(floor((p.xz+9.)/6.),0.,2.);int id=int(g.x+.5)+3*int(g.y+.5);
  vec3 q=vec3(p.x-(-6.+g.x*6.),p.y,p.z-(-6.+g.y*6.));
  vec3 vinho=vec3(.43,.09,.16), creme=vec3(.93,.87,.79), nogueira=vec3(.45,.26,.16), ouro=vec3(.82,.64,.34);
  if(m==1.){ if(p.y<-.03) return vec3(.55,.40,.30);
    if(max(abs(q.x),abs(q.z))>2.99) return ouro*.95;
    float tapete=max(abs(q.x)-2.0,abs(q.z-.75)-1.25);
    if(tapete<0.){vec3 t=id==0?vec3(.62,.50,.46):id==1?vec3(.55,.56,.42):id==2?vec3(.33,.36,.52):id==3?vec3(.72,.42,.33):id==4?vinho:id==5?vec3(.90,.60,.66):id==6?vec3(.42,.38,.40):id==7?vec3(.80,.68,.52):vec3(.62,.16,.18);
      return tapete>-.12&&tapete<-.07?creme:t;}
    if(id==4||id==7){vec2 c=floor(q.xz/.75);return mix(vec3(.92,.88,.83),vec3(.86,.80,.74),mod(c.x+c.y,2.));}
    float t=floor(q.x/.34);float j=fract(sin((t+g.x*9.+g.y*17.)*12.9)*43.7);return vec3(.76,.55,.38)*(.92+.14*j)*(fract(q.z*.5+j)<.012?.82:1.)*(fract(q.x/.34)<.03?.86:1.);}
  if(m==2.) return id==1?vec3(.90,.88,.80):id==2?vec3(.84,.83,.88):id==5?vec3(.97,.88,.86):id==4?vinho*1.05:id==8?vec3(.95,.86,.80):creme;
  if(m==3.) return nogueira*1.1;
  if(m==11.) return nogueira*(.95+.05*sin(p.x*23.+sin(p.z*9.)));
  if(m==12.) return nogueira*.72;
  if(m==13.) return vec3(.55,.30,.22);
  if(m==14.) return vec3(.74,.36,.27);
  if(m==15.) return vec3(.90,.81,.70);
  if(m==16.) return vec3(.95,.93,.90);
  if(m==17.) return ouro;
  if(m==18.) return vec3(.17,.15,.16);
  if(m==20.) return vec3(.30,.47,.27);
  if(m==21.) return vec3(.86,.74,.62);
  if(m==22.) return vec3(.55,.74,.86)*(.9+.2*step(.5,fract(p.y*9.)));
  if(m==23.) return vec3(1.,.87,.55);
  if(m==24.) return vec3(.65,.83,.92);
  if(m==30.) return vinho; if(m==31.) return vec3(.85,.30,.34); if(m==32.) return vec3(.90,.72,.38); if(m==33.) return vec3(.36,.50,.62); if(m==34.) return vec3(.93,.52,.62); if(m==35.) return vec3(.80,.55,.28);
  /* quadros */
  vec2 u=vec2(q.x,q.y+(g.y<.5?0.:.34));
  if(m==40.) return mix(creme*1.04,vinho,step(u.y,1.0+.14*floor(fract(u.x*2.6)*4.)*.5+.1*sin(u.x*9.))*step(.35,fract(u.x*7.)));
  if(m==41.||m==42.){vec3 b=vec3(.97,.96,.93);vec2 c=floor(u*vec2(3.2,3.6)),f=fract(u*vec2(3.2,3.6));float h=fract(sin(dot(c,vec2(12.9,78.2)))*437.5);
    if(h>.45&&all(greaterThan(f,vec2(.14)))&&all(lessThan(f,vec2(.82)))) return h>.82?vec3(.96,.78,.36):h>.63?vec3(.94,.62,.66):vec3(.60,.76,.86); return b;}
  if(m==43.) return mix(vec3(.20,.05,.10),ouro,step(abs(length(vec2(q.x,q.y-1.3))-.24),.025)+step(abs(q.y-1.3-.06*sin(q.x*8.)),.012)*step(.32,abs(q.x))*step(abs(q.x),.75));
  if(m==44.||m==45.) return length(vec2(fract(u.x*1.7)-.5,u.y-1.15))<.23?vec3(.94,.40,.52):u.y<1.0?vec3(.28,.55,.55):vec3(.97,.84,.50);
  if(m==46.) return u.y<1.12+.14*sin(u.x*3.5)?vec3(.36,.52,.45):u.y<1.32+.08*sin(u.x*5.)?vec3(.86,.62,.50):vec3(.98,.86,.70);
  if(m==47.) return mix(vec3(.18,.12,.11),creme,step(.6,fract(u.y*9.))*step(abs(u.x-.6),.4));
  if(m==48.||m==50.) return mix(vec3(.72,.86,.95),vec3(.98,.86,.72),smoothstep(1.7,1.0,u.y))*(1.-.35*step(abs(fract(u.x*1.9)-.5),.02));
  return creme;}
vec3 normal(vec3 p){const vec2 k=vec2(1,-1);const float h=.004;return normalize(k.xyy*mapa(p+k.xyy*h).x+k.yyx*mapa(p+k.yyx*h).x+k.yxy*mapa(p+k.yxy*h).x+k.xxx*mapa(p+k.xxx*h).x);}
float sombra(vec3 p,vec3 l){float s=1.,t=.05;for(int i=0;i<40;i++){float d=mapa(p+l*t).x;s=min(s,6.*d/t);t+=clamp(d,.035,.25);if(s<.03||t>4.||p.y+l.y*t>2.6)break;}return clamp(s,0.,1.);}
float ocl(vec3 p,vec3 n){float o=0.,w=1.;for(int i=1;i<=4;i++){float h=float(i)*.07;o+=w*max(0.,h-mapa(p+n*h).x);w*=.7;}return clamp(1.-o*2.6,0.,1.);}
vec4 cena(vec2 f){
  vec2 q=vec2(-9.5+f.x/res.x*19.,-7.6+(res.y-f.y)/res.y*13.8);
  vec3 d=vec3(0,-sin(A),-cos(A)),up=vec3(0,cos(A),-sin(A)); vec3 o=vec3(q.x,0,0)-up*q.y-d*26.;
  float t=10.;vec2 h=vec2(0);bool ok=false;
  for(int i=0;i<260;i++){h=mapa(o+d*t);if(h.x<.003){ok=true;break;}t+=h.x*.9;if(t>50.)break;}
  if(!ok) return vec4(0);
  vec3 p=o+d*t,n=normal(p),l=normalize(vec3(-.45,.85,.55));
  float dif=max(0.,dot(n,l)),sh=sombra(p+n*.01,l),ao=ocl(p,n);
  vec3 c=cor(h.y,p);
  vec3 luz=vec3(1.,.95,.86)*.66*dif*mix(.45,1.,sh)+mix(vec3(.46,.38,.34),vec3(.62,.62,.66),n.y*.5+.5)*(.45+.55*ao)*.82;
  vec3 r=c*luz; if(h.y==23.) r=c*1.05; if(h.y>=40.) r=c*(.9+.1*ao);
  return vec4(clamp(r,0.,1.),1);}
void main(){vec4 c=vec4(0);for(int i=0;i<2;i++)for(int j=0;j<2;j++)c+=cena(gl_FragCoord.xy+(vec2(i,j)+.5)/2.-.5);O=c/4.;}
