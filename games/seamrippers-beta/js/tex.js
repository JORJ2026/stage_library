// Procedural PBR textures, synthesised on the GPU at load (up to 2048 x 2048 each).
import * as THREE from 'three';

const FRAG = /* glsl */`
precision highp float; const int T=MATERIAL; uniform int P,spZ; uniform float N,Lo,Hi; /* spZ is always 0: it only keeps the shader compiler from writing the loops out in full */ uniform sampler2D Hm,Pa,Pan,Pb,Pbn; uniform vec3 Ma,Mb; varying vec2 vUv;
vec2 pN; float hP; // slope and height that come from the photographs
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 float a=h21(mod(i,per)),b=h21(mod(i+vec2(1,0),per)),c=h21(mod(i+vec2(0,1),per)),d=h21(mod(i+vec2(1,1),per));
 return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm(vec2 p,vec2 per){float s=0.,a=.5;for(int i=0;i<5+spZ;i++){s+=a*vn(p,per);p*=2.;per*=2.;a*=.5;}return s;}
vec3 vor(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);float d1=9.,d2=9.,id=0.;
 for(int y=-1;y<=1+spZ;y++)for(int x=-1;x<=1+spZ;x++){vec2 g=vec2(x,y);vec2 c=mod(i+g,per);vec2 o=vec2(h21(c),h21(c+17.3));
  float d=length(g+o-f);if(d<d1){d2=d1;d1=d;id=h21(c+5.1);}else if(d<d2)d2=d;}return vec3(d1,d2,id);}
float edge(float f,float w){return smoothstep(0.,w,f)*smoothstep(0.,w,1.-f);}
// a photograph as "how much lighter or redder than usual is this spot": the tone of each surface stays what the maps were lit for
vec3 pa(vec2 u,float l){return textureLod(Pa,u,l).rgb/Ma;} vec3 pb(vec2 u,float l){return textureLod(Pb,u,l).rgb/Mb;}
vec3 na(vec2 u,float l){return textureLod(Pan,u,l).rgb;} vec3 nb(vec2 u,float l){return textureLod(Pbn,u,l).rgb;}
vec3 soft(vec3 d,float k){return pow(max(d,vec3(.02)),vec3(k));}
void slope(vec3 n,float k){pN+=(n.xy*2.-1.)*k;hP+=n.z;} void slopeT(vec3 n,float k){pN+=(n.yx*2.-1.)*k;hP+=n.z;}
float scr(vec2 u,float n){float s=0.;for(int i=0;i<3+spZ;i++){float a=float(i)*1.1+.35;vec2 d=vec2(cos(a),sin(a));vec2 k=floor(vec2(3.+float(i),2.)+.5);float q=vn(vec2(dot(u,k)*n,dot(u,vec2(-k.y,k.x))*2.+float(i)*7.),vec2(n*13.,26.));s=max(s,smoothstep(.93,.99,q));}return s;}
void M(vec2 u,out vec3 c,out float h,out float r,out float m){
 c=vec3(.6);h=0.;r=.7;m=0.;
 float dirt=fbm(u*6.,vec2(6.));
 if(T==0){ // varnished oak boards, each cut from a different part of the tree
  float n=10.,px=u.x*n,id=floor(px),fx=fract(px),py=u.y*2.+h21(vec2(id,3.)),iy=mod(floor(py),2.),fy=fract(py),k=h21(vec2(id,iy)+7.),k2=h21(vec2(iy+9.,id)+2.);
  vec2 q=vec2(fy*1.5+k*7.3,fx*.30+k2*5.1);vec3 d=pa(q,0.);float fib=vn(vec2(u.x*520.,u.y*26.+k*9.),vec2(520.,26.));
  float gap=edge(fx,.014)*edge(fy,.0032),be=edge(fx,.05)*edge(fy,.011);
  c=vec3(.43,.243,.115)*soft(d,1.25)*(.74+.46*k)*mix(vec3(1.),vec3(1.10,.98,.84),k2)*(.93+.14*fib);
  float worn=smoothstep(.46,.72,fbm(u*4.+3.,vec2(4.)));float sc=scr(u,40.);
  c=mix(c,c*vec3(1.12,1.07,1.0)+.012,worn*.5+sc*.35);c*=mix(.10,1.,gap)*mix(.72,1.,be);slopeT(na(q,0.),.42);
  r=.20+.16*worn+.10*(1.-fib)+.10*dirt+.16*sc+(1.-gap)*.5;h=gap*.55+be*.32-sc*.012;}
 else if(T==1){ // old attic boards: grey, dry and split, with nails
  float n=7.,px=u.x*n,id=floor(px),fx=fract(px),py=u.y+h21(vec2(id,3.)),fy=fract(py),k=h21(vec2(id,1.)+7.),k2=h21(vec2(2.,id)+4.);
  vec2 q=vec2(fy*2.2+k*5.3,fx*.34+k2*7.);vec3 d=pa(q,0.);float fib=vn(vec2(u.x*420.,u.y*12.+k*5.),vec2(420.,12.));float cr=smoothstep(.80,.93,vn(vec2(u.x*92.+k*30.,u.y*5.+k*3.),vec2(92.,5.)))*smoothstep(.35,.6,vn(vec2(u.x*14.,u.y*9.),vec2(14.,9.)));
  float gap=edge(fx,.03+.012*k2)*edge(fy,.005),be=edge(fx,.10)*edge(fy,.016);
  c=mix(vec3(.30,.222,.158),vec3(.285,.262,.236),k2*.8)*soft(d,1.35)*(.66+.62*k)*(.80+.34*fib);c=mix(c,vec3(.34,.315,.285)*(.8+.3*fib),smoothstep(.45,.75,dirt)*.42);c*=1.-.72*cr;
  float nl=0.;for(int i=0;i<2+spZ;i++){float e=length(vec2((fx-(i==0?.24:.76))*1.6,(fy-.022)*11.2));nl=max(nl,smoothstep(.062,.045,e));}c=mix(c,vec3(.10,.085,.075),nl);c*=mix(.10,1.,gap)*mix(.70,1.,be);slopeT(na(q,0.),.8);
  r=mix(.80+.12*fib,.45,nl);h=gap*.7+be*.35-cr*.25+nl*.10+fib*.05;}
 else if(T==2){ // painted plaster over trowel marks, with hairline cracks
  float g=vn(u*210.,vec2(210.)),f=fbm(u*24.,vec2(24.));vec3 d=pa(u*2.,0.);vec3 k=vor(u*5.+f*.35,vec2(5.));float cr=smoothstep(.016,.0,k.y-k.x)*smoothstep(.52,.62,fbm(u*3.,vec2(3.)));float tw=fbm(vec2(u.x*5.+f*.6,u.y*16.),vec2(5.,16.));
  c=vec3(.775)*soft(d,.42)*(.93+.10*tw)*(1.-.42*cr);c*=1.-.16*smoothstep(.5,.8,dirt);slope(na(u*2.,0.),.55);h=f*.26+g*.10+tw*.42-cr*.5;r=.76+.16*tw;}
 else if(T==3){ // printed wallpaper: a stripe, a sprig and a small star between, on paper with a tooth
  float s=fract(u.x*8.);float st=smoothstep(.02,.035,s)*smoothstep(.50,.485,s);float pin=smoothstep(.012,.006,abs(s-.55))+smoothstep(.012,.006,abs(s-.97));c=mix(vec3(.74,.765,.74),vec3(.93),st);c=mix(c,vec3(.60,.63,.58),clamp(pin,0.,1.)*.7);
  vec2 q=vec2(u.x*8.,u.y*8.+floor(u.x*8.)*.5);vec2 f=vec2(fract(q.x)-.76,fract(q.y)-.5);float a=atan(f.y,f.x),d=length(f);float pet=smoothstep(.012,.0,d-.075-.04*abs(cos(a*2.5)));float cen=smoothstep(.010,.0,d-.022);vec2 lf=vec2(abs(f.x)-.075,f.y+.16);float leaf=smoothstep(.010,0.,length(lf*vec2(1.,2.1)+vec2(0.,lf.x*1.2))-.055);float stem=smoothstep(.008,.0,abs(f.x+.012*sin(f.y*20.)))*step(f.y,-.06)*step(-.33,f.y);
  vec2 g=vec2(fract(q.x)-.27,fract(q.y+.5)-.5);float sa=atan(g.y,g.x);float stl=smoothstep(.008,0.,length(g)-.030-.022*cos(sa*5.));float ink=clamp(max(max(pet-cen,leaf),max(stem,stl)),0.,1.);float worn=smoothstep(.62,.80,fbm(u*vec2(12.,10.)+5.,vec2(12.,10.)));
  c=mix(c,mix(vec3(.50,.565,.51),vec3(.62,.60,.52),stl),ink*(1.-worn*.6));vec3 w=pa(u*7.,0.);c*=soft(w,.55)*(.92+.14*dirt);slope(na(u*7.,0.),.55);h=st*.05+ink*.10*(1.-worn);r=.80-.10*ink;}
 else if(T==4){ // brick, laid by hand
  float ny=16.,y=u.y*ny,iy=floor(y),x=u.x*8.+mod(iy,2.)*.5,ix=mod(floor(x),8.);float k=h21(vec2(ix,iy)),k2=h21(vec2(iy,ix)+4.);vec2 f=vec2(fract(x),fract(y));
  float n=fbm(u*48.,vec2(48.)),g=vn(u*190.,vec2(190.));vec2 ce=(f-.5)*vec2(2.,1.);float co=length(max(abs(ce)-vec2(.90,.40),0.))+(n-.5)*.075+(k2-.5)*.02;float e=smoothstep(.062,.018,co);
  vec3 d=pa(vec2(f.x*.42+k*6.,f.y*.21+k2*9.),0.);vec3 b=mix(vec3(.30,.115,.078),vec3(.60,.30,.20),k)*mix(vec3(1.),soft(d,.75),.75)*(.70+.55*n);b=mix(b,vec3(.12,.085,.075),smoothstep(.90,.97,k2)*.7);b=mix(b,vec3(.62,.58,.53),smoothstep(.62,.85,fbm(u*7.+k,vec2(7.)))*.30);
  vec3 mo=vec3(.50,.47,.42)*(.62+.6*n)*(.85+.25*g);c=mix(mo,b,e);c*=mix(.60,1.,smoothstep(.0,.6,e)+.35*(1.-smoothstep(.0,.05,co)));pN+=(na(vec2(f.x*.42+k*6.,f.y*.21+k2*9.),0.).xy*2.-1.)*.55*e;h=e*.82+n*.20*e+g*.06+(k-.5)*.12*e;r=.90-.08*e;}
 else if(T==5){ // worn concrete
  vec3 d=pa(u*2.,0.);float n=fbm(u*10.,vec2(10.)),g=fbm(u*64.,vec2(64.));vec3 v=vor(u*40.,vec2(40.));float pit=smoothstep(.12,.04,v.x)*step(.74,v.z);vec3 ck=vor(u*3.+n*.5,vec2(3.));float cr=smoothstep(.009,.0,ck.y-ck.x)*smoothstep(.45,.6,fbm(u*5.+2.,vec2(5.)));vec3 ag=vor(u*96.,vec2(96.));
  c=mix(vec3(.40,.392,.375),vec3(.60,.59,.565),n)*soft(d,.72)*(.90+.16*g);c=mix(c,mix(vec3(.30,.27,.25),vec3(.66,.63,.58),ag.z),smoothstep(.30,.14,ag.x)*.22);c*=(1.-.5*pit)*(1.-.62*cr);c=mix(c,c*vec3(.74,.70,.66),smoothstep(.60,.82,dirt)*.6);slope(na(u*2.,0.),.8);h=g*.22-pit*.5-cr*.55;r=.56+.34*g-.12*smoothstep(.5,.8,n);}
 else if(T==6){ // glazed tiles, no two at quite the same angle
  float n=8.;vec2 q=u*n,f=fract(q),i=floor(q);float k=h21(i),k2=h21(i+3.3);vec2 a=min(f,1.-f);float co=length(max(abs(f-.5)-vec2(.445),0.));float e=smoothstep(.036,.018,co);float gr=fbm(u*60.,vec2(60.));
  vec3 vk=vor(u*64.+k*4.,vec2(64.));float craz=smoothstep(.035,.0,vk.y-vk.x)*smoothstep(.55,.85,k2);float chip=smoothstep(.16,.10,length(f-vec2(step(.5,k),step(.5,k2)))+(gr-.5)*.09)*step(.90,h21(i+8.1));
  c=mix(vec3(.40,.385,.355)*(.55+.7*gr),vec3(.90)*(.90+.11*k)*mix(vec3(1.),vec3(1.02,1.,.95),k2)*(1.-.10*craz),e);c=mix(c,vec3(.62,.50,.40)*(.7+.5*gr),chip*e);pN+=(vec2(k,k2)-.5)*.030*e;float pil=1.-smoothstep(.0,.13,min(a.x,a.y));h=e*1.0+(1.-pil)*.12*e+vn(q*1.5,vec2(12.))*.05-chip*.45;r=mix(.92,.055+.07*k+.05*dirt+craz*.05,e);r=mix(r,.8,chip);}
 else if(T==7){ // polished marble, veins inside veins
  vec2 w=vec2(fbm(u*4.,vec2(4.)),fbm(u*4.+9.,vec2(4.)));vec2 w2=vec2(fbm(u*9.+w*2.,vec2(9.)),fbm(u*9.+4.+w*2.,vec2(9.)));float v=abs(fbm(u*3.+w*1.6,vec2(3.))-.5),v2=abs(fbm(u*7.+w2*1.4+2.,vec2(7.))-.5),v3=abs(fbm(u*13.+w2*2.,vec2(13.))-.5);
  float n=fbm(u*5.+w,vec2(5.));float a=smoothstep(.050,.0,v),b=smoothstep(.026,.0,v2)*.55,e=smoothstep(.014,.0,v3)*.35;c=mix(vec3(.90,.895,.88),vec3(.735,.74,.755),smoothstep(.3,.75,n));c=mix(c,vec3(.36,.365,.385),clamp(a*.72+b*(.4+.6*n)+e,0.,.88));c=mix(c,vec3(.72,.60,.42),smoothstep(.030,.0,abs(v-.03))*.22*w.y);c*=.96+.06*vn(u*260.,vec2(260.));h=0.;r=.075+.07*n+.05*a+.06*smoothstep(.55,.8,dirt);}
 else if(T==8){ // corduroy
  float w=fract(u.x*32.);float ri=pow(sin(w*3.14159),.62);float n=fbm(u*vec2(128.),vec2(128.)),tw=vn(vec2(u.x*32.,u.y*220.),vec2(32.,220.)),fz=vn(u*vec2(420.,260.),vec2(420.,260.));float wo=smoothstep(.5,.75,fbm(u*4.,vec2(4.)));c=vec3(.80)*(.26+.74*ri*mix(1.,.86,wo))*(.72+.30*n+.26*tw)*(.9+.2*fz);h=ri*1.05*mix(1.,.82,wo)+tw*.16+fz*.10;r=.95;}
 else if(T==9){ // woven canvas
  vec2 q=u*128.;float t=mod(floor(q.x)+floor(q.y),3.);vec2 f=fract(q);float wv=t<1.?sin(f.x*3.14159):sin(f.y*3.14159);float sl=vn(vec2(floor(q.x),q.y*.05),vec2(128.,6.4))*.5+vn(vec2(q.x*.05,floor(q.y)),vec2(6.4,128.))*.5;
  float n=fbm(u*20.,vec2(20.)),fz=vn(u*560.,vec2(560.));vec3 d=pa(u*2.,0.);c=mix(vec3(.40),vec3(.97),wv*(t<1.?1.:.66))*(.70+.24*n+.34*sl)*(.90+.2*fz)*soft(d,.6);slope(na(u*2.,0.),.3);h=wv*.8+sl*.3+fz*.1;r=.93;}
 else if(T==10){ // knit wool: rows of V stitches, each one plied
  vec2 q=u*vec2(24.,32.);float sx=fract(q.x)-.5;float y=fract(q.y+abs(sx)*1.1),row=floor(q.y+abs(sx)*1.1);float yarn=pow(max(0.,sin(y*3.14159)),.55)*smoothstep(.5,.34,abs(sx))*smoothstep(.0,.10,abs(sx));float ply=.5+.5*sin((y*9.+abs(sx)*34.*sign(sx)*sign(sx))*2.2);
  float n=vn(u*vec2(340.),vec2(340.)),l=fbm(u*8.,vec2(8.)),sk=h21(vec2(floor(q.x),mod(row,32.)));float fz=smoothstep(.62,.95,vn(u*vec2(190.,240.)+l*3.,vec2(190.,240.)));c=vec3(.88)*(.20+.80*yarn)*(.76+.18*ply+.24*n)*(.90+.18*l)*(.94+.10*sk)+fz*.10*yarn;h=yarn*1.2+ply*.13*yarn+n*.12+fz*.10;r=.96;}
 else if(T==11){ // corrugated card
  float fl=.5+.5*sin(u.x*3.14159*2.*72.);float n=fbm(u*vec2(70.,14.),vec2(70.,14.)),n2=fbm(u*5.,vec2(5.)),fb=vn(u*vec2(420.,90.),vec2(420.,90.));float sp=step(.986,h21(floor(u*vec2(300.,420.))));vec3 d=pa(u*3.,0.);c=mix(vec3(.455,.31,.185),vec3(.66,.475,.30),n)*(.84+.22*n2)*(.90+.18*fb)*soft(d,.5);c*=1.-.35*sp;float cr=smoothstep(.02,.0,abs(fbm(u*2.+.4,vec2(2.))-.5));c*=1.+.10*cr;slope(na(u*3.,0.),.25);h=fl*.10+n*.12+fb*.06-cr*.12;r=.87;}
 else if(T==12){ // brushed steel, fingered and scratched
  float n=vn(vec2(u.x*3.,u.y*420.),vec2(3.,420.)),n2=vn(vec2(u.x*7.,u.y*900.),vec2(7.,900.)),s=fbm(u*8.,vec2(8.)),sc=scr(u,60.);float sm=smoothstep(.52,.75,s);c=vec3(.74,.745,.76)*(.84+.14*n+.10*n2)*(1.-.10*sm)+sc*.06;h=n*.045+n2*.03-sc*.05;r=.20+.14*n+.10*n2+.20*sm+.10*sc;m=1.;}
 else if(T==13){ // brushed enamel, chipped at the knocks down to primer and metal
  vec3 v=vor(u*22.,vec2(22.));float n=fbm(u*48.,vec2(48.));float bs=vn(vec2(u.x*150.,u.y*5.),vec2(150.,5.))*.6+vn(vec2(u.x*320.,u.y*9.),vec2(320.,9.))*.4;float q=v.x+(n-.5)*.24;float on=step(.93,v.z);float pr=smoothstep(.17,.13,q)*on,ch=smoothstep(.105,.07,q)*on;float sc=scr(u,36.);
  c=vec3(.88)*(.93+.10*bs);c*=1.-.13*smoothstep(.55,.82,dirt);c=mix(c,vec3(.66,.60,.52),pr*.75);c=mix(c,vec3(.30,.27,.25),ch);c=mix(c,c*1.06+.02,sc*.4);h=-pr*.30-ch*.35+n*.025+bs*.09-sc*.03;r=mix(.17+.12*n+.10*bs+.12*sc+.10*dirt,.62,max(ch,pr*.8));m=ch*.75;}
 else if(T==14){ // snow
  vec3 d=pa(u*2.,0.);float n=fbm(u*8.,vec2(8.)),g=fbm(u*90.,vec2(90.)),gl=h21(floor(u*900.));c=mix(vec3(.80,.86,.95),vec3(.975),clamp(n*.6+g*.5,0.,1.))*soft(d,.55);slope(na(u*2.,0.),1.35);float dr=fbm(vec2(u.x*3.+n*.6,u.y*11.),vec2(3.,11.));c*=.93+.12*dr;h=n*1.5+g*.62+dr*1.1;r=.70+.20*g-.52*step(.94,gl);}
 else if(T==15){ // soil, moss, stones and bits of root
  vec3 d=pa(u*3.,0.),e=pb(u*3.,0.);float n=fbm(u*7.,vec2(7.)),g=fbm(u*60.,vec2(60.));vec3 v=vor(u*36.,vec2(36.));float ms=smoothstep(.44,.60,n+(e.g-1.)*.05);float st=step(.88,v.z)*smoothstep(.34,.27,v.x);c=vec3(.175,.112,.070)*soft(d,1.1)*(.62+.6*g);c=mix(c,vec3(.165,.235,.070)*soft(e,.95),ms);c=mix(c,mix(vec3(.34,.32,.29),vec3(.52,.49,.44),h21(vec2(v.z,2.)))*(.7+.5*g),st);vec3 nn=mix(na(u*3.,0.),nb(u*3.,0.),ms);slope(nn,.9*(1.-st));h=g*.5+st*(.55-v.x)*1.6+ms*.25;r=mix(.96,.7,st);}
 else if(T==16){ // roofing slates, split along the grain
  float ny=8.,y=u.y*ny,iy=floor(y),x=u.x*8.+mod(iy,2.)*.5,ix=mod(floor(x),8.);float k=h21(vec2(ix,iy)+3.),k2=h21(vec2(iy,ix)+6.);vec2 f=vec2(fract(x),fract(y));float n=fbm(u*vec2(40.,20.),vec2(40.,20.));float bt=.03+.035*vn(vec2(x*9.+k*8.,iy),vec2(72.,8.));
  float e=smoothstep(.0,.028,min(f.x,1.-f.x))*smoothstep(bt*.4,bt,f.y);vec2 q=vec2(f.x*.24+k*5.,f.y*.24+k2*7.);vec3 d=pa(q,0.);c=mix(vec3(.115,.13,.165),vec3(.275,.275,.305),k)*soft(d,.62)*(.72+.5*n);c=mix(c,c*vec3(1.25,1.05,.82),step(.86,k2)*.7);float li=smoothstep(.66,.74,fbm(u*22.+k,vec2(22.)))*step(.45,k2);c=mix(c,vec3(.42,.44,.32),li*.55);c*=mix(.10,1.,e);
  pN+=(na(q,0.).xy*2.-1.)*.75*e;pN+=(vec2(k,k2)-.5)*.05;h=(1.-f.y)*1.6*e+n*.30+li*.08;r=.34+.32*n+.3*li;}
 else if(T==17){ // wool felt
  float a=fbm(u*90.,vec2(90.)),b=vn(vec2(u.x*40.+a*6.,u.y*240.),vec2(40.,240.)),d=vn(vec2(u.x*240.,u.y*40.+a*5.),vec2(240.,40.)),f=vn(vec2(u.x*170.+a*9.,u.y*170.-a*9.),vec2(170.));float pl=smoothstep(.80,.92,vor(u*26.,vec2(26.)).z)*smoothstep(.22,.05,vor(u*26.,vec2(26.)).x);vec3 w=pa(u*4.,0.);c=vec3(.86)*(.66+.18*a+.13*b+.13*d+.10*f)*soft(w,.45);c+=pl*.05;slope(na(u*4.,0.),.35);h=a*.6+b*.2+d*.2+f*.2+pl*.5;r=.97;}
 else if(T==18){ // dark varnished walnut boards
  float n=6.,px=u.x*n,id=floor(px),fx=fract(px),k=h21(vec2(id,4.)),k2=h21(vec2(id,8.));vec2 q=vec2(u.y*2.+k*5.,fx*.34+k2*6.);vec3 d=pa(q,0.);float fib=vn(vec2(u.x*460.,u.y*20.),vec2(460.,20.)),fi=fbm(vec2(u.x*3.+k,u.y*2.),vec2(3.,2.));c=mix(vec3(.108,.062,.040),vec3(.265,.162,.098),clamp((dot(d,vec3(.4,.4,.2))-.62)*1.25,0.,1.))*(.82+.30*fib)*(.86+.28*k)*(.9+.2*fi);
  slopeT(na(q,0.),.24);float gp=edge(fx,.006);c*=mix(.45,1.,gp);h=fib*.02+gp*.08;r=.13+.10*(1.-fib)+.12*dirt+.05*k;}
 else if(T==19){ // page edges
  float n=vn(vec2(u.x*6.,u.y*400.),vec2(6.,400.)),n2=vn(vec2(u.x*20.,u.y*60.),vec2(20.,60.));c=mix(vec3(.56,.485,.36),vec3(.93,.885,.775),n)*(.86+.2*n2);h=n*.7+n2*.1;r=.9;}
 else if(T==20){ // sand
  vec3 d=pa(u*2.,0.);float n=fbm(u*9.,vec2(9.)),g=fbm(u*150.,vec2(150.)),rp=sin((u.y*22.+fbm(u*5.,vec2(5.))*4.)*6.28318)*.5+.5,s=h21(floor(u*700.));c=mix(vec3(.55,.43,.28),vec3(.80,.68,.49),n*.4+g*.7)*soft(d,.9);c*=.93+.10*rp;c=mix(c,vec3(.95,.9,.82),step(.985,s)*.5);slope(na(u*2.,0.),.8);h=n*1.0+g*.5+rp*.32;r=.94-.3*step(.985,s);}
 else if(T==21){ // pebbled leather, creased and rubbed shiny
  vec3 v=vor(u*44.,vec2(44.)),v2=vor(u*88.+3.,vec2(88.));float n=fbm(u*8.,vec2(8.));float e=smoothstep(.0,.2,v.y-v.x),e2=smoothstep(.0,.22,v2.y-v2.x);float cs=smoothstep(.02,.0,abs(fbm(u*4.+1.,vec2(4.))-.5))*.8;float wo=smoothstep(.52,.75,n);c=vec3(.75)*(.50+.38*e+.14*e2)*(.78+.34*n)*(1.-.35*cs);c=mix(c,c*1.28+.02,wo*.5);h=e*.55+e2*.18-cs*.4;r=.44+.22*(1.-e)-.14*wo+.2*cs;}
 else if(T==22){ // birch ply
  vec2 q=vec2(u.y*2.,u.x*2.);vec3 d=pa(q,0.);float n=vn(u*vec2(360.,10.),vec2(360.,10.)),fl=fbm(vec2(u.x*5.,u.y*1.+fbm(u*3.,vec2(3.))*.7),vec2(5.,1.));float ri=.5+.5*sin(fl*38.);c=mix(vec3(.585,.415,.245),vec3(.80,.635,.435),clamp(.35+.3*n+.35*ri,0.,1.))*soft(d,.85)*(.93+.12*dirt);float kn=vor(u*vec2(4.,2.)+.3,vec2(4.,2.)).x;float knot=smoothstep(.055,.03,kn);c=mix(c,vec3(.30,.17,.09),knot*.75);float sc=scr(u,30.);c=mix(c,c*.86,sc*.5);slopeT(na(q,0.),.22);h=ri*.02+n*.05-sc*.06;r=.36+.14*n+.12*smoothstep(.5,.8,dirt)+.14*sc;}
 else if(T==23){ // turf
  vec3 d=pa(u*4.,0.);float a=fbm(u*120.,vec2(120.)),n=fbm(u*6.,vec2(6.)),cl=smoothstep(.72,.80,vor(u*30.,vec2(30.)).z)*smoothstep(.25,.1,vor(u*30.,vec2(30.)).x);c=mix(vec3(.10,.19,.05),vec3(.27,.40,.12),clamp(a*.7+.15,0.,1.))*soft(d,.95)*(.70+.6*n);c=mix(c,c*vec3(1.45,1.18,.7),smoothstep(.55,.8,n)*.45);c=mix(c,vec3(.12,.30,.07)*(.8+.5*a),cl*.6);slope(na(u*4.,0.),1.);h=a*1.0+cl*.2;r=.93;}
 else if(T==24){ // moulded plastic: faint orange peel, scuffs, a seam of dust
  float n=vn(u*vec2(12.,300.),vec2(12.,300.)),s=fbm(u*10.,vec2(10.)),pe=fbm(u*70.,vec2(70.)),sc=scr(u,44.);c=vec3(.9)*(.97+.04*pe);c*=1.-.06*smoothstep(.55,.8,dirt);h=pe*.030-sc*.04;r=.15+.12*s+.06*n+.16*sc;}
 else if(T==25){ // asphalt and playground rubber
  vec3 d=pa(u*3.,0.);float g=fbm(u*80.,vec2(80.));vec3 v=vor(u*70.,vec2(70.)),v2=vor(u*140.,vec2(140.));c=mix(vec3(.36),vec3(.82),v.z*.50+g*.34+(1.-v2.x)*.12)*(.80+.3*dirt)*soft(d,.55);c=mix(c,vec3(.9,.87,.8),step(.965,v.z)*smoothstep(.3,.2,v.x)*.4);slope(na(u*3.,0.),.7);h=(1.-v.x)*.55+g*.35+(1.-v2.x)*.18;r=.84-.1*smoothstep(.5,.8,dirt);}
 else if(T==26){ // ribbed conveyor belt
  float ri=fract(u.y*16.);float b=smoothstep(.0,.12,ri)*smoothstep(.62,.5,ri);float g=fbm(u*70.,vec2(70.)),sc=scr(u,30.);c=mix(vec3(.075,.08,.085),vec3(.17,.175,.18),b)*(.72+.5*g)+sc*.05;float ar=step(abs(fract(u.y*2.)-.5+abs(fract(u.x*1.)-.5)*.9),.07)*step(abs(fract(u.x)-.5),.22);float wo=smoothstep(.45,.7,fbm(u*vec2(20.,16.),vec2(20.,16.)));c=mix(c,vec3(.95,.70,.10)*(.7+.4*g),ar*(1.-.55*wo));h=b*.8+g*.2-sc*.1;r=.74-.12*wo;}
 else if(T==27){ // woven wicker
  vec2 q=u*vec2(20.,40.);float o=mod(floor(q.y),2.);float a=fract(q.x*.5+o*.5);float hx=sin(a*3.14159),hy=sin(fract(q.y)*3.14159);float n=fbm(u*vec2(90.,20.),vec2(90.,20.)),fb=vn(u*vec2(60.,640.),vec2(60.,640.)),k=h21(vec2(floor(q.x*.5+o*.5),floor(q.y)));float w=pow(hx,.5)*pow(hy,.6);c=mix(vec3(.10,.050,.022),mix(vec3(.62,.40,.20),vec3(.80,.60,.36),k),w)*(.66+.32*n+.28*fb);h=w*1.3+n*.12+fb*.10;r=.62-.12*w;}
 else if(T==28){ // terracotta with salt and moss
  vec3 d=pa(u*2.,0.);float n=fbm(u*12.,vec2(12.)),g=fbm(u*80.,vec2(80.)),l=sin(u.y*300.);c=mix(vec3(.50,.235,.135),vec3(.70,.395,.255),n)*(.84+.26*g)*soft(d,.6);c=mix(c,vec3(.76,.70,.62),smoothstep(.58,.75,n)*.45);c=mix(c,vec3(.20,.25,.10),smoothstep(.66,.78,fbm(u*9.+4.,vec2(9.)))*.45);slope(na(u*2.,0.),.6);h=g*.25+.06*l;r=.87;}
 else if(T==29){ // mattress ticking: woven stripes with buttons pressed in
  vec2 q=u*96.;float wv=sin(fract(q.x)*3.14159)*sin(fract(q.y)*3.14159),tw=sin((q.x+q.y)*3.14159)*.5+.5;float s=fract(u.x*6.);float st=smoothstep(.10,.12,s)*smoothstep(.30,.28,s)+smoothstep(.36,.37,s)*smoothstep(.41,.40,s)+smoothstep(.0,.01,s)*smoothstep(.05,.04,s);vec2 b=fract(u*3.)-.5;float d=length(b),an=atan(b.y,b.x);float puff=smoothstep(0.,.42,d);float pk=(.5+.5*cos(an*8.+sin(an*3.)))*smoothstep(.34,.04,d)*smoothstep(0.,.05,d);float bt=smoothstep(.045,.036,d);
  c=mix(vec3(.93,.915,.87),vec3(.27,.40,.63),clamp(st,0.,1.)*.88)*(.66+.26*wv+.12*tw)*(.66+.34*puff)*(1.-.25*pk);c=mix(c,vec3(.90,.88,.80)*(.8+.2*wv),bt);h=puff*2.6+wv*.3-pk*.55+bt*.7;r=.93;}
 else if(T==30){ // moon dust: craters on craters, small stones
  float n=fbm(u*8.,vec2(8.)),g=fbm(u*110.,vec2(110.));vec3 d=pa(u*2.,0.);vec3 a=vor(u*9.,vec2(9.)),b2=vor(u*26.+3.,vec2(26.)),b3=vor(u*70.+1.,vec2(70.));float cr=smoothstep(.34,.24,a.x)*step(.6,a.z),rm=smoothstep(.09,.0,abs(a.x-.32))*step(.6,a.z),c2=smoothstep(.3,.18,b2.x)*step(.66,b2.z),r2=smoothstep(.08,0.,abs(b2.x-.3))*step(.66,b2.z),st=smoothstep(.26,.12,b3.x)*step(.93,b3.z);c=mix(vec3(.38,.38,.405),vec3(.66,.65,.64),n)*(.78+.4*g)*(1.-.24*cr)*(1.-.18*c2)*soft(d,.5)+rm*.09+r2*.05+st*.10;slope(na(u*2.,0.),.7);h=n*1.2+g*.4-cr*1.8+rm*1.1-c2*.8+r2*.45+st*.6;r=.95;}
 else if(T==31){ // honeycomb: wax walls, and honey in the cells
  vec2 s=vec2(1.,1.7320508);vec2 p=vec2(u.x*12.,u.y*7.*1.7320508);vec2 a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;vec2 id=p-g;float hx=max(abs(g.x),dot(abs(g),vec2(.5,.8660254)));float wl=smoothstep(.39,.45,hx);float k=h21(floor(mod(id,vec2(12.,12.1243))*3.+.5));float n=fbm(u*30.,vec2(30.)),cp=step(.80,k);float lt=smoothstep(.40,.0,length(g-vec2(.12,.16)));vec3 hn=mix(vec3(.62,.25,.02),vec3(.95,.56,.08),k*.6+lt*.5)*(.82+.25*n);vec3 cap=vec3(.88,.68,.36)*(.80+.3*n);c=mix(mix(hn,cap,cp),vec3(.88,.64,.27)*(.84+.24*n),wl);h=wl*1.7+cp*(1.-wl)*(.95+.25*n)+(1.-cp)*(1.-wl)*smoothstep(.45,.30,hx)*-.1+n*.08;r=mix(mix(.07,.55,cp),.50,wl);}
 else if(T==32){ // a printed page: lines of made-up type on soft old paper
  float n=fbm(u*60.,vec2(60.)),g=vn(u*300.,vec2(300.)),fb=vn(u*vec2(130.,340.),vec2(130.,340.));vec3 d=pa(u*4.,0.);c=vec3(.93,.895,.80)*(.90+.08*n+.06*fb)*soft(d,.4);c=mix(c,vec3(.80,.68,.48),smoothstep(.62,.85,fbm(u*4.+2.,vec2(4.)))*.35);vec2 q=u*vec2(3.,34.);float col=fract(q.x),li=fract(q.y),iy=floor(q.y),ix=floor(q.x);float en=step(.86,h21(vec2(ix,iy)));float inl=smoothstep(.06,.07,col)*smoothstep(.95-.35*en-.02*h21(vec2(iy,ix)),.93-.35*en-.02*h21(vec2(iy,ix)),col)*step(.3,li)*step(li,.62);float w=vn(vec2(u.x*170.,iy*7.+.5),vec2(170.,1000.));float lt=step(.36,fract(u.x*420.+w*3.));inl*=step(.24,w)*mix(.6,1.,lt)*step(.10,h21(vec2(iy+3.,ix)));c=mix(c,vec3(.17,.155,.18),inl*(.70+.2*g));h=n*.2+g*.1+fb*.08-inl*.08;r=.9;}
 else if(T==33){ // paving slabs, a little uneven, moss in the joints
  float ny=5.,y=u.y*ny,iy=floor(y),x=u.x*4.+mod(iy,2.)*.5,ix=mod(floor(x),4.);float k=h21(vec2(ix,iy)+11.),k2=h21(vec2(iy,ix)+5.);vec2 f=vec2(fract(x),fract(y));float n=fbm(u*22.,vec2(22.)),g=fbm(u*110.,vec2(110.));float co=length(max(abs(f-.5)-vec2(.462,.455),0.))+(n-.5)*.020;float s=smoothstep(.034,.012,co);vec2 q=vec2(f.x*.6+k*5.,f.y*.5+k2*7.);vec3 d=pa(q,0.);c=mix(vec3(.40,.385,.355),vec3(.61,.58,.53),k*.7+n*.4)*soft(d,.75)*(.82+.30*g)*mix(vec3(1.),vec3(1.05,.98,.90),k2);vec3 ck=vor(f*1.4+vec2(ix,iy)*3.1,vec2(97.));float cr=smoothstep(.012,0.,ck.y-ck.x)*step(.82,k2);c*=1.-.6*cr;float li=smoothstep(.70,.76,fbm(u*18.+7.,vec2(18.)));c=mix(c,vec3(.64,.65,.52),li*.4);
  vec3 jt=mix(vec3(.085,.115,.045),vec3(.22,.20,.165),smoothstep(.35,.6,n))*(.7+.6*g);c=mix(jt,c,s);pN+=(na(q,0.).xy*2.-1.)*.8*s+(vec2(k,k2)-.5)*.035*s;h=s*1.2+k*.5*s+g*.22-cr*.4+(1.-s)*n*.5;r=.84;}
 else if(T==34){ // terry towelling: loops
  float a=vn(u*230.,vec2(230.)),b=fbm(u*70.,vec2(70.)),l=fbm(u*7.,vec2(7.));vec3 lp=vor(u*150.,vec2(150.));float lo=1.-smoothstep(.0,.62,lp.x);float bd=smoothstep(.90,.905,fract(u.y*2.))*smoothstep(.985,.98,fract(u.y*2.));c=vec3(.88)*(.40+.42*lo+.16*a+.18*b)*(.86+.24*l);c=mix(c,vec3(.94)*(.76+.24*sin(u.y*1800.))*(.9+.1*sin(u.x*1200.)),bd);h=mix(lo*1.5+a*.35+b*.5,.15+.1*sin(u.x*1200.),bd);r=.98;}
 else if(T==35){ // corrugated iron, streaked with rust
  float w=sin(u.x*6.28318*16.);float n=fbm(u*9.,vec2(9.)),g=fbm(u*vec2(60.,16.),vec2(60.,16.)),sk=fbm(vec2(u.x*48.,u.y*3.),vec2(48.,3.));vec3 d=pa(u*2.,0.);float ru=smoothstep(.54,.72,n*.7+sk*.36+.10*g);c=mix(vec3(.66,.68,.70)*(.80+.22*g),vec3(.40,.19,.09)*soft(d,.8)*(.7+.6*g),ru);float bo=smoothstep(.10,.07,length(vec2(fract(u.x*4.)-.5,(fract(u.y*2.)-.5)*3.2)));c=mix(c,vec3(.5),bo*.6);h=w*2.6+ru*g*.3+bo*.7;r=mix(.32+.1*g,.88,ru);m=1.-ru;}
 else if(T==36){ // cobbles, worn round on top
  vec2 q=u*vec2(14.,18.);q.x+=mod(floor(q.y),2.)*.5;vec2 i=vec2(mod(floor(q.x),14.),floor(q.y)),f=fract(q)-.5;float k=h21(i+4.),k2=h21(i+9.2);f+=(vec2(k,k2)-.5)*.10;float n=fbm(u*50.,vec2(50.));float d=pow(pow(abs(f.x)*2.08,3.)+pow(abs(f.y)*2.12,3.),.3333)*(1.+.10*(k2-.5));float s=smoothstep(1.,.74,d+(n-.5)*.10);float dm=sqrt(max(0.,1.-d*d));vec2 pq=vec2(f.x*.20+k*5.,f.y*.17+k2*7.);vec3 pt=pa(pq,0.);c=mix(vec3(.25,.255,.27),vec3(.48,.45,.415),k)*soft(pt,.8)*(.78+.4*n);c=mix(c,c*vec3(1.2,.95,.8),step(.8,k2)*.6);vec3 jt=mix(vec3(.10,.09,.075),vec3(.10,.125,.05),smoothstep(.4,.6,fbm(u*7.,vec2(7.))))*(.7+.6*n);c=mix(jt,c,s);pN+=(na(pq,0.).xy*2.-1.)*.6*s;h=s*(1.35+dm*1.15)+n*.18;r=mix(.95,.50+.14*n,s);}
 else if(T==37){ // running water
  float a=fbm(u*vec2(9.,5.)+.3*fbm(u*7.,vec2(7.)),vec2(9.,5.)),b=vn(u*vec2(40.,14.),vec2(40.,14.)),b2=vn(u*vec2(110.,34.),vec2(110.,34.));vec3 fv=vor(u*vec2(30.,18.)+a,vec2(30.,18.));float fo=smoothstep(.60,.76,a+.18*b)*(.55+.45*smoothstep(.12,.32,fv.y-fv.x));c=mix(vec3(.035,.11,.13),vec3(.11,.27,.29),a);c=mix(c,vec3(.78,.87,.88),fo*.75);h=a*1.6+b*.5+b2*.2;r=.05+.42*fo;}
 else if(T==38){ // tree bark
  vec3 d=pa(u*vec2(2.,1.),0.);c=vec3(.42,.37,.31)*soft(d,1.05);slope(na(u*vec2(2.,1.),0.),1.1);r=.95;}
}
void main(){vec3 c=vec3(0.);float h=0.,r=0.,m=0.,hx=0.,hy=0.,e=1./N;vec2 pn=vec2(0.);float hp=0.;
 for(int k=0;k<3+spZ;k++){if(k>0&&P<2)break;vec3 q;float a,b,d;pN=vec2(0.);hP=0.;M(k==0?vUv:fract(vUv+(k==1?vec2(e,0.):vec2(0.,e))),q,a,b,d);if(k==0){c=q;h=a;r=b;m=d;pn=pN;hp=hP;}else if(k==1)hx=a;else hy=a;}
 if(P==0)gl_FragColor=vec4(max(c,vec3(0.)),1.);
 else if(P==1){float h0=texture2D(Hm,vUv).a,b1=textureLod(Hm,vUv,2.6).a,b2=textureLod(Hm,vUv,4.6).a;float ca=clamp(1.-max(0.,b1-h0)*2.6-max(0.,b2-h0)*1.6,.18,1.);gl_FragColor=vec4(ca,clamp(r-max(0.,h0-b2)*.10,.04,1.),m,1.);}
 else{vec3 n=normalize(vec3(clamp(vec2(h-hx,h-hy)*N/512.*2.2,-3.,3.)+pn,1.));gl_FragColor=vec4(n*.5+.5,clamp((h+hp*PHK-Lo)/(Hi-Lo),0.,1.));}
}`;

