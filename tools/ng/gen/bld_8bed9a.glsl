/* surface bld_8bed9a (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;
uniform float uNm,fxR;
vec3 nmTurn(vec3 N,vec3 pos,vec2 uv,vec2 m){vec3 q0=dFdx(pos),q1=dFdy(pos);vec2 a=dFdx(uv),b=dFdy(uv);vec3 p=cross(q1,N),q=cross(N,q0),T=p*a.x+q*b.x,B=p*a.y+q*b.y;float d=max(dot(T,T),dot(B,B));return d<=0.?N:normalize(N+(T*m.x+B*m.y)*inversesqrt(d));}
uniform sampler2D uNp,uNs,uNw;vec3 nQ=vec3(0.);uniform vec3 uSkT,uSkH;vec2 gC=vec2(0.),gS=vec2(3.,3.5);float gF=1.,gI=0.,sgn=0.,w=0.;varying vec3 vU;flat varying vec4 vD;varying vec2 vWp;uniform vec4 uCut,uImgB;uniform sampler2D uImg;float wn=0.,lt=0.,gm=0.;
float h1(float p){return fract(sin(p*127.1)*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float dn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float bx(vec2 g,vec4 b,vec2 e){return smoothstep(b.x-e.x,b.x+e.x,g.x)*smoothstep(b.y+e.x,b.y-e.x,g.x)*smoothstep(b.z-e.y,b.z+e.y,g.y)*smoothstep(b.w+e.y,b.w-e.y,g.y);}
/* an opening cut into the wall: x0,x1,y0,y1 in the bay, with an optional arched head */
float opn(vec2 g,vec4 r,vec2 e,float ar,vec2 cs){float x=(g.x-(r.x+r.y)*.5)/max(.001,(r.y-r.x)*.5);float top=r.w-ar*(1.-sqrt(max(0.,1.-min(1.,x*x))))*(r.y-r.x)*.5*cs.x/cs.y;return bx(g,vec4(r.xyz,top),e);}
vec3 hpal(float s){int i=int(s*9.99);if(i==0)return vec3(.66,.55,.40);if(i==1)return vec3(.74,.68,.57);if(i==2)return vec3(.80,.78,.73);if(i==3)return vec3(.57,.44,.31);if(i==4)return vec3(.70,.62,.49);if(i==5)return vec3(.52,.49,.46);if(i==6)return vec3(.78,.72,.62);if(i==7)return vec3(.62,.50,.40);if(i==8)return vec3(.83,.81,.77);return vec3(.60,.56,.49);}
vec3 pal(float k,float s){int i=int(s*7.99);
 if(k>14.5)return mix(vec3(.92,.90,.85),vec3(.86,.82,.74),s);
 if(k>7.5){if(k<8.5)return mix(vec3(.80,.75,.66),vec3(.70,.70,.68),s);if(k<9.5)return mix(vec3(.90,.90,.88),vec3(.84,.86,.86),s);if(k<10.5)return mix(vec3(.80,.70,.54),vec3(.74,.62,.46),s);if(k<11.5)return mix(vec3(.82,.77,.68),vec3(.70,.66,.60),s);if(k<12.5)return mix(vec3(.60,.62,.62),vec3(.78,.74,.66),s);if(k<13.5)return vec3(.88,.88,.86);return mix(vec3(.86,.80,.68),vec3(.78,.72,.60),s);}
 if(k>1.5&&k<2.5){if(i<2)return vec3(.50,.55,.58);if(i<4)return vec3(.62,.60,.55);if(i<6)return vec3(.40,.42,.43);return vec3(.70,.69,.66);}
 if(i==0)return vec3(.68,.60,.48);if(i==1)return vec3(.60,.49,.36);if(i==2)return vec3(.74,.72,.68);if(i==3)return vec3(.52,.48,.43);if(i==4)return vec3(.66,.56,.42);if(i==5)return vec3(.48,.37,.28);if(i==6)return vec3(.76,.71,.62);return vec3(.57,.54,.51);}




float kd=0.;float sd=0.;float part=0.;float u=0.;float y=0.;float H=0.;

