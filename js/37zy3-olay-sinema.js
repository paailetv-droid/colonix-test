/* ColoniX — Olay sineması (kullanıcı isteği): fırtına ve deprem kahramanın GÖZÜNDEN izlenir.
   kum, gece, asit: evin camının önünden; önce oda ve cam görünür, sonra kamera cama yaklaşır ve görüntü tam ekrana genişler.
   deprem: arazide, kaskın vizöründen; yer yarılır, yapılar sallanır, telefon titrer.
   Görüntü WebGL ile çizilir (gökyüzü, dağ, zemin, toz duvarı, buz, damla: hepsi hesapla üretilir, hazır video/dosya yok). Yapılar kolonideki çizimlerdir (js/25 __kolYapi), oyuncunun kendi yapıları ve hazırlığı görünür.
   olSinema(id, { yapilar: [{t, koru, hasar}], koruCiz, bitti }) → true; WebGL yoksa false döner ve js/37zy2 eski 2B fırtınayı oynatır. Çözünürlük cihaz hızına göre kendini ayarlar.
   Test: tests/olay_sinema.js (an vererek: __olSin.git(ms)) */
(function () {
  'use strict';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), yum = u => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, ara = (u, a, b) => yum((u - a) / (b - a)), t = (a, b) => (window.dilAl && dilAl() === 'en' ? b : a), G = id => document.getElementById(id);
  const NO = { kum: 0, gece: 1, asit: 2, deprem: 3 }, SURE = { kum: 23000, gece: 23000, asit: 23000, deprem: 19000 }, KIR = { kum: 13000, gece: 13500, asit: 13500, deprem: 7600 };
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 R,S;uniform float T,I,G,A,D,W,K,L,RL,C;uniform sampler2D P,N;
#define sat(x) clamp(x,0.,1.)
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/256.).r;}
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float fb3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s/.875;}
vec3 scene(vec2 p){
  float y=p.y-.03,gece=I==1.?G:0.,asit=I==2.?G:0.;
  vec2 gp=vec2(.12,.25-.30*gece);
  vec3 ust=vec3(.20,.10,.13),alt=vec3(.86,.50,.30);
  ust=mix(ust,vec3(.004,.010,.035),gece);alt=mix(alt,vec3(.030,.065,.15),gece);
  ust=mix(ust,vec3(.035,.050,.018),asit);alt=mix(alt,vec3(.24,.29,.08),asit);
  if(I==0.){ust=mix(ust,vec3(.24,.12,.07),G*.7);alt=mix(alt,vec3(.62,.34,.17),G*.6);}
  vec3 c=mix(alt,ust,pow(sat(y/.50),.62));
  float sd=length(p-gp),gun=1.-.93*max(gece,asit);
  c+=gun*(vec3(1.,.72,.45)*exp(-sd*9.)*.55+vec3(1.,.86,.66)*smoothstep(.030,.026,sd)*1.6);
  if(y>0.){
    vec2 q=p-vec2(-.11,.33);float r=length(q);                             // halkalı gezegen
    float gz=smoothstep(.075,.073,r);vec3 n=vec3(q/.075,sqrt(max(0.,1.-dot(q,q)/.005625)));
    float is=sat(dot(n,normalize(vec3(.7,-.2,.55))));vec3 gc=mix(vec3(.50,.34,.26),vec3(.78,.62,.48),n2(vec2(q.y*90.+q.x*12.,3.)))*(.06+is*.75);
    float vis=(1.-asit)*(1.-.75*(I==0.?G:0.));c=mix(c,mix(c,gc,.78),gz*vis);
    vec2 hq=mat2(.94,.34,-.34,.94)*q;hq.y*=4.2;float hr=length(hq),hl=smoothstep(.105,.110,hr)*smoothstep(.150,.144,hr)*(.55+.45*n2(vec2(hr*400.,1.)));
    if(hq.y>0.)hl*=1.-gz;c=mix(c,vec3(.80,.64,.50)*(.35+.4*gun),hl*.6*vis);
    if(gece>0.){vec2 st=floor(p*170.);vec2 h=h2(st);vec2 f=fract(p*170.)-.5-(h-.5)*.6;float s=step(.965,h.x)*smoothstep(.20,.0,length(f))*(.5+.5*sin(T*2.+h.y*40.));c+=s*gece*(1.-gz)*vec3(.8,.9,1.)*.9;
      float ax=p.x*2.6+fb3(vec2(p.x*2.+T*.05,T*.04))*1.3,au=pow(sat(1.-abs(fract(ax)-.5)*2.6),2.)*smoothstep(.10,.24,y)*smoothstep(.62,.26,y)*(.4+.6*n2(vec2(p.x*38.+T*.7,y*3.)));c+=gece*au*mix(vec3(.05,.55,.36),vec3(.16,.22,.65),sat(y*2.4-.35))*.55;}
    float bw=I==2.?1.:.45;vec2 cp=vec2(p.x*2.2+T*.016,y*(I==2.?5.:9.)-T*.004);float w=fb3(cp*1.3+T*.03),cb=fbm(cp+w*1.5);
    float cm=smoothstep(I==2.?.62-.40*G:.56,I==2.?.80-.30*G:.86,cb)*bw*(1.-gece*.8);
    vec3 cc=I==2.?mix(vec3(.018,.026,.010),vec3(.25,.30,.10),pow(sat(fbm(cp*1.7-w)*1.25),2.2)):mix(alt,vec3(.95,.70,.55),.4);
    cc+=L*vec3(.62,.75,.42)*pow(cb,1.5)*1.6;c=mix(c,cc,cm);
  }
  /* dağlar */
  float px=p.x;
  float r1=.030+.115*fb3(vec2(px*4.5+3.,7.))+.012*n2(vec2(px*60.,2.));
  float r2=.004+.085*fb3(vec2(px*7.+11.,3.))+.008*n2(vec2(px*90.,5.));
  vec3 isk=mix(mix(vec3(1.,.72,.52),vec3(.22,.34,.62),gece),vec3(.46,.52,.24),asit)+L*vec3(.5,.62,.32);
  if(y<r1&&y>-.01){float a=fbm(vec2(px*22.,y*34.)),b=fbm(vec2(px*22.+.5,y*34.+.4));vec3 k=vec3(.36,.19,.14)*max(.12,.62+2.6*(a-b))*isk;c=mix(k,alt,.52-.30*gece);c=mix(c,c*1.7,gece*.35*smoothstep(.4,.7,a));}
  if(y<r2&&y>-.01){float a=fbm(vec2(px*34.+9.,y*46.)),b=fbm(vec2(px*34.+9.6,y*46.+.5));vec3 k=vec3(.30,.135,.090)*max(.10,.62+3.0*(a-b))*isk;c=mix(k,alt,.24-.12*gece);}
  /* zemin */
  if(y<0.){
    float z=.10/(-y+.0025);vec2 g=vec2(p.x*z*20.,z*20.);float uz=exp(-z*.42);
    vec2 gd=g*3.1;float ud=exp(-z*1.25),a=fbm(g*.9),b=fbm(g*.9+vec2(.16,.09)),d1=fbm(gd),d2=fbm(gd+vec2(.22,.12)),l=(a-b)*3.4*uz+(d1-d2)*4.6*ud;a=mix(a,d1,.38*ud);
    float dal=sin(g.y*3.2+a*7.+n2(g*.5)*5.)*.5+.5;
    vec3 k=mix(vec3(.30,.125,.070),vec3(.52,.25,.145),a);k*=max(.30,.74+l+.10*dal*uz);
    vec2 rg=g*1.75,ri=floor(rg);vec2 rh=h2(ri);vec2 rf=fract(rg)-.5-(rh-.5)*.45;rf.y*=1.5;rf+=(n2(g*9.)-.5)*.16*ud;float rr=(.07+.17*rh.x)*step(.66,rh.y),rl=length(rf);
    float go=smoothstep(rr*1.7,rr*.7,length(rf-vec2(-.07,-.05)))*step(.01,rr);k*=1.-.6*go*ud;
    float ro=smoothstep(rr,rr*.86,rl)*step(.01,rr);k=mix(k,vec3(.27,.145,.110)*(.55+1.5*sat(.45+dot(rf/max(rr,.01),vec2(.55,.62))))*(.6+.8*fb3(g*16.)),ro*sat(ud*1.3));
    if(gece>0.){float fr=smoothstep(0.,.24,gece*1.15-fbm(g*.7+4.))*(.55+.45*n2(g*9.));k=mix(k,vec3(1.05,1.18,1.32)*(.55+l*.7),fr*.72);k+=fr*uz*step(.985,h2(floor(g*26.)).x)*(.6+.6*sin(T*3.+g.x*9.));}
    if(asit>0.){float su=smoothstep(.50,.36,a)*asit;k=mix(k,k*.42+alt*.55*(.5+.5*n2(vec2(g.x*3.,g.y*3.-T*4.))),su*.75);k*=1.-.32*asit;}
    if(I==3.){
      /* deprem yarıkları: ana yarık kameraya doğru açılır, yan çatlaklar ona bağlanır */
      float yol=.55+2.0*(fb3(vec2(g.y*.42,9.))-.5)+.9*(n2(vec2(g.y*1.7,4.))-.5)+.30*(n2(vec2(g.y*7.,8.))-.5);float il=smoothstep(0.,.35,C*1.35-sat(z*.10));
      float en=(.10+.30*n2(vec2(g.y*.9,2.)))*il,dx=g.x-yol,ad=abs(dx)-en;
      vec2 vg=g*.62+(n2(g*2.)-.5)*.5,vi=floor(vg),vf=fract(vg);float m1=9.,m2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j));float q=length(o+h2(vi+o)-vf);if(q<m1){m2=m1;m1=q;}else if(q<m2)m2=q;}
      float ince=smoothstep(.055*C,.0,m2-m1)*smoothstep(.2,.75,C)*smoothstep(2.6,.2,abs(dx))*uz;k=mix(k,vec3(.035,.014,.010),ince*.85);
      k*=1.+.75*smoothstep(.16,.0,abs(ad-.05))*il*uz;
      float ic=smoothstep(.02,-.03,ad)*step(.004,en);float der=sat((en-abs(dx))/max(en,.01));vec3 yk=mix(vec3(.20,.075,.042)*(.4+.9*n2(vec2(g.y*8.,dx*6.))),vec3(.006,.003,.003),smoothstep(0.,.42,der));if(dx<0.)yk*=1.9;k=mix(k,yk,ic);
    }
    k*=mix(vec3(1.),isk*1.02,.85);c=mix(k,alt,.62*(1.-exp(-z*.09)));
  }
  /* yapılar */
  vec2 pu=vec2(p.x*R.y/R.x,p.y)*.84+.5;vec4 pl=texture2D(P,pu);
  if(pl.a>.003){vec3 k=pl.rgb/pl.a;k=k*k*1.02;float doku=.86+.28*fb3(p*70.);k*=doku*mix(vec3(1.),isk*1.05,.62);
    if(gece>0.){float fr=smoothstep(.1,.5,gece-.7*fb3(p*34.));k=mix(k,vec3(.46,.60,.78)*(.35+dot(k,vec3(.5))),fr*.42);}
    k*=1.-.35*asit;c=mix(c,mix(k,alt,I==0.?.10+.12*G:.07),pl.a);}
  /* KUM: yaklaşan toz duvarı, sonra içinde kalış */
  if(I==0.){
    vec2 q=vec2(p.x*2.7,y*2.7-T*.05);float w1=fbm(q*1.5+vec2(T*.10,-T*.16)),w2=fbm(q*2.6+w1*2.1+vec2(-T*.13,-T*.10)),w3=fbm(q*2.6+w1*2.1+vec2(-T*.13+.20,-T*.10+.26));
    float bo=A*.16+A*A*A*1.15,hh=bo*(.70+.62*fb3(vec2(p.x*3.6-T*.03,2.)))+(w2-.5)*(.05+.13*A);
    float m=smoothstep(.022,-.040,y-hh)*smoothstep(-.02-.55*A*A,.0-.5*A*A,y)*step(.001,A);
    float isl=sat(.44+(w2-w3)*4.2+(w1-.45)*.9),yk=sat(y/max(bo,.02));
    vec3 k=mix(vec3(.185,.082,.038),vec3(.88,.50,.25),pow(isl,1.35))*(.50+.60*yk);
    c=mix(c,k,m*sat(D*1.6)*.985*(1.-pl.a*(1.-.55*smoothstep(.6,1.,A))));
    float ic=smoothstep(.72,1.,A)*D;
    float a1=fbm(vec2(p.x*1.7-T*1.35,p.y*4.6+.35*sin(T*.7+p.x*4.))),a2=fbm(vec2(p.x*3.4-T*2.7,p.y*9.+a1*1.8));
    vec3 ick=mix(vec3(.26,.115,.048),vec3(.84,.49,.245),sat(a1*.95+a2*.50-.18));
    c=mix(c,ick,ic*sat(.30+.92*a1-.10*a2)*(1.-pl.a*.42*smoothstep(.72,.30,a1)));
    float ip=0.;for(int i=0;i<3;i++){float f=float(i);vec2 r=vec2(p.x*(5.+f*3.)-T*(11.+f*6.)+f*9.,(p.y+.05*sin(T*1.3+p.x*3.))*(230.-f*50.)+f*31.);ip+=pow(n2(r),14.)*(1.-.2*f);}
    c+=vec3(1.,.70,.42)*ip*(ic*.62+.20*G);
  }
  /* GECE: yer sisi ve buz kristalleri */
  if(I==1.){float s=fbm(vec2(p.x*3.-T*.12,y*9.+T*.02)+fb3(p*4.+T*.07));c=mix(c,vec3(.17,.27,.44),G*smoothstep(.15,-.05,y)*smoothstep(-.52,-.05,y)*s*.95);
    for(int i=0;i<3;i++){float f=float(i),o=34.-f*10.;vec2 q=p*o+vec2(T*(.5+f*.5)+sin(T*.6+f)*.8,T*(1.3+f*1.1));vec2 h=h2(floor(q)+f*17.);vec2 e=fract(q)-.5-(h-.5)*.7;float r=length(e);c+=G*step(.62,h.x)*smoothstep(.075+.02*f,.0,r)*(.35+.65*abs(sin(T*3.*h.y+h.x*30.)))*vec3(.72,.86,1.)*(.55+.2*f);}}
  /* ASİT: yağmur perdeleri, yerden buhar */
  if(I==2.){
    float b1=fbm(vec2(p.x*4.+T*.10,y*4.-T*.45)+fb3(p*6.-T*.2));c=mix(c,vec3(.44,.52,.22),G*smoothstep(.10,-.10,y)*pow(b1,1.7)*1.15);
    c=mix(c,vec3(.17,.21,.075),G*.30);
    for(int i=0;i<4;i++){float f=float(i),o=(78.-f*17.);vec2 q=vec2((p.x+p.y*(.05+.012*f))*o,p.y*(2.6-f*.42));float id=floor(q.x),h=h1(id+f*51.);q.y+=T*(3.4+f*.55)*(.85+.3*h)+h*13.;float hy=h1(id*1.7+floor(q.y)*7.3);float fx=abs(fract(q.x)-.5),fy=fract(q.y);
      float s=smoothstep(.16,.0,fx)*smoothstep(.0,.06,fy)*smoothstep(.10+.34*hy,.02,fy)*step(.42,hy);c+=G*s*vec3(.60,.78,.28)*(.13+.085*f)*(1.+2.*L);}
    if(y<0.){float z=.10/(-y+.0025);vec2 g=vec2(p.x*z*20.,z*20.)*1.5;vec2 i=floor(g),h=h2(i);float o=fract(T*1.6+h.x*9.);vec2 e=(fract(g)-.5-(h-.5)*.5)*vec2(1.,1.7);float r=length(e);c+=G*smoothstep(.05,.0,abs(r-.34*o))*(1.-o)*exp(-z*.6)*vec3(.62,.76,.34)*.42;}
    c+=L*vec3(.20,.26,.10);
  }
  /* DEPREM: yerden kalkan toz */
  if(I==3.){float w=fb3(p*3.5+T*.12),k=fbm(vec2(p.x*3.4+T*.10,y*4.2-T*.30)+w*1.4),bo=.05+.26*G;c=mix(c,mix(vec3(.30,.145,.085),vec3(.86,.54,.35),sat(k*1.5-.25)),D*smoothstep(bo,-.03,y+(k-.5)*.20)*smoothstep(-.52,-.12,y)*sat(k*1.75-.30)*.88);
    for(int i=0;i<2;i++){float f=float(i),o=26.-f*11.;vec2 q=p*o+vec2(sin(T+f)*.4,T*(f+.7)*2.4);vec2 h=h2(floor(q)+f*23.);vec2 e=fract(q)-.5-(h-.5)*.6;c=mix(c,vec3(.13,.060,.040),G*step(.86,h.x)*smoothstep(.13,.07,length(e*vec2(1.,.8))+.05*n2(q*6.)));}}
  return c;
}
float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
  vec2 p0=(gl_FragCoord.xy-.5*R)/R.y,p=p0;float cs=cos(RL),sn=sin(RL);p=mat2(cs,sn,-sn,cs)*p+S;
  vec2 w=mix(vec2(.150,.205),vec2(.300,.700),W);float dc=I==3.?-1.:rb(p,w,mix(.045,.09,W));
  vec2 sp=p/mix(1.18,1.,W);vec3 c=vec3(0.);float buz=0.;vec2 kr=vec2(0.);float par=0.;
  if(dc<.004){
    if(I==1.){float e=max(abs(p.x)/min(w.x,.5*R.x/R.y+.01),abs(p.y)/min(w.y,.51));float d1=fbm(p*9.+3.),d2=fbm(p*21.+d1*5.);buz=smoothstep(.0,.34,G*.92-(1.06-e)*1.62-d1*.42+.12);float dn=abs(fract(d2*5.+d1*3.)-.5)*2.;par=pow(dn,3.);kr=(vec2(d1,d2)-.48)*.10*buz;}
    if(I==2.&&G>0.){for(int i=0;i<3;i++){float f=float(i),o=i==0?7.:i==1?13.:25.;vec2 q=p*o;float sut=floor(q.x);if(i<2)q.y+=T*(.10+.32*h1(sut+f*9.))*(1.+.7*sin(T*.8+h1(sut)*20.));vec2 id=vec2(sut,floor(q.y)),h=h2(id+f*37.);vec2 e=fract(q)-.5-(h-.5)*.55;e.y*=.80;float r=(.07+.14*h.y*h.y)*step(1.-.62*G,h.x),l=length(e);if(r>0.&&l<r){float s=l/r;kr-=e/o*(1.25+.75*s);par+=smoothstep(.80,1.,s)*-.13+smoothstep(.30,.0,length(e/r-vec2(-.35,.42)))*.9;}
        if(i<2&&r>0.){float iz=smoothstep(r*.55,.0,abs(e.x))*step(0.,e.y)*smoothstep(.55,.05,e.y);kr.x-=e.x*.05*iz;}}}
    c=scene(sp+kr);
    if(I==1.)c=mix(c,vec3(.52,.68,.88)*(.40+.55*par)+c*.30,buz*(.52+.40*par));
    if(I==2.)c+=par*vec3(.34,.42,.20);
    if(I==0.){float kk=fbm(p*46.),kn=length(p*vec2(1.7,.95));c=mix(c,vec3(.46,.25,.12),smoothstep(.40,.80,kk*.8+kn*.45)*G*.55);}
    if(I!=3.){float ic=(1.-W)*.55+.10;c+=vec3(1.,.62,.28)*ic*.16*exp(-14.*length((p-vec2(-.07,.10))*vec2(1.,.75)));float ck=smoothstep(.012,.0,abs(p.x*.82+p.y*.57-.055-.0*T)-.018)*.030;c+=ck*(1.-buz);c*=1.-.55*smoothstep(-.030,.0,dc);}
  }
  if(I!=3.&&dc>-.004){ /* oda: metal çerçeve, civatalar, duvar panelleri; dışarının ışığı içeri vurur */
    vec3 dis=mix(vec3(.62,.36,.22),I==1.?vec3(.05,.10,.20):I==2.?vec3(.14,.18,.06)+L*.5:vec3(.34,.17,.075),G);
    float cw=.030+.012*W;vec3 m;float lam=exp(-3.4*length(p-vec2(-.20,.42)))*(.93+.07*sin(T*9.)*G);
    if(dc<cw){float q=dc/cw,by=sin(q*3.1416);vec2 e=vec2(.0015,0.);vec2 nn=normalize(vec2(rb(p+e.xy,w,.05)-dc,rb(p+e.yx,w,.05)-dc)+1e-5);float dk=.9+.2*n2(p*vec2(420.,30.));m=vec3(.20,.21,.23)*(.35+.8*by*sat(.55+dot(nn,vec2(-.4,.75))*(1.-2.*q)))*dk;m+=dis*.50*pow(1.-q,3.);
      float an=atan(p.y/w.y,p.x/w.x)*18./6.2832;vec2 bc=vec2((fract(an)-.5)*.30*w.x*2.,dc-cw*.56);float bl=length(bc);m*=1.-.6*smoothstep(.0085,.006,bl);m+=smoothstep(.0062,.0048,bl)*vec3(.30,.31,.34)*(.6+.9*sat(dot(bc,vec2(-60.,90.))));m*=smoothstep(.0,.0045,dc);}
    else{vec2 q=vec2(p.x,p.y+.02);float s1=abs(fract(q.y*3.2)-.5),s2=abs(fract(q.x*2.1+.5)-.5);float cz=smoothstep(.488,.497,s1)+smoothstep(.488,.497,s2);float dk=.80+.25*fb3(q*vec2(16.,90.))+.10*n2(q*260.);m=vec3(.235,.185,.145)*dk*(1.-.62*sat(cz));m*=.16+1.75*lam;m+=vec3(.235,.185,.145)*dis*1.5*exp(-13.*(dc-cw));m*=1.-.75*exp(-(dc-cw)*85.);}
    c=mix(c,m,smoothstep(-.001,.0016,dc));
  }
  if(I==3.){ /* kask vizörü: kenar, nefes buğusu, yansıma */
    vec2 v=vec2(p0.x/(.5*R.x/R.y),p0.y/.5);float e=pow(pow(abs(v.x),3.4)+pow(abs(v.y),4.6),.25);c*=1.-.93*smoothstep(.985,1.07,e);c+=vec3(.55,.75,.9)*.10*smoothstep(.05,.0,abs(e-.965))*(.4+.6*smoothstep(-.4,1.,v.y));
    float nf=pow(.5+.5*sin(T*2.1),2.);c=mix(c,vec3(.62,.60,.60),nf*.17*smoothstep(-.35,-1.05,v.y)*fb3(p0*9.));}
  c+=K*vec3(1.,.86,.66)*.75;
  c*=1.-.30*dot(p0,p0)*2.2;c=c*1.12;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(sat(c),vec3(.80));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);
  c+=(fract(sin(dot(gl_FragCoord.xy+T*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.035;
  gl_FragColor=vec4(c,1.);}`;

  /* ---------- yapılar (saydam katman, her karede) ---------- */
  const YER = { kum: { bahce: [.25, .555, 2.35], panel: [.70, .600, 1.55], kule: [.80, .535, 1.25], sera: [.45, .535, 1.0] } /* ev yok: evin içinden bakılıyor */, deprem: { ev: [.42, .600, 2.05], bahce: [.80, .545, 1.75], kule: [.13, .540, 1.35], panel: [.80, .625, 1.15], sera: [.62, .533, .8] } };
  function yapiCiz(s, u) {
    const x = s.x2, W = s.c2.width, H = s.c2.height, k = H / 1000, Y = YER[s.id === 'deprem' ? 'deprem' : 'kum'], Q = window.__kolYapi, pal = Q.pal(), gec = s.id === 'gece' && s.G > .4; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    const kir = u > KIR[s.id], ky = u - KIR[s.id];
    s.L.slice().sort((a, b) => (Y[a.t] || [0, 0])[1] - (Y[b.t] || [0, 0])[1]).forEach((q, i) => {
      const y = Y[q.t]; if (!y) return; const px = y[0] * W, py = y[1] * H, z = y[2] * k; x.save(); x.translate(px, py);
      if (s.id === 'deprem') { const g = s.G * (sade ? .3 : 1); x.rotate(Math.sin(u / (71 + i * 13) + i * 2) * .035 * g + (q.hasar && ky > i * 1500 ? (q.t === 'bahce' ? .13 : .045) * yum((ky - i * 1500) / 700) : 0)); x.translate(Math.sin(u / (43 + i * 7)) * 5 * k * g, Math.abs(Math.sin(u / 57 + i)) * -5 * k * g); }
      else if (s.id === 'kum' && !q.koru) x.rotate(Math.sin(u / 90 + i) * .012 * s.G); if (s.id !== 'deprem' && q.hasar && q.t === 'bahce' && ky > 0) x.rotate(.14 * yum(ky / 800)); // direk yatar
      { const g = x.createRadialGradient(0, 0, 2, 0, 0, 74 * z); g.addColorStop(0, 'rgba(20,6,3,.62)'); g.addColorStop(1, 'rgba(20,6,3,0)'); x.save(); x.translate(-10 * z, 4 * z); x.scale(1.15, .20); x.fillStyle = g; x.fillRect(-90 * z, -90 * z, 180 * z, 180 * z); x.restore(); }
      const koptu = q.hasar && ky > (s.id === 'deprem' ? i * 1500 : 0), ts = q.t !== 'bahce' ? u : koptu ? s.ts0 || (s.ts0 = s.don) : s.id === 'kum' && q.koru ? 400 : (s.don = u * (s.id === 'kum' ? 1 + 5 * s.G : 1.3));
      Q.ciz(x, q.t, 0, 0, z, gec, ts, { ...pal, yer: [146, 92, 66] }); if (q.koru && s.koruCiz) s.koruCiz(x, s.id, q.t, { x: 0, y: 0 }, z, u); if (koptu) { Q.hasar(x, 0, 0, z, u, q.t === 'bahce' ? 2 : true);
        for (let n = 0; n < 16; n++) { const h = Math.sin(n * 91.7 + Math.floor(ky / 420) * 7.3) * .5 + .5, v = (ky % 420) / 420; x.fillStyle = `rgba(255,${190 - 90 * v | 0},70,${(1 - v) * (ky < 4500 ? 1 : 0)})`; x.fillRect((h - .5) * 90 * v * z + 4 * z, (-62 - 40 * Math.sin(n) * v + 95 * v * v) * z, 2.2 * z, 2.2 * z); } }
      x.restore();
    });
  }

  /* ---------- ses: rüzgâr/yağmur/uğultu + cama vuran taneler ---------- */
  function sesKur(id, sn) {
    try {
      if (!window.KM || KM.muted || KM.hiddenOff || !KM.ctx || !KM.bus || !KM.bus.noise) return null; const c = KM.ctx, T0 = c.currentTime, ana = c.createGain(), hep = []; ana.gain.value = 1; ana.connect(c.destination);
      const kat = (tip, fr, q, ses, a, b, hiz, lf, ld) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = KM.bus.noise; s.loop = true; s.playbackRate.value = hiz || 1; f.type = tip; f.frequency.value = fr; f.Q.value = q; g.gain.setValueAtTime(.0001, T0); g.gain.linearRampToValueAtTime(ses * .25, T0 + a * .5); g.gain.linearRampToValueAtTime(ses, T0 + a); g.gain.setValueAtTime(ses, T0 + b); g.gain.linearRampToValueAtTime(.0001, T0 + sn);
        if (lf) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = lf; lg.gain.value = ld; l.connect(lg); lg.connect(f.frequency); l.start(); l.stop(T0 + sn); hep.push(l); } s.connect(f); f.connect(g); g.connect(ana); s.start(); s.stop(T0 + sn); hep.push(s); };
      if (id === 'kum') { kat('bandpass', 380, 1.6, .30, 9, 16, .8, .23, 190); kat('bandpass', 900, 5, .10, 9, 16, 1, .37, 320); kat('highpass', 4200, .6, .035, 10, 15); kat('lowpass', 95, .8, .45, 9, 16, .5); }
      else if (id === 'gece') { kat('bandpass', 620, 7, .15, 8, 17, .8, .13, 210); kat('bandpass', 1250, 9, .05, 9, 17, 1, .19, 330); kat('lowpass', 120, .8, .22, 8, 17, .5); }
      else if (id === 'asit') { kat('highpass', 2600, .5, .07, 7, 17); kat('bandpass', 1500, .7, .07, 7, 17, .9, .3, 280); kat('lowpass', 160, .7, .25, 7, 17, .5); }
      else { kat('lowpass', 62, 1.1, 1.1, 5, 11, .35, 5.5, 22); kat('lowpass', 210, .8, .40, 5.5, 11, .5, 3.1, 90); kat('bandpass', 900, .8, .05, 6, 10.5, .7, 7, 420); }
      const dar = (at, guc, fr) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), z = T0 + at; s.buffer = KM.bus.noise; s.playbackRate.value = .5; f.type = 'lowpass'; f.frequency.setValueAtTime(fr, z); f.frequency.exponentialRampToValueAtTime(60, z + .9); g.gain.setValueAtTime(.0001, z); g.gain.exponentialRampToValueAtTime(guc, z + .02); g.gain.exponentialRampToValueAtTime(.0001, z + 1.5); s.connect(f); f.connect(g); g.connect(ana); s.start(z); s.stop(z + 1.6); hep.push(s); };
      return { dar: (g, f) => dar(c.currentTime - T0 + .01, g, f), son: () => { ana.gain.setTargetAtTime(.0001, c.currentTime, .12); setTimeout(() => { hep.forEach(q => { try { q.stop(); } catch (e) { /* zaten bitti */ } }); ana.disconnect(); }, 900); } };
    } catch (e) { hataKaydi(e, 'sinema-ses'); return null; }
  }
  const titre = k => { try { muzikMotoru.titret(k); } catch (e) { hataKaydi(e, 'sinema-titret'); } };

  /* Pin'in sözleri: [ms, TR, EN]; sonuç satırı duruma göre */
  const SOZ = {
    kum: [[600, 'İçeridesin. Camdan bak.', 'You are inside. Look out the window.'], [4200, 'Kum duvarı geliyor!', 'The wall of sand is coming!'], [9300, 'Tam içindeyiz. Cama yaklaşma.', 'We are inside it. Stay back from the glass.'], [18600, 'Geçiyor…', 'It is passing…']],
    gece: [[600, 'İçeridesin. Camdan bak.', 'You are inside. Look out the window.'], [4200, 'Güneş battı. Sıcaklık düşüyor.', 'The sun is gone. Temperature is falling.'], [9300, 'Eksi 180 derece. Cam donuyor.', 'Minus 180 degrees. The glass is freezing.'], [18600, 'Sabah oluyor…', 'Morning is coming…']],
    asit: [[600, 'İçeridesin. Camdan bak.', 'You are inside. Look out the window.'], [4200, 'Asit bulutu üstümüzde.', 'The acid cloud is above us.'], [9300, 'Yağmur yeri eritiyor!', 'The rain is melting the ground!'], [18600, 'Bulut dağılıyor…', 'The cloud is breaking up…']],
    deprem: [[500, 'Açıktasın. Olduğun yerde kal.', 'You are in the open. Stay where you are.'], [3600, 'Geliyor!', 'Here it comes!'], [5600, 'Yer yarılıyor!', 'The ground is splitting!'], [13200, 'Duruyor… İyi misin, komutan?', 'It is stopping… Are you all right, commander?']]
  };
  const AD = { ev: ['Ev', 'The house'], bahce: ['Türbin', 'The turbine'], panel: ['Güneş paneli', 'The solar panel'], sera: ['Sera', 'The greenhouse'], kule: ['Su deposu', 'The water tank'] };

  const sade = (() => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } })();
  let s = null;
  function gl0(cv) {
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const sh = (tip, src) => { const q = gl.createShader(tip); gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(q)); return q; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    const dk = (b, tekrar) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + b); gl.bindTexture(gl.TEXTURE_2D, x); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, tekrar); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, tekrar); return x; };
    dk(1, gl.REPEAT); const n = new Uint8Array(65536); let a = 12345; for (let i = 0; i < n.length; i++) { a = (a * 1103515245 + 12345) & 0x7fffffff; n[i] = a >> 16 & 255; } gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, n); dk(0, gl.CLAMP_TO_EDGE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const U = {}; ['R', 'S', 'T', 'I', 'G', 'A', 'D', 'W', 'K', 'L', 'RL', 'C', 'P', 'N'].forEach(k => { U[k] = gl.getUniformLocation(pr, k); }); gl.uniform1i(U.P, 0); gl.uniform1i(U.N, 1); return { gl, U };
  }
  const boyut = () => { const k = s.ol; s.cv.width = Math.max(2, Math.round(s.w * k)); s.cv.height = Math.max(2, Math.round(s.h * k)); s.gl.viewport(0, 0, s.cv.width, s.cv.height); };
  function kare(u) {
    const { gl, U, id } = s, sn = u / 1000, dep = id === 'deprem', son = SURE[id]; let g, A = 0, D = 1, W = 1, S = [0, 0], RL = 0, L = 0, C = 0; const kt = KIR[id], ky = u - kt, K = s.hasarli && ky > 0 ? Math.max(0, 1 - ky / 260) * (dep ? .25 : 1) : 0;
    if (dep) { g = ara(u, 1800, 5200) * .35 + ara(u, 4600, 6400) * .65; g *= 1 - ara(u, 10800, 14200); if (u > 15200) g += .22 * ara(u, 15200, 15700) * (1 - ara(u, 15900, 17000)); D = ara(u, 4600, 8200) * (1 - .72 * ara(u, 12500, 18500)); C = ara(u, 5000, 10800); const q = sade ? .15 : 1; S = [(Math.sin(sn * 37) + Math.sin(sn * 23.3 + 1) * .8) * .0085 * g * q, (Math.sin(sn * 41 + 2) + Math.sin(sn * 29) * .9) * .0110 * g * q - .02 * ara(u, 5200, 6000) * (1 - ara(u, 11500, 14000)) * q]; RL = (Math.sin(sn * 9.1) * .5 + Math.sin(sn * 15.7)) * .020 * g * q + Math.sin(sn * .8) * .005; }
    else { W = ara(u, 1500, 6200) * (1 - .62 * ara(u, 20300, 22800)); g = ara(u, 2600, id === 'gece' ? 7800 : 10000) * (1 - ara(u, 16200, 20600)); A = cl((u - 2600) / 7600, 0, 1); D = 1 - .97 * ara(u, 15600, 20000); const q = sade ? .15 : 1, sr = (id === 'kum' ? .0024 : .0008) * g * q + (s.hasarli && ky > 0 && ky < 900 ? .009 * (1 - ky / 900) * q : 0); S = [Math.sin(sn * 31) * sr + Math.sin(sn * .5) * .003, Math.sin(sn * 27 + 1) * sr + Math.sin(sn * .7) * .003]; RL = Math.sin(sn * .4) * .004;
      if (id === 'asit') [7200, 10900, 13500, 16000].forEach(z => { const d = u - z; if (d > 0 && d < 520) L = Math.max(L, (1 - d / 520) * (d < 70 || d > 130 ? 1 : .2)); }); if (sade) L *= .25; }
    s.G = g; s.x2 && yapiCiz(s, u); gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.c2);
    gl.uniform2f(U.R, s.cv.width, s.cv.height); gl.uniform2f(U.S, S[0], S[1]); gl.uniform1f(U.T, sn + 3); gl.uniform1f(U.I, NO[id]); gl.uniform1f(U.G, g); gl.uniform1f(U.A, A); gl.uniform1f(U.D, D); gl.uniform1f(U.W, W); gl.uniform1f(U.K, K * (sade ? .3 : 1)); gl.uniform1f(U.L, L); gl.uniform1f(U.RL, RL); gl.uniform1f(U.C, C); gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* siyah şeritler: başta dar, kamera cama yaklaşınca ekran genişler */
    const b = (dep ? 1 - ara(u, 900, 3000) : 1 - ara(u, 2200, 6200)) * 15 + ara(u, son - 2600, son - 900) * 9; s.d.style.setProperty('--b', b.toFixed(2) + '%'); s.kr.style.opacity = Math.max(1 - ara(u, 0, 700), ara(u, son - 700, son));
    let m = ''; SOZ[id].forEach(q => { if (u >= q[0] && u < q[0] + 3300) m = t(q[1], q[2]); }); const z0 = kt + 500; if (u > z0 && u < z0 + 3600) { const H = s.L.filter(q => q.hasar); m = !s.hasarli ? t('Yapılar dayanıyor!', 'The structures are holding!') : dep ? t(H.map((q, i) => i ? AD[q.t][0].toLocaleLowerCase('tr') : AD[q.t][0]).join(' ve ') + ' hasar aldı!', H.map((q, i) => i ? AD[q.t][1].toLowerCase() : AD[q.t][1]).join(' and ') + ' took damage!') : t(AD[H[0].t][0] + ' hasar aldı!', AD[H[0].t][1] + ' took damage!'); } if (s.soz !== m) { s.soz = m; if (m) s.sz.textContent = m; s.sz.parentNode.style.opacity = m ? 1 : 0; }
    /* anlık olaylar: ses + telefon titreşimi */
    const an = (ad, z, fn) => { if (u >= z && !s.an[ad]) { s.an[ad] = 1; if (u < z + 600) fn(); } }; an('kir', kt, () => { if (s.hasarli) { if (s.ses) s.ses.dar(.7, 1400); titre([120, 40, 180]); } });
    if (dep) { an('p', 2000, () => titre([30, 90, 30, 90, 40, 80, 50, 60, 60])); an('b', 4700, () => { titre([400, 30, 600, 30, 500, 40, 700, 30, 600, 40, 500, 50, 400, 60, 300]); if (s.ses) s.ses.dar(.9, 500); }); an('c', 9300, () => { titre([500, 40, 400, 60, 300, 80, 200]); if (s.ses) s.ses.dar(.8, 700); }); an('a', 15200, () => titre([120, 60, 90])); }
    else { an('g', 9400, () => titre(id === 'kum' ? [40, 60, 40, 60, 40] : [30])); if (id === 'asit') [7200, 10900, 16000].forEach((z, i) => an('y' + i, z + 350, () => { if (s.ses) s.ses.dar(.5, 420); })); }
  }
  function dongu(ts) {
    if (!s) return; if (s.dur != null) return; if (!s.t0) { s.t0 = ts; s.o = ts; } const dt = ts - s.o; s.o = ts; if (dt > 1500) s.t0 += dt - 50; // arka plana gidip dönünce kaldığı yerden
    const u = ts - s.t0; if (u >= SURE[s.id]) return kapat(true);
    try { kare(u); } catch (e) { hataKaydi(e, 'sinema-kare'); return kapat(true); }
    if (dt < 1500) { s.n++; s.top += dt; if (s.n === 24 || s.top > 1200) { const o = s.top / s.n; if (o > 30 && s.ol > .34) { s.ol = Math.max(.34, s.ol * (o > 50 ? .6 : .78)); boyut(); } s.n = 0; s.top = 0; } } // yavaş cihaz: çözünürlük düşer, akış bozulmaz
    s.raf = requestAnimationFrame(dongu);
  }
  function kapat(bit) { if (!s) return; const q = s; s = null; cancelAnimationFrame(q.raf); if (q.ses) q.ses.son(); try { navigator.vibrate && navigator.vibrate(0); const x = q.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { hataKaydi(e, 'sinema-kapat'); } q.d.remove(); if (bit && q.bitti) q.bitti(); }
  window.olSinema = function (id, o) {
    if (s || !(id in NO) || !window.__kolYapi) return false; const kasa = G('kozmosKasa'), d = document.createElement('div'); d.id = 'olSinema'; d.innerHTML = '<canvas></canvas><i class="osU"></i><i class="osA"></i><div class="osS"><b>PIN</b><span role="status"></span></div><i class="osK"></i>'; kasa.appendChild(d);
    try {
      const cv = d.querySelector('canvas'), r = d.getBoundingClientRect(), g = gl0(cv); if (!g) throw new Error('webgl yok'); const c2 = document.createElement('canvas'), h2 = Math.min(1100, Math.round(r.height * 1.35)); c2.height = h2; c2.width = Math.round(h2 * r.width / r.height);
      s = { id, d, cv, gl: g.gl, U: g.U, w: r.width, h: r.height, ol: Math.min(1.15, devicePixelRatio || 1), c2, x2: c2.getContext('2d'), L: o.yapilar || [], koruCiz: o.koruCiz, bitti: o.bitti, kr: d.querySelector('.osK'), sz: d.querySelector('span'), an: {}, n: 0, top: 0, don: 0 }; s.hasarli = s.L.some(q => q.hasar); boyut(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (s && s.cv === cv) kapat(true); }); kare(0); s.ses = sesKur(id, SURE[id] / 1000); s.raf = requestAnimationFrame(dongu); return true;
    } catch (e) { s = null; d.remove(); if (e.message !== 'webgl yok') hataKaydi(e, 'sinema'); return false; }
  };
  window.__olSin = { acik: () => !!s, git: u => { if (!s) return; s.dur = u; cancelAnimationFrame(s.raf); s.an = { kir: 1, p: 1, b: 1, c: 1, a: 1, g: 1, y0: 1, y1: 1, y2: 1 }; for (let i = Math.max(0, u - 300); i < u; i += 100) s.don = 0; kare(u); }, kapat, SURE, KIR, olcek: v => { s.ol = v; boyut(); } };
  const st = document.createElement('style'); st.textContent = `body:has(#olSinema) :is(#toastKutusu,#pinBild,#altinCip,#ipucuSerit,#kzBar){visibility:hidden!important}#olSinema{position:absolute;inset:0;z-index:9400;background:#000;overflow:hidden;--b:15%;touch-action:none}#olSinema canvas{position:absolute;inset:0;width:100%;height:100%}#olSinema i{position:absolute;left:0;right:0;background:#000;pointer-events:none}#olSinema .osU{top:0;height:var(--b)}#olSinema .osA{bottom:0;height:var(--b)}#olSinema .osK{inset:0}
#olSinema .osS{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 7%);display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 24px;text-align:center;opacity:0;transition:opacity .35s;font-family:Figtree,system-ui;z-index:2}#olSinema .osS b{font-size:12px;letter-spacing:.08em;color:#5eead4;border:1px solid rgba(94,234,212,.6);border-radius:7px;padding:2px 8px;background:rgba(4,10,18,.6)}#olSinema .osS span{color:#fff;font-size:20px;font-weight:800;line-height:1.3;text-shadow:0 2px 12px #000,0 0 4px #000}`; document.head.appendChild(st);
})();