// how high the bumps of each surface go: [lowest, highest, depth in world units]. No third number: bumps are only shaded, not raised
const HT={0:[-.02,1.0,.022],1:[0,1.45,.055],2:[-.5,1.0],4:[.0,1.15,.11],5:[-.8,.9],6:[0,1.2,.040],8:[0,1.4,.05],9:[0,1.2,.018],10:[0,1.5,.075],11:[-.1,.7],13:[-.65,.14],14:[.2,2.3],15:[0,1.7,.09],16:[0,2.0,.10],17:[0,1.7],19:[0,.8],20:[.2,2.],21:[-.4,.75,.02],22:[-.1,.5],23:[0,1.7],25:[0,1.6],26:[0,1,.06],27:[0,1.6,.10],28:[-.1,.8],29:[0,3.0,.10],30:[-1.8,3,.18],31:[-.1,1.85,.10],32:[0,.9],33:[0,2,.07],34:[0,2.4],35:[-2.6,2.9,.16],36:[0,2.75,.19],37:[0,2.3],38:[0,1]};
const PHK={0:.12,1:.35,2:.4,3:.1,5:.45,9:.15,11:.2,14:.4,15:.6,17:.4,18:.2,20:.35,22:.2,23:.6,25:.35,28:.3,30:.4,32:.2,38:1};
// which photographs each surface is painted from
const PHOTO={0:['oak'],1:['oak'],2:['plaster'],3:['canvas'],4:['rockt'],5:['conc'],9:['canvas'],11:['canvas'],14:['snow'],15:['soil','moss'],16:['rockt'],17:['wool'],18:['oak'],20:['sand'],22:['oak'],23:['grass'],25:['asphalt'],28:['conc'],30:['conc'],32:['canvas'],33:['conc'],35:['rust'],36:['rockt'],38:['barko']};
const MEAN={"oak":[0.3705,0.1841,0.0863],"deck":[0.1135,0.0742,0.0412],"plaster":[0.2761,0.251,0.1989],"brick":[0.161,0.0855,0.0531],"conc":[0.2544,0.2209,0.1637],"canvas":[0.3377,0.3227,0.2871],"wool":[0.194,0.1826,0.1649],"snow":[0.828,0.8687,0.9214],"soil":[0.1456,0.077,0.0352],"moss":[0.074,0.0994,0.0241],"sand":[0.6186,0.4832,0.2812],"grass":[0.1055,0.148,0.0321],"asphalt":[0.0358,0.0352,0.0385],"rockg":[0.2072,0.2082,0.1758],"rockt":[0.2428,0.1906,0.1444],"stone":[0.4483,0.3482,0.1959],"rust":[0.0884,0.0505,0.0349],"corr":[0.4717,0.4555,0.4421],"slab":[0.1006,0.0659,0.048],"litter":[0.1439,0.0662,0.0263],"needles":[0.0923,0.0483,0.0273],"gravel":[0.2188,0.1871,0.1452],"greywood":[0.1457,0.1056,0.0752],"barko":[0.1562,0.1224,0.0867],"barkb":[0.3219,0.321,0.325],"barkp":[0.1438,0.0701,0.0392],"barkm":[0.2103,0.1601,0.1065],"hedge":[0.0144,0.0468,0.0051],"cliff":[0.2489,0.0988,0.0406]};
const STO={plaster:1,concrete:1,snow:1,cloud:1,sand:1,felt:1,turf:1,rubber:1,card:1,towel:1,terra:1};
const FAB={felt:1,canvas:1,knit:1,towel:1,cord:1,ticking:1};