/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
if(uCut.w>0.&&vFd<uCut.w){float q=length((fragCoord-uCut.xy)/vec2(1.,1.5))/uCut.z;if(q<1.&&fract(dot(floor(fragCoord),vec2(.75487766,.56984029)))>smoothstep(.55,1.,q)+.12)discard;}kd=floor(vD.y*16.+.5);sd=vD.x;part=vD.z;vec3 base=pal(kd,vD.w);u=vU.x;y=vU.y;H=vU.z;
 if(part<.25&&(kd<2.5||(kd>8.5&&kd<12.5)||kd>14.5)){
  float ins=step(8.5,kd)*step(kd,11.5),isH=max(1.-step(.5,kd),step(14.5,kd)),isT=max(step(1.5,kd)*step(kd,2.5),step(11.5,kd)*step(kd,12.5)),isA=1.-isH-isT,bw=isH>.5?3.5:isA>.5?3.1:1.7,fhn=isH>.5?3.9:isA>.5?(ins>.5?3.9:3.3):3.9,par=kd>14.5?.02:1.;
  float nf=max(1.,floor((H-par)/fhn+.5)),fh=(H-par)/nf;vec2 cs=vec2(bw,fh),cc=vec2(u,y/fh),g=fract(cc),fw=fwidth(cc),e=fw*.6+.003;float col=floor(cc.x),fl=floor(cc.y+.001),far=smoothstep(.3,.95,max(fw.x,fw.y));
  float um=u*bw;vec3 vv=normalize(vViewPosition),nn=normalize(vNormal);if(dot(nn,vv)<0.)nn=-nn;vec3 tt=vec3(-nn.z,0.,nn.x);vec3 d=vec3(-dot(vv,tt),-vv.y,max(.12,dot(vv,nn)));vec3 sn=vec3(dot(uSunD,tt),uSunD.y,dot(uSunD,nn));
  float st=h1(sd+.37),cr=h1(col*.731+sd*5.),fr=h2(vec2(col,fl)+sd*17.),roof=step(H-par,y);vec4 r=vec4(.3,.7,.24,.78);float D=.28,ar=0.,on=1.,av=.2,mul=1.,sur=0.,bal=0.,shop=0.;vec3 frm=vec3(.88,.87,.84),pan=vec3(.45);float pm=0.;
  base=isT>.5?pal(2.,vD.w):hpal(vD.w);
  float crs=0.,stn=0.;
  if(isH>.5){
   if(st<.24){r=cr>.62?vec4(.16,.84,.2,.8):vec4(.31,.69,.2,.8);sur=1.;stn=1.;frm=vec3(.30,.22,.16);}
   else if(st<.46){r=cr>.55?vec4(.06,.94,.07,.86):vec4(.38,.62,.07,.86);base=mix(vec3(.84,.83,.80),vec3(.74,.73,.71),vD.w);frm=vec3(.10,.10,.11);D=.42;pm=step(.72,cr)*step(1.,fl);pan=vec3(.36,.22,.13);}
   else if(st<.66){r=vec4(.27,.73,.18,.86);ar=1.;sur=1.;base=mix(base,vec3(.78,.67,.50),.5);frm=vec3(.34,.24,.17);D=.34;}
   else if(st<.84){r=cr>.5?vec4(.22,.78,.2,.8):vec4(.36,.64,.12,.88);stn=1.;base=mix(vec3(.50,.35,.24),vec3(.60,.46,.33),vD.w);sur=1.;frm=vec3(.86,.85,.82);}
   else{r=cr>.6?vec4(.05,.95,.3,.8):vec4(.42,.58,.06,.92);base=mix(vec3(.46,.46,.46),vec3(.66,.65,.63),vD.w);frm=vec3(.08);D=.4;pm=step(cr,.25);pan=vec3(.20,.20,.21);}
   on=step(.13,cr)*step(.1,fr+step(.5,fl));av=.17;
  }else if(isA>.5){
   bal=step(.66,h1(mod(col,5.)*.37+sd*3.));float as=floor(st*4.);
   if(as<.5){base=mix(vec3(.72,.62,.47),vec3(.62,.50,.36),vD.w);pan=base*.72;pm=1.;}
   else if(as<1.5){base=mix(vec3(.84,.82,.76),vec3(.74,.70,.62),vD.w);}
   else if(as<2.5){base=mix(vec3(.70,.57,.48),vec3(.78,.70,.60),vD.w);sur=1.;}
   else{base=mix(vec3(.80,.79,.77),vec3(.60,.59,.57),vD.w);pan=vec3(.24,.24,.25);pm=step(.5,cr);frm=vec3(.12);}
   r=cr>.45?vec4(.2,.8,.3,.8):vec4(.3,.7,.3,.8);D=.22;if(bal>.5){r=vec4(.07,.93,.32,.93);D=1.25;}
   av=.26;
   if(ins>.5){bal=0.;pm=0.;sur=0.;base=pal(kd,vD.w)*.96;D=.36;if(kd<9.5){r=vec4(.03,.97,.3,.82);frm=vec3(.45,.48,.5);float ap=step(fract(u/8.+h1(sd)),.125);base=mix(base,mix(vec3(.12,.36,.46),vec3(.16,.42,.30),step(.5,h1(sd+.4))),ap);on=1.-ap;av=.45;}else if(kd<10.5){r=vec4(.16,.84,.3,.82);sur=1.;pan=base*.8;}else{r=cr>.3?vec4(.24,.76,.14,.86):vec4(.1,.9,.14,.86);frm=vec3(.2);sur=1.;}}
   if(fl<.5&&nf>2.5&&ins<.5){bal=0.;if(h1(sd+.61)>.45){shop=1.;r=vec4(.05,.95,.03,.7);D=.5;frm=vec3(.16);pm=0.;}else{r=vec4(.1,.9,-.1,.8);D=2.4;shop=2.;}}
  }else{
   float ts=floor(st*5.);gm=1.;frm=vec3(.52,.54,.55);
   if(ts<.5){r=vec4(.035,.965,.2,.985);D=.1;base=mix(vec3(.10,.20,.26),vec3(.16,.24,.25),vD.w);av=.78;}
   else if(ts<1.5){r=vec4(.17,.83,.16,.88);D=.5;base=mix(vec3(.72,.66,.56),vec3(.60,.57,.52),vD.w);av=.48;}
   else if(ts<2.5){r=vec4(-9.,9.,.3,.92);D=.38;base=mix(vec3(.76,.76,.74),vec3(.55,.57,.58),vD.w);av=.6;}
   else if(ts<3.5){r=vec4(.2,.8,-9.,9.);D=.6;base=mix(vec3(.78,.75,.69),vec3(.42,.40,.38),vD.w);av=.58;}
   else{float ct=step(.38,fract(u/9.+h1(sd)));r=ct>.5?vec4(.03,.97,.14,.985):vec4(.26,.74,.2,.84);D=ct>.5?.12:.45;base=ct>.5?vec3(.12,.21,.26):mix(vec3(.70,.64,.55),vec3(.56,.52,.47),vD.w);av=ct>.5?.8:.3;}
   if(fl<1.5&&nf>6.){r=vec4(.05,.95,-9.,9.);D=.7;av=.85;base=vec3(.30,.29,.28);}
   if(y>H-par-fh*1.05&&nf>8.){on=0.;base=mix(vec3(.50,.51,.52),vec3(.66,.65,.62),vD.w)*(1.-.45*step(.5,fract(y*1.6))*(1.-smoothstep(.2,.6,fwidth(y*1.6))));}
  }
  float lit=1.;if(far<.97){
  /* cladding: stone courses, joints and weathering */
  vec2 bk=vec2(um*.8+floor(y*2.)*.5,y*2.);float bf=1.-smoothstep(.15,.6,max(fwidth(bk.x),fwidth(bk.y)));if(isT<.5){base*=.94+.12*h2(floor(bk)+sd)*stn*bf+.03;base*=1.-.2*stn*bf*max(step(.93,fract(bk.y)),step(.95,fract(bk.x)));}
  nQ=vec3(um*.8,y,stn*(1.-isT));
  base*=.955+.07*h2(floor(vec2(um*.33,y*.5))+sd*3.)*(1.-far);
  float edg=(1.-far);
  /* panels beside the openings, floor lines */
  if(pm>.5)base=mix(base,pan,bx(g,vec4(max(0.,r.x-.16),min(1.,r.y+.16),r.z,r.w),e)*edg*(1.-roof)*(1.-bal));
  if(isA>.5&&shop<.5)base=mix(base,base*1.13,step(.93,g.y)*edg);
  if(sur>.5){vec4 q=vec4(r.x-.05,r.y+.05,r.z-.05,r.w+.05);base=mix(base,min(vec3(.95),base*1.28+.05),opn(g,q,e,ar,cs)*on*edg*(1.-roof));base*=1.-.35*bx(g,vec4(r.x-.05,r.y+.05,r.z-.085,r.z-.05),e)*on*edg*(1.-roof);}
  /* the opening itself: looking past the wall face to the glass set back inside */
  float m0=opn(g,r,e,ar,cs)*on*(1.-roof);vec2 sh=D*d.xy/d.z/cs;vec2 g2=g+sh;float in2=opn(g2,r,e,ar,cs);vec2 g3=g2+D*sn.xy/max(.05,sn.z)/cs;lit=sn.z>.02?opn(g3,r,e*1.5+.01,ar,cs):0.;
  float rev=m0*(1.-in2)*edg;vec3 rc=base*(g2.x<r.x||g2.x>r.y?.62:g2.y>r.w?.34:.95);
  if(bal>.5){ /* balcony: parapet in front, sliding door at the back */
   float door=bx(g2,vec4(.2,.8,.0,.86),e)*in2,sd2=mix(.42,1.,lit);vec3 bk2=base*.92*sd2;w=m0*door;float mu=step(abs(g2.x-.5),.015);base=mix(base,mix(rc*.8,bk2,in2),m0*edg);w*=1.-mu;base*=1.-.12*edg*step(r.z-.05,g.y)*step(g.y,r.z);float rl=step(.5,cr);base=mix(base,vec3(.25,.33,.36),rl*bx(g,vec4(.07,.93,.05,.3),e)*edg*.8);}
  else{vec2 p=(g2-r.xz)/(r.yw-r.xz);vec2 pw=.055/((r.yw-r.xz)*cs);float fm=0.;if(isT<.5||r.x>.1){fm=max(max(step(p.x,pw.x),step(1.-pw.x,p.x)),max(step(p.y,pw.y),step(1.-pw.y,p.y)));if((r.y-r.x)*cs.x>1.3)fm=max(fm,step(abs(p.x-.5),pw.x*.7));if(isH>.5&&ar<.5)fm=max(fm,step(abs(p.y-.72),pw.y*.6)*sur);}
   if(isT>.5&&r.x<-1.)fm=step(g2.x,.03);
   fm*=edg;w=m0*in2*(1.-fm);base=mix(base,rc,rev);base=mix(base,frm*mix(.45,1.,lit),m0*in2*fm);if(isT>.5&&r.z<-1.)base=mix(base,base*.55,m0*step(g.y,.16)*edg);w*=1.-step(g.y,.16)*edg*.75;}
  if(shop>1.5){w=0.;base=mix(base,vec3(.055,.052,.05)+base*.10*in2,m0);}
  /* box air conditioners under some windows, shop signs over the ground floor */
  if(isA>.5&&bal<.5&&shop<.5&&st>.2&&ins<.5){float ac=bx(g,vec4(.36,.62,.1,.24),e)*step(.52,fr)*edg*(1.-roof);base=mix(base,vec3(.70,.71,.70)*(1.-.35*step(.5,fract(g.x*46.))),ac);base*=1.-.25*bx(g,vec4(.38,.65,.05,.1),e)*step(.52,fr)*edg;}
  if(shop>.5&&shop<1.5){float sg=step(.74,g.y)*step(g.y,.95),bid=floor(u/3.+h1(sd)*3.),sc=h1(bid*1.7+sd*9.);vec3 sco=sc<.17?vec3(.62,.07,.07):sc<.34?vec3(.05,.25,.50):sc<.5?vec3(.05,.38,.24):sc<.67?vec3(.86,.62,.10):sc<.84?vec3(.90,.89,.86):vec3(.13,.12,.12);float tx=step(.82,g.y)*step(g.y,.9)*step(.2,fract(u/3.+h1(sd)*3.))*step(fract(u/3.+h1(sd)*3.),.8)*step(.38,h2(floor(vec2(u*9.,0.))+sd));base=mix(base,mix(sco,sc>.5&&sc<.84?vec3(.1):vec3(.95),tx*edg),sg);sgn=sg;}
  }
  float edg=1.-far;base=mix(base,base*1.1+.02,roof*step(H-.32,y));base*=1.-.22*roof*step(y,H-par+.12)*edg;
  base*=mix(.74,1.,smoothstep(0.,2.6,y));base*=1.-.10*(1.-far)*smoothstep(.35,.0,abs(H-par-y)-.0)*step(y,H-par);
  gC=cc;gS=cs;gF=far;gI=1.-step(.5,shop);wn=mix(w,av*(1.-roof)*on,far);
  lt=mix(step(shop>.5?.12:isT>.5?.52:.60,h2(vec2(shop>.5?floor(u/3.):col,fl)+sd*71.))*(.5+.5*h2(vec2(col,fl)+sd*13.)),isT>.5?.34:.24,far);
  vec3 gl=isT>.5?mix(vec3(.02,.075,.12),mix(vec3(.04,.13,.15),vec3(.11,.085,.05),step(.8,h1(sd+.21))),h1(sd+.8)):vec3(.035,.05,.062);base=mix(base,gl*mix(.7,1.,lit),wn);gm=isT>.5?1.:.35;
 }else if(part<.25){float gf=step(y,3.6);vec2 cell=kd<.5?vec2(mix(2.7,3.9,h1(sd+.1)),3.5):kd<1.5?vec2(mix(2.6,3.4,h1(sd+.1)),3.3):vec2(mix(1.5,3.2,h1(sd+.1)),3.7);
  vec2 cc=vec2(u,y)/cell,g=fract(cc),e=fwidth(cc)*.6+.004;float far=smoothstep(.35,.95,max(fwidth(cc.x),fwidth(cc.y)));float w=0.,av=.2,st=h1(sd+.37);
  if(kd<.5){float nar=step(.5,st),mod=step(.62,h1(sd+.9));w=bx(g,mod>.5?vec4(.1,.9,.16,.88):nar>.5?vec4(.36,.64,.26,.74):vec4(.24,.76,.28,.72),e);av=mod>.5?.5:nar>.5?.14:.22;w*=step(mod>.5?.0:.22,h2(floor(cc)+sd*31.));
   float stn=step(fract(u/(9.+8.*h1(sd+.3))+h1(sd+.6)),.34)*step(.35,h1(sd+.45));vec3 sc=mix(vec3(.60,.52,.42),vec3(.74,.68,.58),h1(sd+.7));float crs=step(.86,fract(y*1.6))+step(.9,fract(u*.9+floor(y*1.6)*.5))*.6;base=mix(base,sc*(1.-.12*crs*(1.-far))*(.92+.1*h2(floor(vec2(u*.9+floor(y*1.6)*.5,y*1.6)))),stn);nQ=vec3(u*.9,y*.8,stn);}
  else if(kd<1.5){float bal=step(.55,h1(floor(cc.x)*.37+sd*3.));w=bx(g,mix(vec4(.26,.74,.3,.76),vec4(.1,.9,.33,.92),bal),e);av=.34;base*=1.-.22*bal*(1.-far)*step(.33,g.y);base=mix(base,base*1.12,bal*(1.-far)*step(g.y,.3));}
  else if(kd<2.5){if(st<.6){w=bx(g,vec4(.05,.95,.1,.97),e);av=.8;}else{w=bx(g,vec4(-9.,9.,.36,.9),e);av=.52;}}
  else if(kd<3.5){float bw=4.2,ty=max(3.,H-2.1);vec2 q=vec2(fract(u/bw),y/ty),qw=vec2(fwidth(u/bw),fwidth(y/ty))*.6+.004,cs=vec2(bw,ty);float fr3=1.-smoothstep(.12,.45,fwidth(u/bw));
   base=mix(vec3(.72,.66,.55),vec3(.62,.50,.35),vD.w);base=mix(base,vec3(.80,.78,.73),step(.7,h1(sd+.2)));float bc=step(.4,h1(floor(u/bw)*.7+sd));
   float o1=opn(q,vec4(.20,.80,.06,.90),qw,1.,cs),o2=opn(q,vec4(.27,.73,.10,.84),qw,1.,cs);w=o2;av=.22;
   base=mix(base,base*1.18+.03,(o1-o2)*fr3);float ed=smoothstep(.0,.05,abs(q.x-.5)-.40);base*=1.-.14*ed*fr3;
   vec2 lt2=abs(fract(vec2(u,y)/vec2(.42,.42))-.5);float lat=step(.36,max(lt2.x,lt2.y))*(1.-smoothstep(.2,.6,fwidth(u/.42)));w*=1.-lat*.8;base=mix(base,mix(vec3(.62,.50,.28),vec3(.55,.55,.52),step(.5,vD.w)),o2*lat);
   float bd=step(H-1.75,y)*step(y,H-.75);vec2 zg=vec2(abs(fract(u/.9)-.5)*2.,(y-H+1.75));float zz=step(zg.x,zg.y);vec3 bcl=vD.w<.25?vec3(.10,.36,.38):vD.w<.5?vec3(.55,.42,.16):vD.w<.75?vec3(.45,.36,.26):vec3(.10,.26,.44);base=mix(base,mix(base*.86,bcl,zz*.8),bd*(1.-smoothstep(.2,.7,fwidth(u/.9))));
   base*=1.-.2*step(y,.7)*(1.-far);}
  else if(kd<4.5){w=0.;av=0.;base=mix(vec3(.66,.67,.67),vec3(.70,.64,.54),step(.5,vD.w))*(1.-.1*step(.5,fract(u*1.6))*(1.-smoothstep(.2,.6,fwidth(u*1.6))));}
  else if(kd<5.5){w=0.;av=0.;base=vec3(.82,.83,.82);}
  else if(kd<6.5){w=0.;av=0.;base=vec3(.84,.85,.85);}
  else if(kd<7.5){/* workshops and showrooms drawn from the satellite: a row of roll-up shutters and glass shop fronts with a plain fascia on the walls that face a road, plain plaster elsewhere */float fr=step(.06,vD.z),bw=5.6,bay=floor(u/bw),qx=fract(u/bw),q1=1.-smoothstep(.15,.5,fwidth(u/bw));w=0.;av=0.;
   base=mix(vec3(.80,.78,.73),vec3(.73,.69,.61),h1(sd+.2))*(1.-.06*step(.5,fract(y*.5))*q1);
   float dr=fr*step(y,3.9)*step(.07,qx)*step(qx,.93)*q1,gl=step(1.-mix(.25,.75,h1(sd+.4)),h1(bay*.37+sd*5.)),rib=1.-.16*step(.5,fract(y*5.))*(1.-smoothstep(.2,.6,fwidth(y*5.)));
   base=mix(base,mix(vec3(.60,.62,.63)*rib,vec3(.10,.13,.15),gl),dr);w=dr*gl*step(.25,y);av=.55;
   float fb=fr*step(4.1,y)*step(y,5.1);base=mix(base,mix(vec3(.28,.30,.32),vec3(.66,.63,.57),step(.5,h1(sd+.9))),fb*q1);
   base*=1.-.18*step(y,.35);}
  else if(kd>7.5&&kd<8.5){float ms=vD.w*255.>239.5?floor(vD.w*255.+.5)-240.:floor(h1(sd+2.3)*4.),band=step(H-4.2,y)*step(y,H-1.6),gl0=step(y,5.5);
   if(ms<.5){base=mix(vec3(.80,.74,.62),vec3(.74,.67,.55),h1(sd));float sl=bx(vec2(fract(u/7.),y/H),vec4(.42,.58,.12,.86),vec2(fwidth(u/7.),fwidth(y/H))*.6+.004);w=max(gl0*bx(vec2(fract(u/6.),y/5.5),vec4(.04,.96,.05,.9),vec2(fwidth(u/6.),fwidth(y/5.5))*.6+.004),sl*(1.-gl0));av=gl0>.5?.85:.12;base=mix(base,vec3(.62,.16,.12),band*(1.-far*.5));}
   else if(ms<1.5){base=vec3(.93,.93,.91);float fin=step(fract(u/1.9),.22);base*=1.-.13*fin*(1.-far)*step(5.5,y);w=gl0*bx(vec2(fract(u/6.),y/5.5),vec4(.04,.96,.05,.9),vec2(fwidth(u/6.),fwidth(y/5.5))*.6+.004)+step(H-7.,y)*step(y,H-2.)*(1.-fin)*.9;av=gl0>.5?.85:.35;base=mix(base,vec3(.10,.42,.64),band*.6*(1.-far*.5));}
   else if(ms<2.5){base=vec3(.17,.17,.18);float gb=step(fract(y/4.5),.06)+step(fract(u/12.),.025);base=mix(base,vec3(.78,.62,.30),min(1.,gb)*(1.-far));w=bx(vec2(fract(u/3.),fract(y/4.5)),vec4(.08,.92,.12,.9),vec2(fwidth(u/3.),fwidth(y/4.5))*.6+.004)*step(.5,h2(floor(vec2(u/3.,y/4.5))+sd));av=.45;gm=1.;base=mix(base,vec3(.85,.66,.28),band*.7*(1.-far*.5));}
   else{base=mix(vec3(.86,.79,.65),vec3(.80,.72,.58),h1(sd));vec2 ac=vec2(fract(u/5.)-.5,y);float arch=step(abs(ac.x),.32)*step(y,4.2+sqrt(max(0.,.1024-ac.x*ac.x))*3.)*step(.3,y);float arch2=step(abs(ac.x),.26)*step(5.6,y)*step(y,8.8+sqrt(max(0.,.0676-ac.x*ac.x))*2.)*step(9.,H);w=max(arch,arch2);av=.6;base=mix(base,vec3(.12,.38,.55),band*.5*(1.-far*.5));}
   float pj=1.-smoothstep(.1,.5,fwidth(u)/2.4);vec2 pq=vec2(fract(u/2.4),fract(y/1.6));base*=1.-.16*max(step(pq.x,.025),step(pq.y,.035))*pj*step(3.9,y);
   vec2 sg=vec2(fract(u/3.),y/3.9);float shp=bx(sg,vec4(.03,.97,.05,.93),vec2(fwidth(u/3.),fwidth(y/3.9))*.6+.004)*step(6.,H);base=mix(base,vec3(.12,.125,.13),step(y,3.9)*step(6.,H)*(1.-shp)*.8);w=max(w*step(4.8,y),shp);av=max(av*.6,.2);
   float bi2=floor(u/15.+h1(sd)*3.),b2=h1(bi2*1.7+sd*9.);vec2 bq=vec2(fract(u/15.+h1(sd)*3.),(y-4.15)/1.35);float brd=step(.12,bq.x)*step(bq.x,.12+.5*b2+.2)*step(0.,bq.y)*step(bq.y,1.)*step(.25,b2)*step(6.,H)*(1.-far*.7);vec3 bc=b2<.4?vec3(.62,.07,.07):b2<.55?vec3(.04,.22,.48):b2<.7?vec3(.05,.34,.20):b2<.85?vec3(.10,.10,.11):vec3(.74,.46,.06);
   float ltt=step(.28,bq.y)*step(bq.y,.72)*step(.3,h2(vec2(floor(u*2.6),bi2)))*step(.16,bq.x)*(1.-smoothstep(.15,.5,fwidth(u*2.6)));base=mix(base,mix(bc,vec3(.92),ltt),brd);sgn=max(sgn,brd*.8);w*=1.-brd;}
  else if(kd>8.5&&kd<9.5){w=bx(vec2(g.x,fract(y/3.6)),vec4(-9.,9.,.38,.86),vec2(e.x,fwidth(y/3.6)*.6+.004));av=.48;float acc=step(fract(u/24.),.08);base=mix(base,mix(vec3(.16,.50,.62),vec3(.20,.56,.40),step(.5,h1(sd+.4))),acc*(1.-far));}
  else if(kd>9.5&&kd<10.5){w=bx(g,vec4(.3,.7,.42,.78),e);av=.18;base*=1.-.12*step(fract(y/3.5),.12)*(1.-far);}
  else if(kd>10.5&&kd<11.5){w=bx(vec2(g.x,fract(y/3.8)),vec4(.06,.94,.4,.82),vec2(e.x,fwidth(y/3.8)*.6+.004));av=.42;}
  else if(kd>11.5&&kd<12.5){w=bx(g,vec4(.04,.96,.12,.96),e);av=.82;}
  else if(kd>12.5&&kd<13.5){w=0.;av=0.;base*=1.-.12*step(.5,fract(u*.25))*(1.-smoothstep(.2,.6,fwidth(u*.25)));}
  else if(kd>13.5&&kd<14.5){vec2 cl=vec2(fract(u/3.2),y/max(3.,H-3.));w=bx(cl,vec4(.34,.66,.08,.86),vec2(fwidth(u/3.2),fwidth(cl.y))*.6+.004);av=.22;base*=1.-.18*step(H-2.6,y)*step(y,H-1.6)*(1.-far);}
  else{w=bx(g,vec4(.16,.84,.32,.78),e);av=.3;}
  if(kd<1.5){vec2 g2=g;float fr=bx(g2,vec4(.20,.80,.22,.80),e)*(1.-w)*step(.5,1.-far);float sill=bx(g2,vec4(.18,.82,.16,.22),e)*(1.-far);base=mix(base,vec3(.94,.93,.90),fr*.85*step(.1,av));base=mix(base,base*.72,sill*step(.1,av));}
  float corn=step(H-.55,y)*step(y,H+.01);base=mix(base,min(vec3(1.),base*1.16+.04),corn*(1.-far*.6));base*=1.-.16*step(y,.55)*(1.-far);
  wn=mix(w,av,far)*step(y,H-1.5)*step(.4,y);lt=mix(step(.64+.12*step(1.5,kd)*step(kd,2.5)+.18*step(kd,1.5),h2(floor(cc)+sd*71.))*(.45+.55*h2(floor(cc)+sd*13.)),mix(.3,.16,step(kd,1.5)),far);
  gC=cc;gS=cell;gF=far;gI=step(kd,2.5)+step(9.5,kd)*step(kd,12.5);
  float shd=mix(1.,.45,(1.-far)*smoothstep(.6,.95,g.y)*w);
  base*=1.-.07*smoothstep(.94,1.,fract(y/cell.y))*(1.-far);base*=.93+.1*h2(floor(vec2(u*1.4,y*2.2)))*(1.-smoothstep(.2,.7,fwidth(u*1.4)));base*=mix(.76,1.,smoothstep(0.,4.5,y));{float dS=1.-smoothstep(.15,.6,fwidth(u*1.3));float stk=smoothstep(.5,.92,dn(vec2(u*1.3+sd*17.,y*.045+sd)))*smoothstep(0.,H*.9,y+H*.15);base=mix(base,base*vec3(.80,.78,.74),stk*.7*dS);base=mix(base,base*vec3(1.06,.94,.78),(1.-smoothstep(0.,1.5,y))*.7);}
  vec3 gl=(kd>1.5&&kd<2.5)||(kd>11.5&&kd<12.5)?mix(vec3(.025,.075,.12),vec3(.05,.13,.16),h1(sd+.8)):vec3(.045,.06,.075);base=mix(base,gl*shd,wn);gm=(kd>1.5&&kd<2.5)||(kd>11.5&&kd<12.5)?1.:.35;
 }else if(part<.75){{vec2 rq=vU.xy;float rr=1.-smoothstep(.1,.5,fwidth(rq.x));base=mix(vec3(.36,.33,.29),vec3(.54,.51,.46),h1(vD.x+.13));vec2 ip=floor(rq*.45),fp=fract(rq*.45);fp=fp*fp*(3.-2.*fp);float nz=mix(mix(h2(ip),h2(ip+vec2(1.,0.)),fp.x),mix(h2(ip+vec2(0.,1.)),h2(ip+vec2(1.,1.)),fp.x),fp.y);base*=.8+.34*nz;base*=1.-.16*rr*max(step(.965,fract(rq.x*.9)),step(.985,fract(rq.y*.3)));}if(kd>3.5&&kd<4.5||kd>1.5&&kd<2.5)base=mix(vec3(.45,.45,.43),vec3(.56,.54,.49),vD.w)*(.94+.08*step(.93,fract(vU.x*.12)));float rf=1.-smoothstep(.3,1.,fwidth(vU.x)*.9);vec2 rc=vU.xy/7.5,ri=floor(rc),rg=fract(rc)-.5-vec2(h2(ri)-.5,h2(ri+3.)-.5)*.3;float on=step(.55,h2(ri+vD.x*9.))*step(3.5,kd+1.5*step(1.5,kd));vec2 rs=vec2(.12+.1*h2(ri+7.),.09+.07*h2(ri+5.));float bxu=step(abs(rg.x),rs.x)*step(abs(rg.y),rs.y),bxs=step(abs(rg.x-.07),rs.x)*step(abs(rg.y+.06),rs.y);base=mix(base,base*.5,on*bxs*rf);base=mix(base,vec3(.62,.63,.62),on*bxu*rf);
  if(kd>14.5){base=mix(vec3(.40,.14,.09),vec3(.50,.21,.13),vD.w)*(.86+.14*step(.5,fract(vU.y*2.2)))*(.94+.1*h2(floor(vU.xy*vec2(.8,2.2))));}
  if(uImgB.w>0.){vec2 q=(vWp-uImgB.xy)/uImgB.z;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec4 ic=texture2D(uImg,vec2(q.x,1.-q.y));base=mix(base,ic.rgb*1.04,ic.a*uImgB.w*.95);}}}
 else base=vU;
 diffuseColor.rgb=base;
