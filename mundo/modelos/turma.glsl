#version 300 es
precision highp float;
uniform vec2 res; uniform float ang; uniform vec4 janela;
uniform vec3 S[2],E[2],W[2],H[2],F[2]; uniform mat3 cab_r; uniform float pisca, folego, livro, sentada; uniform vec3 livro_p, salto; out vec4 O;
/* medidas em pontos da referência: x a partir do meio, y a partir da base */
vec2 P(float x,float y){return vec2(x-828.,2212.-y);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cone(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 ba=b-a;float h=clamp(dot(p-a,ba)/dot(ba,ba),0.,1.);return length(p-a-ba*h)-mix(ra,rb,h);}
vec3 V(float x,float y,float z){return vec3(P(x,y),z);}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float seg2(vec2 p,vec2 a,vec2 b){vec2 ba=b-a,pa=p-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
void U(inout vec2 r,float d,float m){if(d<r.x)r=vec2(d,m);}
/* perfil torneado: meia largura por altura */
float torno(vec3 p,float y0,float y1,float w,float fz,float r){
  float q=(length(vec2(p.x,p.z/fz))-w)*min(1.,fz+.1);
  float dy=max((2212.-y1)-p.y,p.y-(2212.-y0));
  vec2 e=vec2(q,dy)+r;return min(max(e.x,e.y),0.)+length(max(e,0.))-r;}
const float FZ=.66;
float W_(float py){ if(py<900.) return mix(58.,150.,sin(clamp((py-786.)/114.,0.,1.)*1.5708));
  if(py<1000.) return mix(150.,147.,(py-900.)/100.); if(py<1150.) return mix(147.,172.,smoothstep(1000.,1150.,py)); return 170.;}
float mecha(vec3 p,vec3 a,vec3 b,vec3 c,float r0,float r1,float r2){return smin(cone(p,a,b,r0,r1),cone(p,b,c,r1,r2),10.);}
float chapa(float d2,float z,float meia){vec2 e=vec2(d2,abs(z)-meia);return min(max(e.x,e.y),0.)+length(max(e,0.))-1.5;}

/* mão humana: palma, quatro dedos com juntas e polegar. u = largura (positivo para fora), v = rumo dos dedos, w = frente */
float maoHumana(vec3 q){
  float caixa=length(q-vec3(-4,92,4))-125.; if(caixa>12.) return caixa;
  float d=cone(q*vec3(1,1,1.45),vec3(0,6,0),vec3(-2,44,0),25.,30.)/1.3;
  d=smin(d,rbox(q-vec3(0,60,0),vec3(35,34,15),14.),14.);
  const vec4 D[4]=vec4[4](vec4(-26.,88.,70.,11.4),vec4(-8.,93.,79.,11.8),vec4(10.,92.,73.,11.4),vec4(27.,85.,57.,10.2));
  float dedos=1e5;
  for(int i=0;i<4;i++){ vec4 f=D[i]; float abre=(float(i)-1.5)*.055;
    vec3 a=vec3(f.x,f.y-14.,0.), b=vec3(f.x+abre*f.z*.55,f.y+f.z*.52,3.), c=vec3(f.x+abre*f.z,f.y+f.z*.97,11.);
    dedos=min(dedos,min(cone(q,a,b,f.w,f.w*.88),cone(q,b,c,f.w*.88,f.w*.74))); }
  d=smin(d,dedos,5.);
  float pol=smin(cone(q,vec3(-18,26,6),vec3(-45,62,14),17.,13.),cone(q,vec3(-45,62,14),vec3(-52,100,20),13.,10.),4.);
  return smin(d,pol,8.);
}
vec2 corpo(vec3 p,vec2 r){
  float py=2212.-p.y;
#if CHAR==6
  /* regata curta e barriga */
  U(r,torno(p,790.,1200.,W_(py)*.86,FZ,18.)*.68,py<1105.&&(py>850.||abs(p.x)<95.)?3.:1.);
  U(r,torno(p,1150.,1200.,140.,FZ,12.),8.);
#else
  float s_=torno(p,790.,1200.,W_(py),FZ,18.)*.68; float barra=torno(p,1158.,1200.,175.,FZ,14.);
  U(r,min(s_,barra),py>1158.?19.:3.);
  U(r,torno(p,786.,808.,62.,.85,9.),9.);
#endif
  for(int i=0;i<2;i++){
    vec3 a=S[i],b=E[i],c=W[i],h=H[i]; float lado_=i==0?-1.:1.;
    vec3 dir=normalize(h-c);
#if CHAR==6
    U(r,smin(cone(p,a,b,40.,32.),cone(p,b,c,32.,25.),14.),1.);
    U(r,cone(p,c-dir*22.,c+dir*22.,36.,35.),9.);
#else
    float br=smin(cone(p,a,b,38.,49.),cone(p,b,c,49.,42.),20.);
    if(r.y==3.&&br<r.x+26.) br=smin(br,r.x,24.);
    U(r,br,3.); U(r,cone(p,c-dir*8.,c+dir*30.,47.,45.),9.);
#endif
    /* mão */
    vec3 eixo=normalize(h-c);
    vec3 n0=normalize(mix(vec3(0,0,1),vec3(0,1,0),smoothstep(.55,.9,abs(eixo.z))));
    vec3 largura=normalize(cross(n0,eixo)); if(largura.x*lado_<0.) largura=-largura;
    vec3 frente_=normalize(cross(eixo,largura)); if(dot(frente_,n0)<0.) frente_=-frente_;
    vec3 d_=p-(c+dir*26.);
    float mao=maoHumana(vec3(dot(d_,largura),dot(d_,eixo),dot(d_,frente_))/1.04)*1.04;
    U(r,mao,1.);
    /* pernas e pés */
    vec3 q=p-F[i]-vec3(lado_*92.,0,0);
    vec3 quadril=vec3(lado_*72.,2212.-1240.,-4), pe=vec3(lado_*84.,2212.-1890.,0)+F[i];
    vec3 joelho=mix(mix(quadril,pe,.5)+vec3(0,0,max(0.,F[i].y)*.25), vec3(lado_*90.,quadril.y-6.,255.), sentada);
    float t1=cone(p,quadril,joelho,PERNA0,PERNA1), t2=cone(p,joelho,pe,PERNA1,PERNA2);
    U(r,smin(t1,t2,10.),MAT_PERNA);
#if CHAR==6 || CHAR==2
    U(r,cone(p,pe+vec3(0,26,0),pe,40.,38.),MAT_PERNA);
#endif
    float sola=rbox(q-vec3(0,2212.-2005.,28),vec3(76,22,104),20.);
    float cab_=ell(q-vec3(0,2212.-1962.,36),vec3(74,55,100));
    cab_=smin(cab_,ell(q-vec3(0,2212.-1915.,2),vec3(60,44,66)),26.);
    cab_=smin(cab_,rbox(q-vec3(0,2212.-1975.,30),vec3(68,26,92),24.),18.); cab_=max(cab_,(2212.-1996.)-q.y);
    U(r,cab_,7.); U(r,sola,8.);
    U(r,ell(q-vec3(0,2212.-1888.,18),vec3(36,18,44)),SOLA_M);
    for(int k=0;k<3;k++){float fk=float(k);float yy=2212.-(1912.+fk*17.),zz=78.+fk*18.;
      U(r,cone(q,vec3(-32,yy,zz-6.),vec3(30,yy+3.,zz+4.),5.5,5.5),SOLA_M);}
  }
#if CHAR==1 || CHAR==3
  { float t=clamp((py-1195.)/(SAIA-1195.),0.,1.); float a_=atan(p.z,p.x);
    float ws=mix(150.,SAIAW,pow(t,.85))+sin(a_*9.+.6)*8.*t*t;
    U(r,torno(p-vec3(0,0,sentada*75.),1180.,SAIA-sentada*185.,ws,.68+sentada*.34,7.)*.7,4.); }
#elif CHAR==6
  U(r,torno(p,1200.,1275.,mix(138.,168.,clamp((py-1200.)/75.,0.,1.)),.66,14.)*.8,13.);
#else
  U(r,torno(p,1180.,1285.,mix(160.,168.,clamp((py-1180.)/100.,0.,1.)),.62,20.)*.8,MAT_PERNA);
#endif
  float zf=sqrt(max(0.,147.*147.-900.))*FZ;
#if CHAR==0
  /* gola com lacinho e botões */
  U(r,torno(p,792.,812.,66.,.9,8.),10.);
  U(r,min(cone(p,vec3(0,2212.-808.,66),vec3(-40,2212.-826.,72),9.,11.),cone(p,vec3(0,2212.-808.,66),vec3(40,2212.-826.,72),9.,11.)),10.);
  for(int k=0;k<3;k++) U(r,ell(p-vec3(0,2212.-(846.+float(k)*37.),W_(850.+float(k)*37.)*FZ+1.),vec3(11,11,8)),10.);
#elif CHAR==2
  U(r,torno(p,762.,808.,68.,.86,10.),3.);
  U(r,cone(p,vec3(0,2212.-800.,62),vec3(0,2212.-870.,95),4.,4.),5.); U(r,cone(p,vec3(0,2212.-870.,97),vec3(0,2212.-1158.,114),3.5,3.5),5.);
  { vec2 b_=p.xy-vec2(78,2212.-905.); U(r,chapa(max(abs(b_.x)-22.,abs(b_.y)-12.+max(0.,8.-abs(b_.x))),p.z-zf,7.),15.); }
#elif CHAR==6
#else
  { vec2 b_=p.xy-P(BADGE_X,BADGE_Y);
    float ch=max(max(abs(b_.x)-23.,b_.y-(13.-max(0.,12.-abs(b_.x))*.9)), -b_.y-(8.+max(0.,23.-abs(b_.x))*.35));
    U(r,chapa(ch,p.z-zf,7.),15.); }
#endif
  return r;}

vec2 cabeca(vec3 p,vec2 r){
  vec3 m=vec3(abs(p.x),p.y,p.z);
  float face=ell(p-V(828.,575.,0.),vec3(167,158,150));
  face=smin(face,ell(p-V(828.,632.,8.),vec3(140,117,136)),40.);
  face=smin(face,ell(p-V(828.,606.,152.),vec3(15,13,16)),7.);
  float orelha=ell(m-V(1014.,598.,40.),vec3(35,49,24));
  orelha=max(orelha,-ell(m-V(1018.,598.,68.),vec3(18,29,17)));
  face=smin(face,orelha,9.); U(r,face,1.);
  /* olhos (piscam), cílios, sobrancelhas, boca */
  U(r,ell(m-V(904.,590.,140.),vec3(15,max(2.5,18.*(1.-pisca)),13)),5.);
  U(r,cone(m,V(913.,576.+pisca*16.,151.),V(927.,566.+pisca*22.,148.),3.4,1.6),5.);
  float so=min(cone(m,V(878.,525.,153.),V(894.,517.,156.),5.,6.5),min(cone(m,V(894.,517.,156.),V(914.,515.,154.),6.5,6.5),cone(m,V(914.,515.,154.),V(934.,524.,146.),6.5,4.)));
  U(r,so,6.);
  float bo=1e5; vec3 ant=V(798.,642.,141.);
  for(int i=1;i<=6;i++){float u=float(i)/6.;vec3 at=V(798.+u*62.,642.+sin(u*3.1416)*11.,143.+sin(u*3.1416)*6.);bo=min(bo,cone(p,ant,at,3.3,3.3));ant=at;}
  U(r,bo,11.);
#if CHAR==1 || CHAR==3 || CHAR==5
  vec3 g=m-V(905.,581.,174.);
  float aro=length(vec2(length(g.xy)-50.,g.z+g.x*g.x*.002))-5.6;
  aro=min(aro,cone(m,V(828.,575.,178.),V(858.,567.,176.),5.5,5.5));
  aro=min(aro,cone(m,V(955.,568.,168.),V(992.,556.,110.),5.,5.));
  aro=min(aro,cone(m,V(992.,556.,110.),V(1014.,566.,5.),5.,4.5));
  U(r,aro,12.);
#endif
  vec2 ab=(p.xy-P(828.,610.))/vec2(168.,168.);
  float abre=max((length(ab)-1.)*150.,-p.z-20.);
  vec3 e_=p; e_.x=-abs(p.x);
#if CHAR==0
  /* coque e topete enrolado */
  float cal=ell(p-V(828.,505.,-20.),vec3(188,150,170)); cal=max(cal,-abre);
  cal=smin(cal,ell(p-V(828.,560.,-75.),vec3(178,130,90)),30.);
  cal=smin(cal,ell(p-V(828.,345.,-30.),vec3(86,74,84)),14.);
  cal=min(cal,mecha(p,V(690.,440.,110.),V(770.,392.,168.),V(892.,425.,165.),42.,46.,30.));
  cal=min(cal,mecha(p,V(965.,440.,110.),V(930.,405.,165.),V(870.,430.,168.),36.,40.,26.));
  cal=min(cal,mecha(p,V(892.,420.,162.),V(862.,478.,165.),V(800.,520.,150.),26.,17.,5.));
  cal=min(cal,mecha(p,V(780.,330.,30.),V(850.,300.,45.),V(878.,365.,40.),22.,24.,16.));
  float fios=sin(atan(p.x,p.z+30.)*26.+p.y*.02)*.4;
#elif CHAR==1
  float cal=ell(p-V(826.,494.,-24.),vec3(190,160,176)); cal=max(cal,-abre);
  cal=smin(cal,ell(p-V(826.,590.,-85.),vec3(182,200,92)),40.);
  vec3 pf=vec3(p.x,p.y,(p.z-130.)*1.35+130.);
  float f=mecha(pf,V(850.,370.,112.),V(735.,415.,150.),V(670.,525.,128.),48.,44.,6.);
  f=smin(f,mecha(pf,V(862.,368.,118.),V(778.,420.,162.),V(724.,496.,152.),48.,42.,6.),6.);
  f=smin(f,mecha(pf,V(872.,366.,122.),V(826.,418.,165.),V(783.,490.,160.),46.,40.,6.),6.);
  f=smin(f,mecha(pf,V(882.,368.,122.),V(872.,422.,165.),V(842.,488.,162.),42.,38.,6.),6.);
  f=smin(f,mecha(pf,V(895.,375.,115.),V(948.,425.,146.),V(988.,522.,116.),46.,38.,6.),6.);
  f=smin(f,mecha(pf,V(905.,372.,92.),V(978.,425.,100.),V(1000.,500.,82.),44.,34.,7.),6.);
  cal=smin(cal,f/1.35,5.);
  for(int s=0;s<2;s++){ vec3 q=p; if(s==1) q.x=1.-p.x;
    float w=mecha(q,V(690.,455.,20.),V(668.,560.,-6.),V(678.,645.,2.),42.,40.,36.);
    w=smin(w,mecha(q,V(678.,645.,2.),V(635.,725.,30.),V(658.,790.,40.),36.,42.,23.),18.);
    w=smin(w,mecha(q,V(668.,480.,-50.),V(650.,630.,-40.),V(648.,722.,-8.),40.,40.,30.),16.);
    w=smin(w,mecha(q,V(668.,690.,-18.),V(702.,745.,-6.),V(694.,798.,14.),36.,38.,21.),16.);
    w=smin(w,mecha(q,V(712.,600.,-55.),V(722.,700.,-40.),V(742.,788.,-22.),42.,40.,24.),18.);
    cal=smin(cal,w,16.);}
  float fios=sin(p.x*.34+sin(p.y*.022)*3.)*.34+sin(atan(p.x+20.,p.z+30.)*50.+p.y*.008)*.22;
  { vec3 l=(p-V(976.,390.,182.))/1.08; float c=cos(-.62),sn=sin(-.62); l.xy=mat2(c,sn,-sn,c)*l.xy;
    vec3 la=vec3(abs(l.x),l.y,l.z); float u=clamp((la.x-8.)/62.,0.,1.);
    float asa=rbox(la-vec3(40,0,0),vec3(38,mix(16.,38.,u),17),15.)*.8; asa=max(asa,-ell(la-vec3(48,0,19),vec3(22,10,13)));
    U(r,min(asa,rbox(l,vec3(14,17,21),11.))*1.08,18.); }
#elif CHAR==2
  /* black power em cachinhos */
  vec3 cc=p-V(828.,468.,-45.); vec3 R_=vec3(245,212,178);
  float cal=ell(cc,R_+40.);
  if(cal<18.){ cal=ell(cc,R_-6.); vec3 base=floor(cc/58.);
    for(int i=0;i<8;i++){ vec3 c_=(base+vec3(i&1,(i>>1)&1,(i>>2)&1))*58.; vec3 pr=c_/max(length(c_/R_),.001); cal=min(cal,length(cc-pr)-37.); } }
  cal=max(cal,-max((length((p.xy-P(828.,625.))/vec2(178.,190.))-1.)*160.,-p.z-10.));
  for(int k=0;k<7;k++){float a_=(float(k)-3.)*.27; cal=min(cal,length(p-V(828.+sin(a_)*150.,470.-cos(a_)*22.+abs(a_)*35.,140.-a_*a_*55.))-29.);}
  float fios=0.;
  { vec3 q=p-V(828.,555.,0.); float aro_=length(vec2(length(q.xy*vec2(1.,.94))-180.,q.z-118.-max(0.,q.y)*.30))-12.; U(r,max(aro_,-q.y-10.),14.); }
#elif CHAR==3
  /* chanel reto */
  float cal=ell(p-V(828.,500.,-20.),vec3(205,155,180)); cal=max(cal,-abre);
  cal=smin(cal,ell(p-V(828.,590.,-80.),vec3(205,190,105)),30.);
  vec3 ml=vec3(abs(p.x),p.y,p.z);
  cal=smin(cal,mecha(ml,V(985.,470.,40.),V(1020.,620.,30.),V(975.,742.,55.),52.,48.,16.),18.);
  cal=smin(cal,mecha(ml,V(975.,500.,-40.),V(1005.,640.,-45.),V(950.,738.,-20.),55.,52.,28.),18.);
  vec3 fr=p-V(828.,448.,132.); float franja=rbox(vec3(fr.x,fr.y,fr.z+fr.x*fr.x*.0021),vec3(160,66,28),26.);
  franja=max(franja,-(abs(abs(fr.x+2.)-56.)-3.)-max(0.,fr.y+10.)*.3);
  cal=smin(cal,franja*.8,22.);
  float fios=sin(atan(p.x,p.z+20.)*60.)*.25;
#elif CHAR==4
  /* repartido ao meio, ondulado */
  float cal=ell(p-V(828.,498.,-24.),vec3(192,165,176)); cal=max(cal,-abre);
  cal=max(cal,-max(abs(p.x)-3.+(p.y-(2212.-420.))*-.05,-(p.y-(2212.-455.))));
  cal=smin(cal,ell(p-V(828.,590.,-85.),vec3(185,200,92)),40.);
  vec3 ml=vec3(abs(p.x),p.y,p.z);
  cal=smin(cal,mecha(ml,V(845.,372.,120.),V(935.,418.,150.),V(990.,525.,100.),34.,46.,24.),10.);
  cal=smin(cal,mecha(ml,V(975.,470.,40.),V(1012.,600.,0.),V(988.,680.,5.),44.,42.,36.),16.);
  cal=smin(cal,mecha(ml,V(988.,680.,5.),V(1025.,745.,25.),V(985.,800.,35.),36.,46.,22.),18.);
  cal=smin(cal,mecha(ml,V(955.,620.,-60.),V(950.,720.,-45.),V(915.,800.,-20.),48.,46.,24.),18.);
  float fios=sin(p.x*.34+sin(p.y*.022)*3.)*.34;
#elif CHAR==5
  /* curto ruivo com topete e presilha */
  float cal=ell(p-V(828.,505.,-20.),vec3(190,170,176)); cal=max(cal,-abre);
  cal=smin(cal,ell(p-V(828.,590.,-70.),vec3(180,140,95)),28.);
  cal=min(cal,mecha(p,V(695.,438.,125.),V(790.,390.,175.),V(882.,405.,168.),44.,40.,18.));
  cal=min(cal,mecha(p,V(915.,425.,165.),V(955.,420.,165.),V(990.,465.,130.),34.,36.,20.));
  cal=smin(cal,mecha(p,V(900.,440.,150.),V(790.,480.,168.),V(715.,500.,148.),30.,28.,10.),9.);
  cal=smin(cal,mecha(p,V(875.,450.,155.),V(905.,488.,165.),V(935.,505.,150.),26.,18.,8.),9.);
  float fios=0.;
  { vec3 q=p-V(978.,455.,176.); float c=cos(.45),sn=sin(.45); q.xy=mat2(c,sn,-sn,c)*q.xy; float cl=rbox(q,vec3(17,42,9),9.); cl=max(cl,-rbox(q,vec3(6,27,20),5.)); U(r,cl,10.); }
#elif CHAR==6
  /* preso no alto com faixa rosa */
  float cal=ell(p-V(828.,505.,-20.),vec3(186,150,170)); cal=max(cal,-abre);
  cal=smin(cal,ell(p-V(828.,570.,-75.),vec3(176,128,88)),28.);
  cal=smin(cal,ell(p-V(828.,352.,-55.),vec3(70,48,68)),12.);
  cal=min(cal,mecha(p,V(690.,440.,120.),V(730.,400.,165.),V(790.,405.,168.),24.,30.,14.));
  cal=min(cal,mecha(p,V(700.,500.,140.),V(790.,470.,172.),V(915.,498.,160.),22.,34.,16.));
  cal=min(cal,mecha(p,V(890.,500.,158.),V(945.,485.,160.),V(990.,535.,115.),24.,30.,10.));
  cal=min(cal,mecha(p,V(900.,455.,175.),V(960.,460.,160.),V(985.,420.,140.),20.,24.,8.));
  float fios=0.;
  { float fx=max(ell(p-V(828.,505.,-20.),vec3(196,162,186)),abs(p.y-(2212.-437.)+p.x*p.x*.0012-p.z*.06)-17.); U(r,fx,14.); }
  U(r,ell(p-V(828.,322.,-55.),vec3(42,16,42)),14.);
#endif
  U(r,cal*.85-fios*.6,2.);
  return r;}

vec2 mapa(vec3 p){
  vec2 r=vec2(1e5,0.);
  vec3 pc=p-salto; float y0=pc.y; pc.y-=folego*smoothstep(2212.-1190.,2212.-900.,y0);
  r=corpo(pc,r);
  vec3 pes=p; /* pés ficam no chão */
  vec3 pescoco=vec3(0,2212.-775.,0)+salto+vec3(0,folego,0);
  vec3 ph=cab_r*(p-pescoco)+vec3(0,2212.-775.,0);
  U(r,cone(ph,vec3(0,2212.-715.,-6),vec3(0,2212.-815.,-4),48.,52.),1.);
  float hc=(2212.-860.)-ph.y;
  if(hc<40.) r=cabeca(ph,r); else U(r,hc-20.,0.);
  if(livro>.5){ vec3 q=p-livro_p; q.yz=mat2(.87,.5,-.5,.87)*q.yz;
    U(r,rbox(q,vec3(125,82,13),8.),16.); U(r,rbox(vec3(abs(q.x)-60.,q.y,q.z-14.),vec3(54,70,7),5.),10.); }
  return r;}

vec3 cor(float m,vec3 p){
  if(m==1.){vec3 c=PELE; vec3 ph=cab_r*(p-salto-vec3(0,2212.-775.,0))+vec3(0,2212.-775.,0);
    for(int s=-1;s<=1;s+=2){float d=length((ph.xy-vec2(float(s)*100.,2212.-650.))/vec2(48.,34.));c=mix(c,PELE*vec3(.98,.70,.70),.55*smoothstep(1.2,0.,d)*step(0.,ph.z));} return c;}
  if(m==2.){float f1=sin(p.x*.34+sin(p.y*.022)*3.)*.5+.5;return CABELO*(.955+.07*f1);}
  if(m==3.) return BLUSA;
  if(m==19.) return BLUSA*(.89+.05*sin(atan(p.z,p.x)*90.));
  if(m==9.) return PUNHO*(.93+.07*sin(atan(p.z,p.x)*70.));
  if(m==4.) return BAIXO*(.985+.015*sin(p.x*1.3));
  if(m==13.) return BAIXO;
  if(m==5.) return vec3(.07,.06,.06);
  if(m==6.) return SOBR;
  if(m==7.) return SAPATO;
  if(m==8.) return SOLAC;
  if(m==10.) return vec3(.95,.94,.92);
  if(m==11.) return PELE*vec3(.84,.57,.55);
  if(m==12.) return ARO;
  if(m==14.) return ENFEITE;
  if(m==15.) return SELO;
  if(m==16.) return vec3(.43,.07,.13);
  if(m==17.) return vec3(.8);
  if(m==18.) return vec3(.775,.205,.215);
  return vec3(.9);}
vec3 normal(vec3 p){const vec2 k=vec2(1,-1);const float h=1.4;
  return normalize(k.xyy*mapa(p+k.xyy*h).x+k.yyx*mapa(p+k.yyx*h).x+k.yxy*mapa(p+k.yxy*h).x+k.xxx*mapa(p+k.xxx*h).x);}
float sombra(vec3 p,vec3 l){float s=1.,t=14.+9.*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))));for(int i=0;i<56;i++){float d=mapa(p+l*t).x;s=min(s,3.6*d/t);t+=clamp(d,6.,30.);if(s<.02||t>700.)break;}return clamp(s,0.,1.);}
float oclusao(vec3 p,vec3 n){float o=0.,w=1.;for(int i=1;i<=5;i++){float h=float(i)*9.;o+=w*max(0.,h-mapa(p+n*h).x*1.15);w*=.7;}return clamp(1.-o*.018,0.,1.);}
vec4 cena(vec2 f){
  vec2 q=janela.xy+vec2(f.x/res.x*janela.z,(res.y-f.y)/res.y*janela.w);
  vec3 ro=vec3(q.x-828.,2212.-q.y,0.);
  float ca=cos(ang),sa=sin(ang); vec3 rd=vec3(-sa,0,-ca);
  vec3 o=vec3(ro.x*ca,ro.y,-ro.x*sa)-rd*900.;
  float t=300.; vec2 h=vec2(0); bool achou=false;
  for(int i=0;i<220;i++){h=mapa(o+rd*t);if(h.x<.25){achou=true;break;}t+=h.x*.8;if(t>1500.)break;}
  if(!achou||h.y==0.) return vec4(0);
  vec3 p=o+rd*t,n=normal(p);
  vec3 frente=-rd, lado=vec3(ca,0,-sa);
  vec3 l=normalize(frente*.95+vec3(0,.55,0)-lado*.40);
  float dif=clamp(dot(n,l)*.75+.25,0.,1.), sh=sombra(p+n*7.,l), ao=oclusao(p,n); if(h.y==1.) ao=mix(1.,ao,.45);
  vec3 c=cor(h.y,p);
  vec3 luz=vec3(1.0,.96,.92)*.64*dif*mix(h.y==1.?.80:.68,1.,sh) + mix(vec3(.40,.34,.32),vec3(.50,.52,.57),n.y*.5+.5)*.98*(.48+.52*ao);
  luz+=vec3(.20,.19,.21)*max(0.,dot(n,normalize(frente*.5+lado*.8)))*ao;
  vec3 res_=c*luz;
  float bril=h.y==7.?.14:h.y==5.?.75:(h.y==12.||h.y==18.||h.y==2.?.10:.03);
  res_+=bril*pow(max(0.,dot(n,normalize(l+frente))),h.y==5.?60.:18.);
  res_+=.07*pow(1.-max(0.,dot(n,frente)),3.)*ao;
  return vec4(clamp(res_,0.,1.),1);}
void main(){ vec4 c=vec4(0);
  for(int i=0;i<2;i++)for(int j=0;j<2;j++) c+=cena(gl_FragCoord.xy+(vec2(i,j)+.5)/2.-.5);
  O=c/4.; }