// name: [shader id, world units covered by one tile, extra material settings]
export const MATS = {
  oak:[0,12], attic:[1,11], plaster:[2,14], paper:[3,16], brick:[4,14], concrete:[5,14], tile:[6,14], marble:[7,20],
  cord:[8,7], canvas:[9,4], knit:[10,5], card:[11,7], steel:[12,5], enamel:[13,10], snow:[14,16], soil:[15,16],
  slate:[16,14], felt:[17,7], walnut:[18,10], pages:[19,2.4], sand:[20,12], leather:[21,5], birch:[22,8], turf:[23,14],
  plastic:[24,8], rubber:[25,10],
  ticking:[29,9], bark:[38,6], moon:[30,16], wax:[31,10], page:[32,16], cloud:[14,20,{color:0xffffff}],
  paving:[33,12], towel:[34,7], corr:[35,8], cobble:[36,9], stream:[37,6],
  belt:[26,4], wicker:[27,4], terra:[28,8], glass:[24,8,{glass:1}],
  brass:[12,5,{color:0xd9a441,rough:.8}], copper:[12,5,{color:0xe59a68,metal:.55}], gold:[12,5,{color:0xffc04a,rough:.55}],
  porcelain:[24,8,{physical:1}], ice:[7,9,{physical:1}], lacquer:[24,8,{physical:1}],
};