return diffuseColor;}
float roughMain(float rIn){float roughnessFactor=rIn;
float rgh=.93;if(fxR>0.&&vD.z<.75){vec2 q=vD.z<.25&&nQ.xy!=vec2(0.)?nQ.xy:vU.xy;float a=texture2D(uNp,q*.13).a,b=texture2D(uNs,nQ.xy).a;rgh=mix(.93,mix(.66,1.,a),.9);if(vD.z<.25&&nQ.z>0.)rgh=mix(rgh,mix(.42,1.,b),nQ.z);}roughnessFactor=mix(rgh,.09,wn);
return roughnessFactor;}
float metalMain(float mIn){float metalnessFactor=mIn;
metalnessFactor=mix(0.,.75,wn*gm);
return metalnessFactor;}
vec3 normalMain(vec3 nIn){vec3 normal=nIn;
if(uNm>0.&&vD.z<.75){vec2 q=vD.z<.25?(nQ.xy==vec2(0.)?vU.xy:nQ.xy):vU.xy;vec2 m=(texture2D(uNw,q*.5).xy-.5)*1.1+(texture2D(uNw,mat2(.8,-.6,.6,.8)*q*.17+.3).xy-.5)*.9+(texture2D(uNp,q*.067+.37).xy-.5)*.34;if(vD.z<.25&&nQ.z>0.)m=mix(m,(texture2D(uNs,nQ.xy).xy-.5)*2.2+m*.35,nQ.z);normal=nmTurn(normal,-vViewPosition,q,m*uNm*(vD.z<.25?.75:.55)*(1.-wn));}
return normal;}
vec3 emissiveMain(vec3 eIn,vec4 diffuseColor,vec3 normal){vec3 totalEmissiveRadiance=eIn;
float rm=1.;if(vD.z<.25&&wn>.02){vec3 vv=normalize(vViewPosition),nn=normalize(normal);vec3 tt=normalize(vec3(-nn.z,0.,nn.x)+1e-5);float nv=max(dot(vv,nn),0.);
 if(uNight<.5){vec2 pc=floor(gC);vec3 n2=normalize(nn+(tt*(h2(pc+vD.x)-.5)+vec3(0.,h2(pc+vD.x+7.)-.5,0.))*.07*(1.-gF));vec3 rr=reflect(-vv,n2);float az=atan(rr.z,rr.x)*9.,sk=.05+.2*h1(floor(az))*step(.35,h1(floor(az)+9.));
  vec3 sc=mix(uSkH*.92,uSkT*.8,smoothstep(0.,.55,rr.y));sc=mix(mix(vec3(.12,.13,.13),uSkH*.6,.12),sc,smoothstep(sk-.02,sk+.02,rr.y));float fr=mix(.13,.5,step(.9,gm))+.6*pow(1.-nv,3.5);totalEmissiveRadiance+=sc*vec3(.86,.96,1.08)*wn*fr*.75*(1.-uNight);}
 else if(gI>.5&&gF<.98){vec2 g0=fract(gC);vec3 rd=vec3(-dot(vv,tt),-vv.y,max(nv,.02)),rp=vec3(g0*gS,0.),sz=vec3(gS,4.2);float tx=(rd.x>0.?sz.x-rp.x:-rp.x)/(abs(rd.x)<1e-4?1e-4:rd.x),ty=(rd.y>0.?sz.y-rp.y:-rp.y)/(abs(rd.y)<1e-4?1e-4:rd.y),tz=sz.z/rd.z;float tm=min(tx,min(ty,tz));vec3 hp=rp+rd*tm;
  float hh=h2(floor(gC)+vD.x*3.);float c;if(tm==tz){c=.62+.25*(hp.y/sz.y);c*=1.-.55*step(hp.y,1.+hh)*step(abs(hp.x/sz.x-.3-.4*hh),.22);}else if(tm==ty)c=rd.y>0.?1.25:.3;else c=.5;c*=exp(-hp.z*.1);
  float cur=step(.62,hh);c=mix(c,.72+.14*sin(g0.x*46.),cur*step(g0.x,.15+.8*fract(hh*7.)));rm=mix(c*1.25,1.,gF);}}
totalEmissiveRadiance+=diffuseColor.rgb*uNight*1.1*step(7.5,kd)*step(kd,8.5)*step(vU.z-4.2,vU.y)*step(vU.y,vU.z-1.6)*step(vD.z,.25);totalEmissiveRadiance+=diffuseColor.rgb*sgn*uNight*1.6;if(kd>2.5&&kd<3.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.62)*uNight*(part>.75?.42:.20)*(part>.4&&part<.6?.2:1.);totalEmissiveRadiance+=mix(vec3(1.,.66,.34),vec3(.82,.88,1.),step(.72,h1(vD.x+.5)))*wn*lt*uNight*mix(1.15,.62,gm)*rm+vec3(.05,.07,.1)*wn*gm*uNight;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.42)*uNight*.16*smoothstep(9.,0.,vU.y)*step(vD.z,.25);
return totalEmissiveRadiance;}
/* VERTEX
v:HEAD: varying float vFd;
attribute vec4 data;attribute vec3 uvh;varying vec3 vU;flat varying vec4 vD;varying vec2 vWp;
v:begin_vertex: vU=uvh;vD=data;vWp=(modelMatrix*vec4(transformed,1.)).xz;
 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