// rain on every surface: darker, shinier, with puddles that gather on flat ground, drop rings and passing cloud shade.
// How mirror-like a pixel is goes into alpha, for the reflection pass.
function wetten(s,U,dep,sto){ Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vWN;').replace('#include <project_vertex>','#include <project_vertex>\n vWP=(modelMatrix*vec4(transformed,1.)).xyz; vWN=normalize(mat3(modelMatrix)*objectNormal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWP,vWN;uniform sampler2D uGT;uniform vec4 uGB;uniform float uGK;uniform float uCau,uWet,uPud,uRain,uT,uCl,uPol,uDet;
float wh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
vec2 drop(vec2 p,float t){vec2 i=floor(p),f=fract(p)-.5,o=vec2(0.);float k=wh(i),q=fract(t*(.7+.5*k)+k*9.);vec2 c=(vec2(wh(i+3.1),wh(i+7.7))-.5)*.5;vec2 d=f-c;float l=length(d);float w=(l-q*.42);o=d/(l+.001)*sin(w*62.)*smoothstep(.07,.0,abs(w))*(1.-q)*(1.-q);return o;}
float mirror=0.;${sto?'float stW=0.;vec2 stU(vec2 u){return vec2(u.x*.736+u.y*.552,-u.x*.552+u.y*.736)*.93+vec2(.37,.61);}':''}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 { float upD=normalize(vWN).y; float ds=length(vViewPosition); if(uDet>.01){ float mv=wn(vWP.xz*.085+vWP.y*.11)*.6+wn(vWP.xz*.29+vWP.yy*.2+3.)*.4; diffuseColor.rgb*=1.+(mv-.5)*.20*uDet; roughnessFactor=clamp(roughnessFactor+(mv-.5)*.10*uDet,.03,1.);
   float nr=smoothstep(8.,1.6,ds)*uDet; if(nr>.01){ vec3 an=abs(vWN); vec2 dp=an.y>.6?vWP.xz:an.x>an.z?vWP.zy:vWP.xy; float g0=wn(dp*46.)*.6+wn(dp*113.+5.)*.4; vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition); vec3 r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dFdx(g0)*r1+dFdy(g0)*r2); normal=normalize(abs(dt)*normal-gr*.0035*nr); diffuseColor.rgb*=1.+(g0-.5)*.16*nr; roughnessFactor=clamp(roughnessFactor+(g0-.5)*.16*nr,.03,1.); } }
  if(uDet>.5&&upD>.93){ vec2 fp=vWP.xz; float use=wn(fp*.052+3.)*.65+wn(fp*.13)*.35; float cor=0.; if(uGK>.01){ vec2 gq=(fp-uGB.xy)*uGB.zw; if(gq.x>.02&&gq.y>.02&&gq.x<.98&&gq.y<.98){ vec4 g=texture2D(uGT,gq); cor=(1.-g.r)*smoothstep(1.,.2,abs(vWP.y-g.g)); } } float gn=wn(fp*3.1)*.5+wn(fp*9.7)*.3+wn(fp*27.)*.2; float du=smoothstep(.10,.62,cor*(.55+.9*gn)); float lu=dot(diffuseColor.rgb,vec3(.33)); diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.55,vec3(.30,.275,.24)*(.5+lu),.45),du*.62*(1.-metalnessFactor*.6)); roughnessFactor=mix(roughnessFactor,.92,du*.7);
   float wk=0.; for(int i=0;i<2;i++){ vec2 ce=floor(fp/(9.+float(i)*4.)+float(i)*.5); vec2 o=(vec2(wh(ce+float(i)*7.),wh(ce+11.3))-.5)*7.; vec2 e=(fract(fp/(9.+float(i)*4.)+float(i)*.5)-.5)*(9.+float(i)*4.)-o; float R=2.6+4.*wh(ce+3.7),l=length(e),an=atan(e.y,e.x),a0=wh(ce+5.1)*6.283; float da=abs(mod(an-a0+3.1416,6.2832)-3.1416); float w1=smoothstep(.055,.02,abs(l-R))+smoothstep(.05,.02,abs(l-R-.26))*.8; wk=max(wk,w1*smoothstep(.75+.5*wh(ce+1.9),.25,da)*step(.45,wh(ce+2.2))); } wk*=(.35+.65*gn)*(1.-du)*smoothstep(.10,.30,1.-abs(roughnessFactor-.45)); diffuseColor.rgb*=1.-.34*wk*smoothstep(.04,.18,lu); roughnessFactor=clamp(roughnessFactor+(use-.5)*-.20*step(roughnessFactor,.6)+wk*.2,.04,1.); }
  mirror=uPol*smoothstep(.52,.10,roughnessFactor)*smoothstep(.93,.995,upD)*.55; }
 if(uWet>.001){ float up=normalize(vWN).y; float ex=smoothstep(.25,.95,up); vec2 wp=vWP.xz; float n1=wn(wp*.15)*.58+wn(wp*.41+7.)*.3+wn(wp*1.9)*.12; float pu=smoothstep(.63-.22*uPud,.67-.18*uPud,n1)*smoothstep(.982,.998,up)*step(.01,uPud); float w=uWet*mix(.45,1.,ex); float por=(1.-metalnessFactor)*smoothstep(.12,.6,roughnessFactor);
  float pk2=smoothstep(.02,.22,uWet); w=max(w,pu*pk2); diffuseColor.rgb*=mix(1.,mix(.55,.36,pu),w*por); roughnessFactor=mix(roughnessFactor,roughnessFactor*.38+.05,w); roughnessFactor=mix(roughnessFactor,.04,pu*pk2);
  vec2 rp=vec2(0.); if(uRain>.01&&up>.9){ rp=(drop(wp*1.7,uT)+drop(wp*2.3+4.,uT*1.13+.4)*.8)*uRain; } rp+=vec2(wn(wp*2.4+uT*.8)-.5,wn(wp*2.4-uT*.7+9.)-.5)*.02;
  vec3 pn=normalize((viewMatrix*vec4(rp.x*.5,1.,rp.y*.5,0.)).xyz); normal=normalize(mix(normal,pn,clamp(pu*pk2,0.,.97))); if(uRain>.01)normal=normalize(normal+(viewMatrix*vec4(rp.x,0.,rp.y,0.)).xyz*.35*ex*(1.-pu));
  mirror=max(mirror,mix(uWet*.30*ex*ex,.94*pk2,pu)*smoothstep(.55,.9,up)); }`).replace('#include <opaque_fragment>',`if(uCl>.001){ float cs=wn(vWP.xz*.021+vec2(uT*.05,uT*.031))*.65+wn(vWP.xz*.06+vec2(uT*.05,uT*.03))*.35; outgoingLight*=1.-uCl*.36*smoothstep(.44,.62,cs); }
if(uCau>.01){ float cu=smoothstep(.1,.9,normalize(vWN).y); vec2 cp=vWP.xz*.42; vec2 cw=vec2(wn(cp*.7+uT*.16),wn(cp*.7+9.-uT*.13))*2.6; float c1=1.-abs(wn(cp+cw+uT*.11)*2.-1.),c2=1.-abs(wn(cp*1.27-cw.yx+5.-uT*.14)*2.-1.); float cc=pow(c1*c2,3.4); outgoingLight*=1.+uCau*cu*(cc*3.4-.28); }
#include <opaque_fragment>
 gl_FragColor.a=1.-mirror;`).replace('#include <aomap_fragment>',`#include <aomap_fragment>
 if(uGK>.01){ vec2 gq=(vWP.xz-uGB.xy)*uGB.zw; vec2 ge=smoothstep(vec2(0.),vec2(.04),gq)*smoothstep(vec2(0.),vec2(.04),1.-gq); float gm=ge.x*ge.y*uGK; if(gm>.01){ vec4 g=texture2D(uGT,gq); float up=normalize(vWN).y; float a1=mix(1.,g.r,smoothstep(1.1,.2,abs(vWP.y-g.g))*smoothstep(.15,.8,up)); float a2=1.-.45*exp(-max(vWP.y-g.b,0.)*.8)*smoothstep(.75,.1,abs(up)); float ga=mix(1.,a1*a2,gm); reflectedLight.indirectDiffuse*=ga; reflectedLight.directDiffuse*=mix(1.,ga,.42); reflectedLight.indirectSpecular*=mix(1.,ga,.7); } }`);
  // the same photograph laid a second time, turned and shifted, so that no pattern repeats across a wide floor
  if(sto){ const C=THREE.ShaderChunk; s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`{ float w1=wn(vWP.xz*.21+vWP.yy*.17)*.6+wn(vWP.xz*.63+vWP.yx*.3+9.)*.4; stW=smoothstep(.42,.58,w1); }
 vec4 sampledDiffuseColor=mix(texture2D(map,vMapUv),texture2D(map,stU(vMapUv)),stW); diffuseColor*=sampledDiffuseColor;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*mix(texture2D(roughnessMap,vRoughnessMapUv).g,texture2D(roughnessMap,stU(vRoughnessMapUv)).g,stW);').replace('#include <normal_fragment_maps>',C.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;','vec3 mapN; { vec3 a=texture2D(normalMap,vNormalMapUv).xyz*2.-1.,b=texture2D(normalMap,stU(vNormalMapUv)).xyz*2.-1.; b.xy=vec2(b.x*.8-b.y*.6,b.x*.6+b.y*.8); mapN=mix(a,b,stW); }')).replace('#include <aomap_fragment>',C.aomap_fragment.replace('texture2D( aoMap, vAoMapUv ).r','mix(texture2D(aoMap,vAoMapUv).r,texture2D(aoMap,stU(vAoMapUv)).r,stW)')); }
  // depth: slide the lookup along the view until it meets the bumps, then read every map from there
  if(dep){ const C=THREE.ShaderChunk,G=t=>t.replace(/texture2D\( (\w+), v\w+Uv \)/g,'textureGrad( $1, pUv, pDx, pDy )'); s.uniforms.uDep={value:dep}; s.uniforms.uPom=U.uPom; s.fragmentShader='uniform float uDep,uPom;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 pUv=vMapUv,pDx=dFdx(vMapUv),pDy=dFdy(vMapUv);
 { float pd=length(vViewPosition),pk=smoothstep(30.,7.,pd)*uPom; if(pk>.02){ vec3 pn=normalize(vNormal); mat3 tb=getTangentFrame(-vViewPosition,pn,vMapUv); vec3 ev=normalize(vViewPosition); vec3 vt=vec3(dot(ev,tb[0]),dot(ev,tb[1]),max(dot(ev,pn),.16)); vec2 sl=-vt.xy/vt.z*uDep*pk; const float NS=14.; float hy=1.,la=0.,ph=1.; vec2 u0=pUv; float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.6;
  for(float i=0.;i<NS;i++){ float t=(i+jt)/NS; hy=1.-t; vec2 q=u0+sl*t; float hh=textureGrad(normalMap,q,pDx,pDy).a; if(hh>=hy){ float b=hh-hy,a=ph-la; float w=a/(a+b+1e-4); pUv=u0+sl*mix(max(t-1./NS,0.),t,w); break; } ph=hy; la=hh; pUv=q; } } }
`+G(C.map_fragment)).replace('#include <roughnessmap_fragment>',G(C.roughnessmap_fragment)).replace('#include <metalnessmap_fragment>',G(C.metalnessmap_fragment)).replace('#include <normal_fragment_maps>',G(C.normal_fragment_maps)).replace('#include <aomap_fragment>',G(C.aomap_fragment)); } }

// ---- photographs, shared by every surface that is painted from them
const PHOTOS={},TL=new THREE.TextureLoader(),TEXURL=new URL('../tex/',import.meta.url).href; let white,flatN; const plainTex=(a)=>{const t=new THREE.DataTexture(new Uint8Array(a),1,1);t.needsUpdate=true;return t;};
export const picture=(f,srgb,o={})=>new Promise(res=>{ let n=0; const go=()=>TL.load(TEXURL+f,t=>{ if(o.rep!==0)t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace; t.anisotropy=o.aniso||4; res(t); },undefined,()=>{ if(n++<2)setTimeout(go,350*n); else{console.warn('picture skipped: '+f);res(null);} }); go(); });
export const photo=(n,small)=>{ const k=n+(small?'_s':''); return PHOTOS[k]||(PHOTOS[k]=(()=>{const e={ok:0,c:null,n:null};e.p=Promise.all([picture(k+'.webp',1),picture(k+'_n.webp',0)]).then(([c,m])=>{e.c=c;e.n=m;e.ok=1;return e;});return e;})()); };
// a surface never waits for its picture: it wears the picture's average colour until the real one arrives, or for good if it never does
const PLAIN={}; const plainOf=n=>PLAIN[n]||(PLAIN[n]=(()=>{const m=MEAN[n]||[.4,.4,.4],c=x=>Math.round(255*Math.min(1,x<=.0031308?x*12.92:1.055*Math.pow(x,1/2.4)-.055)),t=plainTex([c(m[0]),c(m[1]),c(m[2]),255]);t.colorSpace=THREE.SRGBColorSpace;return t;})());
export const lay=(n,small,fn)=>{ const e=photo(n,small),f=()=>fn(e.c||plainOf(n),e.n||(flatN||(flatN=plainTex([128,128,128,255])))); f(); if(!e.ok)e.p.then(f); };
export const photosOf=names=>[...new Set(names.flatMap(n=>PHOTO[(MATS[n]||MATS.oak)[0]]||[]))];

export class Tex {
  constructor(renderer, size, lv=2){ this.wet={uWet:{value:0},uPud:{value:0},uRain:{value:0},uT:{value:0},uCl:{value:0},uPol:{value:1},uDet:{value:1},uGT:{value:null},uGB:{value:new THREE.Vector4(0,0,1,1)},uGK:{value:0},uPom:{value:1},uCau:{value:0},uBnc:{value:new THREE.Color(0,0,0)}}; this.hq=lv>1; this.lv=lv; this.r=renderer; this.size=size; this.small=size<1024; this.cache={}; this.mats={}; this.used=new Set(); this.aniso=Math.min(12,renderer.capabilities.getMaxAnisotropy());
    this.scene=new THREE.Scene(); this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1); white=white||plainTex([255,255,255,255]); flatN=flatN||plainTex([128,128,0,255]);
    this.painter=id=>new THREE.ShaderMaterial({defines:{MATERIAL:id,PHK:(PHK[id]||0).toFixed(3)},uniforms:{P:{value:0},N:{value:this.size},Lo:{value:0},Hi:{value:1},Hm:{value:null},Pa:{value:white},Pan:{value:flatN},Pb:{value:white},Pbn:{value:flatN},Ma:{value:new THREE.Vector3(1,1,1)},Mb:{value:new THREE.Vector3(1,1,1)}},fragmentShader:FRAG,depthTest:false,
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'});
    this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)); this.scene.add(this.quad); this.jobs=[];
    // pictures are ordered here and painted all together, just before anything is drawn: that way their shaders are built side by side
    const r=this.r; r.__tex=this; if(!r.__paint){ r.__paint=r.render; r.render=(...a)=>{ r.__tex.flush(); return r.__paint(...a); }; } }
  // fetch the photographs a set of surfaces needs, before it is wanted
  need(names){ return Promise.all(photosOf(names).map(n=>photo(n,this.small).p)); }
  flush(){ if(!this.jobs.length)return; const J=this.jobs,r=this.r; this.jobs=[]; const old=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel();
    const all=new THREE.Scene(); for(const j of J){ j.m=this.painter(j.id); const q=new THREE.Mesh(this.quad.geometry,j.m); q.frustumCulled=false; all.add(q); }
    r.setRenderTarget(J[0].rt[0]); if(J.length>1)r.compile(all,this.cam);
    for(const j of J){ const u=j.m.uniforms; u.Lo.value=j.ht[0]; u.Hi.value=j.ht[1]; let late=[]; (PHOTO[j.id]||[]).forEach((n,i)=>{ const e=photo(n,this.small); if(!e.ok){late.push(e.p);return;} const [a,b,c]=i?['Pb','Pbn','Mb']:['Pa','Pan','Ma']; if(e.c){u[a].value=e.c;u[c].value.fromArray(MEAN[n]);} if(e.n)u[b].value=e.n; }); if(late.length&&!j.again){ j.again=1; Promise.all(late).then(()=>{ if(this.cache[j.id]===j.out)this.jobs.push(j); }); }
      this.quad.material=j.m; for(const p of [0,2,1]){ u.P.value=p; u.Hm.value=p===1?j.rt[2].texture:null; r.setRenderTarget(j.rt[p]); r.__paint(this.scene,this.cam); } j.m.dispose(); }
    r.setRenderTarget(old,face,mip); }
  maps(id){ this.used.add(id); if(this.cache[id])return this.cache[id]; const out=[],rts=[];
    for(const p of [0,2,1]){ const rt=new THREE.WebGLRenderTarget(this.size,this.size,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,
        wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false,anisotropy:this.aniso,colorSpace:p===0?THREE.SRGBColorSpace:THREE.NoColorSpace});
      rts[p]=rt; out[p]=rt.texture; }
    out.rts=rts; this.jobs.push({id,rt:rts,out,ht:HT[id]||[0,1]}); return this.cache[id]=out; }
  // let go of surfaces that the place you are in does not use, so that memory stays level however many places you visit
  sweep(max=26){ const ids=Object.keys(this.cache).map(Number); if(ids.length<=max)return; for(const id of ids)if(!this.used.has(id)){ this.cache[id].rts.forEach(t=>t.dispose()); delete this.cache[id]; for(const n in this.mats)if((MATS[n]||MATS.oak)[0]===id){this.mats[n].dispose();delete this.mats[n];} } }
  sharp(a){ this.aniso=Math.min(a,this.r.capabilities.getMaxAnisotropy()); for(const id in this.cache)for(const t of this.cache[id]){t.anisotropy=this.aniso;} for(const id in this.cache)this.cache[id].rts.forEach(rt=>{ const p=this.r.properties.get(rt.texture); if(p.__webglTexture){const g=this.r.getContext(),e=g.getExtension('EXT_texture_filter_anisotropic');if(e){g.bindTexture(g.TEXTURE_2D,p.__webglTexture);g.texParameterf(g.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,this.aniso);this.r.state.reset();}} }); }
  dispose(){ for(const id in this.cache)this.cache[id].rts.forEach(t=>t.dispose()); for(const n in this.mats)this.mats[n].dispose(); this.cache={};this.mats={};this.jobs=[]; }
  get(name){ if(this.mats[name])return this.mats[name]; const d=MATS[name]||MATS.oak; const [c,o,n]=this.maps(d[0]); const x=d[2]||{};
    const m=x.glass?new THREE.MeshPhysicalMaterial({transparent:true,opacity:.22,clearcoat:1,clearcoatRoughness:.02,depthWrite:false,side:THREE.DoubleSide}):x.physical?new THREE.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.04}):FAB[name]&&this.hq?new THREE.MeshPhysicalMaterial({sheen:1,sheenRoughness:.48,sheenColor:new THREE.Color(.20,.19,.18)}):new THREE.MeshStandardMaterial();
    m.map=c; m.roughnessMap=o; m.metalnessMap=o; m.normalMap=n; m.aoMap=o; m.aoMapIntensity=1; const dep=this.hq&&!x.glass&&HT[d[0]]?.[2]?HT[d[0]][2]/d[1]:0; m.roughness=x.rough||1; m.metalness=x.metal??1; m.vertexColors=true; if(x.color)m.color.set(x.color);
    m.name=name; if(!x.glass)m.onBeforeCompile=s=>wetten(s,this.wet,dep); const sto=!dep&&!x.glass&&this.lv>0&&STO[name]; if(sto)m.onBeforeCompile=s=>wetten(s,this.wet,0,1); const ck=(x.glass?'g':'w')+(dep>0?'d':'')+(sto?'s':'')+(name==='belt'||name==='stream'?'b':''); m.customProgramCacheKey=()=>ck; if(name==='belt'||name==='stream'){ this.scroll=this.scroll||{value:0}; m.onBeforeCompile=s=>{ wetten(s,this.wet,0); s.uniforms.uSc=this.scroll; s.vertexShader='uniform float uSc;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv.y-=uSc; vNormalMapUv.y-=uSc; vRoughnessMapUv.y-=uSc; vMetalnessMapUv.y-=uSc; vAoMapUv.y-=uSc;'); }; } if(x.glass){m.metalnessMap=null;m.metalness=0;m.roughnessMap=null;m.roughness=.05;m.map=null;m.aoMap=null;} return this.mats[name]=m; }
}
export const tileOf = n => (MATS[n]||MATS.oak)[1];
