/* Realistic 3D layer: real footprints, facades, shadows, landmarks, trees and the car. Units are metres, x east, y up, z south. */
window.City=(()=>{
const T=window.THREE,M0=1/(40030173*Math.cos(29.3*Math.PI/180)),mx=l=>(l+180)/360,my=l=>(1-Math.asinh(Math.tan(l*Math.PI/180))/Math.PI)/2;
const U={img:{value:null},imgB:{value:new T.Vector4(0,0,1,0)},night:{value:0},time:{value:0},fogC:{value:new T.Color(0xc9d6df)},fogD:{value:6000},cut:{value:new T.Vector4(0,0,0,0)},skyT:{value:new T.Color(0x5b93c4)},skyH:{value:new T.Color(0xdfe7ea)},sunD:{value:new T.Vector3(.5,.6,.5)}};
const S={id:'city3d',type:'custom',renderingMode:'3d',sun:new T.Vector3(.5,.6,.5),alt:45,night:false,ready:false};
let map,ren,sc,cam,sun,hemi,ox=0,oy=0,env,envDirty=true,skyU,envS,car,carOn=false,shadowP,tiles=new Map(),want=[],busy=0,lit=[],marks=[],treeI,treeAt=null,wtI;
const C=h=>new T.Color(h);
const fogV='\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvFd=length((modelViewMatrix*wq).xyz);';
const patch=(m,o={})=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uImg:U.img,uImgB:U.imgB,uCut:U.cut,uNight:U.night,uFogC:U.fogC,uFogD:U.fogD,uSkT:U.skyT,uSkH:U.skyH,uSunD:U.sunD});
 s.vertexShader='varying float vFd;\n'+(o.vh||'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.v||'')+fogV);
 let f='varying float vFd;uniform float uNight,uFogD;uniform vec3 uFogC;\n'+(o.fh||'')+s.fragmentShader;for(const k in o.f||{})f=f.replace('#include <'+k+'>','#include <'+k+'>\n'+o.f[k]);
 s.fragmentShader=f.replace('#include <output_fragment>','outgoingLight=mix(outgoingLight,uFogC,1.-exp(-pow(vFd/uFogD,1.6)));\n#include <output_fragment>')};m.customProgramCacheKey=()=>o.k||'p';return m};
const std=(c,r=.85,m=0,e={})=>patch(new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...e}));
/* facade shader. data: x seed, y kind, z part (0 wall, .5 roof, 1 detail), w colour seed */
/* windows: by day the glass mirrors the sky and a skyline, each pane tilted a hair differently; by night you see into a lit room with a back wall, floor and ceiling */
const ROOM=`float rm=1.;if(vD.z<.25&&wn>.02){vec3 vv=normalize(vViewPosition),nn=normalize(normal);vec3 tt=normalize(vec3(-nn.z,0.,nn.x)+1e-5);float nv=max(dot(vv,nn),0.);
 if(uNight<.5){vec2 pc=floor(gC);vec3 n2=normalize(nn+(tt*(h2(pc+vD.x)-.5)+vec3(0.,h2(pc+vD.x+7.)-.5,0.))*.07*(1.-gF));vec3 rr=reflect(-vv,n2);float az=atan(rr.z,rr.x)*9.,sk=.05+.2*h1(floor(az))*step(.35,h1(floor(az)+9.));
  vec3 sc=mix(uSkH*.92,uSkT*.8,smoothstep(0.,.55,rr.y));sc=mix(mix(vec3(.12,.13,.13),uSkH*.6,.12),sc,smoothstep(sk-.02,sk+.02,rr.y));float fr=mix(.13,.5,step(.9,gm))+.6*pow(1.-nv,3.5);totalEmissiveRadiance+=sc*vec3(.86,.96,1.08)*wn*fr*.75*(1.-uNight);}
 else if(gI>.5&&gF<.98){vec2 g0=fract(gC);vec3 rd=vec3(-dot(vv,tt),-vv.y,max(nv,.02)),rp=vec3(g0*gS,0.),sz=vec3(gS,4.2);float tx=(rd.x>0.?sz.x-rp.x:-rp.x)/(abs(rd.x)<1e-4?1e-4:rd.x),ty=(rd.y>0.?sz.y-rp.y:-rp.y)/(abs(rd.y)<1e-4?1e-4:rd.y),tz=sz.z/rd.z;float tm=min(tx,min(ty,tz));vec3 hp=rp+rd*tm;
  float hh=h2(floor(gC)+vD.x*3.);float c;if(tm==tz){c=.62+.25*(hp.y/sz.y);c*=1.-.55*step(hp.y,1.+hh)*step(abs(hp.x/sz.x-.3-.4*hh),.22);}else if(tm==ty)c=rd.y>0.?1.25:.3;else c=.5;c*=exp(-hp.z*.1);
  float cur=step(.62,hh);c=mix(c,.72+.14*sin(g0.x*46.),cur*step(g0.x,.15+.8*fract(hh*7.)));rm=mix(c*1.25,1.,gF);}}
`;
const bMat=()=>patch(new T.MeshStandardMaterial({roughness:.9,side:T.DoubleSide}),{k:'bld',vh:'attribute vec4 data;attribute vec3 uvh;varying vec3 vU;flat varying vec4 vD;varying vec2 vWp;\n',v:'vU=uvh;vD=data;vWp=(modelMatrix*vec4(transformed,1.)).xz;',
fh:`uniform vec3 uSkT,uSkH,uSunD;vec2 gC=vec2(0.),gS=vec2(3.,3.5);float gF=1.,gI=0.,sgn=0.,w=0.;varying vec3 vU;flat varying vec4 vD;varying vec2 vWp;uniform vec4 uCut,uImgB;uniform sampler2D uImg;float wn=0.,lt=0.,gm=0.;
float h1(float p){return fract(sin(p*127.1)*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float bx(vec2 g,vec4 b,vec2 e){return smoothstep(b.x-e.x,b.x+e.x,g.x)*smoothstep(b.y+e.x,b.y-e.x,g.x)*smoothstep(b.z-e.y,b.z+e.y,g.y)*smoothstep(b.w+e.y,b.w-e.y,g.y);}
/* an opening cut into the wall: x0,x1,y0,y1 in the bay, with an optional arched head */
float opn(vec2 g,vec4 r,vec2 e,float ar,vec2 cs){float x=(g.x-(r.x+r.y)*.5)/max(.001,(r.y-r.x)*.5);float top=r.w-ar*(1.-sqrt(max(0.,1.-min(1.,x*x))))*(r.y-r.x)*.5*cs.x/cs.y;return bx(g,vec4(r.xyz,top),e);}
vec3 hpal(float s){int i=int(s*9.99);if(i==0)return vec3(.66,.55,.40);if(i==1)return vec3(.74,.68,.57);if(i==2)return vec3(.80,.78,.73);if(i==3)return vec3(.57,.44,.31);if(i==4)return vec3(.70,.62,.49);if(i==5)return vec3(.52,.49,.46);if(i==6)return vec3(.78,.72,.62);if(i==7)return vec3(.62,.50,.40);if(i==8)return vec3(.83,.81,.77);return vec3(.60,.56,.49);}
vec3 pal(float k,float s){int i=int(s*7.99);
 if(k>14.5)return mix(vec3(.92,.90,.85),vec3(.86,.82,.74),s);
 if(k>7.5){if(k<8.5)return mix(vec3(.80,.75,.66),vec3(.70,.70,.68),s);if(k<9.5)return mix(vec3(.90,.90,.88),vec3(.84,.86,.86),s);if(k<10.5)return mix(vec3(.80,.70,.54),vec3(.74,.62,.46),s);if(k<11.5)return mix(vec3(.82,.77,.68),vec3(.70,.66,.60),s);if(k<12.5)return mix(vec3(.60,.62,.62),vec3(.78,.74,.66),s);if(k<13.5)return vec3(.88,.88,.86);return mix(vec3(.86,.80,.68),vec3(.78,.72,.60),s);}
 if(k>1.5&&k<2.5){if(i<2)return vec3(.50,.55,.58);if(i<4)return vec3(.62,.60,.55);if(i<6)return vec3(.40,.42,.43);return vec3(.70,.69,.66);}
 if(i==0)return vec3(.68,.60,.48);if(i==1)return vec3(.60,.49,.36);if(i==2)return vec3(.74,.72,.68);if(i==3)return vec3(.52,.48,.43);if(i==4)return vec3(.66,.56,.42);if(i==5)return vec3(.48,.37,.28);if(i==6)return vec3(.76,.71,.62);return vec3(.57,.54,.51);}
`,f:{color_fragment:`if(uCut.w>0.&&vFd<uCut.w){float q=length((gl_FragCoord.xy-uCut.xy)/vec2(1.,1.5))/uCut.z;if(q<1.&&fract(dot(floor(gl_FragCoord.xy),vec2(.75487766,.56984029)))>smoothstep(.55,1.,q)+.12)discard;}float kd=floor(vD.y*16.+.5),sd=vD.x,part=vD.z;vec3 base=pal(kd,vD.w);float u=vU.x,y=vU.y,H=vU.z;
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
   fm*=edg;w=m0*in2*(1.-fm);base=mix(base,rc,rev);base=mix(base,frm*mix(.45,1.,lit),m0*in2*fm);if(isT>.5&&r.z<-1.)base=mix(base,base*.55,m0*step(g.y,.16)*edg),w*=1.-step(g.y,.16)*edg*.75;}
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
   float stn=step(fract(u/(9.+8.*h1(sd+.3))+h1(sd+.6)),.34)*step(.35,h1(sd+.45));vec3 sc=mix(vec3(.60,.52,.42),vec3(.74,.68,.58),h1(sd+.7));float crs=step(.86,fract(y*1.6))+step(.9,fract(u*.9+floor(y*1.6)*.5))*.6;base=mix(base,sc*(1.-.12*crs*(1.-far))*(.92+.1*h2(floor(vec2(u*.9+floor(y*1.6)*.5,y*1.6)))),stn);}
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
  base*=1.-.07*smoothstep(.94,1.,fract(y/cell.y))*(1.-far);base*=.93+.1*h2(floor(vec2(u*1.4,y*2.2)))*(1.-smoothstep(.2,.7,fwidth(u*1.4)));base*=mix(.66,1.,smoothstep(0.,4.5,y));
  vec3 gl=(kd>1.5&&kd<2.5)||(kd>11.5&&kd<12.5)?mix(vec3(.025,.075,.12),vec3(.05,.13,.16),h1(sd+.8)):vec3(.045,.06,.075);base=mix(base,gl*shd,wn);gm=(kd>1.5&&kd<2.5)||(kd>11.5&&kd<12.5)?1.:.35;
 }else if(part<.75){{vec2 rq=vU.xy;float rr=1.-smoothstep(.1,.5,fwidth(rq.x));base=mix(vec3(.36,.33,.29),vec3(.54,.51,.46),h1(vD.x+.13));vec2 ip=floor(rq*.45),fp=fract(rq*.45);fp=fp*fp*(3.-2.*fp);float nz=mix(mix(h2(ip),h2(ip+vec2(1.,0.)),fp.x),mix(h2(ip+vec2(0.,1.)),h2(ip+vec2(1.,1.)),fp.x),fp.y);base*=.8+.34*nz;base*=1.-.16*rr*max(step(.965,fract(rq.x*.9)),step(.985,fract(rq.y*.3)));}if(kd>3.5&&kd<4.5||kd>1.5&&kd<2.5)base=mix(vec3(.45,.45,.43),vec3(.56,.54,.49),vD.w)*(.94+.08*step(.93,fract(vU.x*.12)));float rf=1.-smoothstep(.3,1.,fwidth(vU.x)*.9);vec2 rc=vU.xy/7.5,ri=floor(rc),rg=fract(rc)-.5-vec2(h2(ri)-.5,h2(ri+3.)-.5)*.3;float on=step(.55,h2(ri+vD.x*9.))*step(3.5,kd+1.5*step(1.5,kd));vec2 rs=vec2(.12+.1*h2(ri+7.),.09+.07*h2(ri+5.));float bxu=step(abs(rg.x),rs.x)*step(abs(rg.y),rs.y),bxs=step(abs(rg.x-.07),rs.x)*step(abs(rg.y+.06),rs.y);base=mix(base,base*.5,on*bxs*rf);base=mix(base,vec3(.62,.63,.62),on*bxu*rf);
  if(kd>14.5){base=mix(vec3(.40,.14,.09),vec3(.50,.21,.13),vD.w)*(.86+.14*step(.5,fract(vU.y*2.2)))*(.94+.1*h2(floor(vU.xy*vec2(.8,2.2))));}
  if(uImgB.w>0.){vec2 q=(vWp-uImgB.xy)/uImgB.z;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec4 ic=texture2D(uImg,vec2(q.x,1.-q.y));base=mix(base,ic.rgb*1.04,ic.a*uImgB.w*.95);}}}
 else base=vU;
 diffuseColor.rgb=base;`,roughnessmap_fragment:'roughnessFactor=mix(.93,.09,wn);',metalnessmap_fragment:'metalnessFactor=mix(0.,.75,wn*gm);',
 emissivemap_fragment:ROOM+'totalEmissiveRadiance+=diffuseColor.rgb*uNight*1.1*step(7.5,kd)*step(kd,8.5)*step(vU.z-4.2,vU.y)*step(vU.y,vU.z-1.6)*step(vD.z,.25);totalEmissiveRadiance+=diffuseColor.rgb*sgn*uNight*1.6;if(kd>2.5&&kd<3.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.62)*uNight*(part>.75?.42:.20)*(part>.4&&part<.6?.2:1.);totalEmissiveRadiance+=mix(vec3(1.,.66,.34),vec3(.82,.88,1.),step(.72,h1(vD.x+.5)))*wn*lt*uNight*mix(1.15,.62,gm)*rm+vec3(.05,.07,.1)*wn*gm*uNight;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.42)*uNight*.16*smoothstep(9.,0.,vU.y)*step(vD.z,.25);'}});
let BM;
const BIGW=new Map();
S.inBig=(x,y)=>{for(const L of BIGW.values())for(const g of L){if(x<g.w||x>g.e||y<g.s||y>g.n)continue;const Q=g.Q;let ins=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])ins=!ins}if(ins)return true}return false};
const killAll=L=>({dispose(){for(const q of L)q.dispose()}}),drop=function(){this.array=null},lean=a=>{a.onUpload(drop);return a};
const bag=C=>{let a=new C(98304),n=0;const room=k=>{if(n+k>a.length){const b=new C(a.length*2);b.set(a);a=b}};return{p3(x,y,z){room(3);a[n]=x;a[n+1]=y;a[n+2]=z;n+=3},p4(x,y,z,w){room(4);a[n]=x;a[n+1]=y;a[n+2]=z;a[n+3]=w;n+=4},end(){const r=a.slice(0,n);a=null;return r}}};
const bfar=(R,c)=>{let m=0;for(const p of R)m=Math.max(m,Math.hypot(p.x-c.x,p.y-c.y));return m};
const buildTile=(buf,tx,ty)=>{const dv=new DataView(buf.buffer,buf.byteOffset),n=dv.getUint32(0,true),k=1/16384/8192/M0,P=bag(Float32Array),N=bag(Int8Array),Uv=bag(Float32Array),D=bag(Uint8Array),IM=Array.from({length:16},()=>[]),ID=Array.from({length:16},()=>[]),TW=1/16384/M0,box=[];let I=IM[0];let o=4,vc=0;
 const AO=[],AA=[],AI=[],QP=[],QA=[],QL=[],QI=[];let ac0=0;const V=(x,y,z,nx,ny,nz,a,b,c,s,kd,pt,cs)=>{P.p3(x,y,z);N.p4(nx*127,ny*127,nz*127,0);Uv.p3(a,b,c);D.p4(s,kd,pt,cs)};
 const quadBox=(cx,cz,w,d,y0,y1,co,si,col,s,kd)=>{const c=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[cx+a*co-b*si,cz+a*si+b*co]);for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;for(const[p,y]of[[a,y0],[b,y0],[b,y1],[a,y1]])V(p[0],y,p[1],nx,0,nz,...col,s,kd,255,0);I.push(vc,vc+2,vc+1,vc,vc+3,vc+2);vc+=4}for(const p of c)V(p[0],y1,p[1],0,1,0,...col,s,kd,255,0);I.push(vc,vc+2,vc+1,vc,vc+3,vc+2);vc+=4};
 const fbox=(cx,cz,w,d,y0,y1,co,si,s,kd,cs)=>{const c=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[cx+a*co-b*si,cz+a*si+b*co]);let L=0;for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;if(kd<40){wall(a[0],a[1],b[0],b[1],nx,nz,l,y0,y1,s,kd,cs,kd>>4>1?2:kd>>4);continue}V(a[0],y0,a[1],nx,0,nz,L,y0,y1,s,kd,0,cs);V(b[0],y0,b[1],nx,0,nz,L+l,y0,y1,s,kd,0,cs);V(b[0],y1,b[1],nx,0,nz,L+l,y1,y1,s,kd,0,cs);V(a[0],y1,a[1],nx,0,nz,L,y1,y1,s,kd,0,cs);I.push(vc,vc+2,vc+1,vc,vc+3,vc+2);vc+=4;L+=l}for(const p of c)V(p[0],y1,p[1],0,1,0,p[0],p[1],y1,s,kd,128,cs);I.push(vc,vc+2,vc+1,vc,vc+3,vc+2);vc+=4};
 /* one wall whose window bays always fit it exactly */
 const BW=[3.5,3.1,1.7];let ub=0;const wall=(ax,az,bx2,bz,nx,nz,l,y0,y1,s,K,cs,k3)=>{const n=l<1.9&&k3<2||l<1?0:Math.max(1,Math.round(l/BW[k3])),u0=ub,u1=ub+n;ub=(ub+n+3)%240;V(ax,y0,az,nx,0,nz,u0,y0,y1,s,K,0,cs);V(bx2,y0,bz,nx,0,nz,u1,y0,y1,s,K,0,cs);V(bx2,y1,bz,nx,0,nz,u1,y1,y1,s,K,0,cs);V(ax,y1,az,nx,0,nz,u0,y1,y1,s,K,0,cs);I.push(vc,vc+2,vc+1,vc,vc+3,vc+2);vc+=4};
 /* a projecting band round the building, with its top and underside */
 const offs=(R,off)=>{const m=R.length,O=[];for(let i=0;i<m;i++){const p=R[(i+m-1)%m],q=R[i],r=R[(i+1)%m],ax=q.x-p.x,az=q.y-p.y,bx=r.x-q.x,bz=r.y-q.y,la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1,a=az/la,b=-ax/la,c=bz/lb,d=-bx/lb;let nx=a+c,nz=b+d;const ln=Math.hypot(nx,nz)||1;nx/=ln;nz/=ln;const k=Math.min(1.8,1/Math.max(.55,nx*a+nz*b));O.push([q.x+nx*off*k,q.y+nz*off*k])}return O};
 const band=(R,off,y0,y1,col,s,K)=>{const O=offs(R,off),m=R.length;for(let i=0;i<m;i++){const j=(i+1)%m,a=O[i],b=O[j],p=R[i],q=R[j],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.4)continue;const nx=dz/l,nz=-dx/l;for(const[A,B,C2,D2,n]of[[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],[nx,0,nz]],[[a[0],y1,a[1]],[b[0],y1,b[1]],[q.x,y1,q.y],[p.x,y1,p.y],[0,1,0]],[[p.x,y0,p.y],[q.x,y0,q.y],[b[0],y0,b[1]],[a[0],y0,a[1]],[0,-1,0]]]){for(const t of[A,B,C2,D2])V(t[0],t[1],t[2],...n,...col,s,K,255,0);I.push(vc,vc+2,vc+1,vc,vc+3,vc+2);vc+=4}}};
 /* parapet cap: gives the roof edge a real thickness */
 const cap=(R,h,top,col,s,K)=>{const O=offs(R,-.28),m=R.length;for(let i=0;i<m;i++){const j=(i+1)%m,a=R[i],b=R[j],c=O[j],d=O[i],dx=b.x-a.x,dz=b.y-a.y,l=Math.hypot(dx,dz);if(l<.6)continue;V(a.x,h,a.y,0,1,0,...col,s,K,255,0);V(b.x,h,b.y,0,1,0,...col,s,K,255,0);V(c[0],h,c[1],0,1,0,...col,s,K,255,0);V(d[0],h,d[1],0,1,0,...col,s,K,255,0);I.push(vc,vc+2,vc+1,vc,vc+3,vc+2);vc+=4;const nx=-dz/l,nz=dx/l,cc=col.map(q=>q*.8);V(d[0],top,d[1],nx,0,nz,...cc,s,K,255,0);V(c[0],top,c[1],nx,0,nz,...cc,s,K,255,0);V(c[0],h,c[1],nx,0,nz,...cc,s,K,255,0);V(d[0],h,d[1],nx,0,nz,...cc,s,K,255,0);I.push(vc,vc+1,vc+2,vc,vc+2,vc+3);vc+=4}};
 const ring=(R,off,y0,y1,col,s,kd)=>{const m=R.length,O=[];for(let i=0;i<m;i++){const p=R[(i+m-1)%m],q=R[i],r=R[(i+1)%m];let ax=q.x-p.x,az=q.y-p.y,bx=r.x-q.x,bz=r.y-q.y;const la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1;const n1x=az/la,n1z=-ax/la,n2x=bz/lb,n2z=-bx/lb;let nx=n1x+n2x,nz=n1z+n2z;const ln=Math.hypot(nx,nz)||1;nx/=ln;nz/=ln;const k=Math.min(2,1/Math.max(.5,nx*n1x+nz*n1z));O.push([q.x+nx*off*k,q.y+nz*off*k])}
  for(let i=0;i<m;i++){const a=O[i],b=O[(i+1)%m],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.3)continue;const nx=dz/l,nz=-dx/l;for(const sg of[1]){V(a[0],y0,a[1],nx*sg,0,nz*sg,...col,s,kd,255,0);V(b[0],y0,b[1],nx*sg,0,nz*sg,...col,s,kd,255,0);V(b[0],y1,b[1],nx*sg,0,nz*sg,...col,s,kd,255,0);V(a[0],y1,a[1],nx*sg,0,nz*sg,...col,s,kd,255,0);if(sg>0)I.push(vc,vc+2,vc+1,vc,vc+3,vc+2);else I.push(vc,vc+1,vc+2,vc,vc+2,vc+3);vc+=4}
   const t=.12;V(a[0]-nx*t,y1,a[1]-nz*t,0,1,0,...col,s,kd,255,0);V(b[0]-nx*t,y1,b[1]-nz*t,0,1,0,...col,s,kd,255,0);V(b[0]+nx*t,y1,b[1]+nz*t,0,1,0,...col,s,kd,255,0);V(a[0]+nx*t,y1,a[1]+nz*t,0,1,0,...col,s,kd,255,0);I.push(vc,vc+1,vc+2,vc,vc+2,vc+3);vc+=4}return O};
 const lathe=(cx,cz,pr,seg,col,s,kd)=>{const st=vc;pr.forEach(([r,y],j)=>{const q=pr[Math.min(pr.length-1,j+1)],p=pr[Math.max(0,j-1)],dr=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dr,dy)||1;for(let i=0;i<=seg;i++){const a=i/seg*6.2832,c=Math.cos(a),z=Math.sin(a);V(cx+c*r,y,cz+z*r,c*dy/l,-dr/l,z*dy/l,...col,s,kd,255,0);vc++}});for(let j=0;j<pr.length-1;j++)for(let i=0;i<seg;i++){const a=st+j*(seg+1)+i,b=a+seg+1;I.push(a,b,a+1,a+1,b,b+1)}};
 /* small footprints that sit on top of a big building (roof plant, stair heads, odd pieces from the data) are left out, so big roofs stay clean */
 const BIG=[];{let o2=o;for(let q=0;q<n;q++){const m=dv.getUint8(o2+1),h=dv.getUint16(o2+2,true)/10;o2+=6;const P=[];let a2=0;for(let i=0;i<m;i++){P.push([dv.getInt16(o2,true)*k,dv.getInt16(o2+2,true)*k]);o2+=4}for(let i=0;i<m;i++){const a=P[i],b=P[(i+1)%m];a2+=a[0]*b[1]-b[0]*a[1]}a2=Math.abs(a2)/2;if(a2>2500){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}BIG.push({P,a:a2,h,x0,x1,z0,z1})}}}
 /* the very big roofs (malls and the like) kept in lng/lat, so the app can leave shop names off a mall until you zoom right in */
 {const L=(x,z)=>[(x*M0+tx/16384)*360-180,Math.atan(Math.sinh(Math.PI*(1-2*(z*M0+ty/16384))))*180/Math.PI];BIGW.set(tx+','+ty,BIG.filter(g=>g.a>12000).map(g=>{const Q=g.P.map(p=>L(p[0],p[1])),a=L(g.x0,g.z1),b=L(g.x1,g.z0);return{Q,w:a[0],e:b[0],s:a[1],n:b[1]}}));if(BIGW.size>80)BIGW.delete(BIGW.keys().next().value)}
 const onBig=(cx,cz,ar,h)=>{for(const g of BIG){if(ar*6>g.a||cx<g.x0||cx>g.x1||cz<g.z0||cz>g.z1)continue;let ins=false;const P=g.P;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>cz)!==(b[1]>cz)&&cx<(b[0]-a[0])*(cz-a[1])/(b[1]-a[1])+a[0])ins=!ins}if(ins&&h<g.h+9)return true}return false};
 for(let q=0;q<n;q++){const kd=dv.getUint8(o),m=dv.getUint8(o+1),h=dv.getUint16(o+2,true)/10,se=dv.getUint16(o+4,true);o+=6;const R=[];let cx=0,cz=0,ar=0;for(let i=0;i<m;i++){const x=dv.getInt16(o,true)*k,z=dv.getInt16(o+2,true)*k;o+=4;R.push(new T.Vector2(x,z));cx+=x;cz+=z}cx/=m;cz/=m;if(HIDE.length&&hid(tx,ty,cx,cz))continue;if(OCC.length&&hidOcc(tx,ty,cx,cz,h))continue;for(let i=0;i<m;i++){const a=R[i],b=R[(i+1)%m];ar+=a.x*b.y-b.x*a.y}if(ar<0){R.reverse();ar=-ar}ar/=2;if(BIG.length&&ar<1500&&onBig(cx,cz,ar,h))continue;
  const ck=Math.max(0,Math.min(3,cx/TW*4|0))+4*Math.max(0,Math.min(3,cz/TW*4|0));I=IM[ck];if(MINE.length)for(const p of MINE){const X=(p[0]-tx/16384)/M0,Z=(p[1]-ty/16384)/M0;let ins=false;for(let i=0,j=m-1;i<m;j=i++){const a=R[i],b=R[j];if(((a.y>Z)!==(b.y>Z))&&(X<(b.x-a.x)*(Z-a.y)/(b.y-a.y)+a.x))ins=!ins}if(ins){ring(R,.45,h,h+1.1,p[2],se%256,Math.round(kd/16*255));ring(R,.45,0,.35,p[2],se%256,Math.round(kd/16*255))}}
  const s=se%256,cs=se>>8,K=Math.round(kd/16*255),y0=kd===6?h-.8:0,par=kd<3?1:kd===3?.7:kd===15?0:kd>7?.9:0,top=h-par;box.push([cx,cz,Math.sqrt(ar)*.62,h]);let L=0;
  for(let i=0;i<m;i++){const a=R[i],b=R[(i+1)%m],dx=b.x-a.x,dz=b.y-a.y,l=Math.hypot(dx,dz);if(l<.05)continue;const nx=dz/l,nz=-dx/l;if(kd<3||kd>8&&kd<13||kd===15){wall(a.x,a.y,b.x,b.y,nx,nz,l,y0,h,s,K,cs,kd===15?0:kd<3?kd:kd===12?2:1);continue}V(a.x,y0,a.y,nx,0,nz,L,y0,h,s,K,0,cs);V(b.x,y0,b.y,nx,0,nz,L+l,y0,h,s,K,0,cs);V(b.x,h,b.y,nx,0,nz,L+l,h,h,s,K,0,cs);V(a.x,h,a.y,nx,0,nz,L,h,h,s,K,0,cs);I.push(vc,vc+2,vc+1,vc,vc+3,vc+2);vc+=4;L+=l}
  if(qual<3&&ar>45&&kd!==6){const w=Math.min(5.5,1.6+h*.22),m1=R.length;for(let i=0;i<m1;i++){const p=R[(i+m1-1)%m1],q=R[i],r=R[(i+1)%m1],ax=q.x-p.x,az=q.y-p.y,bx=r.x-q.x,bz=r.y-q.y,la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1;let nx=az/la+bz/lb,nz=-ax/la-bx/lb;const ln=Math.hypot(nx,nz)||1;AO.push(q.x,.17,q.y,q.x+nx/ln*w,.17,q.y+nz/ln*w);AA.push(1,0);const j=(i+1)%m1,a0=ac0+i*2,a1=ac0+j*2;AI.push(a0,a1,a0+1,a1,a1+1,a0+1)}ac0+=m1*2}
  /* apron */
  if(qual<3&&ar>70&&kd!==4&&kd!==5&&kd!==6&&kd!==13){const kk=kd===0||kd===15?0:kd===1||kd===10?1:kd===2||kd===12||kd===11||kd===14?2:kd===3?3:4,W=[4.3,3.4,ar>600?9:5,ar>400?9:5,ar>2500?13:8][kk],O=offs(R,W),m2=R.length;let u=0;if(!(kk===0&&isHomeB(tx,ty,R,cx,cz)))for(let i=0;i<m2;i++){const j=(i+1)%m2,a=R[i],b=R[j],c=O[j],d=O[i],l=Math.hypot(b.x-a.x,b.y-a.y),o=QP.length/3;if(l<.05)continue;QP.push(a.x,.05,a.y,b.x,.05,b.y,c[0],.05,c[1],d[0],.05,d[1]);for(const w of[0,0,W,W])QA.push(w,W,kk,s/256);QL.push(u,u+l,u+l,u);QI.push(o,o+1,o+2,o,o+2,o+3);u+=l}}
  const b0=vc;for(const p of R){V(p.x,top,p.y,0,1,0,p.x,p.y,h,s,K,128,cs);vc++}if(m===3)I.push(b0,b0+2,b0+1);else{let f;try{f=T.ShapeUtils.triangulateShape(R,[])}catch(e){f=[]}for(const t of f)I.push(b0+t[0],b0+t[2],b0+t[1])}
  const e=R[1].clone().sub(R[0]),el=e.length()||1,co=e.x/el,si=e.y/el;
  if(kd===9&&ar>1800&&h>14){const r=Math.min(11,Math.sqrt(ar)*.16),hx=cx-co*Math.sqrt(ar)*.22,hz=cz-si*Math.sqrt(ar)*.22;lathe(hx,hz,[[r,h],[r,h+.5],[0,h+.5]],20,[.30,.42,.30],s,K);lathe(hx,hz,[[r*.86,h+.52],[r*.8,h+.56],[0,h+.56]],20,[.92,.92,.88],s,K);lathe(hx,hz,[[r*.72,h+.58],[0,h+.58]],20,[.30,.42,.30],s,K);quadBox(hx+si*r*.25,hz-co*r*.25,r*.07,r*.42,h+.58,h+.62,co,si,[.95,.95,.92],s,K);quadBox(hx-si*r*.25,hz+co*r*.25,r*.07,r*.42,h+.58,h+.62,co,si,[.95,.95,.92],s,K);quadBox(hx,hz,r*.25,r*.06,h+.58,h+.62,co,si,[.95,.95,.92],s,K)}
  /* malls: tall glass entrances under a deep canopy, lit sign boards along the walls, glass vaults and plant on the roof */
  if(kd===8&&ar>1400){const E=[],rq=k=>((s*(k*13+5)+cs*(k+3))%101)/101,gl=[.10,.20,.25],wh=[.86,.85,.82],br=[[.55,.40,.16],[.16,.18,.20],[.62,.60,.56],[.42,.18,.12]][cs%4];for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],l=Math.hypot(b.x-a.x,b.y-a.y);if(l>20)E.push([l,a,b])}E.sort((p,q)=>q[0]-p[0]);
   E.slice(0,ar>30000?4:2).forEach(([l,a,b],n)=>{const ex=(b.x-a.x)/l,ez=(b.y-a.y)/l,nx=ez,nz=-ex,x=(a.x+b.x)/2,z=(a.y+b.y)/2,pw=Math.min(13,l*.17),ph=Math.min(h+5,Math.max(8,h+2.6)),B=(t,o,hw,hd,y0,y1,c)=>quadBox(x+ex*t+nx*o,z+ez*t+nz*o,hw,hd,y0,y1,ex,ez,c,s,K);
    B(0,1.2,pw,1.4,0,ph,gl);for(let k=0;k<=6;k++)B(-pw+k*pw/3,2.75,.13,.18,0,ph,wh);for(const y of[3.6,ph*.66])B(0,2.75,pw,.14,y,y+.22,wh);B(0,1.5,pw+1.1,2,ph,ph+1.1,br);for(const g of[-1,1])B(g*(pw+.7),1.5,.7,2,0,ph,br);
    B(0,6.4,pw*1.2,5,4.6,5,wh);B(0,11.3,pw*1.2,.18,4.3,5.3,br);for(const g of[-1,-.34,.34,1])B(g*pw*1.08,10.4,.2,.2,0,4.6,[.7,.7,.69]);});
   /* roof: glass vault down the long axis, skylight domes, rows of air handling units */
   if(ar>5000&&qual<2){const Lh=Math.sqrt(ar)*.30,rw=Math.min(9,Math.sqrt(ar)*.055),y=top,N=9;const b0=vc;for(let e=0;e<2;e++)for(let i=0;i<=N;i++){const a=i/N*Math.PI,v=Math.cos(a)*rw,u=e?Lh:-Lh;V(cx+co*u-si*v,y+Math.sin(a)*rw*.72+.4,cz+si*u+co*v,-si*Math.cos(a),Math.sin(a),co*Math.cos(a),.20,.34,.42,s,K,255,0);vc++}for(let i=0;i<N;i++){const a=b0+i,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}for(let k=0;k<=8;k++){const u=-Lh+k*Lh/4;for(let i=0;i<N;i+=1){const a=(i+.5)/N*Math.PI,v=Math.cos(a)*rw;quadBox(cx+co*u-si*v,cz+si*u+co*v,.16,rw*.18,y+Math.sin(a)*rw*.72+.34,y+Math.sin(a)*rw*.72+.6,co,si,wh,s,K)}}
    for(const g of[-1,1]){const u=g*(Lh+rw*1.5);lathe(cx+co*u,cz+si*u,[[rw*1.05,y],[rw*1.05,y+1.2],[rw*.96,y+2.2],[rw*.6,y+4],[0,y+4.8]],18,[.20,.34,.42],s,K)}
    for(let k=0;k<10;k++){const u=-Lh+k*Lh/4.5,v=rw*2.4;for(const g of[-1,1])if(rq(k+g*3+4)>.25)quadBox(cx+co*u-si*v*g,cz+si*u+co*v*g,2.6,1.5,y,y+1.9,co,si,[.70,.71,.70],s,K)}}
  }
  if(kd>7&&kd!==13&&ar>400){const n=Math.min(6,ar/900|0);for(let i=0;i<n;i++){const t=((s*(i+3))%97)/97-.5,u2=((s*(i+7))%89)/89-.5,L=Math.sqrt(ar)*.5;quadBox(cx+co*t*L-si*u2*L,cz+si*t*L+co*u2*L,1.6+((s>>i)&3),1.2+((s>>(i+2))&1),top,h+1.6+((s>>(i+1))&1),co,si,[.74,.75,.74],s,K)}}
  /* homes: roof annex, boundary wall with a gate, AC units and water tanks */
  if(kd===15&&ar>40){let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of R){const u=(p.x-cx)*co+(p.y-cz)*si,v=-(p.x-cx)*si+(p.y-cz)*co;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const ov=.45,a0=u0-ov,a1=u1+ov,b0=v0-ov,b1=v1+ov,W2=(a1-a0)/2,D2=(b1-b0)/2,ac=(a0+a1)/2,bc=(b0+b1)/2,rh=Math.min(W2,D2)*.62,yr=h+rh,alongU=W2>=D2,ins=alongU?Math.max(0,W2-D2):Math.max(0,D2-W2);
   const P2=(u,v)=>[cx+co*u-si*v,cz+si*u+co*v],c0=P2(a0,b0),c1=P2(a1,b0),c2=P2(a1,b1),c3=P2(a0,b1),r0=alongU?P2(ac-ins,bc):P2(ac,bc-ins),r1=alongU?P2(ac+ins,bc):P2(ac,bc+ins);
   const face=pts=>{const [p,q,r]=pts,ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=r[0]-p[0],vy=r[1]-p[1],vz=r[2]-p[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(ny<0){nx=-nx;ny=-ny;nz=-nz}const b=vc;for(const t of pts)V(t[0],t[1],t[2],nx,ny,nz,t[0],t[2],h,s,K,128,cs);for(let i=1;i<pts.length-1;i++)I.push(b,b+i,b+i+1,b,b+i+1,b+i);vc+=pts.length};
   const L=(c,y)=>[c[0],y,c[1]];
   if(alongU){face([L(c0,h),L(c1,h),L(r1,yr),L(r0,yr)]);face([L(c2,h),L(c3,h),L(r0,yr),L(r1,yr)]);face([L(c1,h),L(c2,h),L(r1,yr)]);face([L(c3,h),L(c0,h),L(r0,yr)])}else{face([L(c1,h),L(c2,h),L(r1,yr),L(r0,yr)]);face([L(c3,h),L(c0,h),L(r0,yr),L(r1,yr)]);face([L(c0,h),L(c1,h),L(r0,yr)]);face([L(c2,h),L(c3,h),L(r1,yr)])}
   if(ar>70&&qual<2&&!isHomeB(tx,ty,R,cx,cz))ring(R,2.6,0,1.9,[.84,.81,.74],s,K)}
  /* details that stand out from the wall: cornices, portals, car shades, garden trees, crowns */
  if(kd<3)I=ID[ck];if(kd<3&&ar>70){const q3=k=>((s*(k*13+5)+cs*(k+3))%101)/101,li=[.86,.83,.76],mt=[.62,.63,.64];cap(R,h,top,kd===2?mt:[.80,.76,.68],s,K);
   if(qual<2&&R.length<26){if(kd===0&&h>6){const st=q3(1);if(st<.7){band(R,.32,h-1.15,h-.82,li,s,K);if(h>9)band(R,.16,h*.5-.12,h*.5+.12,li,s,K)}}
    if(kd===1&&q3(2)>.35)band(R,.4,h-1.05,h-.75,li,s,K);
    if(kd===2){band(R,.5,h-1.2,h-.1,mt,s,K);if(h>45){const w1=Math.sqrt(ar)*.3,ch=Math.min(12,h*.07);fbox(cx,cz,w1,w1*.8,top,h+ch,co,si,s,K,cs);if(h>90&&q3(3)>.4)quadBox(cx,cz,.22,.22,h+ch,h+ch+14+q3(4)*16,co,si,[.75,.75,.76],s,K)}}
    let bi=-1,bl=0;for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],l=Math.hypot(b.x-a.x,b.y-a.y);if(l>bl){bl=l;bi=i}}
    if(bi>=0&&bl>8&&kd<2){const a=R[bi],b=R[(bi+1)%R.length],ex=(b.x-a.x)/bl,ez=(b.y-a.y)/bl,nx=ez,nz=-ex,f=.3+.4*q3(5),px=a.x+ex*bl*f,pz=a.y+ez*bl*f,ph=kd===0?Math.min(h-1.6,q3(6)>.5?6.6:3.7):3.8,hw=kd===0?1.7:2.3,pc=q3(7)>.5?li:[.52,.42,.32];
     for(const sg of[-1,1])quadBox(px+ex*sg*hw+nx*.6,pz+ez*sg*hw+nz*.6,.26,.55,0,ph,ex,ez,pc,s,K);quadBox(px+nx*.75,pz+nz*.75,hw+.5,.85,ph,ph+.55,ex,ez,pc,s,K);quadBox(px+nx*.06,pz+nz*.06,hw-.3,.08,0,Math.min(ph,3),ex,ez,[.22,.14,.09],s,K);
     if(kd===0&&!isHomeB(tx,ty,R,cx,cz)){if(q3(8)>.45){const u=f>.5?bl*.22:bl*.78,qx=a.x+ex*u+nx*5.4,qz=a.y+ez*u+nz*5.4,cc=q3(9)>.5?[.88,.86,.80]:[.60,.52,.42];quadBox(qx,qz,3.1,2.5,2.55,2.7,ex,ez,cc,s,K);for(const i2 of[-1,1])for(const j2 of[-1,1])quadBox(qx+ex*i2*2.9+nx*j2*2.3,qz+ez*i2*2.9+nz*j2*2.3,.07,.07,0,2.55,ex,ez,[.75,.75,.74],s,K);
       if(q3(10)>.3){const cl=[[.86,.86,.85],[.12,.12,.13],[.55,.57,.6],[.42,.09,.09],[.90,.89,.85]][s%5];quadBox(qx,qz,.92,2.15,.35,.95,ex,ez,cl,s,K);quadBox(qx-nx*.15,qz-nz*.15,.8,1.15,.95,1.5,ex,ez,[.07,.08,.09],s,K);quadBox(qx-nx*.15,qz-nz*.15,.74,1,1.5,1.56,ex,ez,cl,s,K)}}
      for(let t=0;t<2;t++)if(q3(11+t)>.4){const u=bl*(.08+.84*q3(13+t)),tx2=a.x+ex*u+nx*1.5,tz=a.y+ez*u+nz*1.5,r=1+.7*q3(15+t),gc=[[.16,.27,.10],[.21,.31,.13],[.13,.23,.10]][(s+t)%3];lathe(tx2,tz,[[.1,0],[.1,1.7]],5,[.33,.24,.16],s,K);lathe(tx2,tz,[[.15,1.5],[r*.85,1.9],[r,2.7],[r*.7,3.5],[0,3.9]],7,gc,s,K)}}}}}
  if((kd===0||kd===1)&&ar>60){let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of R){const u=(p.x-cx)*co+(p.y-cz)*si,v=-(p.x-cx)*si+(p.y-cz)*co;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const W=(u1-u0)/2,Dd=(v1-v0)/2,uc=(u0+u1)/2,vcn=(v0+v1)/2,rnd=k=>((s*(k*7+3))%97)/97;
   if(kd===0&&ar>140&&h>8&&qual<2&&rnd(1)>.25){const sx=rnd(2)>.5?1:-1,aw=W*(.32+.18*rnd(3)),ad=Dd*(.55+.3*rnd(4)),au=uc+sx*(W-aw-.6),av=vcn+(rnd(5)-.5)*(Dd-ad);fbox(cx+co*au-si*av,cz+si*au+co*av,aw,ad,top,h+3.3,co,si,s,K,cs)}
   if(kd===0&&ar>110&&qual<2&&!isHomeB(tx,ty,R,cx,cz)){const wc=[[.78,.74,.66],[.72,.67,.58],[.82,.81,.78],[.66,.62,.56]][cs%4],O=ring(R,2.4,0,2.7,wc,s,K);{const pv=[.62,.60,.56];for(let i=0;i<R.length;i++){const j=(i+1)%R.length,a=R[i],b=R[j];V(a.x,.12,a.y,0,1,0,...pv,s,K,255,0);V(b.x,.12,b.y,0,1,0,...pv,s,K,255,0);V(O[j][0],.12,O[j][1],0,1,0,...pv,s,K,255,0);V(O[i][0],.12,O[i][1],0,1,0,...pv,s,K,255,0);I.push(vc,vc+2,vc+1,vc,vc+3,vc+2);vc+=4}}let bi=0,bl=0;for(let i=0;i<O.length;i++){const a=O[i],b=O[(i+1)%O.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>bl){bl=l;bi=i}}if(bl>6){const a=O[bi],b=O[(bi+1)%O.length],f=.35+.3*rnd(6),gx=a[0]+(b[0]-a[0])*f,gz=a[1]+(b[1]-a[1])*f,ec=(b[0]-a[0])/bl,es=(b[1]-a[1])/bl;quadBox(gx,gz,1.8,.16,0,2.4,ec,es,[.18,.16,.15],s,K)}}
   const nAC=qual<2?Math.min(3,1+ar/160|0):0;for(let i=0;i<nAC;i++){const u=uc+(rnd(i+8)-.5)*W*1.4,v=vcn+(rnd(i+13)-.5)*Dd*1.4;quadBox(cx+co*u-si*v,cz+si*u+co*v,.5,.4,top,top+.85,co,si,[.78,.79,.78],s,K)}
   if(ar>90&&qual<2){const u=uc-(W-1.4)*(rnd(20)>.5?1:-1),v=vcn+(Dd-1.4)*(rnd(21)>.5?1:-1);lathe(cx+co*u-si*v,cz+si*u+co*v,[[.75,top],[.75,top+1.5],[.6,top+1.7],[0,top+1.75]],6,rnd(22)>.6?[.25,.45,.7]:[.92,.92,.9],s,K)}}
  if(kd<3&&ar>110&&h>6){const z=Math.min(3.2,Math.sqrt(ar)*.17);quadBox(cx+co*z*.7,cz+si*z*.7,z,z*.8,top,h+2.2,co,si,[.66,.59,.48],s,K);if(cs&1)quadBox(cx-co*z*1.1,cz-si*z*1.1,.9,.9,top,h+1,co,si,[.82,.83,.82],s,K)}
  I=IM[ck];if(kd===3&&ar>90){const cl=[[.10,.34,.37],[.62,.47,.17],[.78,.76,.70],[.09,.25,.43],[.33,.52,.44]][cs%5],st=[.72,.66,.55],wt=[.80,.77,.70],gd=[.72,.52,.14],q3=k=>((s*(k*13+5)+cs*(k+3))%101)/101,seg=ar>400?24:16;
   const dome=(x,z,r,y0,full)=>{lathe(x,z,[[r*1.10,y0],[r*1.10,y0+r*.12],[r*1.02,y0+r*.14],[r*1.02,y0+r*.46],[r*1.10,y0+r*.48],[r*1.10,y0+r*.55]],seg,st,s,K);if(full)for(let i=0;i<12;i++){const a=(i+.5)/12*6.2832,c=Math.cos(a),n=Math.sin(a);quadBox(x+c*r*1.025,z+n*r*1.025,.06,r*.10,y0+r*.17,y0+r*.42,c,n,[.10,.13,.16],s,K)}
    const pr=[[r*1.0,y0+r*.55]];for(let i=1;i<=9;i++){const a=i/9*1.5708;pr.push([Math.cos(a)*r*(1+.09*Math.sin(a*2))*(i===9?0:1)+(i===9?.02:0),y0+r*.55+Math.pow(Math.sin(a),.92)*r*1.12])}lathe(x,z,pr,seg,cl,s,K);const t=y0+r*1.67;lathe(x,z,[[.12*r**.5,t-.1],[.10,t+r*.10],[.22*r**.4,t+r*.16],[.10,t+r*.22],[.07,t+r*.34],[0,t+r*.42]],6,gd,s,K)};
   const r=Math.min(9,Math.sqrt(ar)*.215);dome(cx,cz,r,top,true);
   let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of R){const u=(p.x-cx)*co+(p.y-cz)*si,v=-(p.x-cx)*si+(p.y-cz)*co;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const at=(u,v)=>[cx+co*u-si*v,cz+si*u+co*v],box4=ar/((u1-u0)*(v1-v0))>.8;
   if(ar>420&&box4&&qual<2)for(const a of[-1,1])for(const b of[-1,1]){const[x,z]=at((u0+u1)/2+a*((u1-u0)/2-r*.62),(v0+v1)/2+b*((v1-v0)/2-r*.62));dome(x,z,r*.34,top,false)}
   /* crenels along the parapet */
   if(qual<2&&ar<9000){I=ID[ck];for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],l=Math.hypot(b.x-a.x,b.y-a.y),n=Math.floor(l/1.5),ex=(b.x-a.x)/l,ez=(b.y-a.y)/l;if(l<4)continue;for(let k=0;k<n;k++){const t=(k+.5)*l/n;quadBox(a.x+ex*t,a.y+ez*t,.42,.14,h,h+.62,ex,ez,st,s,K)}}
    /* arcade at the door: columns, a shading roof and three small domes on the longest side */
    let bi=0,bl=0;for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],l=Math.hypot(b.x-a.x,b.y-a.y);if(l>bl){bl=l;bi=i}}if(bl>14&&ar>260){const a=R[bi],b=R[(bi+1)%R.length],ex=(b.x-a.x)/bl,ez=(b.y-a.y)/bl,nx=ez,nz=-ex,W=Math.min(bl*.42,11),mx3=(a.x+b.x)/2,mz=(a.y+b.y)/2,ph=Math.min(h-1,5.2);quadBox(mx3+nx*2.1,mz+nz*2.1,W,2.2,ph-.9,ph+.35,ex,ez,wt,s,K);quadBox(mx3+nx*2.1,mz+nz*2.1,W+.25,2.45,ph+.35,ph+.6,ex,ez,st,s,K);const nc=Math.max(3,Math.round(W*2/3.4));for(let k=0;k<=nc;k++){const t=-W+.3+(2*W-.6)*k/nc;quadBox(mx3+ex*t+nx*4,mz+ez*t+nz*4,.24,.24,0,ph-.9,ex,ez,wt,s,K)}for(const t of[-.6,0,.6])dome(mx3+ex*W*t+nx*2.1,mz+ez*W*t+nz*2.1,t?1.05:1.4,ph+.6,false);quadBox(mx3+nx*.07,mz+nz*.07,1.5,.06,0,3.4,ex,ez,[.20,.12,.06],s,K)}I=IM[ck]}
   /* minarets: square foot, tall shaft, two balconies on corbels, an open lantern and a pointed cap */
   const mn=(x,z,H)=>{const w=1.5,c8=8;quadBox(x,z,w*1.15,w*1.15,0,H*.20,co,si,st,s,K);quadBox(x,z,w*1.3,w*1.3,H*.20,H*.212,co,si,wt,s,K);lathe(x,z,[[w*1.02,H*.212],[w*.94,H*.55],[w*1.0,H*.555],[w*1.62,H*.585],[w*1.66,H*.605],[w*1.66,H*.632],[w*1.58,H*.632],[w*1.58,H*.608],[w*.84,H*.608],[w*.80,H*.80],[w*.84,H*.803],[w*1.36,H*.822],[w*1.38,H*.852],[w*1.3,H*.852],[w*1.3,H*.826],[w*.62,H*.826]],qual<2?12:c8,wt,s,K);lathe(x,z,[[w*.60,H*.826],[w*.60,H*.90]],8,[.20,.22,.22],s,K);lathe(x,z,[[w*.86,H*.90],[w*.90,H*.912],[w*.78,H*.93],[w*.42,H*.965],[.09,H*.985],[.09,H*1.0]],10,cl,s,K);lathe(x,z,[[.22,H*1.0],[.24,H*1.006],[.06,H*1.012],[.05,H*1.03],[0,H*1.034]],6,gd,s,K)};
   const c=R[0],H=Math.max(26,Math.min(58,h*2.7+Math.sqrt(ar)*.3));mn(c.x+(cx-c.x)*.1,c.y+(cz-c.y)*.1,H);if(ar>1300){let f=0,fd=0;R.forEach((p,i)=>{const d=Math.hypot(p.x-c.x,p.y-c.y);if(d>fd&&Math.abs(d-bfar(R,c))<1e-6){fd=d;f=i}});const p=R[f];mn(p.x+(cx-p.x)*.1,p.y+(cz-p.y)*.1,H)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',lean(new T.BufferAttribute(P.end(),3)));g.setAttribute('normal',lean(new T.BufferAttribute(N.end(),4,true)));g.setAttribute('uvh',lean(new T.BufferAttribute(Uv.end(),3)));g.setAttribute('data',lean(new T.BufferAttribute(D.end(),4,true)));g.setIndex([]);g.boundingSphere=new T.Sphere(new T.Vector3(),0);
 const PA=g.attributes.position.array,w=new T.Mesh(g,BM);w.visible=true;w.mx=tx/16384;w.my=ty/16384;const kids=[];
 for(const[L2,dt]of[[IM,false],[ID,true]])for(const ix of L2){if(!ix.length)continue;const q=new T.BufferGeometry();for(const a of['position','normal','uvh','data'])q.setAttribute(a,g.attributes[a]);q.setIndex(lean(new T.BufferAttribute(new Uint32Array(ix),1)));const b=new T.Box3(),p=new T.Vector3();for(let i=0;i<ix.length;i+=3){const v=ix[i]*3;p.set(PA[v],PA[v+1],PA[v+2]);b.expandByPoint(p)}q.boundingSphere=b.getBoundingSphere(new T.Sphere());q.boundingSphere.radius+=6;const c=new T.Mesh(q,BM);c.castShadow=c.receiveShadow=true;c.det=dt;w.add(c);kids.push(q)}
 w.kids=w.children.filter(c=>c.det);w.box=box;w.scale.y=.01;if(AI.length){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(AO,3));q.setAttribute('aa',new T.Float32BufferAttribute(AA,1));q.setIndex(new T.BufferAttribute(new Uint32Array(AI),1));q.computeBoundingSphere();const k=new T.Mesh(q,aoMat);k.renderOrder=-4;w.add(k);kids.push(q)}if(QI.length){const q=new T.BufferGeometry();q.setAttribute('position',lean(new T.BufferAttribute(new Float32Array(QP),3)));q.computeBoundingSphere();const nn=new Int8Array(QP.length/3*4);for(let i=1;i<nn.length;i+=4)nn[i]=127;q.setAttribute('normal',lean(new T.BufferAttribute(nn,4,true)));q.setAttribute('aq',lean(new T.BufferAttribute(new Float32Array(QA),4)));q.setAttribute('al',lean(new T.BufferAttribute(new Float32Array(QL),1)));q.setIndex(lean(new T.BufferAttribute(new Uint32Array(QI),1)));const k=new T.Mesh(q,AM||(AM=apM()));k.receiveShadow=true;k.renderOrder=.5;w.add(k);kids.push(q)}w.ao=killAll(kids);return w};
const aoMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'attribute float aa;varying float a;void main(){a=aa;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.05,.045,.05,a*a*.5);}'});
/* aprons round the buildings: aq = metres out from the wall, its full width, kind, seed */
const apM=()=>{const m=patch(new T.MeshStandardMaterial({color:0xffffff,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),{k:'apron',vh:'attribute vec4 aq;attribute float al;varying vec4 vA;varying float vAl;varying vec2 vAp;\n',v:'vA=aq;vAl=al;vAp=position.xz;',fh:`varying vec4 vA;varying float vAl;varying vec2 vAp;float ah(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float an(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ah(i),ah(i+vec2(1,0)),f.x),mix(ah(i+vec2(0,1)),ah(i+vec2(1,1)),f.x),f.y);}
vec3 pave(vec2 p,vec2 s,vec3 a,vec3 b){vec2 q=p/s;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),w=fwidth(p/s);float fr=1.-smoothstep(.25,.8,max(w.x,w.y)),jn=max(step(f.x,.05),step(f.y,.07));vec3 c=mix(a,b,ah(floor(q))*fr+.5*(1.-fr));return c*(1.-.28*jn*fr);}
vec3 lawn(vec2 p){float n=an(p*.7)*.5+an(p*3.)*.3+an(p*11.)*.2;return mix(vec3(.085,.17,.045),vec3(.19,.29,.09),n);}
`,f:{color_fragment:`{float d=vA.x,W=vA.y,k=vA.z,s=vA.w;vec2 p=vAp;vec3 c;float e=W-d;
 if(fwidth(p.x)+fwidth(p.y)>1.1){c=k<.5?vec3(.42,.38,.31):k<1.5?vec3(.50,.45,.39):k<2.5?vec3(.52,.52,.49):k<3.5?vec3(.66,.62,.54):vec3(.15,.15,.155);}
 else if(k<.5){c=pave(p,vec2(.9,.45),vec3(.42,.36,.30),vec3(.50,.44,.38));float bed=step(.52,ah(vec2(floor(vAl/7.),s)))*smoothstep(.0,.12,d-2.55)*smoothstep(.0,.12,W-.45-d);if(bed>.01)c=mix(c,lawn(p*1.6)*.9,bed);}
 else if(k<1.5){float t=step(.5,fract(s*7.));c=pave(p,vec2(.6,.6),mix(vec3(.47,.43,.38),vec3(.44,.36,.31),t),mix(vec3(.56,.52,.46),vec3(.53,.44,.37),t));float b=step(.3,d)*step(d,.75);c=mix(c,vec3(.30,.20,.16),b*.7);}
 else if(k<2.5){c=pave(p,vec2(1.8,1.8),vec3(.50,.49,.47),vec3(.60,.59,.56));float g=step(.6,ah(vec2(floor(vAl/14.),s+3.)))*step(3.4,d)*step(.9,e)*step(1.6,mod(vAl,14.));if(g>.01)c=mix(c,lawn(p),g);float r=step(3.1,d)*step(d,3.4)+step(.55,e)*step(e,.9);c=mix(c,vec3(.34,.33,.32),min(1.,r)*.8*step(.6,ah(vec2(floor(vAl/14.),s+3.))));}
 else if(k<3.5){c=pave(p,vec2(1.2,1.2),vec3(.64,.60,.52),vec3(.72,.68,.60));vec2 q=abs(fract(p/4.8)-.5);float st=min(max(q.x,q.y),(q.x+q.y)*.7071);float fw=fwidth(st)+.004;c=mix(c,vec3(.36,.22,.16),(smoothstep(.23,.23-fw,st)-smoothstep(.20,.20-fw,st))*.8*(1.-smoothstep(.05,.25,fw)));}
 else{c=mix(vec3(.115,.115,.12),vec3(.16,.16,.165),an(p*.6)*.6+an(p*9.)*.4);float bay=fract(vAl/2.7),fw=fwidth(vAl)/2.7+.01,ln=(1.-smoothstep(.02,.02+fw,abs(bay-.5)))*step(W-6.2,d)*step(1.,e);c=mix(c,vec3(.66),ln*.8*(1.-smoothstep(.15,.5,fw)));float wk=step(d,3.2);c=mix(c,pave(p,vec2(1.,1.),vec3(.50,.47,.42),vec3(.58,.55,.49)),wk);c=mix(c,vec3(.62),step(3.2,d)*step(d,3.42)*.7);}
 float kb=smoothstep(.30,.26,e);c=mix(c,vec3(.60,.585,.55),kb);c*=k>3.5?1.:.56;diffuseColor.rgb=c;}`}});m.depthWrite=false;return m};
let AM=null;
/* landmarks */
const add=(g,geo,m,x=0,y=0,z=0)=>{const k=new T.Mesh(geo,m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;g.add(k);return k};
const L=(c,r,m,e)=>{const k=std(c,r,m,{side:T.DoubleSide,...e});k.emissiveIntensity=0;lit.push(k);return k};
const lat=(p,s=36)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),s);
const mark=(lng,la,rot=0)=>{const g=new T.Group();g.mx=mx(lng);g.my=my(la);g.rotation.y=rot;sc.add(g);marks.push(g);return g};
/* Kuwait Towers, modelled in detail: 187, 147 and 113 m shafts on 20, 18 and 12 m bases; three spheres clad in about 41,000 enamelled steel discs
   in eight blues, greens and greys laid in spirals; ribbed white concrete, steel tips, glazed bands and the round terrace */
const kwTowers=()=>{const g=mark(48.00329,29.38987);g.rid='kt';
 const disc=(r,lo,hi,cy)=>patch(new T.MeshStandardMaterial({color:0xffffff,roughness:.24,metalness:.35}),{k:'ktd'+r+lo,vh:'varying vec3 vO;\n',v:'vO=position;',
  fh:`varying vec3 vO;float dM=0.,gB=0.;vec2 dL=vec2(0.);float dH=0.;float kh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
vec3 kc(float h){float i=floor(h*8.);return i<1.?vec3(.035,.17,.32):i<2.?vec3(.05,.30,.45):i<3.?vec3(.09,.44,.55):i<4.?vec3(.07,.37,.35):i<5.?vec3(.20,.55,.52):i<6.?vec3(.38,.62,.68):i<7.?vec3(.36,.42,.45):vec3(.62,.72,.73);}
`,f:{color_fragment:`{const float R=${r.toFixed(1)},D=${(r>12?.62:.52).toFixed(2)};vec3 q=normalize(vO);float th=acos(clamp(q.y,-1.,1.)),ph=atan(q.z,q.x)/6.28318+.5,rw=floor(th*R/(D*.9)),tc=(rw+.5)*D*.9/R,n=max(3.,floor(6.28318*R*sin(tc)/D)),sx=ph*n+rw*.5,cl=floor(sx);dL=vec2(fract(sx)-.5,fract(th*R/(D*.9))-.5);
  float e=fwidth(th*R/D)*1.2,fr=smoothstep(.35,1.1,e);dM=mix(smoothstep(.5,.5-max(.05,e),length(dL)),.8,fr);dH=kh(vec2(cl,rw));
  float sw=sin(ph*6.28318*3.+th*7.)*.5+.5,pk=clamp(kh(vec2(cl*1.7,rw*3.1))*.72+sw*.28,0.,.999);vec3 cc=kc(pk),av=mix(vec3(.10,.38,.46),vec3(.26,.48,.52),sw);
  vec3 base=mix(vec3(.05,.13,.17),mix(cc,av,fr*.75),dM);
  float yy=q.y;gB=smoothstep((${lo.toFixed(3)})-.004,(${lo.toFixed(3)})+.004,yy)*smoothstep((${hi.toFixed(3)})+.004,(${hi.toFixed(3)})-.004,yy);
  if(gB>0.){float t=(yy-(${lo.toFixed(3)}))/${(hi-lo).toFixed(3)},u=ph*${r>12?'36.':'24.'};float m1=abs(fract(u+t*.5)-.5),m2=abs(fract(u-t*.5)-.5);float mu=min(min(.5-m1,.5-m2)*2.,min(t,1.-t)*1.4);float mw=fwidth(u)*1.5;float fm=1.-smoothstep(.05,.05+max(.05,mw),mu);base=mix(base,mix(vec3(.03,.06,.08),vec3(.80,.82,.80),fm),gB);dM=mix(dM,1.-fm,gB);}
  diffuseColor.rgb=base;}`,
  normal_fragment_maps:`normal=normalize(normal+(vec3(dH-.5,kh(vec2(dH*91.,3.))-.5,kh(vec2(dH*57.,8.))-.5)*.16+vec3(dL.x,-dL.y,dL.x)*.10)*(1.-gB)*(1.-smoothstep(.4,1.2,fwidth(dL.x))));`,
  roughnessmap_fragment:'roughnessFactor=mix(mix(.6,.2,dM),.06,gB);',
  emissivemap_fragment:`totalEmissiveRadiance+=diffuseColor.rgb*uNight*(.95+.5*smoothstep(.3,-1.,normalize(vO).y))*mix(vec3(.75,1.05,1.15),vec3(1.),gB)+vec3(1.,.74,.42)*uNight*gB*dM*.9;`}});
 const conc=patch(new T.MeshStandardMaterial({color:0xe4dfd3,roughness:.78}),{k:'ktc',vh:'varying vec3 vO;\n',v:'vO=(modelMatrix*vec4(position,1.)).xyz-modelMatrix[3].xyz;',fh:'varying vec3 vO;\n',
  f:{color_fragment:'float an=atan(vO.z,vO.x)*24./6.28318,fw=fwidth(an),rb=mix(abs(fract(an)-.5)*2.,.5,smoothstep(.3,.9,fw));diffuseColor.rgb*=.86+.16*smoothstep(.08,.4,rb);float lf=fract(vO.y/3.6);diffuseColor.rgb*=1.-.07*smoothstep(.95,1.,lf)*(1.-smoothstep(.1,.4,fwidth(vO.y)));diffuseColor.rgb*=.95+.05*sin(vO.y*.37+an);',
   emissivemap_fragment:'totalEmissiveRadiance+=vec3(1.,.80,.56)*uNight*(.62*exp(-vO.y*.02)+.13);'}});
 const steel=std(0xd2d6d8,.22,.9),red=new T.MeshBasicMaterial({color:0xff3a2a,toneMapped:false}),pave=std(0xcfc6b4,.9,0),dark=std(0x33424b,.15,.6),white=std(0xece8df,.7,0),green=std(0x5d7f45,.95,0);
 const prof=(h,r,n=26)=>{const p=[];for(let i=0;i<=n;i++){const t=i/n;p.push([Math.max(.16,r*(.045+.955*Math.pow(1-t,1.55))*(1-.16*Math.sin(t*3.1416))),h*t])}return p};
 const shaft=(x,z,h,r)=>{add(g,lat(prof(h-9,r),48),conc,x,0,z);const a=prof(h-9,r).pop()[0];add(g,new T.CylinderGeometry(.09,a,9,12),steel,x,h-4.5,z);add(g,new T.SphereGeometry(.42,10,8),red,x,h-1.2,z)};
 const ball=(x,z,y,r,lo,hi)=>{add(g,new T.SphereGeometry(r,72,48),disc(r,lo,hi,y),x,y,z);const c=Math.sqrt(1-.93*.93)*r;add(g,new T.CylinderGeometry(c*1.12,c*.86,r*.13,40),white,x,y-r*.965,z);add(g,new T.CylinderGeometry(c*.7,c*.98,r*.1,40),white,x,y+r*.955,z);if(hi>lo)for(const q of[lo,hi]){const w=Math.sqrt(1-q*q)*r;add(g,new T.TorusGeometry(w,.16,6,72).rotateX(Math.PI/2),steel,x,y+q*r,z)}};
 shaft(0,0,187,10);ball(0,0,82,16,.12,.36);ball(0,0,123,9.5,-.16,.2);shaft(44,-30,147,9);ball(44,-30,74,16,0,0);shaft(-30,-38,113,6);
 /* terrace: stepped rings, a glazed entrance drum under a thin roof, planting beds and floodlights */
 [[34,1.1],[31,1.9],[28,2.6]].forEach(([r,h])=>add(g,new T.CylinderGeometry(r,r+.35,h,72),pave,0,h/2,0));
 add(g,new T.CylinderGeometry(15.5,15.5,4.6,48),dark,0,4.9,0);for(let i=0;i<32;i++){const a=i/32*6.2832;add(g,new T.BoxGeometry(.28,4.6,.5),white,Math.cos(a)*15.7,4.9,Math.sin(a)*15.7).rotation.y=-a}
 add(g,new T.CylinderGeometry(19,18.4,.6,64),white,0,7.5,0);
 for(let i=0;i<10;i++){const a=i/10*6.2832+.2,x=Math.cos(a)*24.5,z=Math.sin(a)*24.5;add(g,new T.CylinderGeometry(1.9,2.1,.7,16),white,x,2.9,z);add(g,new T.SphereGeometry(1.7,12,8,0,6.2832,0,1.5708),green,x,3.2,z)}
 for(const[x,z,r]of[[44,-30,12.5],[-30,-38,9]]){add(g,new T.CylinderGeometry(r,r+.3,1.2,48),pave,x,.6,z)}
 const lamp=new T.MeshBasicMaterial({color:0xfff0cf,toneMapped:false});for(let i=0;i<14;i++){const a=i/14*6.2832;add(g,new T.BoxGeometry(.7,.35,.7),lamp,Math.cos(a)*29.6,2.1,Math.sin(a)*29.6)}
};
const landmarks=()=>{let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;
 kwTowers();
 {const P=[],n=64,H=414,ring=f=>{const s=27,q=s*(-.62+1.24*f),d=25*Math.sin(Math.PI*Math.min(1,f*1.08));return[[-s,-s],[s,-s],[s,s],[Math.min(s,q+13),s],[q+6,s-d],[q-6,s-d],[Math.max(-s,q-13),s],[-s,s]].map(p=>[p[0]*(1-.1*f),p[1]*(1-.1*f)])};for(let i=0;i<n;i++){const a=ring(i/n),b=ring((i+1)/n),y0=H*i/n,y1=H*(i+1)/n;for(let j=0;j<8;j++){const k=(j+1)%8;P.push(a[j][0],y0,a[j][1],b[j][0],y1,b[j][1],a[k][0],y0,a[k][1],a[k][0],y0,a[k][1],b[j][0],y1,b[j][1],b[k][0],y1,b[k][1])}}const t=ring(1);for(let j=1;j<7;j++)P.push(t[0][0],H,t[0][1],t[j+1][0],H,t[j+1][1],t[j][0],H,t[j][1]);const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.computeVertexNormals();
 const m=patch(new T.MeshStandardMaterial({color:0x9db6c2,roughness:.13,metalness:.75,side:T.DoubleSide}),{k:'hamra',vh:'varying vec3 vP;\n',v:'vP=position;',fh:'varying vec3 vP;\n',f:{color_fragment:'float fl=vP.y/4.3;float a1=1.-smoothstep(.3,.9,fwidth(fl));float ln=mix(.2,step(fract(fl),.2),a1);diffuseColor.rgb*=mix(1.,.42,ln);',emissivemap_fragment:'float hk=fract(sin(dot(floor(vec2((vP.x+vP.z)*.22,fl)),vec2(12.9,78.2)))*43758.5);totalEmissiveRadiance+=vec3(1.,.74,.45)*uNight*.8*mix(.3,step(.6,hk),a1)*(1.-ln);'}});const g=mark(47.99284,29.37937,.5);add(g,ge,m);add(g,new T.BoxGeometry(82,14,74),std(0xcfc6b4),0,7,0)}
 {const g=mark(47.97501,29.36824);g.rid='lib';const c=L(0xd6c6aa,.62,.05,{emissive:0xffb56b}),b=L(0x3f7f96,.2,.5,{emissive:0x2aa6b0});add(g,lat([[15,0],[12,40],[9.6,120],[8.6,200],[8,280]]),c);add(g,new T.CylinderGeometry(18,9,14,40),c,0,146);add(g,new T.CylinderGeometry(18.5,18.5,7,40),b,0,156);add(g,new T.CylinderGeometry(23,9,20,44),c,0,232);add(g,new T.CylinderGeometry(23.5,23.5,12,44),b,0,248);add(g,new T.CylinderGeometry(13,23,9,44),c,0,258);add(g,new T.CylinderGeometry(4.5,7.5,34,24),c,0,284);add(g,new T.CylinderGeometry(.6,2.6,74,12),L(0xe8e8e8,.5,.2,{emissive:0xff3020}),0,335);add(g,new T.CylinderGeometry(30,31,10,48),c,0,5)}
 /* Sheikh Jaber Causeway main bridge: the 151 m sail pylon (a curved grey concrete mast with a yellow steel truss behind it) in the gap between the two decks,
   about 4.6 km north of Bay Island South, with yellow stay cables fanning forward to both decks over the 177 m main span (systra.com, dar.com, mdpi.com) */
 {const g=mark(47.963017,29.433269),ux=.6217,uz=-.7832,sx=.7832,sz=.6217,DK=24,H=151;
  const conc=std(0xc9c6bd,.8,0),yel=std(0xe2c21c,.45,.35),P=(a,b,y)=>new T.Vector3(ux*a+sx*b,y,uz*a+sz*b);
  const rod=(A,B,r,m)=>{const d=new T.Vector3().subVectors(B,A),l=d.length(),k=add(g,new T.CylinderGeometry(r,r,l,8),m);k.position.copy(A).addScaledVector(d,.5);k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return k};
  const mast=t=>P(-46*Math.pow(t,1.6),0,H*t),truss=t=>P(-46*Math.pow(t,1.6)-(16*(1-t)+2),0,H*t-3*(1-t));
  const curve=f=>new T.CatmullRomCurve3(Array.from({length:21},(_,i)=>f(i/20)));
  add(g,new T.TubeGeometry(curve(mast),80,3.4,16,false),conc);add(g,new T.TubeGeometry(curve(truss),80,1.5,10,false),yel);
  for(let i=1;i<20;i++){const t=i/20;rod(mast(t),truss(t),.75,yel);if(i%2)rod(mast(t),truss(t+.05),.5,yel)}
  add(g,new T.BoxGeometry(12,6,12),conc,0,1,0);
  for(let i=0;i<12;i++){const t=.42+i*.05,top=mast(Math.min(.98,t)),d=22+i*14.5;for(const sd of[-1,1])rod(top,P(d,sd*3.4,DK+1),.22,yel)}
  g.userData.jaberPylon=1}
 /* Egaila malls, modelled from photos and the aerial picture (sizes close, not survey-exact).
    Sama Mall: white faceted cladding cut by diagonal lines, gold portals at the doors, blue glass barrel-vault skylights, the blue and green star with gold lettering.
    Wadha Mall (opened 2026, just south of Sama Mall): light panel walls over glass shop fronts, the blue Al Nasser sign. */
 {for(const h of PHIDE)HIDE.push([mx(h[0]),my(h[1]),h[2]]);
  const loc=(g,lo,la)=>[(mx(lo)-g.mx)/M0,(my(la)-g.my)/M0];
  const prism=(g,P,h,wm,rm,uw,vh)=>{let cx=0,cz=0;P.forEach(p=>{cx+=p[0]/P.length;cz+=p[1]/P.length});const pos=[],uv=[],nr=[];let u=0;
   for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);let nx=dz/l,nz=-dx/l;const mx2=(a[0]+b[0])/2-cx,mz=(a[1]+b[1])/2-cz;if(nx*mx2+nz*mz<0){nx=-nx;nz=-nz}
    for(const[p,y]of[[a,0],[b,0],[b,h],[a,0],[b,h],[a,h]]){pos.push(p[0],y,p[1]);nr.push(nx,0,nz);uv.push((u+(p===b?l:0))/uw,y/vh)}u+=l}
   const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(pos,3));w.setAttribute('normal',new T.Float32BufferAttribute(nr,3));w.setAttribute('uv',new T.Float32BufferAttribute(uv,2));add(g,w,wm);
   const sh=new T.Shape(P.map(p=>new T.Vector2(p[0],-p[1])));add(g,new T.ShapeGeometry(sh).rotateX(-Math.PI/2),rm,0,h,0);return[cx,cz]};
  const onEdge=(P,i,f,c)=>{const a=P[i],b=P[(i+1)%P.length],x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);let nx=dz/l,nz=-dx/l;if(nx*(x-c[0])+nz*(z-c[1])<0){nx=-nx;nz=-nz}return{x,z,nx,nz,r:Math.atan2(nx,nz)}};
  /* Sama Mall */
  {const g=mark(48.097824,29.169918),P=[[48.097318,29.17026],[48.097064,29.16996],[48.097195,29.169218],[48.097643,29.169283],[48.097571,29.169742],[48.097689,29.169885],[48.098456,29.16999],[48.098507,29.170061],[48.098445,29.170372],[48.098356,29.170412]].map(p=>loc(g,p[0],p[1]));
   const crack=tex(512,256,(x,w,h)=>{let sd=11;const R=()=>(sd=sd*16807%2147483647)/2147483647;x.fillStyle='#f4f4f1';x.fillRect(0,0,w,h);const pts=[];for(let i=0;i<26;i++)pts.push([R()*w,R()*h]);
    for(let i=0;i<40;i++){const a=pts[(R()*26)|0],b=pts[(R()*26)|0],c=pts[(R()*26)|0];const v=236+((R()*18)|0);x.fillStyle=`rgb(${v},${v},${v-3})`;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineTo(c[0],c[1]);x.fill()}
    x.strokeStyle='#a9adb0';x.lineWidth=3;for(let i=0;i<34;i++){const a=pts[(R()*26)|0],b=pts[(R()*26)|0];x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}x.fillStyle='#d9dbdc';x.fillRect(0,0,w,6)},1,1);
   const wall=std(0xffffff,.62,0,{map:crack,side:T.DoubleSide}),roof=std(0xd8d6cf,.9,0,{side:T.DoubleSide}),gold=L(0xd2a52f,.28,.85,{emissive:0xffcf6a}),glass=L(0x4f8fc0,.12,.55,{emissive:0x9fd0ff}),dark=L(0x1d2a33,.2,.4,{emissive:0xffd9a0});
   const c=prism(g,P,21,wall,roof,46,21);
   /* glass barrel vaults on the roof, where the aerial picture shows the blue skylights */
   for(const[lo,la,len,rot,r]of[[48.097919,29.16999,30,0,6],[48.098187,29.170037,20,0,5],[48.09749,29.16985,28,.6,7],[48.097436,29.169335,22,1.57,6]]){const[x,z]=loc(g,lo,la),v=new T.Group();v.position.set(x,21,z);v.rotation.y=rot;g.add(v);
    const cy=add(v,new T.CylinderGeometry(r,r,len,20,1,false,-Math.PI/2,Math.PI),glass);cy.rotation.z=Math.PI/2;cy.castShadow=false;
    for(let k=-len/2;k<=len/2+.01;k+=4){const rb=add(v,new T.TorusGeometry(r+.05,.14,4,20,Math.PI),roof,k,0,0);rb.rotation.y=Math.PI/2}}
   /* gold portals at the doors, a dark glass entrance inside each */
   const portal=(i,f,w)=>{const e=onEdge(P,i,f,c),q=new T.Group();q.position.set(e.x,0,e.z);q.rotation.y=e.r;g.add(q);add(q,new T.BoxGeometry(w,11,2.6),gold,0,5.5,.9);add(q,new T.BoxGeometry(w-4,8,.4),dark,0,4,2.3);return q};
   const p1=portal(5,.5,16);portal(1,.45,14);portal(2,.5,12);portal(7,.5,12);
   /* the star and the name above the main door */
   const logo=tex(512,384,(x,w,h)=>{x.clearRect(0,0,w,h);const cl=['#1f4fae','#2f86c9','#1fa6a0','#6dbb3f','#2a6fd0'];x.save();x.translate(w*.62,h*.3);for(let i=0;i<5;i++){x.rotate(Math.PI*2/5);x.fillStyle=cl[i];x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(26,-50,8,-108);x.quadraticCurveTo(-6,-50,0,0);x.fill()}x.restore();
    x.fillStyle='#c99a2e';x.textAlign='center';x.font='bold 64px serif';x.fillText('سما مول',w*.36,h*.62);x.font='bold 58px serif';x.fillText('SAMA MALL',w*.38,h*.86)},1,1);
   const lm=new T.MeshBasicMaterial({map:logo,transparent:true,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),lg=add(p1,new T.PlaneGeometry(20,15),lm,0,16.6,.2);lg.castShadow=false;
   g.userData.samaMall=1}
  /* Wadha Mall */
  {const g=mark(48.09795,29.16862),P=[[48.097222,29.169218],[48.097694,29.169204],[48.097737,29.168749],[48.098402,29.168819],[48.09867,29.168562],[48.098617,29.168304],[48.097533,29.168047],[48.097383,29.168117],[48.097286,29.168351]].map(p=>loc(g,p[0],p[1]));
   const skin=tex(256,256,(x,w,h)=>{x.fillStyle='#e6e8e9';x.fillRect(0,0,w,h);x.fillStyle='#b7bdc2';for(let i=8;i<w;i+=32)x.fillRect(i,0,5,h*.68);x.fillStyle='#d2d6d9';x.fillRect(0,h*.66,w,6);
    x.fillStyle='#233b52';x.fillRect(0,h*.7,w,h*.3);x.fillStyle='#8fa6b8';for(let i=0;i<w;i+=32)x.fillRect(i,h*.7,3,h*.3);x.fillStyle='#f0f1f2';x.fillRect(0,h*.68,w,8)},1,1);
   const wall=std(0xffffff,.55,.1,{map:skin,side:T.DoubleSide}),roof=std(0xbfc3c4,.9,0,{side:T.DoubleSide}),c=prism(g,P,16,wall,roof,32,16);
   /* roof plant: AC units and stair heads, as on the aerial picture */
   {let sd=5;const R=()=>(sd=sd*16807%2147483647)/2147483647,ac=std(0x9aa1a6,.7,.3);for(let i=0;i<14;i++){const a=P[(R()*P.length)|0],t=.25+R()*.5,x=c[0]+(a[0]-c[0])*t,z=c[1]+(a[1]-c[1])*t;add(g,new T.BoxGeometry(4+R()*5,1.8,3+R()*4),ac,x,16.9,z)}}
   const sign=(i,f,txt,sub,bw)=>{const e=onEdge(P,i,f,c),t=tex(512,160,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle='#0d47a1';x.textAlign='center';x.font='bold 70px sans-serif';x.fillText(txt,w/2,h*.55);x.font='bold 38px sans-serif';x.fillText(sub,w/2,h*.88)},1,1);
    const m=new T.MeshBasicMaterial({map:t,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),k=add(g,new T.PlaneGeometry(bw,bw*.31),m,e.x+e.nx*.3,11.5,e.z+e.nz*.3);k.rotation.y=e.r;k.castShadow=false};
   sign(6,.5,'ALNASSER','النصر',26);sign(5,.5,'WADHA MALL','وضحة مول',16);sign(0,.5,'وضحة مول','WADHA MALL',14);
   g.userData.wadhaMall=1}
  /* National Bank of Kuwait headquarters (Foster + Partners, 2020), from photos: 300 m, a crescent in plan, clad all round in pale stone fins, rising
     straight and then curving in to a rounded point like a bullet, with one narrow strip of glass running up the face */
  {const g=mark(47.991866,29.377889),P=[[47.992152,29.377898],[47.992149,29.377973],[47.992122,29.378041],[47.99206,29.378094],[47.991967,29.378097],[47.991859,29.378048],[47.99176,29.37808],[47.991661,29.378073],[47.991594,29.378012],[47.99158,29.377914],[47.991599,29.377854],[47.99165,29.377783],[47.991717,29.37773],[47.991798,29.37769],[47.9919,29.377681],[47.992111,29.377832]].map(p=>loc(g,p[0],p[1]));
   let cx=0,cz=0;P.forEach(p=>{cx+=p[0]/P.length;cz+=p[1]/P.length});
   const H=300,sc=t=>t<.5?1:Math.sqrt(Math.max(0,1-Math.pow((t-.5)/.5,2))),N=40,hs=Array.from({length:N+1},(_,k)=>{const t=k/N;return t<.5?t:.5+.5*Math.sin((t-.5)/.5*Math.PI/2)});
   const fin=tex(256,64,(x,w,h)=>{for(let i=0;i<w;i+=16){const gr=x.createLinearGradient(i,0,i+16,0);gr.addColorStop(0,'#bfb29a');gr.addColorStop(.35,'#efe6d4');gr.addColorStop(.7,'#e2d7c2');gr.addColorStop(1,'#a99c84');x.fillStyle=gr;x.fillRect(i,0,16,h)}},1,1),
    finL=tex(256,64,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){x.fillStyle='#4a3a22';x.fillRect(i+13,0,3,h)}},1,1);
   /* the glass strip: the middle of the longest straight run of the outline */
   let gi=0,gl=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>gl){gl=l;gi=i}}
   const pos=[],uv=[],ix=[],per=[0];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];per.push(per[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
   const M=P.length,ring=k=>{const y=hs[k]*H,s=sc(hs[k]);for(let i=0;i<=M;i++){const p=P[i%M];pos.push(cx+(p[0]-cx)*s,y,cz+(p[1]-cz)*s);uv.push(per[i]/2.4/16*1,y/30)}};
   for(let k=0;k<=N;k++)ring(k);for(let k=0;k<N;k++)for(let i=0;i<M;i++){const a=k*(M+1)+i,b=a+M+1;ix.push(a,b,a+1,a+1,b,b+1)}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
   fin.repeat.set(1,1);const tw=add(g,geo,L(0xffffff,.75,0,{map:fin,emissive:0xffd9a0,emissiveMap:finL,side:T.DoubleSide}));tw.castShadow=true;
   {const a=P[gi],b=P[(gi+1)%M],mxp=(a[0]+b[0])/2,mzp=(a[1]+b[1])/2,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);let nx=dz/l,nz=-dx/l;if(nx*(mxp-cx)+nz*(mzp-cz)<0){nx=-nx;nz=-nz}
    const tx2=dx/l,tz2=dz/l,gp=[],gx=[];for(let k=0;k<=N;k++){const t=hs[k],s2=sc(t),y=t*H,ox=cx+(mxp-cx)*s2+nx*.35,oz=cz+(mzp-cz)*s2+nz*.35,w=2.4*Math.max(.12,s2);gp.push(ox-tx2*w,y,oz-tz2*w,ox+tx2*w,y,oz+tz2*w);if(k<N){const a2=k*2;gx.push(a2,a2+2,a2+1,a2+1,a2+2,a2+3)}}
    const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(gp,3));gg.setIndex(gx);gg.computeVertexNormals();add(g,gg,L(0x2b4b63,.15,.7,{emissive:0xcfe2ff,side:T.DoubleSide}))}
   g.userData.nbk=1}
  /* Arraya Tower (Fentress Architects, 2009), from photos: 300 m with the spire; white stone faces with a grid of square windows, one face in green glass
     with steel braces, dark glass down the corners, and a plain white top that steps in with a tall spire */
  {const g=mark(47.99335,29.37603),F=[[47.992916,29.375668],[47.993458,29.375907]].map(p=>loc(g,p[0],p[1])),rot=Math.atan2(F[1][1]-F[0][1],F[1][0]-F[0][0]),A=new T.Group();A.rotation.y=-rot;g.add(A);
   const stone=tex(256,512,(x,w,h)=>{x.fillStyle='#eeece6';x.fillRect(0,0,w,h);x.fillStyle='#53646f';for(let j=6;j<h;j+=16)for(let i=4;i<w;i+=16)x.fillRect(i,j,9,10)},1,1.8),stL=tex(256,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);let sd=9;const R=()=>(sd=sd*16807%2147483647)/2147483647;for(let j=6;j<h;j+=16)for(let i=4;i<w;i+=16)if(R()<.5){x.fillStyle='#ffe4b8';x.fillRect(i,j,9,10)}},1,1.8),
    plain=L(0xf1efe9,.8,0,{}),glassG=L(0x5f8f8c,.15,.55,{emissive:0xbfe6e0}),dark=std(0x22323f,.15,.7),W=32,H=230,TOP=34,
    b=(w,h,d,x,y,z,m)=>{const k=new T.Mesh(new T.BoxGeometry(w,h,d),m);k.position.set(x,y+h/2,z);k.castShadow=k.receiveShadow=true;A.add(k);return k};
   b(W-6,H,W-6,0,0,0,L(0xffffff,.8,0,{map:stone,emissive:0xffffff,emissiveMap:stL}));
   for(const sx of[-1,1])for(const sz of[-1,1])b(4.4,H+TOP*.6,4.4,sx*(W/2-2.6),0,sz*(W/2-2.6),dark);
   /* the green glass face with its braces */
   b(W-6,H+TOP*.6,.6,0,0,-(W/2-2.7),glassG);{const st=std(0xd9dee2,.4,.6);for(let y=0;y<H;y+=46){const k=b(.5,Math.hypot(W-6,46),.5,0,y,-(W/2-2.3),st);k.rotation.z=Math.atan2(W-6,46)*(y/46%2?1:-1)}}
   /* the plain white top, stepped in, and the spire */
   b(W-12,TOP,W-10,0,H,2,plain);b(W-18,8,W-14,0,H+TOP,3,plain);
   {const sp=new T.Mesh(new T.CylinderGeometry(.3,1.9,36,10),std(0xe6e9ec,.4,.6));sp.position.set(0,H+TOP+8+18,3);A.add(sp)}
   g.userData.arraya=1}
 }
 /* Kuwait mushroom water towers (VBB, 1970s): blue and white stripes running up the tower, a trumpet flare into a wide thin rim, a low cone on top, shafts of different heights */const cv=document.createElement('canvas');cv.width=1024;cv.height=4;const x=cv.getContext('2d');for(let i=0;i<32;i++){x.fillStyle=i%2?'#f4f5f2':'#1d78cc';x.fillRect(i*32,0,32,4)}const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.anisotropy=4;const wp=S=>{const q=[[4.9,0],[4.5,1],[4.4,S]];for(let i=1;i<=12;i++){const t=i/12;q.push([4.4+11.1*Math.pow(t,1.45),S+12.5*t])}q.push([15.85,S+12.75],[15.9,S+13.3],[15.7,S+13.55],[15.2,S+13.6],[0,S+13.7]);return lat(q,32)};const wm=std(0xffffff,.55,0,{map:tx,side:T.DoubleSide});wtI=new T.Group();wtI.parts=[18,24,30].map(S=>{const m=new T.InstancedMesh(wp(S),wm,120);m.castShadow=true;m.frustumCulled=false;m.count=0;wtI.add(m);return m});sc.add(wtI)};

/* more landmarks, modelled from photos: shapes and sizes are close, not survey-exact */
const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
const arches=(bg,fg)=>tex(128,128,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.beginPath();x.moveTo(34,h);x.lineTo(34,52);x.arc(64,52,30,Math.PI,0);x.lineTo(94,h);x.fill();x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,h-6,w,6);x.fillRect(0,0,w,5)});
const lattice=(bg,fg,n=6)=>tex(256,256,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle=fg;x.lineWidth=5;for(let i=-n;i<=2*n;i++){x.beginPath();x.moveTo(i*w/n,0);x.lineTo(i*w/n+h*.6,h);x.stroke();x.beginPath();x.moveTo(i*w/n,0);x.lineTo(i*w/n-h*.6,h);x.stroke()}x.lineWidth=3;for(let j=0;j<=n;j++){x.beginPath();x.moveTo(0,j*h/n);x.lineTo(w,j*h/n);x.stroke()}});
const tbox=(w,h,d,m)=>{const g=new T.BoxGeometry(w,h,d);const u=g.attributes.uv,p=g.attributes.position,nn=g.attributes.normal;for(let i=0;i<u.count;i++){const ax=Math.abs(nn.getX(i))>.5;u.setXY(i,((ax?p.getZ(i):p.getX(i))+1e3)/(m||12),(p.getY(i)+h/2)/(m||12))}return g.translate(0,h/2,0)};
const facet=(r,h,top,sides=6)=>{const g=new T.CylinderGeometry(r*top,r,h,sides,1);g.translate(0,h/2,0);return g.toNonIndexed()};
const more=()=>{
 // Grand Mosque: square prayer hall, central dome 43 m, minaret 74 m
 {const g=mark(47.97559,29.37913,.08);g.rid='mosque';g.off=true;const w=L(0xffffff,.85,0,{map:arches('#d9c7a3','#9c8462'),emissive:0xffcf8a,emissiveMap:arches('#000000','#664a26')}),d=L(0x2a8a8c,.3,.4,{emissive:0x3ab0b0}),gd=L(0xd8b35a,.3,.8,{emissive:0xffc860});w.map.repeat.set(1,1);
  add(g,tbox(110,16,110,9),w);add(g,tbox(70,22,70,9),w);add(g,lat([[15,22],[15,30],[14.5,31]]),w);
  const dp=[[14.5,31]];for(let i=1;i<=10;i++){const a=i/10*Math.PI/2;dp.push([14.5*Math.cos(a)*(1+.12*Math.sin(a*2)),31+12*Math.sin(a)])}add(g,lat(dp,40),d);add(g,new T.CylinderGeometry(.3,.6,4,8),gd,0,44.5,0);
  for(const[x,z]of[[-27,-27],[27,-27],[-27,27],[27,27]])add(g,lat([[5,22],[5,25],[0,30]],16),d,x,0,z);
  add(g,tbox(6,62,6,6),w,48,0,-48);add(g,new T.CylinderGeometry(4.5,4.5,3,8),w,48,63.5,-48);add(g,lat([[2.8,65],[2.6,70],[0,76]],12),gd,48,0,-48)}
 // Seif Palace: low palace and the clock tower with its golden dome
 if(0){const g=mark(47.9663,29.37477,-.38),w=L(0xffffff,.85,0,{map:arches('#e8dcc2','#b89d72'),emissive:0xffd8a0,emissiveMap:arches('#000000','#5a4222')}),gd=L(0xe4bb55,.28,.85,{emissive:0xffc850}),bl=std(0x1f5f8a,.4,.2);
  add(g,tbox(130,12,60,8),w,0,0,10);add(g,tbox(60,16,40,8),w,-30,0,-30);add(g,tbox(11,36,11,5.5),w,40,0,-28);add(g,tbox(12.4,3,12.4,6),w,40,36,-28);
  for(const[x,z,r]of[[40,-33.6,0],[40,-22.4,Math.PI],[34.4,-28,-Math.PI/2],[45.6,-28,Math.PI/2]]){const f=new T.Mesh(new T.CircleGeometry(3.1,24),L(0xfbf8ef,.6,0,{emissive:0xfff4d0}));f.position.set(x,30,z);f.rotation.y=r+(z<-30?Math.PI:0);g.add(f)}
  add(g,lat([[5.2,39],[5.2,41],[5,42.5],[4.6,44.5],[3.6,46.5],[2,48],[.4,49.5],[0,52]],24),gd,40,0,-28);add(g,tbox(60,1,30,8),bl,-30,16,-30)}
 // Marina Crescent (from a photo): two-storey arcade along the water, a round drum with a lit crown, palms in front
 {const g=mark(48.0670,29.3422,0),R0=140,R1=122,A0=Math.PI*155/180,A1=Math.PI*205/180,N=28,am=L(0xffffff,.8,0,{map:arches('#efe6d2','#3a2a18'),emissive:0xffc070,emissiveMap:arches('#000000','#ffb060'),side:T.DoubleSide}),cap=std(0xe9e1cf,.8),V2=[],I2=[],U2=[];
  for(let i=0;i<=N;i++){const a=A0+(A1-A0)*i/N,ca=Math.cos(a),sa=Math.sin(a),u=i/N*R0*(A1-A0)/8;for(const[r,y]of[[R0,0],[R0,9],[R1,0],[R1,9]]){V2.push(r*ca,y,-r*sa);U2.push(u,y/4.5)}}
  for(let i=0;i<N;i++){const b=i*4,c=b+4;I2.push(b,c,c+1,b,c+1,b+1, b+2,b+3,c+3,b+2,c+3,c+2, b+1,c+1,c+3,b+1,c+3,b+3)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(V2,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U2,2));geo.setIndex(I2);geo.computeVertexNormals();am.map.repeat.set(1,1);am.emissiveMap.repeat.set(1,1);add(g,geo,am);
  const cx2=Math.cos(Math.PI)*(R0+R1)/2;add(g,new T.CylinderGeometry(13,13,13,32),am,cx2,6.5,0);add(g,new T.CylinderGeometry(14,14,1.2,32),cap,cx2,13.6,0);add(g,new T.CylinderGeometry(10.5,12,3,32),L(0xfff2d8,.6,0,{emissive:0xffd28a}),cx2,15.7,0);add(g,lat([[9,17.2],[7,19.5],[3.5,21],[0,21.6]],24),cap,cx2,0,0);
  const pt=std(0x7a5a3a,.9),pf=std(0x3f6b2f,.8);for(let i=0;i<=16;i++){const a=A0+(A1-A0)*i/16,r=R0+9;const x=r*Math.cos(a),z=-r*Math.sin(a);add(g,new T.CylinderGeometry(.25,.35,9,6),pt,x,4.5,z);for(let k=0;k<7;k++){const f=add(g,new T.ConeGeometry(.7,4.6,4).translate(0,2.3,0),pf,x,8.8,z);f.rotation.set(1.15,k*Math.PI*2/7,0,'YXZ')}}}
};
/* ---- landmarks rebuilt from photographs ---- */
/* walls round an outline, then a flat roof. uv in metres / uw */
const extr=(g,P,y0,h,wm,rm,uw=10,vh=10)=>{let a2=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];a2+=p[0]*q[1]-q[0]*p[1]});if(a2<0)P=[...P].reverse();const pos=[],uv=[],nr=[];let u=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;for(const[p,y,e]of[[a,y0,0],[b,h,l],[b,y0,l],[a,y0,0],[a,h,0],[b,h,l]]){pos.push(p[0],y,p[1]);nr.push(dz/l,0,-dx/l);uv.push((u+e)/uw,(y-y0)/vh)}u+=l});
 const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(pos,3));w.setAttribute('normal',new T.Float32BufferAttribute(nr,3));w.setAttribute('uv',new T.Float32BufferAttribute(uv,2));add(g,w,wm);
 if(rm)add(g,new T.ShapeGeometry(new T.Shape(P.map(p=>new T.Vector2(p[0],-p[1])))).rotateX(-Math.PI/2),rm,0,h,0)};
/* a sheet: f(s,t) gives a point; ns x nt pieces */
const sheet=(f,ns,nt,us=1,ut=1)=>{const P=[],V=[],I=[];for(let j=0;j<=nt;j++)for(let i=0;i<=ns;i++){P.push(...f(i/ns,j/nt));V.push(i/ns*us,j/nt*ut)}for(let j=0;j<nt;j++)for(let i=0;i<ns;i++){const a=j*(ns+1)+i,b=a+ns+1;I.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();return g};
/* a post between two points */
const post=(g,A,B,w,d,m)=>{const a=new T.Vector3(...A),b=new T.Vector3(...B),v=b.clone().sub(a),k=add(g,new T.BoxGeometry(w,v.length(),d),m);k.position.copy(a).addScaledVector(v,.5);k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return k};
const lm2=()=>{
 /* Sheikh Jaber Al-Ahmad Cultural Centre: four angular shells in grey titanium, cut by star-shaped openings, on their real outlines */
 {const g=mark(47.9551,29.3595);
  const star=(bg,line,fill,lit)=>tex(1024,1024,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);const n=8,s=w/n;let sd=5;const R=()=>(sd=sd*16807%2147483647)/2147483647;
   if(!lit)for(let i=0;i<220;i++){x.fillStyle=R()<.5?'rgba(255,255,255,.07)':'rgba(40,48,58,.07)';x.fillRect((R()*n|0)*s,(R()*n|0)*s,s,s)}
   const st=(cx,cy,r,q,a0)=>{x.beginPath();for(let i=0;i<16;i++){const a=a0+i*Math.PI/8,rr=i%2?r*q:r;x[i?'lineTo':'moveTo'](cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath()};
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const cx=(i+.5)*s,cy=(j+.5)*s,r=R(),r2=R();st(cx,cy,s*.47,.72,0);if(r<.16){x.fillStyle=fill;x.fill()}x.strokeStyle=line;x.lineWidth=5;x.stroke();st(cx,cy,s*.25,.8,.2);if(r>.16&&r<.46){x.fillStyle=fill;x.fill()}x.lineWidth=3;x.stroke();
    x.save();x.translate(i*s,j*s);x.rotate(Math.PI/4);const d=s*.15;if(r2<.3){x.fillStyle=fill;x.fillRect(-d,-d,2*d,2*d)}x.strokeRect(-d,-d,2*d,2*d);x.restore()}});
  const m=L(0xffffff,.36,.6,{map:star('#cfd3d6','#8f979e','#33485a'),emissive:0xffffff,emissiveMap:star('#0b0d12','#000000','#ffd9a0',1),flatShading:true});
  const F=[[[25, -92], [70, -118], [134, -105], [147, -18], [87, 32], [29, -68]], [[-23, 38], [-8, -55], [34, -43], [77, -2], [87, 32], [30, 60]], [[-155, 49], [-128, 58], [-65, 128], [-112, 156], [-141, 152], [-150, 115]], [[-117, 47], [-84, 24], [-42, 38], [-34, 99], [-54, 126], [-115, 56]]],H=[36,33,40,34];
  F.forEach((P,i)=>{let cx=0,cz=0;for(const p of P){cx+=p[0]/P.length;cz+=p[1]/P.length}const n=P.length,h=H[i],dir=[.9,2.6,4.1,5.6][i],top=P.map(p=>{const a=Math.atan2(p[1]-cz,p[0]-cx),l=Math.hypot(p[0]-cx,p[1]-cz);const k=.56+.16*Math.cos(3*a+i);return[cx+(p[0]-cx)*k,h*(.70+.30*Math.cos(a-dir)),cz+(p[1]-cz)*k]});const ap=[cx+Math.cos(dir)*12,h*1.02,cz+Math.sin(dir)*12],pos=[],uv=[];
   const face=(a,b,c)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...e)||1,q=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],t=(q[0]*e[0]+q[1]*e[1]+q[2]*e[2])/l,k=Math.sqrt(Math.max(0,q[0]*q[0]+q[1]*q[1]+q[2]*q[2]-t*t)),S0=52;pos.push(...a,...b,...c);const o=(a[0]*.013+a[2]*.017);uv.push(o,0,o+l/S0,0,o+t/S0,k/S0)};
   for(let j=0;j<n;j++){const k=(j+1)%n,A=[P[j][0],0,P[j][1]],B=[P[k][0],0,P[k][1]];face(A,B,top[k]);face(A,top[k],top[j]);face(top[j],top[k],ap)}
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.computeVertexNormals();const mm=m;add(g,q,mm)});
  m.side=T.DoubleSide;
  /* the park round the buildings, with its round pools */
  const gr=std(0x6f8b4e,.95,0),pv=std(0xc9c0ae,.9,0),wt=std(0x3b6f80,.08,.5);extr(g,[[381, -381], [362, -368], [381, -339], [392, -312], [395, -276], [385, -230], [363, -186], [338, -158], [300, -135], [256, -121], [148, -120], [134, -105], [147, -18], [58, 56], [-23, 38], [-34, 99], [-59, 130], [-141, 152], [-121, 272], [412, -173], [420, -292], [410, -339], [397, -359]],0,.35,pv,gr);
  for(const[x,z,r]of[[-10,95,16],[165,-70,20],[300,-230,26]]){add(g,new T.CylinderGeometry(r+1.6,r+1.6,.6,40),pv,x,.5,z);add(g,new T.CylinderGeometry(r,r,.1,40),wt,x,.86,z)}}
 /* Sheikh Abdullah Al-Salem Cultural Centre: marble museum blocks either side of a street under a 200 m canopy */
 {const g=mark(48.0411,29.3438),q=new T.Group();q.position.set(-26,0,24);q.rotation.y=-.531;g.add(q);
  const stone=tex(512,512,(x,w,h)=>{x.fillStyle='#d9d3c6';x.fillRect(0,0,w,h);let sd=3;const R=()=>(sd=sd*16807%2147483647)/2147483647;for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=205+R()*26|0;x.fillStyle=`rgb(${v},${v-5},${v-16})`;x.fillRect(i*64+1,j*64+1,62,62);x.strokeStyle='rgba(130,122,108,.35)';x.lineWidth=2;x.beginPath();x.moveTo(i*64+R()*20,j*64+64);x.lineTo(i*64+40+R()*24,j*64);x.stroke()}x.fillStyle='#26323a';for(const[a,b,c,d]of[[70,150,14,230],[210,60,14,300],[300,210,14,180],[420,90,14,260]])x.fillRect(a,b,c,d)}),
   stL=tex(512,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#ffe0ad';for(const[a,b,c,d]of[[70,150,14,230],[210,60,14,300],[300,210,14,180],[420,90,14,260]])x.fillRect(a,b,c,d)}),
   wm=L(0xffffff,.72,.03,{map:stone,emissive:0xffffff,emissiveMap:stL}),rf=std(0xcfc9bc,.9,0),shg=tex(256,256,(x,w,h)=>{x.fillStyle='#4a5560';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){x.fillStyle=(i+j)%2?'#8f9aa3':'#6d7983';x.fillRect(i*32+2,j*32+2,28,28)}},12,3),cm=L(0xffffff,.3,.6,{map:shg,emissive:0x9fc4ff,side:T.DoubleSide}),st=std(0xe6e6e2,.5,.4),gl=L(0x2b3f4c,.12,.6,{emissive:0xffd9a0});
  for(const[x,z,w,d,h]of[[-52,-92,58,74,25],[-54,-6,62,72,22],[-50,78,54,70,27],[52,-90,60,70,23],[50,-6,56,76,28],[54,80,62,68,22]]){add(q,tbox(w,h,d,26),wm,x,0,z);add(q,new T.BoxGeometry(w-1.6,.3,d-1.6),rf,x,h+.05,z);add(q,new T.BoxGeometry(w*.42,1.6,d*.3),rf,x-w*.12,h+.9,z+d*.1);const s=x<0?1:-1;add(q,new T.BoxGeometry(1,h*.62,d*.34),gl,x+s*(w/2+.1),h*.31,z+d*.12)}
  add(q,sheet((s,t)=>[(s-.5)*40,30+2.2*Math.sin(t*9.4)-7*Math.pow(Math.abs(s-.5)*2,2.4)*.35,(t-.5)*206],8,40),cm).castShadow=true;
  for(let i=0;i<9;i++)for(const s of[-1,1])post(q,[s*5,0,-92+i*23],[s*13,29.4,-92+i*23],.7,.7,st);
  add(q,new T.BoxGeometry(190,.3,250),std(0xcdc5b4,.9,0),0,.1,-4)}
 /* National Assembly (Jorn Utzon), moved to its real plot: the draped concrete canopy facing the Gulf, the low halls behind it, and the long curved office wing */
 {const g=mark(47.9645,29.3705),wh=L(0xf2efe8,.75,0,{emissive:0xeef3ff,side:T.DoubleSide}),dk=std(0x4b4f52,.8,.1,{side:T.DoubleSide}),lo=L(0xffffff,.8,0,{map:tex(128,128,(x,w,h)=>{x.fillStyle='#e9e4d8';x.fillRect(0,0,w,h);x.fillStyle='#39464e';for(let i=0;i<4;i++)for(let j=0;j<2;j++)x.fillRect(i*32+8,j*64+16,17,34);x.fillStyle='#cfc8b8';x.fillRect(0,0,w,6);x.fillRect(0,64,w,6)}),emissive:0xffdfb0});lo.emissiveIntensity=0;
  const e1=[.859,.512],e2=[-.545,.838],O=[-97,-75],at=(u,v,y)=>[O[0]+e1[0]*u+e2[0]*v,y,O[1]+e1[1]*u+e2[1]*v],sw=t=>25-15*Math.sin(Math.PI*Math.pow(t,.72))*.86+4*t;
  add(g,sheet((s,t)=>at(t*40-3,s*84-2.5,sw(t)),28,18),wh);add(g,sheet((s,t)=>at(t*40-3,s*84-2.5,sw(t)-1.3),28,18),wh);
  for(let i=0;i<=11;i++)for(const u of[-1.5,36]){const t=(u+3)/40,b=at(u,2+i*6.9,0),c=at(u,2+i*6.9,sw(t)-1);post(g,b,c,1.9,1.1,wh)}
  const hall=[[-59,-51],[-41,-72],[68,-7],[-6,96],[-96,34]];extr(g,hall,0,13,lo,std(0xd9d4c8,.9,0),16,13);
  for(let i=0;i<9;i++){const u=52+i*10.5;add(g,sheet((s,t)=>at(u+t*9,8+s*70,13.2+2.1*Math.sin(Math.PI*t)),1,6),wh)}
  add(g,sheet((s,t)=>at(66+t*42,24+s*40,29-14*Math.sin(Math.PI*Math.pow(t,.7))*.8),10,14),dk);for(const v of[24,64])for(const u of[67,106])post(g,at(u,v,13),at(u,v,28),1.6,1,wh);
  const wv=(night)=>tex(512,256,(x,w,h)=>{x.fillStyle=night?'#000':'#d8c39c';x.fillRect(0,0,w,h);for(let j=0;j<5;j++){const y=j*51.2;x.fillStyle=night?'#c98b4a':'#3a3f42';for(let i=0;i<16;i++)if(!night||(i*7+j*5)%3)x.fillRect(i*32+6,y+17,20,24);x.fillStyle=night?'#2b2118':'#efe3c8';x.beginPath();x.moveTo(0,y+51);for(let i=0;i<=64;i++)x.lineTo(i*8,y+36+5*Math.sin(i/64*Math.PI*8));x.lineTo(w,y+51);x.fill()}});
  const wm=L(0xffffff,.8,0,{map:wv(0),emissive:0xffffff,emissiveMap:wv(1)}),wing=[[-122,42],[-139,58],[-152,82],[-157,110],[-156,138],[-148,172],[-135,206],[-108,232],[-52,154],[-74,128],[-84,96],[-92,62]];extr(g,wing,0,24,wm,dk,26,24);extr(g,wing.map(p=>[p[0]*.985-1.6,p[1]*.985+1.7]),24,25.6,std(0xe3d6ba,.8,0),dk);{const ac=std(0xb4b8ba,.6,.3);for(let i=0;i<14;i++){const t=i/13,x=-124+t*36+Math.sin(t*3.1)*-18,z=66+t*140;add(g,new T.BoxGeometry(7+i%3*2,2.2,5),ac,x,26.6,z).rotation.y=-.35;if(i%3===0)add(g,new T.BoxGeometry(11,3.4,8),std(0xd9d4c8,.9,0),x+22,27,z-8)}}}
 /* Jaber Al-Ahmad International Stadium, from an aerial photograph: a white pleated membrane shaped like a saddle, an oval opening, leaning concrete ribs, blue seats and a brick-red terrace */
 {const g=mark(47.91866,29.2714),wh=L(0xf7f8f7,.55,0,{emissive:0xdfeaff,side:T.DoubleSide}),cc=std(0xd6cfc0,.85,0),br=std(0x7d4c3d,.95,0),bl=std(0x4f93c2,.8,0,{side:T.DoubleSide}),NS=48;
  const rim=a=>40+9*Math.cos(2*a),inn=a=>35+3*Math.cos(2*a);
  add(g,sheet((s,t)=>{const a=s*6.28318,i=Math.round(s*NS*2),r0=[66,45],r1=[150,127],y=inn(a)+(rim(a)-inn(a))*t+5*Math.sin(Math.PI*t);return[Math.cos(a)*(r0[0]+(r1[0]-r0[0])*t),y+(i%2?-2.6:2.2)*(.35+.65*t),Math.sin(a)*(r0[1]+(r1[1]-r0[1])*t)]},NS*2,7).toNonIndexed(),wh);g.children[0].geometry.computeVertexNormals();
  add(g,sheet((s,t)=>{const a=s*6.28318;return[Math.cos(a)*(66+t*1.5),inn(a)-1.2+t*2.4,Math.sin(a)*(45+t*1.5)]},72,1),std(0xb9c0c5,.4,.6,{side:T.DoubleSide}));
  for(let i=0;i<NS;i++){const a=i/NS*6.28318,c=Math.cos(a),s=Math.sin(a);post(g,[c*127,4,s*104],[c*149,rim(a)-1,s*126],1.5,3.4,cc);if(i%2)post(g,[c*127,4,s*104],[c*131,rim(a)-6,s*108],1.1,1.1,cc)}
  /* seating bowl in two tiers, outer wall with its openings */
  add(g,sheet((s,t)=>{const a=s*6.28318,k=t<.5?t*2:(t-.5)*2,r=t<.5?k*26:28+k*30;return[Math.cos(a)*(70+r),t<.5?1.5+k*10:15+k*18,Math.sin(a)*(48+r)]},72,8),bl);
  const ow=tex(256,128,(x,w,h)=>{x.fillStyle='#d9d3c5';x.fillRect(0,0,w,h);x.fillStyle='#3a4146';for(let j=0;j<3;j++)for(let i=0;i<4;i++)x.fillRect(i*64+8,j*42+12,48,22)},24,1);add(g,sheet((s,t)=>{const a=s*6.28318;return[Math.cos(a)*(117+t*3),4+t*27,Math.sin(a)*(95+t*3)]},72,1),std(0xffffff,.85,0,{map:ow,side:T.DoubleSide}));
  add(g,new T.CylinderGeometry(1,1.03,4,72).scale(172,1,149),br,0,2,0);
  add(g,new T.CylinderGeometry(1,1,.3,64).scale(76,1,54),std(0xa8492f,.9,0),0,4.1,0);const pt=tex(256,128,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#4d9a43':'#438a3a';x.fillRect(i*32,0,32,h)}x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(4,4,w-8,h-8);x.beginPath();x.moveTo(w/2,4);x.lineTo(w/2,h-4);x.stroke();x.beginPath();x.arc(w/2,h/2,18,0,6.3);x.stroke();x.strokeRect(4,30,30,68);x.strokeRect(w-34,30,30,68)});add(g,new T.PlaneGeometry(106,68).rotateX(-Math.PI/2),std(0xffffff,.95,0,{map:pt}),0,4.4,0);
  /* the roof is the shade: seats and pitch never cast */}
};
const merge=gs=>{const P=[],N=[],Q=[];for(const[g0,c]of gs){const g=g0.index?g0.toNonIndexed():g0,k=C(c);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)Q.push(k.r,k.g,k.b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(Q,3));return g};
const bx=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z);
let carSpec=['big','#f2f3f1'];const makeCar=()=>{const sp=Cars.LIST.find(c=>c.id===((Cars.OLD||{})[carSpec[0]]||carSpec[0]))||Cars.LIST[0],g=window.Cars.build(sp,carSpec[1],(m,k)=>patch(m,{k}));
 {const t=tex(128,128,(x,w,h)=>{const gr=x.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);gr.addColorStop(0,'rgba(0,0,0,.62)');gr.addColorStop(.6,'rgba(0,0,0,.3)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,w,h)});t.repeat.set(1,1);const sh=new T.Mesh(new T.PlaneGeometry(sp.L*1.3,sp.W*1.9).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));sh.position.y=.06;sh.renderOrder=-1;g.add(sh)}
 {const bt=tex(64,128,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,240,205,.0)');gr.addColorStop(.15,'rgba(255,240,205,.55)');gr.addColorStop(1,'rgba(255,240,205,0)');x.fillStyle=gr;x.fillRect(0,0,w,h)});bt.repeat.set(1,1);const bm=new T.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),B=new T.Group();
  for(const z of[-sp.W*.33,sp.W*.33]){const c=new T.Mesh(new T.ConeGeometry(3.2,22,20,1,true),bm);c.rotation.z=Math.PI/2;c.position.set(sp.L/2+11,sp.hood*.75,z);B.add(c);const f=new T.Mesh(new T.PlaneGeometry(26,7).rotateX(-Math.PI/2),bm);f.position.set(sp.L/2+13,.08,z*.6);B.add(f)}
  B.visible=false;g.add(B);g.userData.beams=B}
g.visible=false;return g};
S.setCar=(id,c)=>{carSpec=[id,c];if(!S.ready)return;const o=car;sc.remove(o);o.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()});car=makeCar();Object.assign(car,{mx:o.mx,my:o.my,h:o.h,k:o.k,cut:o.cut});car.visible=carOn;sc.add(car);map.triggerRepaint()};
/* 0 full, 1 lighter shadows, 2 fewer buildings, 3 no shadows */
let qual=0;S.quality=q=>{qual=q;if(!S.ready)return;const n=q?1024:2048;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}map.triggerRepaint()};
const palm=()=>{const P=[],U=[],C3=[],I=[];let v=0;const pt=(x,y,z,u,w,c)=>{P.push(x,y,z);U.push(u,w);C3.push(...c);return v++};
 /* trunk: a tapered stem with the swollen, ringed look of a date palm */
 const sg=6,rg=[[0,.36],[.5,.27],[3.4,.23],[6.2,.24],[6.9,.34],[7.3,.2]];rg.forEach(([y,r],k)=>{for(let q=0;q<=sg;q++){const a=q/sg*6.2832,d=k%2?.85:1;pt(Math.cos(a)*r,y,Math.sin(a)*r,-1-y,q/sg,[.36*d,.26*d,.17*d])}});for(let k=0;k<rg.length-1;k++)for(let q=0;q<sg;q++){const a=k*(sg+1)+q,b=a+sg+1;I.push(a,b,a+1,a+1,b,b+1)}
 /* two whorls of arching fronds: young ones stand up, old ones hang */
 const N=20;for(let f=0;f<N;f++){const lo=f%2,a=f*2.39996,L=lo?3.9:3.5,up=lo?.55-.25*((f*7%5)/5):1.75-.5*((f*3%5)/5),dr=lo?3.7:3.1,ca=Math.cos(a),sa=Math.sin(a),g=.85+.3*((f*11%7)/7),n=5;let pr=null;for(let k=0;k<=n;k++){const t=k/n,r=L*(t-.12*t*t),y=7.15+up*t*1.9-dr*t*t*.95,w=.62*Math.pow(Math.sin(3.1416*Math.min(1,t*.86+.12)),.7)+.04,c=[.115*g+.03*t,.20*g+.035*t,.065*g],row=[pt(ca*r-sa*w,y-.22*w-.1*t,sa*r+ca*w,t,-1,c),pt(ca*r,y+.1,sa*r,t,0,c.map(q=>q*1.15)),pt(ca*r+sa*w,y-.22*w-.1*t,sa*r-ca*w,t,1,c)];if(pr)I.push(pr[0],row[0],pr[1],pr[1],row[0],row[1],pr[1],row[1],pr[2],pr[2],row[1],row[2]);pr=row}}
 const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(P,3));r.setAttribute('leaf',new T.Float32BufferAttribute(U,2));r.setAttribute('color',new T.Float32BufferAttribute(C3,3));r.setIndex(I);r.computeVertexNormals();return r};
let palmMt=null;const palmMat=()=>palmMt||(palmMt=patch(new T.MeshStandardMaterial({color:0xffffff,roughness:.75,vertexColors:true,side:T.DoubleSide}),{k:'palm',vh:'attribute vec2 leaf;varying vec2 vLf;\n',v:'vLf=leaf;',fh:'varying vec2 vLf;\n',f:{color_fragment:'if(vLf.x>=0.){float q=vLf.x*17.-abs(vLf.y)*1.5,w=fwidth(q),a=abs(vLf.y);if(a>.1&&w<.6&&abs(fract(q)-.5)>.40-.2*a)discard;if(a>.96)discard;diffuseColor.rgb*=.75+.45*(1.-a);}else{float y=-vLf.x*3.;diffuseColor.rgb*=.7+.45*fract(y);}'}}));

/* real-building models: GLB files made from photos of each place, listed in models/index.json.
   A model replaces the plain footprint buildings it stands on (its "hide" points). */
/* plain data boxes under places that are modelled by hand */
const PHIDE=[[47.956021, 29.36, 7], [47.955469, 29.359423, 7], [47.953933, 29.358493, 7], [47.954359, 29.35887, 7], [47.957384, 29.360633, 7],[48.097824,29.169918,48],[47.991866,29.377889,26]];
let HIDE=[],MINE=[],OCC=[];
/* your saved home and work: the real building at each spot gets a gold band, so you can pick it out */
/* the front of your own home, from your photo: white steel carport over a paved front, bamboo gates and fence, green-covered wall, big trees behind */
const HFS=1;let HF=null,HFk='',HFp=null,HOMEP=null;
/* your own house: the plain wall that every house gets is left off it, and its outline is kept so your own wall can go round the whole plot */
const isHomeB=(tx,ty,R,cx,cz)=>{if(!HOMEP)return false;const X=(HOMEP[0]-tx/16384)/M0,Z=(HOMEP[1]-ty/16384)/M0,m=R.length;let ins=false;for(let i=0,j=m-1;i<m;j=i++){const a=R[i],b=R[j];if(((a.y>Z)!==(b.y>Z))&&(X<(b.x-a.x)*(Z-a.y)/(b.y-a.y)+a.x))ins=!ins}if(!ins){let d=1e9;for(let i=0,j=m-1;i<m;j=i++){const a=R[j],b=R[i],ex=b.x-a.x,ez=b.y-a.y,L=ex*ex+ez*ez,t=L?Math.max(0,Math.min(1,((X-a.x)*ex+(Z-a.y)*ez)/L)):0;d=Math.min(d,Math.hypot(a.x+ex*t-X,a.y+ez*t-Z))}if(d>6)return false}
 const F=R.map(q=>[(q.x*M0+tx/16384)*360-180,Math.atan(Math.sinh(Math.PI*(1-2*(q.y*M0+ty/16384))))*180/Math.PI]),key=F.map(q=>q[0].toFixed(6)+q[1].toFixed(6)).join();if(S.homeFoot&&S.homeFoot.key===key)return true;S.homeFoot=F;F.key=key;setTimeout(()=>{if(HFp){HFk='';S.homeFront(HFp)}},0);return true};
S.homeFront=p=>{HFp=p;{const hp=p?[mx(p.x),my(p.y)]:null;if(JSON.stringify(hp)!==JSON.stringify(HOMEP)){HOMEP=hp;S.homeFoot=null;for(const[k,t]of tiles)if(t.geometry){sc.remove(t);t.geometry.dispose();if(t.ao)t.ao.dispose()}tiles.clear();setTimeout(()=>S.update&&S.update(),0)}}const k=p?[p.x,p.y,p.rx,p.ry].map(v=>v.toFixed(6)).join(','):'';if(k===HFk)return;HFk=k;if(HF){sc.remove(HF);const i=marks.indexOf(HF);if(i>=0)marks.splice(i,1);HF.traverse(o=>{if(o.geometry)o.geometry.dispose()});HF=null}if(!p||!S.ready)return;
 const dE=(p.x-p.rx)*97080,dN=(p.y-p.ry)*110850,D=Math.hypot(dE,dN)||1,hx=dE/D,hn=dN/D,aE=-hn,aN=hx;let set=Math.max(7,Math.min(13,D-3)),PL=null;
 if(S.homeFoot){const fr=q=>{const E=(q[0]-p.rx)*97080,N=(q[1]-p.ry)*110850;return[E*aE*HFS+N*aN*HFS,E*hx+N*hn]};let u0=1e9,u1=-1e9,z0=1e9,z1=-1e9;for(const q of S.homeFoot){const[u,z]=fr(q);u0=Math.min(u0,u);u1=Math.max(u1,u);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  if(z0-2.5<set)set=Math.max(7.7,z0-2.5);let a=u0-2,b=u1+2;if(b-a<16){const c=(a+b)/2;a=c-8;b=c+8}PL=[a,b,Math.max(8,z1-set+2.5)]}
 const g=mark(p.rx+hx*set/97080,p.ry+hn*set/110850,Math.atan2(aN,aE));HF=g;S.hfAt=[p.rx+hx*set/97080,p.ry+hn*set/110850,Math.atan2(hx,hn)*180/Math.PI];
 const bam=tex(128,128,(x,w,h)=>{for(let i=0;i<w;i+=4){const v=150+Math.random()*50;x.fillStyle=`rgb(${v},${v*.82|0},${v*.55|0})`;x.fillRect(i,0,3,h);x.fillStyle='rgba(60,40,20,.35)';x.fillRect(i+3,0,1,h)}for(let j=0;j<h;j+=32){x.fillStyle='rgba(70,45,25,.5)';x.fillRect(0,j,w,2)}},3,1);
 const hed=tex(128,128,(x,w,h)=>{x.fillStyle='#2f4a2a';x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){const v=Math.random();x.fillStyle=v<.5?'#3f6235':v<.8?'#557a42':'#22381f';x.fillRect(Math.random()*w,Math.random()*h,3,2)}},4,1);
 const pav=tex(128,128,(x,w,h)=>{x.fillStyle='#8c8f90';x.fillRect(0,0,w,h);x.strokeStyle='#6c6f70';x.lineWidth=2;for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.beginPath();x.arc(16+i*32+(j%2)*16,16+j*32,13,0,6.3);x.stroke()}},7,2);
 const brk=tex(64,32,(x,w,h)=>{x.fillStyle='#c99a62';x.fillRect(0,0,w,h);x.fillStyle='#e8d4b0';for(let j=0;j<h;j+=8){x.fillRect(0,j,w,1);for(let i=(j/8%2)*8;i<w;i+=16)x.fillRect(i,j,1,8)}},6,1);
 const M=(o,e={})=>std(o,.85,0,e),white=M(0xf1f1ee,{}),steel=std(0xf3f3f0,.5,.2),brown=M(0x4a3426),Bm=M(0xffffff,{map:bam}),Hm=M(0xffffff,{map:hed}),Pm=M(0xffffff,{map:pav}),Km=M(0xffffff,{map:brk});
 const bx=(w,h,d,x,y,z,m)=>{const me=new T.Mesh(new T.BoxGeometry(w,h,d),m);me.position.set(x,y+h/2,z);me.castShadow=me.receiveShadow=true;g.add(me);return me};
 // your plot: from pu0 to pu1 along the street, back to zb; the front is laid out as in your photos and fitted to that width
 const pu0=PL?PL[0]:-14,pu1=PL?PL[1]:20.2,zb=PL?PL[2]:22,f=(pu1-pu0)/34.2,U=u=>pu0+(u+14)*f,Wd=w=>w*f,pc=(pu0+pu1)/2,pw=pu1-pu0;
 // paved front from the fence out to the kerb, only in front of your own plot
 {const pl=new T.Mesh(new T.PlaneGeometry(pw,7.6).rotateX(-Math.PI/2),Pm);pl.position.set(pc,.07,-3.8);pl.receiveShadow=true;g.add(pl);bx(pw,.16,.3,pc,0,-7.7,M(0xc9c6bd))}
 // the wall the rest of the way round: both sides and the back, so the whole house is inside it
 {const wm=M(0xd8ccb2),cp=M(0xc4b79c);bx(.3,2.3,zb,pu0,0,zb/2,wm);bx(.3,2.3,zb,pu1,0,zb/2,wm);bx(pw+.3,2.3,.3,pc,0,zb,wm);bx(.42,.1,zb,pu0,2.3,zb/2,cp);bx(.42,.1,zb,pu1,2.3,zb/2,cp);bx(pw+.42,.1,.42,pc,2.3,zb,cp)}
 // fence line from left to right, as in your photos: bamboo on a brick base, the big gate, a green pillar, the gate under the carport, green wall with the signs, the small bamboo door, more green wall
 bx(Wd(4),.6,.3,U(-12),0,0,Km);bx(Wd(4),1.6,.12,U(-12),.6,-.05,Bm);bx(Wd(4),.1,.32,U(-12),2.2,0,brown);
 const gate=(u0,u1)=>{const w=u1-u0,c=(u0+u1)/2;bx(w,2.3,.1,c,0,-.08,Bm);bx(w,.12,.16,c,2.2,-.1,brown);bx(w,.12,.16,c,0,-.1,brown);bx(w,.1,.16,c,1.1,-.1,brown);for(const u of[u0,c,u1])bx(.12,2.3,.16,u,0,-.1,brown)};
 gate(U(-10),U(-4.4));bx(Wd(1.2),2.3,.4,U(-3.8),0,0,Hm);gate(U(-3.2),U(2.2));bx(Wd(6),2.3,.4,U(5.2),0,0,Hm);bx(Wd(1),2.1,.08,U(8.7),0,-.2,Bm);bx(.08,2.1,.1,U(8.2),0,-.25,brown);bx(.08,2.1,.1,U(9.2),0,-.25,brown);bx(Wd(11),2.3,.4,U(14.7),0,0,Hm);
 bx(Wd(9),.9,.25,U(-7),2.3,.4,white);
 {const lg=M(0xf6f6f2,{emissive:0x222222});for(const u of[-4.4,-3.2,2.2,8,20].map(U))for(const k of[0]){const s=new T.Mesh(new T.SphereGeometry(.2,12,8),lg);s.position.set(u,2.55,k);g.add(s)}}
 // the long white steel carport: two rows of posts, a white fascia all round, maroon sheeting underneath, open pipe frame
 const U0=U(-3.6),U1=U(20.2)-.3,Z0=-.6,Z1=-6.9,cw=U1-U0,cu=(U0+U1)/2,cz=(Z0+Z1)/2,cd=Z0-Z1;
 for(const u of[U0,U(2.3),U(8.1),U(13.9),U1])for(const z of[Z0,Z1])bx(.13,z===Z0?3.35:3.05,.13,u,0,z,steel);
 {const top=new T.Mesh(new T.BoxGeometry(cw+.4,.06,cd+.5),white);top.position.set(cu,3.3,cz);top.rotation.x=-.045;top.castShadow=true;g.add(top);
  const und=new T.Mesh(new T.PlaneGeometry(cw+.3,cd+.4).rotateX(Math.PI/2),M(0x6e2a24,{side:T.DoubleSide}));und.position.set(cu,3.24,cz);und.rotation.x=-.045;g.add(und)}
 bx(cw+.5,.36,.1,cu,2.86,Z1-.25,white);bx(cw+.5,.36,.1,cu,3.15,Z0+.25,white);bx(.1,.36,cd+.5,U0-.25,2.98,cz,white);bx(.1,.36,cd+.5,U1+.25,2.98,cz,white);
 for(let u=U0;u<=U1+.01;u+=cw/12)bx(.06,.06,cd,u,3.02,cz,steel);for(const z of[Z0,(Z0+Z1)/2,Z1])bx(cw,.07,.07,cu,2.7,z,steel);
 // the white Patrol and the white Evoque, nose in towards the wall
 try{for(const[id,u]of[['patrol',U(10.6)],['x5',U(16.6)]]){const sp=Cars.LIST.find(c=>c.id===id)||Cars.LIST[0],cg=Cars.build(sp,'#f3f3f1',(m,k)=>patch(m,{k}));cg.position.set(u,0,-3.6);cg.rotation.y=-Math.PI/2;g.add(cg)}}catch(e){}
 // big shady trees behind the wall
 const leaf=[std(0x4c7438,.95),std(0x5e8a45,.95),std(0x3d6130,.95)],bark=std(0x5a4632,.95);
 for(const[u,z,s]of(PL?[[pu0+2.2,1.9,.75],[pu1-2.2,zb-2.2,.8]]:[[-9,4,1.2],[0,6,1.4],[9,5,1.3],[15,7,1.1]])){const tr=new T.Mesh(new T.CylinderGeometry(.25*s,.4*s,5*s,8),bark);tr.position.set(u,2.5*s,z);tr.castShadow=true;g.add(tr);
  for(let i=0;i<7;i++){const r=(2.2+Math.random()*1.2)*s,b=new T.Mesh(new T.IcosahedronGeometry(r,1),leaf[i%3]);b.position.set(u+(Math.random()-.5)*4*s,(5.5+Math.random()*2.5)*s,z+(Math.random()-.5)*4*s);b.castShadow=true;g.add(b)}}
 map.triggerRepaint()};
S.mine=l=>{const n=l.map(q=>[mx(q[0]),my(q[1]),q[2]||[1,.78,.3]]);if(JSON.stringify(n)===JSON.stringify(MINE))return;MINE=n;for(const[k,t]of tiles)if(t.geometry){sc.remove(t);t.geometry.dispose();if(t.ao)t.ao.dispose()}tiles.clear();S.update&&S.update()};
const hid=(tx,ty,cx,cz)=>{for(const p of HIDE){const x=(p[0]-tx/16384)/M0,z=(p[1]-ty/16384)/M0;if(Math.abs(x-cx)<p[2]&&Math.abs(z-cz)<p[2])return true}return false};
const glb=async(u,drop,tint)=>{const b=await(await fetch(u)).arrayBuffer(),dv=new DataView(b);let o=12,J,BIN;while(o<b.byteLength){const L=dv.getUint32(o,true),t=dv.getUint32(o+4,true);if(t===0x4E4F534A)J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,o+8,L)));else BIN=new Uint8Array(b,o+8,L);o+=8+((L+3)&~3)}
 const bv=i=>{const v=J.bufferViews[i];return BIN.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)};
 const acc=i=>{const a=J.accessors[i],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],C={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType],v=J.bufferViews[a.bufferView],st=(v.byteOffset||0)+(a.byteOffset||0);return new C(BIN.slice(st,st+a.count*n*C.BYTES_PER_ELEMENT).buffer)};
 const tex=await Promise.all((J.textures||[]).map(async t=>{const im=J.images[t.source],bm=await createImageBitmap(new Blob([bv(im.bufferView)],{type:im.mimeType}));const x=new T.Texture(bm);x.flipY=false;x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=8;x.needsUpdate=true;return x}));
 const tc={},tx=(r,s)=>{if(!r)return null;const k=r.index+'/'+s;if(!tc[k]){const t=s?tex[r.index].clone():tex[r.index];if(s){t.encoding=T.sRGBEncoding;t.needsUpdate=true}tc[k]=t}return tc[k]};
 const mats=(J.materials||[]).map(m=>{const p=m.pbrMetallicRoughness||{},map=tx(p.baseColorTexture,1),nm=tx(m.normalTexture,0),em=tx(m.emissiveTexture,1);
  if(m.name==='hvac')(m.pbrMetallicRoughness=m.pbrMetallicRoughness||{}).baseColorFactor=[.5,.52,.54,1];
  if(tint&&tint[m.name]){const p0=(m.pbrMetallicRoughness=m.pbrMetallicRoughness||{});p0.baseColorFactor=[...tint[m.name].slice(0,3),1];if(tint[m.name][3]!=null){p0.metallicFactor=tint[m.name][3];p0.roughnessFactor=tint[m.name][4]??.4}}
  const k=std(new T.Color().fromArray(p.baseColorFactor||[1,1,1]),p.roughnessFactor??1,p.metallicFactor??0,{map,normalMap:nm,emissiveMap:em,emissive:em?new T.Color(1,1,1).multiplyScalar(3*((m.extensions||{}).KHR_materials_emissive_strength||{emissiveStrength:1}).emissiveStrength):new T.Color(0),side:T.DoubleSide});
  /* model roofs stay clean: the live aerial photo of the real roof (its AC units) read as clutter on them */
  if(em){k.emissiveIntensity=0;lit.push(k)}k.name=m.name;return k});
 const g=new T.Group();for(const nd of J.nodes||[]){if(nd.mesh==null)continue;for(const pr of J.meshes[nd.mesh].primitives){/* the rows of rooftop plant boxes read as clutter from above: leave them out */{const mn=((J.materials||[])[pr.material]||{}).name||'';if(mn==='plant'||mn==='hvac'||(drop||[]).includes(mn))continue}const ge=new T.BufferGeometry(),A=pr.attributes;ge.setAttribute('position',new T.BufferAttribute(acc(A.POSITION),3));if(A.NORMAL!=null)ge.setAttribute('normal',new T.BufferAttribute(acc(A.NORMAL),3));if(A.TEXCOORD_0!=null)ge.setAttribute('uv',new T.BufferAttribute(acc(A.TEXCOORD_0),2));if(pr.indices!=null)ge.setIndex(new T.BufferAttribute(acc(pr.indices),1));if(A.NORMAL==null)ge.computeVertexNormals();
  const me=new T.Mesh(ge,mats[pr.material]||std(0xdddddd));me.castShadow=me.receiveShadow=true;if(nd.translation)me.position.fromArray(nd.translation);if(nd.rotation)me.quaternion.fromArray(nd.rotation);if(nd.scale)me.scale.fromArray(nd.scale);g.add(me)}}return g};
/* IKEA's blue box on the Warehouse Mall's north-east, as in the real photos: deep blue ribbed cladding, yellow IKEA and white "Home furnishings", long white canopy along the east side */
const ikeaSkin=G=>{const blue=tex(256,256,(x,w,h)=>{x.fillStyle='#123f9e';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){x.fillStyle='rgba(255,255,255,.07)';x.fillRect(i,0,2,h);x.fillStyle='rgba(0,0,30,.22)';x.fillRect(i+13,0,3,h)}for(let j=0;j<h;j+=64){x.fillStyle='rgba(0,0,30,.18)';x.fillRect(0,j,w,2)}},1,1);
 const sign=(big)=>{const t=tex(1024,400,(x,w,h)=>{x.clearRect(0,0,w,h);x.textAlign='center';x.fillStyle='#ffcc00';x.font='900 230px Arial Black, Arial, sans-serif';x.fillText('IKEA',w/2,225);if(big){x.fillStyle='#ffffff';x.font='500 92px Arial, sans-serif';x.fillText('Home furnishings',w/2,355)}});t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false})};
 const wall=(a,b,y0,y1,out,nm)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=uz,nz=-ux,s=out;const bm=blue.clone();bm.needsUpdate=true;bm.repeat.set(L/24,(y1-y0)/24);
  const me=new T.Mesh(new T.PlaneGeometry(L,y1-y0),std(0xffffff,.55,.25,{map:bm}));me.position.set((a[0]+b[0])/2+nx*s*.4,(y0+y1)/2,(a[1]+b[1])/2+nz*s*.4);me.rotation.y=Math.atan2(nx*s,nz*s);me.receiveShadow=true;G.add(me);return{ux,uz,nx:nx*s,nz:nz*s,L,a}};
 // east face of the north-east block and the short north wall of the notch, from the model's own outline
 const E=wall([112,-74.5],[91.9,41.6],0,27,1),N=wall([68.2,-81.6],[112,-74.5],0,27,1);wall([70.6,-96.9],[68.2,-81.6],0,27,1);
 const put=(f,u,y,w,h,mat)=>{const me=new T.Mesh(new T.PlaneGeometry(w,h),mat);me.position.set(f.a[0]+f.ux*u+f.nx*.7,y,f.a[1]+f.uz*u+f.nz*.7);me.rotation.y=Math.atan2(f.nx,f.nz);me.renderOrder=2;G.add(me)};
 put(E,72,17.5,46,18,sign(true));put(N,22,18.5,30,11.7,sign(false));
 // the dark glass entrance doors at the foot of the blue wall
 const dg=std(0x1b2430,.15,.6);for(const u of[48,96]){const d=new T.Mesh(new T.BoxGeometry(9,4.2,.3),dg);d.position.set(E.a[0]+E.ux*u+E.nx*.55,2.1,E.a[1]+E.uz*u+E.nz*.55);d.rotation.y=Math.atan2(E.nx,E.nz);G.add(d)}
 // long white canopy on thin posts along the east side
 const wm=std(0xf2f2ef,.5,.1),pm=std(0xdedfe0,.4,.4),cl=92,c0=22,dep=7;{const c=new T.Mesh(new T.BoxGeometry(cl,.5,dep),wm);const u=c0+cl/2;c.position.set(E.a[0]+E.ux*u+E.nx*(dep/2+.5),5.6,E.a[1]+E.uz*u+E.nz*(dep/2+.5));c.rotation.y=Math.atan2(E.ux,E.uz)-Math.PI/2;c.castShadow=c.receiveShadow=true;G.add(c)}
 for(let u=c0+2;u<=c0+cl-2;u+=9){const po=new T.Mesh(new T.CylinderGeometry(.18,.18,5.4,8),pm);po.position.set(E.a[0]+E.ux*u+E.nx*(dep+.1),2.7,E.a[1]+E.uz*u+E.nz*(dep+.1));po.castShadow=true;G.add(po)}
 // small IKEA box sign on the roof edge
 {const r=new T.Mesh(new T.BoxGeometry(9,3.2,1.2),std(0x123f9e,.6,.2));r.position.set(E.a[0]+E.ux*30-E.nx*3,28.6,E.a[1]+E.uz*30-E.nz*3);r.rotation.y=Math.atan2(E.nx,E.nz);G.add(r);put({...E,a:[E.a[0]-E.nx*2.3,E.a[1]-E.nz*2.3]},30,28.6,8.4,3.3,sign(false))}};
/* The Avenues' Grand Plaza on the north-east corner, laid out from the aerial view and the developer's photos: three gold mesh spheres and one dark glass sphere, wrapped by white wavy ribbon bands along the curved east front */
const avenuesPlaza=G=>{const gold=tex(512,256,(x,w,h)=>{x.fillStyle='#4a3a1e';x.fillRect(0,0,w,h);for(let j=0;j<h;j+=8)for(let i=0;i<w;i+=8){const v=Math.random()*30;x.fillStyle=`rgb(${200+v|0},${165+v|0},${95+v*.6|0})`;x.fillRect(i+1,j+1,6,6)}},1,1);gold.repeat.set(6,3);
 const Gm=std(0xffffff,.42,.75,{map:gold}),Dm=std(0x1c2a44,.12,.85,{emissive:0x0b1630}),Rm=std(0xe9ecef,.32,.55,{side:T.DoubleSide});
 const C=new T.CatmullRomCurve3([[374,-238],[416,-243],[447,-223],[452,-186],[447,-151],[458,-112],[456,-86],[447,-51],[431,-29]].map(([x,z])=>new T.Vector3(x,0,z)));
 const N=160,P=C.getSpacedPoints(N),L=C.getLength();
 const sp=[[383,-206,13,Gm],[422,-213,17,Gm],[438,-164,14,Gm],[449,-99,14,Dm]],bumps=[];
 // each sphere stands out of the front, its centre pushed out from the nearest point of the curved front
 for(const[x,z,r,m]of sp){let bi=0,bd=1e9;P.forEach((q,i)=>{const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;bi=i}});const t=C.getTangentAt(bi/N),q=P[bi];
  const me=new T.Mesh(new T.SphereGeometry(r,48,32),m);me.position.set(q.x+t.z*r*.45,r*.86,q.z-t.x*r*.45);me.castShadow=me.receiveShadow=true;G.add(me);bumps.push([bi/N*L,r])}
 // a white wall behind the bands
 {const pos=[],idx=[];P.forEach((q,i)=>{const t=C.getTangentAt(Math.min(i/N,1)),nx=t.z,nz=-t.x;pos.push(q.x-nx*2,0,q.z-nz*2,q.x-nx*2,22,q.z-nz*2);if(i){const a=(i-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const me=new T.Mesh(g,std(0xcfd3d6,.6,.2,{side:T.DoubleSide}));me.receiveShadow=true;G.add(me)}
 // eight white bands; over each sphere they fan upward like eyelids, the top ones most
 for(let k=0;k<8;k++){const pos=[],idx=[],h0=1.5+k*2.8,ph=k*.7;P.forEach((q,i)=>{const s=i/N*L,t=C.getTangentAt(Math.min(i/N,1)),nx=t.z,nz=-t.x;let y=h0+1.2*Math.sin(s/38+ph);for(const[bs,r]of bumps){const f=Math.exp(-Math.pow((s-bs)/(r*1.25),2));y+=f*Math.max(0,1.65*r+4-h0-3)*(.25+.75*k/7)}
   const o=.8+k*.2;pos.push(q.x+nx*o,y,q.z+nz*o,q.x+nx*o,y+1.4,q.z+nz*o,q.x+nx*(o-1),y+1.4,q.z+nz*(o-1));if(i){const a=(i-1)*3;idx.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const me=new T.Mesh(g,Rm);me.castShadow=true;G.add(me)}};
/* where a 3D model stands, the map's own flat buildings underneath are left out, so their roofs (with the aerial photo on them) never show through the model's roof */
const occAdd=m=>{const g=m.g,c=4,tri=[];let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),n=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3();
 g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert();
 g.traverse(o=>{if(!o.isMesh||!o.geometry)return;const M=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),P=o.geometry.attributes.position,I=o.geometry.index,cnt=I?I.count:P.count;
  for(let t=0;t<cnt;t+=3){const ia=I?I.getX(t):t,ib=I?I.getX(t+1):t+1,ic=I?I.getX(t+2):t+2;A.fromBufferAttribute(P,ia).applyMatrix4(M);B.fromBufferAttribute(P,ib).applyMatrix4(M);C.fromBufferAttribute(P,ic).applyMatrix4(M);
   e1.subVectors(B,A);e2.subVectors(C,A);n.crossVectors(e1,e2);const L=n.length();if(L<1)continue;if(Math.abs(n.y)/L<.6||Math.max(A.y,B.y,C.y)<6)continue;
   tri.push([A.x,A.z,B.x,B.z,C.x,C.z,Math.max(A.y,B.y,C.y)]);x0=Math.min(x0,A.x,B.x,C.x);x1=Math.max(x1,A.x,B.x,C.x);z0=Math.min(z0,A.z,B.z,C.z);z1=Math.max(z1,A.z,B.z,C.z)}});
 if(!tri.length)return;const w=Math.ceil((x1-x0)/c)+1,h=Math.ceil((z1-z0)/c)+1,top=new Float32Array(w*h);
 for(const[ax,az,bx,bz,cx,cz,y]of tri){const d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-6)continue;const i0=Math.floor((Math.min(ax,bx,cx)-x0)/c),i1=Math.ceil((Math.max(ax,bx,cx)-x0)/c),j0=Math.floor((Math.min(az,bz,cz)-z0)/c),j1=Math.ceil((Math.max(az,bz,cz)-z0)/c);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(i<0||j<0||i>=w||j>=h)continue;const px=x0+(i+.5)*c,pz=z0+(j+.5)*c,l1=((bz-cz)*(px-cx)+(cx-bx)*(pz-cz))/d,l2=((cz-az)*(px-cx)+(ax-cx)*(pz-cz))/d,l3=1-l1-l2;if(l1>=-.05&&l2>=-.05&&l3>=-.05){const k=j*w+i;if(y>top[k])top[k]=y}}}
 OCC.push({id:m.id,mx:g.mx,my:g.my,r:g.rotation.y,x0,z0,c,w,h,top});
 for(const[k,t]of tiles)if(t.geometry){sc.remove(t);t.geometry.dispose();if(t.ao)t.ao.dispose()}tiles.clear();S.update&&S.update()};
const hidOcc=(tx,ty,cx,cz,hh)=>{const wx=tx/16384+cx*M0,wy=ty/16384+cz*M0;for(const o of OCC){let x=(wx-o.mx)/M0,z=(wy-o.my)/M0;if(o.r){const cs=Math.cos(o.r),sn=Math.sin(o.r),X=x*cs-z*sn,Z=x*sn+z*cs;x=X;z=Z}const i=Math.floor((x-o.x0)/o.c),j=Math.floor((z-o.z0)/o.c);if(i<0||j<0||i>=o.w||j>=o.h)continue;const t=o.top[j*o.w+i];if(t>0&&hh<=t+8)return true}return false};
let MODELS=[];
const models=async()=>{let ix;try{const r=await fetch('data/models.json');if(!r.ok)return;ix=await r.json()}catch(e){return}
 HIDE=PHIDE.map(h=>[mx(h[0]),my(h[1]),h[2]]);for(const h of ix.hide||[])HIDE.push([mx(h[0]),my(h[1]),h[2]||6]);for(const m of ix.models)for(const h of m.hide||[])HIDE.push([mx(h[0]),my(h[1]),h[2]||6]);MODELS=ix.models.map(m=>({...m,st:0,g:null}));
 for(const[k,t]of tiles)if(t.geometry){sc.remove(t);t.geometry.dispose();if(t.ao)t.ao.dispose()}tiles.clear();mTick();S.update&&S.update()};
/* load a model when the map comes within 5 km of it, free it again beyond 9 km, so many places can be listed */
const mTick=()=>{if(!map||!MODELS.length)return;const c=map.getCenter();for(const m of MODELS){const d=KW.dist?KW.dist(c.lng,c.lat,m.lon,m.lat):Math.hypot((c.lng-m.lon)*97080,(c.lat-m.lat)*110850);
 if(m.st===0&&d<5000){m.st=1;glb('data/'+m.file,m.drop,m.tint).then(g=>{if(m.st!==1){free(g);return}m.g=mark(m.lon,m.lat,m.rot||0);m.g.add(g);if(!OCC.some(o=>o.id===m.id))try{occAdd(m)}catch(e){console.warn('occ',e)}if(m.id==='warehouse')try{ikeaSkin(m.g)}catch(e){console.warn('ikea',e)};if(m.id==='avenues')try{avenuesPlaza(m.g)}catch(e){console.warn('avenues',e)}m.st=2;if(m.replaces)for(const q of marks)if(q.rid===m.replaces)q.off=true;map.triggerRepaint()}).catch(e=>{console.warn('model',m.file,e);m.st=0})}
 else if(m.st===2&&d>9000){sc.remove(m.g);if(m.replaces)for(const q of marks)if(q.rid===m.replaces)q.off=false;marks.splice(marks.indexOf(m.g),1);free(m.g);m.g=null;m.st=0}else if(m.st===1&&d>9000)m.st=0}};
const free=g=>g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const k of['map','normalMap','emissiveMap'])if(o.material[k])o.material[k].dispose();const i=lit.indexOf(o.material);if(i>=0)lit.splice(i,1);o.material.dispose()}});
S.onAdd=(m,gl)=>{map=m;ren=new T.WebGLRenderer({canvas:m.getCanvas(),context:gl,antialias:true});ren.autoClear=false;T.ColorManagement.enabled=true;ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;sc=new T.Scene();S.sc2=new T.Scene();S.amb2=new T.HemisphereLight(0xffffff,0x8a8070,1.1);S.sc2.add(S.amb2);cam=new T.PerspectiveCamera();cam.matrixAutoUpdate=false;cam.matrixWorldAutoUpdate=false;
 sun=new T.DirectionalLight(0xffffff,2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.6;hemi=new T.HemisphereLight(0xffffff,0x9a8a72,.3);sc.add(sun,sun.target,hemi);BM=bMat();
 shadowP=new T.Mesh(new T.PlaneGeometry(6000,6000).rotateX(-Math.PI/2),new T.ShadowMaterial({color:0x10202e,opacity:.4,depthWrite:false}));shadowP.receiveShadow=true;shadowP.position.y=.2;shadowP.renderOrder=-5;sc.add(shadowP);landmarks();more();lm2();models();car=makeCar();sc.add(car);
 treeI=new T.InstancedMesh(palm(),palmMat(),1400);treeI.castShadow=true;treeI.frustumCulled=false;treeI.count=0;sc.add(treeI);
 furnI={tree:new T.InstancedMesh(shadeTree(),patch(new T.MeshStandardMaterial({color:0xffffff,roughness:.95,vertexColors:true}),{k:'tree',vh:'varying vec3 vT;\n',v:'vT=position;',fh:'varying vec3 vT;\nfloat th(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}\n',f:{color_fragment:'if(vT.y>1.95){float n=th(floor(vT*7.))*.55+th(floor(vT*15.))*.45;float fr=1.-smoothstep(.15,.5,fwidth(vT.y)*7.);diffuseColor.rgb*=mix(1.,.55+.95*n,fr);}'}}),420),palm:new T.InstancedMesh(palm(),palmMat(),900),pole:new T.InstancedMesh(lampPole(),std(0xffffff,.5,.6,{vertexColors:true}),700),head:new T.InstancedMesh(lampHead(),new T.MeshBasicMaterial({color:0xffe2a8,toneMapped:false}),700)};furnI.pool=new T.InstancedMesh(new T.PlaneGeometry(26,26).rotateX(-Math.PI/2).translate(2.5,.32,0),new T.MeshBasicMaterial({map:haloTex,color:0xffb868,transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-10,polygonOffsetUnits:-60}),700);
 furnI.halo=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{t:{value:haloTex}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv;vec4 p=viewMatrix*modelMatrix*instanceMatrix*vec4(2.5,9.75,0.,1.);float d=length(p.xyz);vec3 f=normalize(p.xyz),r=normalize(cross(f,vec3(0.,1.,0.))),q=cross(r,f);float s=2.6+min(d*.012,5.);p.xyz+=(r*position.x+q*position.y)*s;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){float a=texture2D(t,u).a;gl_FragColor=vec4(vec3(1.,.78,.46)*(a*a*.9+pow(a,6.)),1.);}'}),700);
 for(const k in furnI){const m=furnI[k];m.frustumCulled=false;m.count=0;m.castShadow=k==='palm'||k==='pole'||k==='tree';m.renderOrder=k==='pool'?2:k==='halo'?6:0;sc.add(m)}
 skyU={t:{value:C(0)},h:{value:C(0)},g:{value:C(0)},s:{value:new T.Vector3()}};envS=new T.Scene();envS.add(new T.Mesh(new T.SphereGeometry(50,32,20),new T.ShaderMaterial({side:T.BackSide,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform vec3 t,h,g,s;void main(){vec3 n=normalize(d);vec3 c=n.y>0.?mix(h,t,pow(n.y,.6)):mix(h,vec3(.34,.29,.22)*(h.r+.1),min(1.,-n.y*4.));float q=max(dot(n,s),0.);c+=g*(pow(q,8.)*.3+pow(q,90.)*2.);gl_FragColor=vec4(c,1.);}'})));S.ready=true;S.light()};
/* light from sun altitude (deg) and azimuth (deg from north, clockwise) */
S.setSun=(alt,az)=>{S.alt=alt;S.az=az;if(S.ready)S.light()};
S.light=()=>{const n=S.night=S.alt<-3,a=(n?48:Math.max(7,S.alt))*Math.PI/180,z=(n?140:S.az||150)*Math.PI/180;S.sun.set(Math.sin(z)*Math.cos(a),Math.sin(a),-Math.cos(z)*Math.cos(a));const low=n?0:Math.max(0,Math.min(1,(9-S.alt)/9));
 const mixc=(p,q)=>C(p).lerp(C(q),low);sun.color.copy(n?C(0x8fb0e6):mixc(0xfff4e2,0xffac6e));sun.intensity=n?.34:1.5-low*.05;hemi.intensity=n?.16:.4;hemi.color.copy(n?C(0xffffff):C(0xd9e4ee));hemi.groundColor.copy(n?C(0x9a8a72):C(0xd2b88c));skyU.t.value.copy(n?C(0x060d1c):mixc(0x6d9cc6,0x7f93b4));skyU.h.value.copy(n?C(0x1a2b42):mixc(0xdce5e8,0xf0c9a0));U.sunD.value.copy(S.sun);U.skyT.value.copy(skyU.t.value);U.skyH.value.copy(skyU.h.value);skyU.g.value.copy(n?C(0x10182a):mixc(0xfff3e0,0xffc890));skyU.s.value.copy(S.sun);U.night.value=n?1:low>.8?.45:0;lit.forEach(m=>m.emissiveIntensity=n?.3:0);if(S.amb2)S.amb2.intensity=n?.38:1.1;ren.toneMappingExposure=n?1.25:.74;BM.envMapIntensity=n?1:.5;shadowP.material.opacity=n?.28:.5;U.fogC.value.copy(skyU.h.value);S.low=low;envDirty=true;map.triggerRepaint()};
S.setDust=d=>{U.fogD.value=d?700:6000;if(d)U.fogC.value.set(S.night?0x2a2118:0xc9a271);else U.fogC.value.copy(skyU.h.value);map.triggerRepaint()};
S.car=p=>{carOn=!!p;if(p){car.mx=mx(p.x);car.my=my(p.y);car.h=p.h;car.k=p.k||1;car.cut=p.cut;if(S.hAt&&(p.e!=null||!car.yAt||Math.hypot((p.x-car.yAt[0])*97080,(p.y-car.yAt[1])*110850)>4)){car.yAt=[p.x,p.y];car.y3=S.hAt(p.x,p.y,p.h,p.e)}}if(car)car.visible=carOn};
/* keep nearby building tiles loaded */
S.update=()=>{if(!S.ready||!KW.bs)return;mTick();const z=map.getZoom(),c=map.getCenter(),X=mx(c.lng)*16384,Y=my(c.lat)*16384;want=[];if(z>=14.2){const b=map.getBearing()*Math.PI/180,p=map.getPitch()/60,f=Math.min(1,(17.5-z)*.2+.45)*p,cx=X+Math.sin(b)*f,cy=Y-Math.cos(b)*f,r=z>16?1.15:z>15?1.6:2.1;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=Math.floor(cx)+i,y=Math.floor(cy)+j,dx=Math.max(0,Math.abs(x+.5-cx)-.5),dy=Math.max(0,Math.abs(y+.5-cy)-.5),d=Math.hypot(dx,dy);if(d<r&&KW.bs.has((x>>3)+'_'+(y>>3)))want.push([d,x,y])}want.sort((a,b)=>a[0]-b[0]);want=want.slice(0,qual>1?6:12)}
 const keep=new Set(want.map(w=>w[1]+'/'+w[2]));for(const[k,m]of tiles)if(!keep.has(k)&&(z<13.8||tiles.size>(qual>1?9:16)||!want.length)){if(m.geometry){sc.remove(m);m.geometry.dispose();if(m.ao)m.ao.dispose()}tiles.delete(k)}
 for(const m of tiles.values())if(m.geometry)m.visible=z>=14.1;pump();trees(c,z);furn(c,z);try{rd3(c,z)}catch(e){console.warn('roads3d',e);RD.job=null}};
const pump=async()=>{if(busy>1)return;const n=want.find(w=>!tiles.has(w[1]+'/'+w[2]));if(!n)return;const[,x,y]=n,k=x+'/'+y;/* a tile dropped while it was being built is thrown away, so no stray block of buildings is left following the camera */const ph={};tiles.set(k,ph);busy++;try{const p=await KW.pack('b_'+(x>>3)+'_'+(y>>3)),d=p.get(k);if(d&&tiles.get(k)===ph){await new Promise(r=>setTimeout(r,0));if(tiles.get(k)===ph){const m=buildTile(d,x,y);tiles.set(k,m);sc.add(m);map.triggerRepaint()}}}catch(e){console.warn('tile',e);setTimeout(()=>{if(tiles.get(k)===ph)tiles.delete(k)},3000)}busy--;pump()};
/* palms on the medians of the big roads and street lamps along them, placed along the road lines near the view */
const shadeTree=()=>{const g=[],cy=(r0,r1,h,y,c,n=6)=>{const q=new T.CylinderGeometry(r1,r0,h,n,1,true).translate(0,y+h/2,0).toNonIndexed();q.deleteAttribute('uv');const a=new Float32Array(q.attributes.position.count*3);for(let i=0;i<a.length;i+=3)a.set(c,i);q.setAttribute('color',new T.BufferAttribute(a,3));return q},bl=(x,y,z,r,sy,c,sd)=>{const q=new T.IcosahedronGeometry(1,1),p=q.attributes.position,k=q.toNonIndexed?q:q;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),w=.82+.3*hsh(Math.round(X*9)*3.1+Math.round(Y*9)*7.7+Math.round(Z*9)*1.3+sd);p.setXYZ(i,X*r*w+x,Y*r*sy*w+y,Z*r*w+z)}const nm=q.attributes.normal;for(let i=0;i<p.count;i++){const v=new T.Vector3((p.getX(i)-x)/r,(p.getY(i)-y)/(r*sy)+.25,(p.getZ(i)-z)/r).normalize();nm.setXYZ(i,v.x,v.y,v.z)}q.deleteAttribute('uv');const a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const t=.72+.45*Math.max(0,Math.min(1,(p.getY(i)-y)/(r*sy)*.5+.5));a[i*3]=c[0]*t;a[i*3+1]=c[1]*t;a[i*3+2]=c[2]*t}q.setAttribute('color',new T.BufferAttribute(a,3));return q};
  g.push(cy(.17,.11,2.2,0,[.30,.22,.15]),bl(0,3.5,0,1.75,.82,[.085,.155,.04],1),bl(.9,2.9,.5,1.1,.8,[.07,.13,.035],2),bl(-.7,3,-.7,1.15,.8,[.10,.175,.05],3));return mergeG(g)};
let furnI=null,furnAt=null;const lampPole=()=>{const g=[vbox(.22,10,.22,0,5,0,[.55,.57,.6]),vbox(2.6,.12,.14,1.25,9.9,0,[.55,.57,.6]),vbox(.6,.12,.28,2.5,9.86,0,[.3,.32,.34])];return mergeG(g)};const lampHead=()=>new T.BoxGeometry(.52,.05,.24).translate(2.5,9.79,0);
const furn=(c,z)=>{if(!furnI)return;const F=furnI,G=KW.G;if(z<15.2||!G){for(const k in F)F[k].count=0;furnAt=null;return}F.head.visible=F.pool.visible=F.halo.visible=!!S.night||S.low>.8;F.pool.material.opacity=S.night?.4:.16;if(furnAt&&KW.dist(furnAt[0],furnAt[1],c.lng,c.lat)<220)return;furnAt=[c.lng,c.lat];
 const o=new T.Object3D(),ax=mx(c.lng),ay=my(c.lat),n={palm:0,pole:0,tree:0},PK=[];for(const k in F){F[k].mx=ax;F[k].my=ay}
 const put=(k,x,y,rot,sc,hy=0)=>{if(n[k]>=(k==='palm'?900:k==='tree'?420:700))return;o.position.set((mx(x)-ax)/M0,hy,(my(y)-ay)/M0);o.rotation.set(0,rot,0);o.scale.setScalar(sc);o.updateMatrix();F[k].setMatrixAt(n[k],o.matrix);if(k==='pole'){F.head.setMatrixAt(n[k],o.matrix);F.pool.setMatrixAt(n[k],o.matrix);F.halo.setMatrixAt(n[k],o.matrix)}n[k]++};

 /* smaller streets near the view */
 if(qual<3&&z>15.8)for(const i of nearE(c,460)){const cl=G.cl[i];if(cl<3||cl>6||G.fl[i]&4||G.len[i]<34||(RD.hts&&RD.hts[i]))continue;const p=KW.geo(2*i),hw=rdW(i)/2,L=G.len[i];let s=0;
  for(let j=1;j<p.length;j++){const dx=(p[j][0]-p[j-1][0])*97080,dy=(p[j][1]-p[j-1][1])*110850,l=Math.hypot(dx,dy);if(l<1)continue;const ux=dx/l,uy=dy/l;
   for(let t=(6.2-s%6.2)%6.2;t<l;t+=6.2){const S1=s+t;if(S1<13||S1>L-13)continue;const q=Math.round(S1/6.2),r=hsh(i*1.37+q*7.13),bx0=p[j-1][0]+dx*t/l/97080,by0=p[j-1][1]+dy*t/l/110850,dc=KW.dist(bx0,by0,c.lng,c.lat);if(dc>470)continue;
    const at=(sd,off)=>[bx0-uy*sd*off/97080,by0+ux*sd*off/110850];
    if(q%6===0){const sd=(q/6)%2?1:-1,[x,y]=at(sd,hw+.7);if(roadFree(x,y,i,.2))put('pole',x,y,Math.atan2(-ux*sd,uy*sd),.72)}
    for(const sd of[-1,1]){const h=hsh(i*3.1+q*11.7+sd*5.3);if(q%6===0)continue;
     if(cl>=5&&h<.36&&dc<330&&PK.length<(qual?90:190)){const[x,y]=at(sd,hw+.55);if(roadFree(x,y,i,.6))PK.push([x,y,Math.atan2(ux,uy)+(sd>0?Math.PI:0),h])}
     else if(h>.66){const[x,y]=at(sd,hw+(cl<5?2.1:1.6));if(roadFree(x,y,-1,.5)&&!inBld(mx(x),my(y)))put(h>.93?'palm':'tree',x,y,h*40,.55+.5*(h-.66)/.34)}}}
   s+=l}}
 PK.c=[c.lng,c.lat];kerbCars(PK,ax,ay);
 for(let i=0;i<G.cl.length;i++){if(G.cl[i]>2||G.len[i]<40)continue;const cwE=RD.cw&&RD.cw.has(i),a=G.a[i],x0=G.N[2*a]/1e6,y0=G.N[2*a+1]/1e6;if(!cwE&&(Math.abs(x0-c.lng)>.012||Math.abs(y0-c.lat)>.011))continue;
  const p=KW.geo(2*i),ow=G.fl[i]&3,big=G.cl[i]<=1;let acc=0,acc2=0,side=1,sE=0;
  for(let j=1;j<p.length;j++){const dx=(p[j][0]-p[j-1][0])*97080,dy=(p[j][1]-p[j-1][1])*110850,l=Math.hypot(dx,dy);if(l<1)continue;const ux=dx/l,uy=dy/l;let lx=-uy,ly=ux;if(ow===2){lx=-lx;ly=-ly}
   for(let t=0;t<l;t+=3){acc+=3;acc2+=3;sE+=3;const qx=p[j-1][0]+(p[j][0]-p[j-1][0])*t/l,qy=p[j-1][1]+(p[j][1]-p[j-1][1])*t/l;if(cwE&&(Math.abs(qx-c.lng)>.012||Math.abs(qy-c.lat)>.011))continue;
    if(acc>=44){acc=0;const m=ow?1:(side=-side),off=(rdW(i)/2+1)*m;const x=qx+lx*off/97080,y=qy+ly*off/110850;if(hOf(i,sE)>.3||roadFree(x,y,i,.2))put('pole',x,y,Math.atan2(-ly*m,-lx*m),1,hOf(i,sE))}
    if(big&&ow&&acc2>=22&&hOf(i,sE)<.3){acc2=0;const off=rdW(i)/2+1.8,x=qx+lx*off/97080,y=qy+ly*off/110850;if(roadFree(x,y,-1,1))put('palm',x,y,(i*7+j)%6,.9+((i+j)%5)*.06)}}}}
 F.tree.count=n.tree;F.palm.count=n.palm;F.pole.count=F.head.count=n.pole;F.pool.count=F.halo.count=qual<3?n.pole:0;for(const k in F)F[k].instanceMatrix.needsUpdate=true};
const nearE=(c,r)=>{const G=KW.G,o=new Set(),X=Math.floor(c.lng*300),Y=Math.floor(c.lat*300),n=Math.ceil(r/320);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const L=G.gr.get((X+a)*100000+Y+b);if(L)for(const i of L)o.add(i)}return o};
let KC=null;const kerbCars=(PK,ax,ay)=>{if(!KC){KC=[...TS.slice(0,3).map(t=>carShape(t)),...TS.slice(0,3).map(t=>carFar(t))].map(t=>{const m=new T.InstancedMesh(t,new T.MeshStandardMaterial({roughness:.34,metalness:.45,vertexColors:true}),80);m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;m.count=0;sc.add(m);return m});KC.forEach((m,i)=>furnI['pc'+i]=m)}
 KC.forEach(m=>{m.mx=ax;m.my=ay});KC.PL=PK.map(([x,y,h,r],i)=>[mx(x),my(y),Math.PI-h,i%3,pkCol[(r*997|0)%pkCol.length]]);if(LOD)LOD.dirty=1};
const trees=(c,z)=>{if(!KW.trees)return;if(!!KW.G!==trees.g){trees.g=!!KW.G;treeAt=null}if(z<15.2){treeI.count=0;treeAt=null}else if(!treeAt||KW.dist(treeAt[0],treeAt[1],c.lng,c.lat)>160){treeAt=[c.lng,c.lat];const t=KW.trees,o=new T.Object3D();let n=0;treeI.mx=mx(c.lng);treeI.my=my(c.lat);for(let i=0;i<t.length&&n<1400;i+=2){if(Math.abs(t[i]-c.lng)>.0085||Math.abs(t[i+1]-c.lat)>.0075)continue;if(KW.G&&!roadFree(t[i],t[i+1],-1,.8))continue;const q=(i*7919%97)/97;o.position.set((mx(t[i])-treeI.mx)/M0,0,(my(t[i+1])-treeI.my)/M0);o.rotation.y=q*6.3;o.scale.setScalar(.75+q*.5);o.updateMatrix();treeI.setMatrixAt(n++,o.matrix)}treeI.count=n;treeI.instanceMatrix.needsUpdate=true}
 if(KW.ix&&z>13.6&&(!wtI.did||KW.dist(wtI.at[0],wtI.at[1],c.lng,c.lat)>900)){wtI.did=1;wtI.at=[c.lng,c.lat];const o=new T.Object3D();wtI.mx=mx(47.98);wtI.my=my(29.3);wtI.parts.forEach(m=>m.count=0);KW.ix.wt.slice(0,330).forEach(p=>{const d=KW.dist(p[0],p[1],c.lng,c.lat);if(d>6500)return;const h=Math.abs(Math.sin(p[0]*91731.7+p[1]*51337.3)*43758.5)%1,m=wtI.parts[Math.min(2,Math.floor(h*3))];o.position.set((mx(p[0])-wtI.mx)/M0,0,(my(p[1])-wtI.my)/M0);o.rotation.y=h*6.283;o.updateMatrix();if(m.count<120){m.setMatrixAt(m.count,o.matrix);m.count++}});wtI.parts.forEach(m=>{m.instanceMatrix.needsUpdate=true;m.visible=m.count>0})}wtI.visible=z>13.6};
S.shade=(lng,la)=>{if(S.night)return false;const X=mx(lng),Y=my(la);for(const m of tiles.values()){if(!m.box)continue;const x=(X-m.mx)/M0,z=(Y-m.my)/M0;if(x<-300||z<-300||x>2500||z>2500)continue;for(const b of m.box){const dx=b[0]-x,dz=b[1]-z,d=dx*S.sun.x+dz*S.sun.z,hl=Math.hypot(S.sun.x,S.sun.z);if(d<0)continue;const a=d/hl,p=Math.abs(dx*S.sun.z-dz*S.sun.x)/hl;if(p<b[2]&&a*S.sun.y/hl<b[3])return true}}return false};
const m4=new T.Matrix4(),l4=new T.Matrix4(),inv=new T.Matrix4(),v4=new T.Vector4(),e4=new T.Matrix4();

/* life: clouds, traffic, planes and birds. Shown while exploring, hidden while driving. */
let life=null,lifeOn=true;S.life=on=>{lifeOn=on;if(map)map.triggerRepaint()};
const hsh=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)};
/* traffic car: body, cabin with dark glass, wheels; lamps are a separate mesh lit only at night */
const vbox=(w,h,d,x,y,z,c)=>{const g=new T.BoxGeometry(w,h,d).translate(x,y,z).toNonIndexed(),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
const mergeG=gs=>{let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C3=new Float32Array(n*3);let o=0;for(const g of gs){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);C3.set(g.attributes.color.array,o);o+=g.attributes.position.array.length}const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(P,3));r.setAttribute('normal',new T.BufferAttribute(N,3));r.setAttribute('color',new T.BufferAttribute(C3,3));return r};
/* traffic in three sizes, after the big SUVs (Patrol, Yukon, Tahoe), the mid ones (Land Cruiser, Prado) and the crossovers (X5): simple shapes so hundreds stay smooth */
const TS=[{L:5.3,W:2.04,H:1.94,h:.95,c:[.72,.7,.95],g:.36},{L:4.95,W:1.98,H:1.9,h:.92,c:[.7,.6,.92],g:.33},{L:4.92,W:1.98,H:1.74,h:.84,c:[.62,.5,1.0],g:.29}];
/* traffic and parked cars use light copies of the real models when they are there */
if(window.Cars&&Cars.lo){TS.length=0;for(const id of['patrol','lc','tahoe','prado','x5']){const q=Cars.LIST.find(c=>c.id===id);if(q)TS.push({id,L:q.L,W:q.W,H:q.roof[1],h:q.hf,g:q.bot})}}
const carShape=(t=TS[0])=>{if(t.id)return Cars.lo(t.id);const W=[1,1,1],K=[.06,.07,.08],T0=[.03,.03,.03],C3=[.75,.77,.8],l=t.L/2,bh=t.h-t.g;const g=[vbox(t.W,bh,t.L,0,t.g+bh/2,0,W),vbox(t.W*.9,t.H-t.h,t.L*t.c[0],0,t.h+(t.H-t.h)/2,-t.L*.06,K),vbox(t.W*.86,.06,t.L*t.c[0]*.92,0,t.H+.01,-t.L*.06,W),vbox(t.W*.98,.06,t.L*.2,0,t.h+.02,l*.78,W),vbox(t.W*.55,bh*.45,.05,0,t.g+bh*.62,l+.01,C3)];for(const[x,z]of[[-.84,-l*.6],[.84,-l*.6],[-.84,l*.62],[.84,l*.62]])g.push(vbox(.3,.8,.8,x,.4,z,T0));return mergeG(g)};
const carFar=t=>{const q={...t};delete q.id;q.c=[.72,.6,.94];return carShape(q)};const FARC=200;
const carLamps=(t=TS[0])=>{if(t.id)return Cars.loLamps(t.id);const Wl=[1.6,1.5,1.25],R=[1.5,.08,.05],g=[],l=t.L/2+.02;for(const x of[-t.W*.33,t.W*.33]){g.push(vbox(.38,.12,.06,x,t.h-.12,l,Wl));g.push(vbox(.2,.32,.06,x*1.25,t.h-.18,-l,R))}return mergeG(g)};
const mkLife=()=>{const g=new T.Group();sc.add(g);const L0={g};
 const ct=tex(128,128,(x,w,h)=>{for(let i=0;i<14;i++){const cx=24+80*hsh(i),cy=50+30*hsh(i+9),r=16+18*hsh(i+3),gr=x.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,w,h)}});
 L0.cm=new T.SpriteMaterial({map:ct,transparent:true,depthWrite:false,fog:false,opacity:.42});L0.clouds=[];for(let i=0;i<26;i++){const sp=new T.Sprite(L0.cm);sp.scale.set(900+900*hsh(i+40),380+260*hsh(i+50),1);g.add(sp);L0.clouds.push(sp)}
 const cm=patch(new T.MeshStandardMaterial({roughness:.38,metalness:.45,vertexColors:true}),{k:'traffic'}),lm=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),pc=[0xf2f2f0,0xf2f2f0,0x1d1f22,0xb8bcc0,0x7d8288,0x8a1c1c,0x1d3d6b,0xe8e4d8,0x2c2c2c];L0.types=TS.map((t,ti)=>{const a=new T.InstancedMesh(carShape(t),cm,320),b=new T.InstancedMesh(carLamps(t),lm,320);a.count=b.count=0;a.castShadow=false;a.frustumCulled=b.frustumCulled=false;const f=new T.InstancedMesh(carFar(t),cm,320);f.count=0;f.castShadow=false;f.frustumCulled=false;for(let i=0;i<320;i++)f.setColorAt(i,C(0xffffff));g.add(f);for(let i=0;i<320;i++)a.setColorAt(i,C(pc[(i+ti*3)%pc.length]));g.add(a,b);return{a,b,f,k:0,n:0,m:0}});L0.pc=pc.map(C);L0.cars=L0.types[0].a;L0.lamps=L0.types[0].b;
 const pg=new T.Group(),pm=L(0xf4f5f6,.4,.3,{emissive:0xff4030});add(pg,new T.CylinderGeometry(2,2,40,14).rotateX(Math.PI/2),pm);add(pg,new T.SphereGeometry(2,14,10).scale(1,1,2),pm,0,0,20);add(pg,new T.BoxGeometry(38,.6,6),pm,0,0,1);add(pg,new T.BoxGeometry(13,.5,3.4),pm,0,0,-17);add(pg,new T.BoxGeometry(.5,7,4.5),std(0x1c4f8f,.4),0,3.5,-17);pg.traverse(k=>k.castShadow=false);g.add(pg);L0.plane=pg;
 const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute([-.9,0,-.2,0,0,.25,0,0,-.25, .9,0,-.2,0,0,-.25,0,0,.25],3));bg.computeVertexNormals();L0.birds=new T.InstancedMesh(bg,new T.MeshBasicMaterial({color:0x2a2a2a,side:T.DoubleSide}),60);L0.birds.frustumCulled=false;g.add(L0.birds);
 {const st=tex(128,128,(x,w,h)=>{const gr=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,252,240,1)');gr.addColorStop(.08,'rgba(255,246,215,.95)');gr.addColorStop(.22,'rgba(255,220,160,.35)');gr.addColorStop(1,'rgba(255,200,140,0)');x.fillStyle=gr;x.fillRect(0,0,w,h)});st.repeat.set(1,1);L0.sun=new T.Sprite(new T.SpriteMaterial({map:st,transparent:true,depthWrite:false,depthTest:true,fog:false,blending:T.AdditiveBlending}));g.add(L0.sun)}
 L0.roads=null;L0.at=null;return L0};
S.lifeStats=()=>life?{on:life.g.visible,roads:life.roads&&life.roads.length,at:life.roads&&life.roads.slice(0,4).map(r=>r.p[r.p.length>>1]),cars:life.types.map(t=>t.a.count+t.f.count)}:null;
const BIRDS=[[48.0012,29.3902],[47.9935,29.3700],[48.0235,29.3640],[48.0880,29.3500]],RWY=[[48.004,29.2015],[47.9645,29.2525]];
const roadsNear=(cx,cy)=>{const G=KW.G,out=[],R=1600;if(!G)return out;const kx=1/(97080),ky=1/(110850);for(let i=0;i<G.cl.length&&out.length<170;i++){if(G.cl[i]>2||G.len[i]<60)continue;const a=G.a[i],x=G.N[2*a]/1e6,y=G.N[2*a+1]/1e6;if(Math.abs(x-cx)>R*kx||Math.abs(y-cy)>R*ky)continue;const p=KW.geo(2*i);let L=0;const cum=[0];for(let j=1;j<p.length;j++){L+=Math.hypot((p[j][0]-p[j-1][0])*97080,(p[j][1]-p[j-1][1])*110850);cum.push(L)}out.push({p,cum,L,ow:G.fl[i]&3,sp:Math.min(30,G.sp[i]||20),i})}return out};
const lifeStep=(z,t,camY)=>{const vis=lifeOn&&!carOn&&z>12.5;if(!life){if(!vis)return false;life=mkLife()}life.g.visible=vis;if(!vis)return false;
 const W=ox/M0,H=oy/M0,c=map.getCenter(),n=S.night;life.cm.color.set(n?0x4a5468:S.low>.5?0xffd8c0:0xffffff);
 const B=9000,wx=t*7,wz=t*2.5;life.clouds.forEach((sp,i)=>{const x=((hsh(i)*B+wx-W)%B+B)%B-B/2,y=((hsh(i+7)*B+wz-H)%B+B)%B-B/2;const cy=Math.min(1600,Math.max(380,camY*.85))*(0.85+.3*hsh(i+20));sp.position.set(x,cy,y);sp.visible=z<16.8&&i<(z>15?8:16)});
 {const d=S.sun.clone().normalize(),D=Math.min(9000,Math.max(2500,camY*4));life.sun.visible=!n&&S.alt>-2;life.sun.position.copy(d.multiplyScalar(D));const k=D*.22*(S.low>.5?1.35:1);life.sun.scale.set(k,k,1);life.sun.material.color.set(S.low>.5?0xffc58a:0xffffff)}
 // traffic on the bigger roads around the view
 const cars=life.cars,TY=life.types;if(z>14.3){for(const y of TY)y.k=y.n=y.m=0;if(!life.at||life.gv!==KW.G||Math.hypot((c.lng-life.at[0])*97080,(c.lat-life.at[1])*110850)>700){life.at=[c.lng,c.lat];life.gv=KW.G;life.roads=roadsNear(c.lng,c.lat)}let k=0;const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),one=new T.Vector3(1,1,1);
  for(const r of life.roads){const per=Math.max(1,Math.min(10,r.L/120|0));for(const dir of r.ow===0?[1,-1]:[r.ow===2?-1:1]){for(let j=0;j<per&&k<900;j++){const ty=TY[(r.i+j)%TY.length];if(ty.k>=320)continue;const sd=r.i*13+j*7+(dir>0?0:3),spd=r.sp*(.75+.4*hsh(sd));let s=((hsh(sd+1)*r.L+spd*t)%r.L);if(dir<0)s=r.L-s;let a=0,b=r.cum.length-1;while(b-a>1){const h=a+b>>1;r.cum[h]<=s?a=h:b=h}const f=(s-r.cum[a])/(r.cum[b]-r.cum[a]||1),P=r.p[a],Q=r.p[b],x=P[0]+(Q[0]-P[0])*f,y=P[1]+(Q[1]-P[1])*f,hd=Math.atan2((Q[0]-P[0])*.871,(Q[1]-P[1]))+(dir<0?Math.PI:0),off=(r.ow===0?3.2:((j%3)-1)*3.4);v.set((mx(x)-ox)/M0+Math.cos(hd)*off,hOf(r.i,s),(my(y)-oy)/M0+Math.sin(hd)*off);e.set(0,-hd+Math.PI,0);q.setFromEuler(e);m.compose(v,q,one);{const col=life.pc[Math.floor(hsh(sd+2)*life.pc.length)],nr=Math.hypot(v.x,v.z)<FARC;if(nr){ty.a.setMatrixAt(ty.n,m);ty.a.setColorAt(ty.n++,col)}else{ty.f.setMatrixAt(ty.m,m);ty.f.setColorAt(ty.m++,col)}}ty.b.setMatrixAt(ty.k++,m);k++}}}for(const y of TY){y.a.count=y.n;y.f.count=y.m;y.a.instanceMatrix.needsUpdate=y.f.instanceMatrix.needsUpdate=y.a.instanceColor.needsUpdate=y.f.instanceColor.needsUpdate=true;y.b.count=S.night||S.low>.8?y.k:0;y.b.instanceMatrix.needsUpdate=true}}else for(const y of TY){y.a.count=0;y.f.count=0;y.b.count=0}
 // an airliner on approach to the airport, every three minutes
 {const T0=180,u=(t%T0)/T0,[a,b]=RWY,L0x=a[0]+(a[0]-b[0])*6,L0y=a[1]+(a[1]-b[1])*6,f=Math.min(1,u*1.25),x=L0x+(b[0]-L0x)*f,y=L0y+(b[1]-L0y)*f,alt=Math.max(0,(1-f/ (6/7))*900)+(f>6/7?0:0),hd=Math.atan2((b[0]-a[0])*.871,b[1]-a[1]);life.plane.visible=u<.8;life.plane.position.set((mx(x)-ox)/M0,Math.max(3,alt),(my(y)-oy)/M0);life.plane.rotation.set(alt>3?-.05:0,-hd+Math.PI,0)}
 // birds over the waterfront
 {const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),sc3=new T.Vector3();let k=0;if(z>14)for(const[bx,by]of BIRDS){const X=(mx(bx)-ox)/M0,Z=(my(by)-oy)/M0;if(Math.hypot(X,Z)>2500)continue;for(let i=0;i<15&&k<60;i++){const ph=t*.35+i*.21+bx*50,r=60+25*hsh(i+bx),x=X+Math.cos(ph)*r+8*Math.sin(t+i),zz=Z+Math.sin(ph)*r,y=45+12*hsh(i)+3*Math.sin(t*.7+i),fl=.35+.65*Math.abs(Math.sin(t*9+i));v.set(x,y,zz);e.set(0,-ph,0);q.setFromEuler(e);sc3.set(1.6,1.6*fl,1.6);m.compose(v,q,sc3);life.birds.setMatrixAt(k++,m)}}life.birds.count=k;life.birds.instanceMatrix.needsUpdate=true}
 return true};
/* live aerial imagery on roofs (owner's own Esri key; shown live, never stored) */
let imgTpl='',imgC=null,imgX=null,imgGen=0,imgT=null,IZ=18;const IN=8,RS={ask:0,ok:0,bad:0,err:''};let imgUp=0;const imgBump=()=>{if(imgUp)return;imgUp=setTimeout(()=>{imgUp=0;imgT.needsUpdate=true;map.triggerRepaint()},150)};
S.imagery=t=>{imgTpl=t||'';imgX=null;if(map)map.triggerRepaint()};
S.roofStat=()=>'roofs: asked '+RS.ask+' ok '+RS.ok+' failed '+RS.bad+' z'+IZ+' on '+U.imgB.value.w.toFixed(2)+(RS.err?' '+RS.err:'');
/* fetch like MapLibre does (works where the base map works), decode to a bitmap, paint into the roof canvas */
/* at most 4 tiles in flight, nearest first; tiles for a view you have left are dropped or cancelled, and after a run of failures it waits before asking again, so the roofs never crowd out the map's own photo tiles */
const imgQ=[],imgFly=new Set();let imgFail=0,imgWait=0;
const imgPump=()=>{while(imgFly.size<4&&imgQ.length){if(Date.now()<imgWait){setTimeout(imgPump,imgWait-Date.now()+50);return}const j=imgQ.shift();if(j.g!==imgGen)continue;
 const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),12000);j.ac=ac;imgFly.add(j);RS.ask++;
 (window.KWE?window.KWE(j.u,ac.signal):fetch(j.u,{signal:ac.signal}).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.blob()})).then(b=>createImageBitmap(b)).then(bm=>{RS.ok++;imgFail=0;if(j.g===imgGen){j.ctx.drawImage(bm,j.x,j.y);imgBump()}bm.close&&bm.close()})
 .catch(e=>{if(j.g!==imgGen)return;RS.bad++;RS.err=String(e&&e.message||e).slice(0,60);if(++imgFail>=6){imgFail=0;imgWait=Date.now()+20000}if(IZ>17&&RS.bad>12&&RS.ok===0){IZ=17;imgX=null}})
 .finally(()=>{clearTimeout(tm);imgFly.delete(j);imgPump()})}};
const imgGet=(u,g,ctx,x,y,d)=>{imgQ.push({u,g,ctx,x,y,d});imgQ.sort((a,b)=>a.d-b.d);for(const j of imgFly)if(j.g!==imgGen)j.ac.abort();imgPump()};
const imgStep=z=>{const b=U.imgB.value;if(!imgTpl||z<14.8||carOn&&z<16){b.w=0;return}
 const c=map.getCenter(),n=2**IZ,cx=mx(c.lng)*n,cy=my(c.lat)*n;
 if(!imgX||Math.abs(cx-imgX[0]-IN/2)>IN*.28||Math.abs(cy-imgX[1]-IN/2)>IN*.28){
  if(!imgC){imgC=document.createElement('canvas');imgC.width=imgC.height=256*IN;imgT=new T.CanvasTexture(imgC);imgT.encoding=T.sRGBEncoding;imgT.generateMipmaps=false;imgT.minFilter=T.LinearFilter;U.img.value=imgT}
  const x0=Math.floor(cx-IN/2),y0=Math.floor(cy-IN/2),g=++imgGen,ctx=imgC.getContext('2d');ctx.clearRect(0,0,imgC.width,imgC.height);imgT.needsUpdate=true;imgX=[x0,y0];
  imgQ.length=0;for(let j=0;j<IN;j++)for(let i=0;i<IN;i++)imgGet(imgTpl.replace('{z}',IZ).replace('{x}',x0+i).replace('{y}',y0+j),g,ctx,i*256,j*256,Math.hypot(i+.5-(cx-x0),j+.5-(cy-y0)))}
 const n2=2**IZ;b.set((imgX[0]/n2-ox)/M0,(imgX[1]/n2-oy)/M0,IN/n2/M0,Math.min(1,(z-14.8)/.8))};
/* 3D roads: one continuous ribbon per road piece from the road graph, joined at every junction, real widths and lane lines, raised over the roads they cross, plus overhead exit signs on the motorways */
const RD={bu:{value:0},g:null,at:null,hts:null,ramp:170,signs:null,req:0,E:new Map(),busy:0,fest:0,rt:null,rtK:'',arK:''};
const RW=[[14.5,26],[12.5,22],[10.5,17],[9,14],[7.5,11],[6.5,8],[6.5,7.5],[4,4.5],[5,5.5]];
const rdW=i=>{const G=KW.G,c=G.cl[i],ow=(G.fl[i]&3)!==3;return G.fl[i]&4?(c<=1?8:6.8):RW[c][ow?0:1]};
const sm=t=>t*t*(3-2*t);
const hOf=(i,s)=>{const p=RD.hts&&RD.hts[i];if(!p)return 0;let h=0;const R=RD.ramp;for(const q of p){const d=s<q[0]?q[0]-s:s>q[1]?s-q[1]:0;if(d<R){const v=q[2]*sm(1-d/R);if(v>h)h=v}}return h};
S.hOf=hOf;
/* where along road piece i is the point nearest to lng/lat, in metres from its start, and how far away */
const onEdge=(i,x,y)=>{const p=KW.geo(2*i);let s=0,bs=0,bd=1e9;for(let j=1;j<p.length;j++){const ax=(p[j-1][0]-x)*97080,ay=(p[j-1][1]-y)*110850,dx=(p[j][0]-p[j-1][0])*97080,dy=(p[j][1]-p[j-1][1])*110850,l2=dx*dx+dy*dy,l=Math.sqrt(l2);let t=l2?-(ax*dx+ay*dy)/l2:0;t=Math.max(0,Math.min(1,t));const d=Math.hypot(ax+dx*t,ay+dy*t);if(d<bd){bd=d;bs=s+l*t}s+=l}return[bs,bd]};
/* height of the road under a point: the road piece that is near and runs the same way wins (so a car under a bridge stays on the ground) */
S.hAt=(x,y,hd,e)=>{if(!RD.hts||!KW.G)return 0;if(e!=null&&e>=0){const[s,d]=onEdge(e,x,y);if(d<25)return hOf(e,s)}const G=KW.G;let best=0,bs=1e9;const cx=Math.floor(x*300),cy=Math.floor(y*300);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=G.gr.get((cx+a)*100000+cy+b);if(!L)continue;for(const i of L){const[s,d]=onEdge(i,x,y);if(d>rdW(i))continue;let sc=d;if(hd!=null){const p=KW.geo(2*i),k=Math.min(p.length-1,1);const eh=Math.atan2((p[k][0]-p[0][0])*.876,p[k][1]-p[0][1]);sc+=14*Math.abs(Math.sin(eh-hd))}if(sc<bs){bs=sc;best=hOf(i,s)}}}return best};
/* road surface: asphalt with lane lines drawn in the shader (rd = across, along, width, lanes) */
const roadMat=(()=>{const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.92,metalness:0});
 m.onBeforeCompile=sh=>{sh.uniforms.busy=RD.bu;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 rd;attribute vec2 rk;varying vec4 vRd;varying vec2 vRk;varying vec2 vLp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRd=rd;vRk=rk;vLp=position.xz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vRd;varying vec2 vRk;varying vec2 vLp;uniform float busy;float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}')
  .replace('#include <color_fragment>',`#include <color_fragment>
 {float u=vRd.x,v=vRd.y,w=vRd.z,ln=vRd.w,k=vRk.x,L=vRk.y;vec2 q=vLp;
  float n=vn(q*1.3)*.5+vn(q*6.)*.3+hs(floor(q*20.))*.2;vec3 col=vec3(.042,.043,.047)*(.75+n*.5);
  float wear=smoothstep(.5,.85,vn(q*.05));col*=1.-wear*.14;
  if(k<1.5&&ln>.5){float fw=fwidth(u)+.02,wl=0.,yl=0.;
   float end=smoothstep(w*.55,w*.55+2.,min(v,L-v));
   float le=1.-smoothstep(.08,.08+fw,abs(u-.5)),re=1.-smoothstep(.08,.08+fw,abs(w-.5-u));
   wl=re;if(k>.5)yl=le;else wl=max(wl,le);
   float lw=(w-1.)/ln,fv=fwidth(v)/12.+.004,fr=fract(v/12.),dash=smoothstep(0.,fv,fr)*(1.-smoothstep(.34-fv,.34,fr));
   for(int j=1;j<6;j++){if(float(j)>=ln)break;float x=.5+lw*float(j);wl=max(wl,(1.-smoothstep(.07,.07+fw,abs(u-x)))*dash);}
   wl*=end;yl*=end;
   col=mix(col,vec3(.62)*(.85+n*.15),wl*(1.-wear*.5));col=mix(col,vec3(.75,.48,.05),yl*(1.-wear*.4));
   col=mix(col,vec3(.42,.08,.06),busy*.28*step(2.5,ln)*(1.-wl));}
  diffuseColor.rgb=col;}`);};return m})();
const walkM=(()=>{const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3});
 m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 rd;attribute vec2 rk;varying vec4 vRd;varying vec2 vRk;varying vec2 vLp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRd=rd;vRk=rk;vLp=position.xz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vRd;varying vec2 vRk;varying vec2 vLp;float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}').replace('#include <color_fragment>',`#include <color_fragment>
 {float d=min(vRd.x,vRd.z-vRd.x),sw=vRd.w,k=vRk.x;vec2 q=vRd.z>0.?vec2(vRd.y,d)/vec2(.42,.21):vLp/vec2(.42,.42);q.x+=.5*mod(floor(q.y),2.);vec2 w=fwidth(q),f=fract(q);float fr=1.-smoothstep(.25,.8,max(w.x,w.y));
  vec3 a=k>.5?vec3(.40,.31,.26):vec3(.43,.41,.38),b=k>.5?vec3(.50,.42,.36):vec3(.52,.50,.46);vec3 c=mix(a,b,hs(floor(q))*fr+.5*(1.-fr))*(1.-.25*max(step(f.x,.06),step(f.y,.1))*fr);
  if(vRd.z>0.){float e=d-(sw-.34),fw=fwidth(d)+.01;float kb=smoothstep(-fw,fw,e);float yb=step(.5,fract(vRd.y/2.));float ym=1.-smoothstep(.2,.7,fwidth(vRd.y));vec3 kc=k>.5?mix(vec3(.52,.42,.14),mix(vec3(.07),vec3(.80,.60,.06),yb),ym):vec3(.60,.59,.56);c=mix(c,kc,kb);c*=1.-.25*smoothstep(.28,0.,d);}
  diffuseColor.rgb=c*.52;}`)};return m})();
const swOf=(cl,lnk)=>lnk?0:cl===2?2.6:cl===3||cl===4?3:cl===5||cl===6?2.2:0;
const concM=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0});
const gV=()=>({P:[],N:[],R:[],K:[],I:[],n:0});
const addRibbon=(B,pts,w,ln,k,ax,ay)=>{ // pts [[lng,lat,h,s]]
 const n=pts.length;if(n<2)return;const X=[],Z=[];for(const p of pts){X.push((mx(p[0])-ax)/M0);Z.push((my(p[1])-ay)/M0)}
 const base=B.n,lift=(ribN++%7)*.011;for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);let tx=X[b]-X[a],tz=Z[b]-Z[a];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;let m=1;if(i>0&&i<n-1){const ux=X[i]-X[i-1],uz=Z[i]-Z[i-1],ul=Math.hypot(ux,uz)||1;const c=(ux*tx+uz*tz)/ul;m=1/Math.max(.5,c)}const nx=-tz*m,nz=tx*m,y=pts[i][2]+.06+lift;
  for(const sd of[-1,1]){B.P.push(X[i]+nx*w/2*sd,y,Z[i]+nz*w/2*sd);B.N.push(0,1,0);B.R.push(sd<0?0:w,pts[i][3],w,ln);B.K.push(k,pts[n-1][3]);B.n++}
  if(i>0){const o=base+2*i;B.I.push(o-2,o-1,o,o-1,o+1,o)}}};
const disc=(B,x,z,h,r)=>{const o=B.n;B.P.push(x,h+.03,z);B.N.push(0,1,0);B.R.push(0,0,0,0);B.K.push(2,0);B.n++;for(let i=0;i<=16;i++){const a=i/16*Math.PI*2;B.P.push(x+Math.cos(a)*r,h+.03,z+Math.sin(a)*r);B.N.push(0,1,0);B.R.push(0,0,0,0);B.K.push(2,0);B.n++;if(i>0)B.I.push(o,o+i+1,o+i)}};
const box=(C,cx,cy,cz,w,h,d,rot,col)=>{const c=Math.cos(rot),s=Math.sin(rot);const corners=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[cx+a*c-b*s,cz+a*s+b*c]);for(let i=0;i<4;i++){const a=corners[i],b=corners[(i+1)%4],nx=b[1]-a[1],nz=-(b[0]-a[0]),l=Math.hypot(nx,nz)||1,o=C.P.length/3;C.P.push(a[0],cy,a[1],b[0],cy,b[1],b[0],cy+h,b[1],a[0],cy+h,a[1]);for(let k=0;k<4;k++){C.N.push(nx/l,0,nz/l);C.C.push(...col)}C.I.push(o,o+2,o+1,o,o+3,o+2)}const o=C.P.length/3;for(const p of corners){C.P.push(p[0],cy+h,p[1]);C.N.push(0,1,0);C.C.push(...col)}C.I.push(o,o+2,o+1,o,o+3,o+2)};
const quad=(C,a,b,c2,d,nrm,col)=>{const o=C.P.length/3;C.P.push(...a,...b,...c2,...d);for(let k=0;k<4;k++){C.N.push(...nrm);C.C.push(...col)}C.I.push(o,o+1,o+2,o,o+2,o+3,o,o+2,o+1,o,o+3,o+2)};
const CONC=[.42,.40,.36],DARK=[.22,.21,.2];
const mesh=(B,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(B.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(B.N,3));if(B.R){g.setAttribute('rd',new T.Float32BufferAttribute(B.R,4));g.setAttribute('rk',new T.Float32BufferAttribute(B.K,2))}if(B.C)g.setAttribute('color',new T.Float32BufferAttribute(B.C,3));if(B.U)g.setAttribute('uv',new T.Float32BufferAttribute(B.U,2));g.setIndex(B.I);const m=new T.Mesh(g,mat);m.receiveShadow=true;m.castShadow=!B.R;return m};
let ribN=0;
/* signs: green panels with Arabic over English, white arrows, on a steel gantry */
const RN=[[/غزالي|Ghazali/,60],[/جمال عبد|Abdel Nasser|Abdul Nasser/,85],[/طريق الجهراء|Jahra R/,80],[/فحيحيل|Fahaheel Exp/,30],[/الملك فهد|King Fahd/,40]];
const fixRow=r=>{if(!r||typeof r!=='object')return r;const o={...r};if(!o.a&&/Jaber Causeway \(Doha\)/.test(o.e||'')){o.a='جسر جابر - الدوحة';o.e='Jaber Causeway - Doha'}if(o.a)o.a=o.a.replace('جمال عبد$','جمال عبدالناصر').replace(/جمال عبد$/,'جمال عبدالناصر').replace(/حسين بن$/,'حسين بن علي الرومي');if(!o.n){const t=(o.a||'')+' '+(o.e||'');for(const[re,n]of RN)if(re.test(t)){o.n=n;break}}return o};
const signTex=(L,ex,side,blue)=>{L=L.map(fixRow);const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d'),bg=blue?'#1f4f9a':'#0c6a3a';c.fillStyle=bg;c.fillRect(0,0,512,256);c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();c.roundRect?c.roundRect(9,9,494,238,14):c.rect(9,9,494,238);c.stroke();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
 // arrow in the top corner on the side it points to: straight up for the main road, slanted for the exit
 const arX=side?452:60;c.save();c.translate(arX,64);if(ex)c.rotate(side?Math.PI/4:-Math.PI/4);c.beginPath();c.moveTo(0,-36);c.lineTo(22,-8);c.lineTo(8,-8);c.lineTo(8,32);c.lineTo(-8,32);c.lineTo(-8,-8);c.lineTo(-22,-8);c.closePath();c.fill();c.restore();
 const rows=L.slice(0,2),one=rows.length<2,x0=side?24:116,x1=side?396:488,cx=(x0+x1)/2,mw=x1-x0-10;
 rows.forEach((r,i)=>{const y0=one?28:22+i*114,hh=one?200:108;let cxx=cx,mww=mw;
  if(r.n){const bx=side?x0+4:x1-96;c.fillStyle='#fff';c.fillRect(bx,y0+hh/2-34,92,62);c.fillStyle=bg;c.font='bold 46px sans-serif';c.fillText(r.n,bx+46,y0+hh/2-2);c.fillStyle='#fff';mww-=104;cxx+=side?52:-52}
  const fit=(t,sz,y,b)=>{if(!t)return;let s=sz;do{c.font=(b?'bold ':'')+s+'px sans-serif';s-=2}while(c.measureText(t).width>mww&&s>26);c.fillText(t,cxx,y)};
  fit(r.a,one?60:44,y0+hh*(r.e?.36:.5),1);fit(r.e,one?40:30,y0+hh*.78,0)});
 const t=new T.CanvasTexture(cv);t.anisotropy=4;if('colorSpace'in t)t.colorSpace=T.SRGBColorSpace;else t.encoding=T.sRGBEncoding;return t};

/* traffic lights: where main streets cross at a plain junction (not a roundabout, not a motorway), each way in gets a pole on its right with a red, yellow and green lamp;
   the two directions take turns. The data has no signal list, so the junctions are picked by road type and shape. */
const sigLamp={};for(const ph of['A','B'])for(const k of['r','y','g'])sigLamp[ph+k]=new T.MeshBasicMaterial({color:0x222222,toneMapped:false});
/* a soft glow round each lit lamp, so a light reads from down the road as it does in real life */
const haloTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const sigHalo={};for(const ph of['A','B'])for(const k of['r','y','g'])sigHalo[ph+k]=new T.MeshBasicMaterial({map:haloTex,color:0,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,side:T.DoubleSide});
const SIGON={r:0xff3b2f,y:0xffc21a,g:0x33ff77},SIGOFF={r:0x3a1411,y:0x3a2f0d,g:0x0f3a1c};let sigPh='';
const sigTick=()=>{const t=(Date.now()/1000)%70,a=t<30?'g':t<34?'y':'r',b=t<36?'r':t<66?'g':'y',k=a+b;if(k===sigPh)return;sigPh=k;for(const ph of['A','B'])for(const q of['r','y','g']){const on=(ph==='A'?a:b)===q;sigLamp[ph+q].color.setHex(on?SIGON[q]:SIGOFF[q]);sigHalo[ph+q].color.setHex(on?SIGON[q]:0)}};
/* stand a pole on the kerb at the right of the cars coming in, by the stop line: start from that carriageway's own point, step out past its edge, and keep stepping while any road is still under it */
const sigPole=(x0,y0,dx,dy,rw,dist,b,ph,hw,own=-1)=>{const rx=-dy,ry=dx,bx=x0+dx*dist/97080,by=y0+dy*dist/110850;
 /* the pole stands just off its own road's edge (right kerb first, then the middle strip), and nothing else (a slip road, a service road, another carriageway) may lie between the two, or the arm would hang over the wrong road */
 for(const sd of[1,-1])for(let t=0;t<3;t++){const off=rw+(sd>0?2.6:1.6)+t*1.2,ex=bx+sd*rx*off/97080,ey=by+sd*ry*off/110850;if(!roadFree(ex,ey,-1,sd>0?2.2:1))continue;let clear=true;for(let k=rw+.5;k<off;k+=1.2)if(!roadFree(bx+sd*rx*k/97080,by+sd*ry*k/110850,own,.3)){clear=false;break}if(clear)return[ex,ey,b,ph,hw,sd<0?1:0,off]}
 return null};
/* true when no road at ground level (any lane, slip road or service road) is under this point; skip: one road to leave out, m: margin past its edge */
const roadFree=(x,y,skip=-1,m=2.2)=>{const G=KW.G,X=Math.floor(x*300),Y=Math.floor(y*300);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const e of G.gr.get((X+i)*100000+Y+j)||[]){if(G.fl[e]&16||e===skip)continue;const p=KW.geo(e*2),w=rdW(e)/2+m;for(let q=0;q<p.length-1;q++){const ax=(p[q][0]-x)*97080,ay=(p[q][1]-y)*110850,bx=(p[q+1][0]-x)*97080,by=(p[q+1][1]-y)*110850,dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0;if(Math.hypot(ax+dx*t,ay+dy*t)<w)return false}}return true};
/* lights you add yourself by pressing a spot on the map, and the ones you take away; kept on the phone */
let SU={add:[],off:[]};
const sigAt=(x,y)=>{const G=KW.G,px=i=>G.N[2*i]/1e6,py=i=>G.N[2*i+1]/1e6,X=Math.floor(x*300),Y=Math.floor(y*300),E=new Set();for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const e of G.gr.get((X+i)*100000+Y+j)||[])E.add(e);
 const C=new Set();for(const e of E)for(const n of[G.a[e],G.b[e]])if(KW.dist(px(n),py(n),x,y)<40)C.add(n);
 const A=[];for(const e of E){if(G.cl[e]<1||G.fl[e]&16)continue;for(const[n,o]of[[G.a[e],0],[G.b[e],1]]){if(!C.has(n))continue;const other=o?G.a[e]:G.b[e];if(C.has(other))continue;if(!(o?(G.fl[e]&1):(G.fl[e]&2)))continue;const p=KW.geo(e*2+(o?1:0)),q=p[Math.min(p.length-1,1)],n0=p[0];let dx=(q[0]-n0[0])*97080,dy=(q[1]-n0[1])*110850;const l=Math.hypot(dx,dy)||1;A.push([n0[0],n0[1],dx/l,dy/l,e])}}
 // not at a junction (a crossing for people on foot, say): one pole for each way along the road
 if(A.length<2){const sn=KW.snap(x,y,80);if(!sn)return[];const p=KW.geo(sn.e*2);let bi=0,bd=1e9;p.forEach((q,i)=>{const d=KW.dist(q[0],q[1],sn.x,sn.y);if(d<bd){bd=d;bi=i}});const q0=p[Math.max(0,bi-1)],q1=p[Math.min(p.length-1,bi+1)];let dx=(q1[0]-q0[0])*97080,dy=(q1[1]-q0[1])*110850;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  A.length=0;if(G.fl[sn.e]&2)A.push([sn.x,sn.y,dx,dy,sn.e]);if(G.fl[sn.e]&1)A.push([sn.x,sn.y,-dx,-dy,sn.e])}
 let cx=0,cy=0,r=0;for(const n of C){cx+=px(n);cy+=py(n)}if(C.size){cx/=C.size;cy/=C.size;for(const n of C)r=Math.max(r,KW.dist(cx,cy,px(n),py(n)))}
 const out=[],ax0=A.length?Math.atan2(A[0][2],A[0][3]):0;for(const[x0,y0,dx,dy,e]of A){const b=Math.atan2(dx,dy),dd=Math.abs(((b-ax0)%Math.PI+Math.PI*1.5)%Math.PI-Math.PI/2),P=sigPole(x0,y0,dx,dy,rdW(e)/2,C.size?Math.max(6,r*.6+6):4,b,dd>Math.PI/4?'B':'A',rdW(e)/2,e);if(P)out.push(P)}return out};
S.sigUser=(add,off)=>{SU={add:add||[],off:off||[]};RD.sigs=null;RD.at=null;if(RD.job)RD.again=1;S.update&&S.update();if(map)map.triggerRepaint()};
S.sigNear=(x,y)=>{let best=1e9;for(const q of RD.sigs||[])best=Math.min(best,KW.dist(q[0],q[1],x,y));return best};
const sigFind=()=>{const G=KW.G;if(!G)return null;const N=G.n,deg=new Uint8Array(N),rb=new Uint8Array(N),main=e=>G.cl[e]>=1&&G.cl[e]<=4&&!(G.fl[e]&4)&&!(G.fl[e]&16);
 const px=i=>G.N[2*i]/1e6,py=i=>G.N[2*i+1]/1e6;
 for(let e=0;e<G.e;e++){const a=G.a[e],b=G.b[e];if(G.cl[e]<1||G.fl[e]&4){rb[a]=rb[b]=2;continue}if(!main(e))continue;deg[a]++;deg[b]++;const d=KW.dist(px(a),py(a),px(b),py(b));if(G.len[e]<90&&(G.fl[e]&3)!==3&&d<G.len[e]*.8){rb[a]=rb[a]||1;rb[b]=rb[b]||1}}
 // a node on a small one-way loop is part of a roundabout: those get no lights
 const OUT=new Map();for(let e=0;e<G.e;e++){const f=G.fl[e]&3;if(f===3||f===0||G.cl[e]<2||G.len[e]>260)continue;const a=f===1?G.a[e]:G.b[e],b=f===1?G.b[e]:G.a[e];if(!OUT.has(a))OUT.set(a,[]);OUT.get(a).push([b,G.len[e],e])}
 const round=es=>{const P=[];for(const e of es)for(const q of KW.geo(e*2))P.push(q);if(P.length<8)return false;let cx=0,cy=0;for(const q of P){cx+=q[0];cy+=q[1]}cx/=P.length;cy/=P.length;const D=P.map(q=>KW.dist(cx,cy,q[0],q[1])),mu=D.reduce((a,v)=>a+v,0)/D.length,sd=Math.sqrt(D.reduce((a,v)=>a+(v-mu)*(v-mu),0)/D.length);return mu>7&&mu<75&&sd<mu*.08};
 /* a one-way loop counts as a roundabout only when it is round: the loops that dual carriageways make at every crossing are long and thin */
 const loop=n=>{const st=[[n,0,0,[n],[]]];let it=0;while(st.length&&it++<600){const[q,d,L,path,es]=st.pop();for(const[m,l,e]of OUT.get(q)||[]){if(m===n&&L+l<550&&round([...es,e]))return true;if(d<12&&L+l<550&&!path.includes(m))st.push([m,d+1,L+l,[...path,m],[...es,e]])}}return false};
 for(let n=0;n<N;n++)if(deg[n]>=3&&!rb[n]&&OUT.has(n)&&loop(n))rb[n]=1;
 // also any short closed ring around a middle (one-way marks are not always in the data): a roundabout
 const ADJ=new Map();for(let e=0;e<G.e;e++){if(G.cl[e]<2||G.len[e]>140)continue;const a=G.a[e],b=G.b[e];if(!ADJ.has(a))ADJ.set(a,[]);if(!ADJ.has(b))ADJ.set(b,[]);ADJ.get(a).push([b,G.len[e],e]);ADJ.get(b).push([a,G.len[e],e])}
 const ring=n=>{const st=[[n,-1,0,[n],[]]];let it=0;while(st.length&&it++<1500){const[q,pr,L,path,es]=st.pop();for(const[m,l,e]of ADJ.get(q)||[]){if(m===pr)continue;if(m===n&&path.length>=3&&L+l<360){if(round([...es,e]))return true;continue}if(path.length<10&&L+l<360&&!path.includes(m))st.push([m,q,L+l,[...path,m],[...es,e]])}}return false};
 for(let n=0;n<N;n++)if(deg[n]>=3&&!rb[n]&&ring(n))rb[n]=1;
 const arms=new Map();for(let e=0;e<G.e;e++){if(!main(e))continue;for(const[n,o]of[[G.a[e],0],[G.b[e],1]])if(deg[n]>=3&&!rb[n]){if(!arms.has(n))arms.set(n,[]);arms.get(n).push([e,o])}}
 // join the nodes of one junction (dual roads cross as 2 to 4 nodes)
 const cl=[],used=new Set(),keys=[...arms.keys()];const grid=new Map();for(const n of keys){const k=Math.floor(px(n)*2000)+','+Math.floor(py(n)*2000);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(n)}
 for(const n of keys){if(used.has(n))continue;const C=[n];used.add(n);for(let i=0;i<C.length;i++){const q=C[i],gx=Math.floor(px(q)*2000),gy=Math.floor(py(q)*2000);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const m of grid.get((gx+dx)+','+(gy+dy))||[])if(!used.has(m)&&KW.dist(px(q),py(q),px(m),py(m))<45){used.add(m);C.push(m)}}cl.push(C)}
 const out=[];for(const C of cl){const inC=new Set(C);let cx=0,cy=0;for(const n of C){cx+=px(n);cy+=py(n)}cx/=C.length;cy/=C.length;let r=0;for(const n of C)r=Math.max(r,KW.dist(cx,cy,px(n),py(n)));
  const A=[],names=new Set();for(const n of C)for(const[e,o]of arms.get(n)){const other=o?G.a[e]:G.b[e];if(inC.has(other))continue;const into=o?(G.fl[e]&1):(G.fl[e]&2);if(!into)continue;const p=KW.geo(e*2+(o?1:0));const q=p[Math.min(p.length-1,1)],n0=p[0];
   let dx=(q[0]-n0[0])*97080,dy=(q[1]-n0[1])*110850;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;A.push([n0[0],n0[1],dx,dy,G.cl[e],e]);names.add(G.nm[e])}
  if(A.length<3)continue;{let mk=9;for(const a of A)mk=Math.min(mk,a[4]);const b0=Math.atan2(A[0][2],A[0][3]);let cross=false;for(const a of A){const d=Math.abs(((Math.atan2(a[2],a[3])-b0)%Math.PI+Math.PI*1.5)%Math.PI-Math.PI/2);if(d>Math.PI/4)cross=true}if(!cross||(mk>3&&names.size<2))continue}const ax0=Math.atan2(A[0][2],A[0][3]);
  for(const[x0,y0,dx,dy,k,ae]of A){const hw=k===2?7.5:k===3?6:5,rw=rdW(ae)/2,b=Math.atan2(dx,dy),dd=Math.abs(((b-ax0)%Math.PI+Math.PI*1.5)%Math.PI-Math.PI/2),ph=dd>Math.PI/4?'B':'A',back=Math.max(10,r+9),rx=-dy,ry=dx;
   const P=sigPole(x0,y0,dx,dy,rw,Math.max(12,Math.min(back+4,r*.6+12)),b,ph,hw,ae);if(P)out.push(P)}}
 const keep=out.filter(q=>!SU.off.some(o=>KW.dist(o.x,o.y,q[0],q[1])<70));for(const a of SU.add)try{keep.push(...sigAt(a.x,a.y))}catch(e){}return keep};
/* Kuwait's own signal look, from street photos: a yellow round pole, a yellow mast arm over the lanes, black heads with big round lamps under deep hoods, one head low on the pole */
const qd=(C,a,b,c,d,n,col)=>{for(const sg of[1,-1]){const o=C.P.length/3;for(const v of[a,b,c,d]){C.P.push(...v);C.N.push(n[0]*sg,n[1]*sg,n[2]*sg);C.C.push(...col)}if(sg>0)C.I.push(o,o+1,o+2,o,o+2,o+3);else C.I.push(o,o+2,o+1,o,o+3,o+2)}};
const obox=(C,x,y,z,u,f,w,h,d,col)=>{const P=(i,j,k)=>[x+u[0]*w*i+f[0]*d*k,y+h*j,z+u[1]*w*i+f[1]*d*k];
 qd(C,P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1),[f[0],0,f[1]],col);qd(C,P(-1,0,-1),P(1,0,-1),P(1,1,-1),P(-1,1,-1),[-f[0],0,-f[1]],col);
 qd(C,P(1,0,-1),P(1,0,1),P(1,1,1),P(1,1,-1),[u[0],0,u[1]],col);qd(C,P(-1,0,-1),P(-1,0,1),P(-1,1,1),P(-1,1,-1),[-u[0],0,-u[1]],col);qd(C,P(-1,1,-1),P(1,1,-1),P(1,1,1),P(-1,1,1),[0,1,0],col);qd(C,P(-1,0,-1),P(1,0,-1),P(1,0,1),P(-1,0,1),[0,-1,0],col)};
const cylY=(C,x,y,z,r,h,col,n=8)=>{for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);qd(C,[x+c0*r,y,z+s0*r],[x+c1*r,y,z+s1*r],[x+c1*r,y+h,z+s1*r],[x+c0*r,y+h,z+s0*r],[(c0+c1)/2,0,(s0+s1)/2],col)}};
/* a bar between two points, square in section */
const bar=(C,A,B,t,col)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz)||1,ux=dx/L,uz=dz/L,sx=-uz*t,sz=ux*t;const p=(Q,a,b)=>[Q[0]+sx*a,Q[1]+t*b,Q[2]+sz*a];
 qd(C,p(A,1,1),p(B,1,1),p(B,-1,1),p(A,-1,1),[0,1,0],col);qd(C,p(A,1,-1),p(B,1,-1),p(B,-1,-1),p(A,-1,-1),[0,-1,0],col);qd(C,p(A,1,1),p(B,1,1),p(B,1,-1),p(A,1,-1),[-uz,0,ux],col);qd(C,p(A,-1,1),p(B,-1,1),p(B,-1,-1),p(A,-1,-1),[uz,0,-ux],col)};
/* a round lamp lens facing f, and its hood */
const lens=(Lb,x,y,z,u,f,r)=>{const n=14;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,o=Lb.P.length/3;Lb.P.push(x,y,z,x+u[0]*Math.cos(a0)*r,y+Math.sin(a0)*r,z+u[1]*Math.cos(a0)*r,x+u[0]*Math.cos(a1)*r,y+Math.sin(a1)*r,z+u[1]*Math.cos(a1)*r);for(let k=0;k<3;k++){Lb.N.push(f[0],0,f[1]);Lb.C.push(1,1,1)}Lb.I.push(o,o+1,o+2,o,o+2,o+1)}};
const hood=(C,x,y,z,u,f,r,dep,col)=>{const n=7;for(let i=0;i<n;i++){const a0=i/n*3.1416,a1=(i+1)/n*3.1416,c0=Math.cos(a0)*r,s0=Math.sin(a0)*r,c1=Math.cos(a1)*r,s1=Math.sin(a1)*r;const P=(c,s,k)=>[x+u[0]*c+f[0]*k,y+s,z+u[1]*c+f[1]*k];qd(C,P(c0,s0,0),P(c1,s1,0),P(c1,s1,dep),P(c0,s0,dep),[0,1,0],col)}};
const YEL=[.86,.66,.08],BLK=[.05,.05,.055];
const sigHead=(C,ph,x,y,z,u,f,sc)=>{const w=.3*sc,h=1.62*sc,r=.2*sc;obox(C,x,y,z,u,f,w,h,.17*sc,BLK);
 for(const[q,yy]of[['r',.82],['y',.5],['g',.18]]){const cy=y+h*yy,cx=x+f[0]*.18*sc,cz=z+f[1]*.18*sc;lens(sigBuf[ph+q],cx,cy,cz,u,f,r);hood(C,cx,cy,cz,u,f,r*1.12,.28*sc,BLK);
  const Hb=sigBuf['h'+ph+q],hx=x+f[0]*.21*sc,hz=z+f[1]*.21*sc;{const R=r*2.8,o=Hb.P.length/3;Hb.U=Hb.U||[];Hb.P.push(hx-u[0]*R,cy-R,hz-u[1]*R,hx+u[0]*R,cy-R,hz+u[1]*R,hx+u[0]*R,cy+R,hz+u[1]*R,hx-u[0]*R,cy+R,hz-u[1]*R);Hb.U.push(0,0,1,0,1,1,0,1);for(let k=0;k<4;k++){Hb.N.push(f[0],0,f[1]);Hb.C.push(1,1,1)}Hb.I.push(o,o+1,o+2,o,o+2,o+3)}}};
const tlight=(grp,s,ax,ay,C)=>{const[x,y,b,ph,hw,lf]=s,X=(mx(x)-ax)/M0,Z=(my(y)-ay)/M0,hh=S.hAt?S.hAt(x,y,null):0;
 // f points back at the cars coming in; side points from the pole out over their lanes
 const f=[Math.sin(b),-Math.cos(b)],side=lf?[-Math.cos(b),-Math.sin(b)]:[Math.cos(b),Math.sin(b)],u=[f[1],-f[0]];
 const H=7.2,off=s[6]||hw+2.6,L=Math.max(3.5,Math.min(9.5,off+.5));
 cylY(C,X,hh,Z,.15,H,YEL);cylY(C,X,hh+H,Z,.17,.12,BLK);
 // the mast arm: a main bar and a thin brace below it
 bar(C,[X,hh+H-.35,Z],[X+side[0]*L,hh+H-.15,Z+side[1]*L],.09,YEL);bar(C,[X,hh+H-1.5,Z],[X+side[0]*L*.55,hh+H-.4,Z+side[1]*L*.55],.05,YEL);
 for(const k of(L>6?[(off-hw*.45)/L,1]:[1])){const tx=X+side[0]*L*k,tz=Z+side[1]*L*k;bar(C,[tx,hh+H-.2,tz],[tx,hh+H-.55,tz],.04,YEL);sigHead(C,ph,tx,hh+H-.55-1.62*1.15,tz,u,f,1.15)}
 // the low head on the pole, at a driver's eye
 sigHead(C,ph,X+f[0]*.22,hh+2.2,Z+f[1]*.22,u,f,1)};
const sigBuf={};
const signMats=[];
const cwRow=/جسر الشيخ جابر|Sheikh Jaber Causeway/;
/* a gantry stands square across its road: take the heading of the nearest big road piece that runs about the same way */
const roadDir=(x,y,h)=>{const G=KW.G;if(!G)return h;const cx=Math.floor(x*300),cy=Math.floor(y*300);let best=h,bs=1e9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=G.gr.get((cx+a)*100000+cy+b);if(!L)continue;for(const i of L){if(G.cl[i]>3)continue;const p=KW.geo(2*i);for(let j=1;j<p.length;j++){const ax=(p[j-1][0]-x)*97080,ay=(p[j-1][1]-y)*110850,dx=(p[j][0]-p[j-1][0])*97080,dy=(p[j][1]-p[j-1][1])*110850,l2=dx*dx+dy*dy;if(l2<1)continue;const t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l2)),d=Math.hypot(ax+dx*t,ay+dy*t);if(d>30)continue;let hd=Math.atan2(dx,dy),df=Math.abs(Math.atan2(Math.sin(hd-h),Math.cos(hd-h)));if(df>Math.PI/2){hd+=Math.PI;df=Math.PI-df}if(df>.7)continue;const sc=d+df*25;if(sc<bs){bs=sc;best=hd}}}}return best};
const gantry=(grp,s,ax,ay,C)=>{let[x,y,h,cl,side,m,xx,b]=s;h=roadDir(x,y,h);if(y>29.405&&x>47.925){const d=Math.cos(h)>0?{a:'الصبية',e:'Subiya'}:{a:'مدينة الكويت',e:'Kuwait City'},sw=L=>L.map(r=>r&&cwRow.test((r.a||'')+' '+(r.e||''))?d:r);m=sw(m);xx=sw(xx);if(xx.length===1&&xx[0]===d)xx=[{a:'مخرج',e:'Exit'}]}const X=(mx(x)-ax)/M0,Z=(my(y)-ay)/M0,fx=Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=Math.sin(h),w=RW[cl][0],hh=S.hAt(x,y,h);const half=w/2+1.4;
 for(const sd of[-1,1])box(C,X+rx*half*sd,hh,Z+rz*half*sd,.32,9.3,.32,-h,[.62,.64,.66]);
 box(C,X+fx*.45,hh+6.4,Z+fz*.45,half,.32,.3,-h,[.62,.64,.66]);box(C,X+fx*.45,hh+8.7,Z+fz*.45,half,.28,.28,-h,[.62,.64,.66]);
 const pan=[[m,0,false],[xx,1,false]];if(b)pan.push([[b],2,true]);const pw=Math.min(8,(2*half-1)/pan.length-.3);
 pan.forEach(([L,k,bl],j)=>{const tex=signTex(L,k===1,side,bl);const mat=new T.MeshBasicMaterial({map:tex,side:T.FrontSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6});mat.color.setScalar(S.night?.85:1);signMats.push(mat);const g=new T.PlaneGeometry(pw,pw*.55);const me=new T.Mesh(g,mat);
  // exit panel sits on the exit side
  let pos=(j-(pan.length-1)/2)*(pw+.3);if(pan.length===2)pos=(k===1?1:-1)*(pw+.3)/2*(side?1:-1);if(bl)pos=(side?-1:1)*(pw+.3);
  me.position.set(X+rx*pos-fx*.3,hh+7.6,Z+rz*pos-fz*.3);me.rotation.y=-h;grp.add(me);
  const back=new T.Mesh(g,new T.MeshStandardMaterial({color:0x8a8d90,side:T.FrontSide,roughness:.6}));back.position.set(X+rx*pos-fx*.18,hh+7.6,Z+rz*pos-fz*.18);back.rotation.y=-h+Math.PI;grp.add(back)})};
/* parked cars along the aisles of the mapped car parks near the view (rows facing the aisle, some spaces empty) */
let pkG=null;const pkCol=[0xf2f2f0,0xf2f2f0,0x1d1f22,0xb8bcc0,0x7d8288,0x8a1c1c,0x1d3d6b,0xe8e4d8,0x2c2c2c,0xd9d6cc];
const inBld=(X,Z)=>{for(const m of tiles.values()){if(!m.box)continue;const x=(X-m.mx)/M0,z=(Z-m.my)/M0;if(x<-300||z<-300||x>2500||z>2500)continue;for(const b of m.box){if(Math.abs(b[0]-x)<b[2]+1.5&&Math.abs(b[1]-z)<b[2]+1.5)return true}}return false};
const parked=(c,ax,ay)=>{const G=KW.G,pk=KW.ix.park.filter(q=>Math.abs(q[0]-c.lng)<.011&&Math.abs(q[1]-c.lat)<.01);if(!pk.length)return null;if(!pkG){const mat=new T.MeshStandardMaterial({roughness:.38,metalness:.45,vertexColors:true});pkG=TS.map(t=>{const g=carShape(t);g.userData.keep=1;const f=carFar(t);f.userData.keep=1;return{g,f,mat}})}
 const ms=[...pkG.map(q=>[q.g,q.mat]),...pkG.map(q=>[q.f,q.mat])].map(q=>{const m=new T.InstancedMesh(q[0],q[1],520);m.count=0;m.userData.keep=1;m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;return m});const o=new T.Object3D(),done=new Set(),PL=[];let n=0;
 for(const q of pk){const cx=Math.floor(q[0]*300),cy=Math.floor(q[1]*300);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=G.gr.get((cx+a)*100000+cy+b);if(!L)continue;for(const i of L){if(done.has(i)||G.cl[i]!==8||G.len[i]<22||(RD.hts&&RD.hts[i]))continue;const p=KW.geo(2*i),mid=p[p.length>>1];if(KW.dist(mid[0],mid[1],q[0],q[1])>110)continue;done.add(i);
  let s=0;for(let j=1;j<p.length;j++){const dx=(p[j][0]-p[j-1][0])*97080,dy=(p[j][1]-p[j-1][1])*110850,l=Math.hypot(dx,dy);if(l<6){s+=l;continue}const ux=dx/l,uy=dy/l;for(let t=4;t<l-4;t+=2.8){const ss=s+t;if(ss<8||ss>G.len[i]-8)continue;for(const sd of[-1,1]){const k=(i*31+Math.round(ss*7)+(sd>0?5:0))>>>0,hr=((k*2654435761)>>>0)/4294967296;if(hr>.74)continue;const x=p[j-1][0]+(ux*t+(-uy)*5.1*sd)/97080,y=p[j-1][1]+(uy*t+ux*5.1*sd)/110850,X=mx(x),Z=my(y);if(inBld(X,Z))continue;if(n>=1500)continue;PL.push([X,Z,Math.PI-(Math.atan2(ux,uy)-sd*Math.PI/2)+(hr-.37)*.08,k%3,pkCol[k%pkCol.length]]);n++;continue;const m=ms[0];
    o.position.set((X-ax)/M0,0,(Z-ay)/M0);o.rotation.set(0,-(Math.atan2(ux,uy)-sd*Math.PI/2)+Math.PI+(hr-.37)*.08,0);o.updateMatrix();m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count,new T.Color(pkCol[k%pkCol.length]));m.count++;n++}}s+=l}}}}
 RD.parked=n;ms.PL=PL;return ms};
let LOD=null;const lodCars=()=>{const X=ox,Z=oy;if(LOD&&!LOD.dirty&&Math.hypot((X-LOD.x)/M0,(Z-LOD.z)/M0)<45)return;if(!LOD)LOD={dirty:1};LOD.x=X;LOD.z=Z;LOD.dirty=0;const o=new T.Object3D(),k=new T.Color(),fill=(ms,PL,ax,ay,R0)=>{if(!ms||!PL)return;ms.forEach(m=>m.count=0);for(const[x,z,r,t,c]of PL){const near=Math.hypot((x-X)/M0,(z-Z)/M0)<R0,m=ms[t+(near?0:ms.length/2)];if(!m||m.count>=m.instanceMatrix.count)continue;o.position.set((x-ax)/M0,0,(z-ay)/M0);o.rotation.set(0,r,0);o.updateMatrix();m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count,k.set(c));m.count++}ms.forEach(m=>{m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})};
 if(RD.g&&RD.g.userData.pk)fill(RD.g.userData.pk,RD.g.userData.pk.PL,RD.g.mx,RD.g.my,110);if(KC&&KC.PL)fill(KC,KC.PL,KC[0].mx,KC[0].my,120)};
/* build every road piece within about 1.2 km of the view, joined at the junctions */
const rdBuild=function*(c){const G=KW.G,R=qual>1?950:1250,ax=mx(c.lng),ay=my(c.lat),cx=Math.floor(c.lng*300),cy=Math.floor(c.lat*300),rc=4,seen=new Set();
 for(let a=-rc;a<=rc;a++)for(let b=-rc;b<=rc;b++){const L=G.gr.get((cx+a)*100000+cy+b);if(L)for(const i of L)seen.add(i)}
 let WB=gV();const Ws=[WB],wn=new Map();const Bs=[gV()],C={P:[],N:[],C:[],I:[]},Cs=[C],nodes=new Map(),grp=new T.Group();let B=Bs[0];const cc=()=>{let q=Cs[Cs.length-1];if(q.P.length>180000){q={P:[],N:[],C:[],I:[]};Cs.push(q)}return q};const nb=()=>{if(B.n>60000){B=gV();Bs.push(B)}};
 let yc=0;for(const i of seen){if((++yc&95)===0)yield 0;if(G.cl[i]===7)continue;const lng=G.len[i]>2*R;if(!lng){const a=G.a[i],b=G.b[i];if(KW.dist(G.N[2*a]/1e6,G.N[2*a+1]/1e6,c.lng,c.lat)>R&&KW.dist(G.N[2*b]/1e6,G.N[2*b+1]/1e6,c.lng,c.lat)>R)continue}let p=KW.geo(2*i),s0=0;const jn=RD.join&&RD.join[i];if(jn)for(const[e,x,y]of jn){if(e){p=p.concat([[x,y]])}else{s0=-KW.dist(x,y,p[0][0],p[0][1]);p=[[x,y]].concat(p)}}const w=rdW(i),ow=(G.fl[i]&3)!==3,lnk=G.fl[i]&4,cl=G.cl[i];const tall=RD.hts&&RD.hts[i];
  let ln=0,k=1;if(cl<=4||lnk){ln=ow?Math.max(1,Math.round((w-1.1)/3.6)):2;k=ow&&cl<=2&&!lnk?1:0}else if(cl<=6&&!ow){ln=2;k=0}else{ln=0;k=0}
  if(!ow&&ln===2&&cl<=4)ln=2;
  const step=tall?8:1e9,pts=[];let s=s0;for(let j=0;j<p.length;j++){if(j>0){const l=Math.hypot((p[j][0]-p[j-1][0])*97080,(p[j][1]-p[j-1][1])*110850);const n=Math.ceil(l/step);for(let q=1;q<n;q++){const f=q/n,ss=s+l*f;pts.push([p[j-1][0]+(p[j][0]-p[j-1][0])*f,p[j-1][1]+(p[j][1]-p[j-1][1])*f,hOf(i,ss),ss])}s+=l}pts.push([p[j][0],p[j][1],hOf(i,s),s])}
  const lift=(8-cl)*.012+(lnk?.04:0);for(const q of pts)q[2]+=lift;if(lng){let f=-1,t=-1;const lim=RD.cw&&RD.cw.has(i)?R*4:R*1.2;for(let j=0;j<pts.length;j++)if(KW.dist(pts[j][0],pts[j][1],c.lng,c.lat)<lim){if(f<0)f=j;t=j}if(f<0)continue;pts.splice(t+1);pts.splice(0,f);if(pts.length<2)continue}
  const sw=tall||qual>2?0:swOf(cl,lnk);if(sw&&KW.dist(p[0][0],p[0][1],c.lng,c.lat)<R*.8){if(WB.n>60000){WB=gV();Ws.push(WB)}const rn=ribN;addRibbon(WB,pts.map(q=>[q[0],q[1],-.03,q[3]]),w+2*sw,sw,cl<5?1:0,ax,ay);ribN=rn;for(const e of[G.a[i],G.b[i]])wn.set(e,Math.max(wn.get(e)||0,w/2+sw-.4))}
  nb();addRibbon(B,pts,w,ln,k,ax,ay);
  for(const[e,q]of[[G.a[i],pts[0]],[G.b[i],pts[pts.length-1]]]){const o=nodes.get(e);if(!o)nodes.set(e,{x:q[0],y:q[1],h:q[2],r:w/2,n:1});else{o.r=Math.max(o.r,w/2);o.h=Math.min(o.h,q[2]);o.n++}}
  // bridge sides, walls and piers
  if(tall){const cw=RD.cw&&RD.cw.has(i),dep=cw?3.2:1.1,sCol=cw?[.66,.65,.61]:DARK,wCol=cw?[.6,.63,.66]:CONC,pStep=cw?60:30;let lastP=-1e9;for(let j=1;j<pts.length;j++){const A=pts[j-1],Bq=pts[j];if(A[2]<.7&&Bq[2]<.7)continue;const X0=(mx(A[0])-ax)/M0,Z0=(my(A[1])-ay)/M0,X1=(mx(Bq[0])-ax)/M0,Z1=(my(Bq[1])-ay)/M0,dx=X1-X0,dz=Z1-Z0,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;
   for(const sd of[-1,1]){const o=w/2*sd,ex0=X0+nx*o,ez0=Z0+nz*o,ex1=X1+nx*o,ez1=Z1+nz*o;const nrm=[nx*sd,0,nz*sd];
    quad(cc(),[ex0,A[2]-dep,ez0],[ex1,Bq[2]-dep,ez1],[ex1,Bq[2]+.05,ez1],[ex0,A[2]+.05,ez0],nrm,sCol);
    quad(cc(),[ex0,A[2],ez0],[ex1,Bq[2],ez1],[ex1,Bq[2]+.95,ez1],[ex0,A[2]+.95,ez0],nrm,wCol);
    const ix0=ex0-nx*.35*sd,iz0=ez0-nz*.35*sd,ix1=ex1-nx*.35*sd,iz1=ez1-nz*.35*sd;quad(cc(),[ix0,A[2],iz0],[ix1,Bq[2],iz1],[ix1,Bq[2]+.95,iz1],[ix0,A[2]+.95,iz0],[-nx*sd,0,-nz*sd],wCol);
    quad(cc(),[ex0,A[2]+.95,ez0],[ex1,Bq[2]+.95,ez1],[ix1,Bq[2]+.95,iz1],[ix0,A[2]+.95,iz0],[0,1,0],wCol)}
   quad(cc(),[X0+nx*w/2,A[2]-dep,Z0+nz*w/2],[X1+nx*w/2,Bq[2]-dep,Z1+nz*w/2],[X1-nx*w/2,Bq[2]-dep,Z1-nz*w/2],[X0-nx*w/2,A[2]-dep,Z0-nz*w/2],[0,-1,0],sCol);
   if(cw&&A[3]-lastP>pStep&&A[2]>4.5){lastP=A[3];const rot=Math.atan2(dz,dx)+Math.PI/2;box(cc(),X0,-1,Z0,1.05,A[2]-dep-1.4+1,1.05,rot+.785,[.8,.79,.75]);box(cc(),X0,A[2]-dep-1.6,Z0,1.6,1.6,w*.36,rot,[.8,.79,.75])}
   else if(!cw&&A[3]-lastP>30&&A[2]>3.2){lastP=A[3];const rot=Math.atan2(dz,dx)+Math.PI/2,cols=w>11?2:1;for(let q=0;q<cols;q++){const o=cols>1?(q?1:-1)*w*.24:0;box(cc(),X0+nx*o,0,Z0+nz*o,.55,A[2]-1.9,.55,rot,CONC)}box(cc(),X0,A[2]-2,Z0,.7,.9,w*.44,rot,CONC)}}}}
 for(const[e,o]of nodes){if((++yc&511)===0)yield 0;if(o.n<2)continue;const wr=wn.get(e);if(wr&&o.h<.6&&wr>o.r)disc(WB,(mx(o.x)-ax)/M0,(my(o.y)-ay)/M0,-.02,wr);nb();disc(B,(mx(o.x)-ax)/M0,(my(o.y)-ay)/M0,o.h-.02,o.r*1.02)}
 if(KW.ix&&KW.ix.park){const P=parked(c,ax,ay);if(P&&P.length){grp.add(...P);grp.userData.pk=P}}
 const sg=new T.Group(),GS={P:[],N:[],C:[],I:[]};sg.mx=ax;sg.my=ay;if(RD.signs)for(const s of RD.signs){if(Math.abs(s[0]-c.lng)>.011||Math.abs(s[1]-c.lat)>.01)continue;gantry(sg,s,ax,ay,GS)}if(GS.P.length)sg.add(mesh(GS,concM));grp.userData.sg=sg;
 try{if(!RD.sigs&&KW.G)RD.sigs=sigFind();if(RD.sigs){for(const k in sigLamp){sigBuf[k]={P:[],N:[],C:[],I:[]};sigBuf['h'+k]={P:[],N:[],C:[],I:[],U:[]}}let ns=0;for(const s of RD.sigs){if(Math.abs(s[0]-c.lng)>.009||Math.abs(s[1]-c.lat)>.008)continue;tlight(grp,s,ax,ay,cc());ns++}if(ns)for(const k in sigBuf)if(sigBuf[k].P.length){const m=mesh(sigBuf[k],k[0]==='h'?sigHalo[k.slice(1)]:sigLamp[k]);if(k[0]==='h')m.renderOrder=3;m.castShadow=false;m.userData.keep=1;grp.add(m)}RD.nsig=ns}}catch(e){console.error('signals',e)}
 for(const b of Ws)if(b.n){const m=mesh(b,walkM);m.renderOrder=.6;m.castShadow=false;grp.add(m)}
 RD.tri=0;for(const b of Bs){if(!b.n)continue;const road=mesh(b,roadMat);road.renderOrder=1;grp.add(road);RD.tri+=b.I.length/3}for(const c2 of Cs)if(c2.P.length){grp.add(mesh(c2,concM));RD.tri+=c2.I.length/3}RD.ne=seen.size;
 grp.mx=ax;grp.my=ay;return grp};
/* Sheikh Jaber Causeway: the data marks it as a bridge but gave it height only where it crosses other roads, so it lay on the ground.
   The real one is a viaduct on piers over Kuwait Bay; raise every causeway piece to deck height and ramp down only where it meets roads on land. */
const cwy=()=>{const G=KW.G,H=RD.hts,R=RD.ramp||170,nm=new Set();G.names.forEach((n,i)=>{if(/جسر الشيخ جابر/.test(n))nm.add(i)});const on=new Set();for(let i=0;i<G.cl.length;i++)if(nm.has(G.nm[i])&&(G.fl[i]&16))on.add(i);
 const land=new Set();for(let i=0;i<G.cl.length;i++){if(on.has(i))continue;land.add(G.a[i]);land.add(G.b[i])}
 for(const i of on){const L=G.len[i],a0=land.has(G.a[i])?Math.min(R*1.3,L*.45):-1,b0=land.has(G.b[i])?Math.max(L-R*1.3,L*.55):L+1;(H[i]=H[i]||[]).push([a0,b0,11])}
 /* main (cable-stayed) bridge: 340 m starting 4,425 m north of Bay Island South, deck 23 m over high water; gentle climb either side */
 const MB={133193:[4425,4765],133192:[G.len[133192]-4765,G.len[133192]-4425]};for(const i in MB){if(!on.has(+i))continue;const[a,b]=MB[i];H[i].push([a-420,b+420,15],[a-200,b+200,19],[a,b,24])}RD.cw=on;furnAt=null};
/* a raised deck whose road data stops at the end of the bridge would end in mid-air: carry its height on into the road that continues it, so it slopes back down to the ground */
const cliffs=()=>{const G=KW.G,H=RD.hts,R=RD.ramp||170;if(!G||!H)return 0;const adj=new Map();for(let i=0;i<G.cl.length;i++)for(const n of[G.a[i],G.b[i]]){let a=adj.get(n);if(!a)adj.set(n,a=[]);a.push(i)}
 const endH=(e,n)=>hOf(e,G.a[e]===n?0:G.len[e]),dir=(e,n)=>{const p=KW.geo(2*e),q=G.a[e]===n?[p[0],p[1]]:[p[p.length-1],p[p.length-2]];if(!q[1])return[0,0];const dx=(q[1][0]-q[0][0])*.871,dy=q[1][1]-q[0][1],l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]};let fixed=0;
 for(let pass=0;pass<8;pass++){let did=0;for(const k of Object.keys(H)){const e=+k;for(const n of[G.a[e],G.b[e]]){const h=endH(e,n);if(h<1.5)continue;const nb=(adj.get(n)||[]).filter(x=>x!==e);if(!nb.length)continue;if(Math.max(...nb.map(x=>endH(x,n)))>=h-1.5)continue;
  const d0=dir(e,n);let best=-2,bx=-1,go=[];for(const x of nb){const d=dir(x,n),c=-(d0[0]*d[0]+d0[1]*d[1]);if(c>.9)go.push(x);if(c>best){best=c;bx=x}}if(!go.includes(bx))go.push(bx);
  for(const x of go){const s=G.a[x]===n?0:G.len[x];(H[x]=H[x]||[]).push([s,s,h]);did++}}}fixed+=did;if(!did)break}return fixed};
const rd3=(c,z)=>{const G=KW.G;if(!G)return;if(!RD.req){RD.req=1;Promise.all([KW.gz('hts'),KW.gz('signs')].map(p=>p.then(b=>JSON.parse(new TextDecoder().decode(b))).catch(()=>null))).then(([h,s])=>{if(h){RD.hts=h.p;RD.ramp=h.ramp;RD.join=h.j||null;try{cwy()}catch(e){console.error('causeway',e)}try{RD.cliffs=cliffs()}catch(e){console.error('cliffs',e)}}RD.signs=s;RD.at=null;if(RD.job)RD.again=1;S.update()})}
 const on=z>=14.6&&S.roads3d!==false;if(!on){if(RD.g)RD.g.visible=false;return}
 if(RD.g&&RD.at&&KW.dist(RD.at[0],RD.at[1],c.lng,c.lat)<420){RD.g.visible=true;return}
 if(RD.job)return;RD.at=[c.lng,c.lat];const t0=performance.now();RD.job=rdBuild(c);let spent=0;const step=()=>{const t1=performance.now();let r;do{r=RD.job.next()}while(!r.done&&performance.now()-t1<7);spent+=performance.now()-t1;if(!r.done){setTimeout(step,12);return}RD.job=null;swap(r.value,spent)};step()};
const swap=(g,spent)=>{if(RD.rt&&RD.rt.parent)RD.rt.parent.remove(RD.rt);if(RD.ar&&RD.ar.parent)RD.ar.parent.remove(RD.ar);if(RD.g){sc.remove(RD.g);RD.g.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();if(o.isInstancedMesh&&o.userData.keep&&o.dispose)o.dispose();if(o.material&&o.material!==roadMat&&o.material!==walkM&&o.material!==concM&&!o.userData.keep){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}signMats.length=0;if(RD.sg){S.sc2.remove(RD.sg);RD.sg.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==concM){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}RD.sg=g.userData.sg||null;if(RD.sg){S.sc2.add(RD.sg);RD.sg.traverse(o=>{if(o.material&&o.material.map)signMats.push(o.material)})}g.traverse(o=>{if(o.material&&o.material.map)signMats.push(o.material)});RD.g=g;if(LOD)LOD.dirty=1;sc.add(g);RD.ms=Math.round(spent);rtBuild();if(RD.again){RD.again=0;RD.at=null;setTimeout(()=>S.update(),0)}if(RD.arIn)S.arrow3d(RD.arIn);map.triggerRepaint()};
S.sigInfo=(x,y)=>({all:RD.sigs?RD.sigs.length:-1,here:RD.nsig||0,near:x&&RD.sigs?RD.sigs.map(q=>[q[0],q[1],Math.hypot((q[0]-x)*97080,(q[1]-y)*110850)|0]).sort((a,b)=>a[2]-b[2]).slice(0,8):0});S.roadStats=()=>({ms:RD.ms,bridges:RD.hts?Object.keys(RD.hts).length:0,signs:RD.signs?RD.signs.length:0,built:!!RD.g});
/* the route and the next turn arrow drawn on the 3D road, at the road's own height */
const rtMat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-40,uniforms:{col:{value:new T.Color(0x2f8cff)},prog:{value:0},t:{value:0}},
 vertexShader:'attribute vec2 ru;varying vec2 vU;void main(){vU=ru;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 col;uniform float prog,t;varying vec2 vU;void main(){if(vU.y<prog)discard;float a=abs(vU.x);float core=smoothstep(.55,.42,a),glow=(1.-smoothstep(.2,1.,a))*.55;float pulse=.85+.15*sin(vU.y*.12-t*4.);vec3 c=mix(col*1.6,col,smoothstep(0.,.5,a));gl_FragColor=vec4(c*pulse,max(core*.92,glow));}'});
const arMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-10,toneMapped:false});
const strip=(pts,w,ax,ay)=>{const P=[],U=[],I=[];const n=pts.length;for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);let tx=(mx(pts[b][0])-mx(pts[a][0]))/M0,tz=(my(pts[b][1])-my(pts[a][1]))/M0;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const X=(mx(pts[i][0])-ax)/M0,Z=(my(pts[i][1])-ay)/M0,y=pts[i][2]+.16;P.push(X+tz*w/2,y,Z-tx*w/2,X-tz*w/2,y,Z+tx*w/2);U.push(-1,pts[i][3],1,pts[i][3]);if(i>0){const o=2*i;I.push(o-2,o-1,o,o-1,o+1,o)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('ru',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g};
/* stretches of a route that run on a raised road, as [from,to] metres */
S.raised=(r,s0,s1)=>{const o=[];if(!RD.rt||!RD.hts||!RD.at)return o;s0=Math.max(0,s0);s1=Math.min(r.len,s1);let a=null;for(let s=s0;s<=s1+8;s+=8){const q=s<=s1?KW.at(r,s):null,c=RD.at,up=q&&Math.abs(q.x-c[0])<.0155&&Math.abs(q.y-c[1])<.0135&&hOf(q.e,onEdge(q.e,q.x,q.y)[0])>.5;if(up&&a===null)a=s;if(!up&&a!==null){o.push([Math.max(0,a-6),s-2]);a=null}}return o};
const rtBuild=()=>{const r=RD.route;if(RD.rt){if(RD.rt.parent)RD.rt.parent.remove(RD.rt);RD.rt.traverse(o=>{if(o.geometry)o.geometry.dispose()});RD.rt=null}if(!r||!RD.g||!RD.at)return;const c=RD.at,ax=RD.g.mx,ay=RD.g.my,pts=[];let lastE=-1,cum=0;
 for(let i=0;i<r.pts.length;i++){const p=r.pts[i];const s0=r.cum[i];if(i>0){const q=r.pts[i-1],l=r.cum[i]-r.cum[i-1],n=Math.ceil(l/6);for(let k=1;k<=n;k++){const f=k/n,x=q[0]+(p[0]-q[0])*f,y=q[1]+(p[1]-q[1])*f;if(Math.abs(x-c[0])>.016||Math.abs(y-c[1])>.014){if(pts.length&&pts[pts.length-1]!==null)pts.push(null);continue}const e=r.ei[i]>>1;const[s]=onEdge(e,x,y);pts.push([x,y,hOf(e,s)+(8-KW.G.cl[e])*.012,r.cum[i-1]+l*f])}}}
 const segs=[];let cur=[];for(const p of pts){if(!p){if(cur.length>1)segs.push(cur);cur=[];continue}cur.push(p)}if(cur.length>1)segs.push(cur);if(!segs.length)return;
 const grp=new T.Group();for(const sg of segs){const m=new T.Mesh(strip(sg,5.2,ax,ay),rtMat);m.renderOrder=3;grp.add(m)}RD.rt=grp;RD.g.add(grp)};
S.route3d=(r,col)=>{RD.route=r||null;if(col)rtMat.uniforms.col.value.set(col);rtBuild();map.triggerRepaint()};
S.routeProg=s=>{rtMat.uniforms.prog.value=s||0;rtMat.uniforms.t.value=performance.now()/1000};
S.arrow3d=a=>{RD.arIn=a;if(RD.ar){RD.ar.parent&&RD.ar.parent.remove(RD.ar);if(RD.ar.geometry)RD.ar.geometry.dispose();RD.ar=null}if(!a||!RD.g){return}const ax=RD.g.mx,ay=RD.g.my,P=[],I=[];
 const pts=a.pts.map(p=>{const hh=S.hAt(p[0],p[1],null,a.e);return[(mx(p[0])-ax)/M0,hh+.42,(my(p[1])-ay)/M0]});const n=pts.length;
 for(let i=0;i<n;i++){const A=pts[Math.max(0,i-1)],B=pts[Math.min(n-1,i+1)];let tx=B[0]-A[0],tz=B[2]-A[2];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;P.push(pts[i][0]+tz*.9,pts[i][1],pts[i][2]-tx*.9,pts[i][0]-tz*.9,pts[i][1],pts[i][2]+tx*.9);if(i>0){const o=2*i;I.push(o-2,o-1,o,o-1,o+1,o)}}
 const e=pts[n-1],f=pts[Math.max(0,n-3)];let dx=e[0]-f[0],dz=e[2]-f[2];const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;const o=P.length/3;P.push(e[0]+dx*7,e[1],e[2]+dz*7,e[0]+dz*4.2,e[1],e[2]-dx*4.2,e[0]-dz*4.2,e[1],e[2]+dx*4.2);I.push(o,o+1,o+2);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const m=new T.Mesh(g,arMat);arMat.side=T.DoubleSide;m.renderOrder=4;RD.ar=m;RD.g.add(m);map.triggerRepaint()};
S.busy3d=v=>{if(RD.bu)RD.bu.value=v||0};
/* the sky: one soft dome drawn behind the buildings, pale overhead, dusty white at the horizon, thin high cloud and a glow toward the sun;
   its lower edge fades over the far ground so the map never ends in a hard line */
const hx=h=>new T.Vector3(((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255);
let skyQ=null;const skyS=new T.Scene(),skyC=new T.OrthographicCamera(-1,1,1,-1,0,1);
const skyMk=()=>{const m=new T.ShaderMaterial({uniforms:{hy:{value:2},tp:{value:hx(0x5d97cb)},hz:{value:hx(0xdce5e8)},sp:{value:new T.Vector3(0,0,-1)},asp:{value:1},br:{value:0},nt:{value:0},cl:{value:.4}},
 vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'varying vec2 q;uniform float hy,asp,br,nt,cl;uniform vec3 tp,hz,sp;'+
 'float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
 'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}'+
 'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}'+
 'void main(){float v=q.y-hy;if(v<-.3)discard;float up=max(v,0.);'+
 'vec3 c=mix(hz,tp,1.-exp(-up*2.6));'+
 'vec2 cp=vec2(q.x*asp*.9+br,1.4/(up+.2));float k=smoothstep(.55,.85,fbm(cp*vec2(1.3,.7)))*cl*smoothstep(.02,.3,up);'+
 'c=mix(c,mix(vec3(1.),hz,.3),k);'+
 'if(sp.z>0.){vec2 d=q-sp.xy;d.x*=asp;float g=exp(-length(d)*3.);c+=vec3(1.,.94,.82)*g*.3*(1.-nt);}'+
 'gl_FragColor=vec4(c,smoothstep(-.3,.0,v)*(v<0.?.94:1.));}',
 depthTest:false,depthWrite:false,transparent:true});skyQ=new T.Mesh(new T.PlaneGeometry(2,2),m);skyQ.frustumCulled=false;skyS.add(skyQ)};
const skyStep=(cv,ex,ey,ez)=>{if(!skyQ)skyMk();const u=skyQ.material.uniforms,b=map.getBearing()*Math.PI/180,fx=Math.sin(b),fz=-Math.cos(b);
 v4.set(ex+fx*1e5,ey,ez+fz*1e5,1).applyMatrix4(m4);u.hy.value=v4.w>0?v4.y/v4.w:2;if(u.hy.value>1.2)return;
 const s=S.sun;v4.set(ex+s.x*1e5,ey+s.y*1e5,ez+s.z*1e5,1).applyMatrix4(m4);u.sp.value.set(v4.x/v4.w,v4.y/v4.w,v4.w>0&&!S.night?1:-1);
 u.asp.value=cv.width/cv.height;u.br.value=b*1.4;
 const n=S.night,lo=S.low||0,dz=U.fogD.value<2000;u.nt.value=n?1:0;u.cl.value=n?.12:dz?0:.75;
 const mixv=(p,q)=>hx(p).lerp(hx(q),lo);u.tp.value.copy(n?hx(0x0b1626):dz?hx(0xbfa47e):mixv(0x5d97cb,0x7d95ba));u.hz.value.copy(n?hx(0x22344a):dz?hx(0xc9a271):mixv(0xdce5e8,0xf0c9a0));
 ren.render(skyS,skyC)};


/* ---- the sea: real water polygons from the map data, with moving ripples, the sky mirrored in them, sun glitter, turquoise shallows and foam along the shore ---- */
const SEA={g:null,at:null,sig:'',t:0};
const seaV='varying vec3 vw;varying vec3 vv;void main(){vec4 q=modelMatrix*vec4(position,1.);vw=q.xyz;vec4 p=viewMatrix*q;vv=-p.xyz;';
const seaU={t:{value:0},of:{value:new T.Vector2()},sun:{value:new T.Vector3(0,1,0)},tp:{value:new T.Vector3(.4,.6,.8)},hz:{value:new T.Vector3(.8,.85,.9)},nt:{value:0},lo:{value:0},fd:{value:6000}};
const seaF=`uniform float t,nt,lo,fd;uniform vec2 of;uniform vec3 sun,tp,hz;varying vec3 vw;varying vec3 vv;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec2 wv(vec2 p,vec2 d,float L,float a,float s,float px){float k=6.2832/L,f=1.-smoothstep(.18,.5,px/L);return d*a*cos(dot(p,d)*k+t*s)*f;}
vec3 seaN(vec2 p,float px){vec2 q=p+vec2(vn(p*.05),vn(p*.05+9.))*9.,g=wv(q,vec2(.8,.6),31.,.030,.9,px)+wv(q,vec2(-.35,.94),17.,.034,1.3,px)+wv(q,vec2(.97,-.24),9.3,.040,1.8,px)+wv(q,vec2(.2,-.98),4.7,.045,2.5,px)+wv(q,vec2(-.77,-.64),2.3,.045,3.6,px)+wv(q,vec2(.55,.83),1.2,.04,5.,px);return normalize(vec3(-g.x,1.,-g.y));}
vec3 fogs(vec3 c,float d){return mix(c,hz,1.-exp(-pow(d/fd,1.6)));}
`;
const seaM=new T.ShaderMaterial({uniforms:seaU,depthWrite:false,side:T.DoubleSide,vertexShader:seaV+'gl_Position=projectionMatrix*p;}',fragmentShader:seaF+`void main(){float d=length(vv);vec3 V=vv/d;vec2 p=vw.xz+of;float px=max(fwidth(p.x),fwidth(p.y));vec3 N=seaN(p,px);float nv=max(dot(N,V),.03),F=.03+.97*pow(1.-nv,5.);F=min(F,.72);
 vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sky=mix(hz,tp,smoothstep(0.,.55,R.y));
 float pt=vn(p*.0045+t*.004)*.6+vn(p*.017)*.4;vec3 deep=mix(vec3(.035,.24,.33),vec3(.06,.36,.43),pt);deep=mix(deep,vec3(.012,.045,.075),nt);deep=mix(deep,deep*vec3(1.1,.86,.8),lo);
 vec3 c=mix(deep,sky,F);float sp=max(dot(R,sun),0.);c+=mix(vec3(1.,.95,.85),vec3(1.,.72,.42),lo)*(pow(sp,420.)*1.5+pow(sp,60.)*.16)*(1.-nt*.75);
 float cr=smoothstep(.74,.9,vn(p*.11+vec2(t*.05,0.))*(.6+.4*vn(p*.5)))*(1.-smoothstep(.4,1.4,px));c+=cr*.10*(1.-nt);
 gl_FragColor=vec4(fogs(c,d),1.);}`});
/* shallows and foam, drawn as a band from the shore into the water: k = 0 at the shore, 1 at the outer edge */
const shoM=new T.ShaderMaterial({uniforms:seaU,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'attribute vec2 k;varying vec2 vk;'+seaV+'vk=k;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 vk;'+seaF+`void main(){float d=length(vv);vec2 p=vw.xz+of;float px=max(fwidth(p.x),fwidth(p.y)),x=vk.x*34.;
 vec3 sh=mix(mix(vec3(.55,.74,.66),vec3(.10,.50,.55),smoothstep(0.,.55,vk.x)),vec3(.03,.09,.12),nt);float a=(1.-vk.x)*(1.-vk.x)*.8;
 float n=vn(p*.35)*.6+vn(p*1.3)*.4,w1=3.+2.2*sin(t*.55+vn(p*.03)*7.),w2=w1+6.5;float f=smoothstep(1.1,0.,abs(x-w1)-n*.9)*smoothstep(.25,.6,n+.12)+smoothstep(.8,0.,abs(x-w2)-n*.5)*smoothstep(.4,.7,n)*.6+smoothstep(1.4,.2,x)*.5;f*=1.-smoothstep(1.2,5.,px);
 vec3 c=mix(sh,mix(vec3(.96,.98,.98),vec3(.24,.29,.34),nt),clamp(f,0.,1.));gl_FragColor=vec4(fogs(c,d),max(a,clamp(f,0.,1.)*.85)*smoothstep(1.,.85,vk.x));}`});
/* boats: white motor yachts at the quays, wooden dhows out on the bay */
const boatG=()=>{const W=[.93,.94,.95],G=[.08,.12,.16],B=[.16,.25,.38],hull=(L,w,h,c)=>{const g=new T.BufferGeometry(),P=[],S=[[-L/2,w*.42],[-L*.1,w/2],[L*.25,w*.4],[L/2,.05]];const q=(a,b,c2,d)=>P.push(...a,...b,...c2,...a,...c2,...d);for(let i=0;i<3;i++)for(const s of[1,-1]){const[a,p]=S[i],[b,r]=S[i+1];q([p*s*.7,0,a],[r*s*.7,0,b],[r*s,h+(i===2?.5:0),b],[p*s,h,a])}for(let i=0;i<3;i++){const[a,p]=S[i],[b,r]=S[i+1];q([-p,h,a],[p,h,a],[r,h+(i===2?.5:0),b],[-r,h+(i===2?.5:0),b])}q([-S[0][1]*.7,0,-L/2],[S[0][1]*.7,0,-L/2],[S[0][1],h,-L/2],[-S[0][1],h,-L/2]);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();const n=P.length/3,C3=new Float32Array(n*3);for(let i=0;i<n;i++)C3.set(c,i*3);g.setAttribute('color',new T.BufferAttribute(C3,3));return g};
 return[mergeG([hull(11,3.3,1.3,W),vbox(2.3,1,3.6,0,1.8,-.6,W),vbox(2.34,.45,3,0,1.95,-.3,G),vbox(1.9,.12,3.4,0,3.1,-1.2,W),vbox(.08,.9,.08,.8,2.7,-2.4,W),vbox(.08,.9,.08,-.8,2.7,-2.4,W)]),mergeG([hull(19,5.4,2,[.42,.27,.15]),vbox(3.2,2,4.2,0,2.9,-6.4,[.55,.38,.22]),vbox(3.6,.2,4.8,0,4,-6.4,[.8,.76,.68]),vbox(.3,11,.3,0,7,1,[.38,.25,.14]),vbox(.2,.2,13,0,10.5,0,[.38,.25,.14]),vbox(5.5,.25,19.2,0,1.75,0,B)])]};
const seaStep=z=>{const on=z>=12.6;if(!on){if(SEA.g)SEA.g.visible=false;return}const now=performance.now();seaU.t.value=now/1000%3600;
 if(!SEA.on){SEA.on=1;SEA.dirty=1;map.on('sourcedata',e=>{if(e.sourceId==='v'&&e.tile)SEA.dirty=1})}
 {const c=map.getCenter(),far=!SEA.at||KW.dist(SEA.at[0],SEA.at[1],c.lng,c.lat)>700||(SEA.z<14.6)!==(z<14.6);if((SEA.dirty||far)&&now-SEA.t>(carOn?2500:700)){SEA.t=now;SEA.dirty=0;SEA.at=[c.lng,c.lat];SEA.z=z;const t0=performance.now();try{seaMk(z)}catch(e){if(!SEA.err)console.warn('sea',e);SEA.err=1}SEA.ms=(SEA.ms||[]).slice(-30).concat(Math.round(performance.now()-t0))}}
 const g=SEA.g;if(!g)return;g.visible=true;g.position.set((g.mx-ox)/M0,0,(g.my-oy)/M0);seaU.of.value.set((ox/M0)%4000,(oy/M0)%4000);seaU.sun.value.copy(S.sun);seaU.nt.value=S.night?1:0;seaU.lo.value=S.low||0;seaU.fd.value=U.fogD.value*1.4;{const n=S.night,lo=S.low||0,dz=U.fogD.value<2000;seaU.tp.value.copy(n?hx(0x0b1626):dz?hx(0xbfa47e):hx(0x5d97cb).lerp(hx(0x7d95ba),lo));seaU.hz.value.copy(n?hx(0x1b2a3d):dz?hx(0xc9a271):hx(0xc9d9e2).lerp(hx(0xf0c9a0),lo))}
 for(const b of g.boats||[]){b.position.y=-.9+Math.sin(now/1100)*.12}};
const seaMk=z=>{if(!map.getSource('v'))return;const c=map.getCenter(),F=map.querySourceFeatures('v',{sourceLayer:'water'});if(!F.length&&!SEA.g)return;
 const ax=mx(c.lng),ay=my(c.lat);let sig=F.length+(z>14.6?'n':'f')+(z>14.6?Math.round(ax/M0/700)+','+Math.round(ay/M0/700):'');for(const f of F){const q=f.geometry.coordinates;const a=(f.geometry.type==='Polygon'?q[0]:q[0]&&q[0][0])||[];if(a[0])sig+='|'+a.length+a[0][0].toFixed(4)+a[0][1].toFixed(4)}if(sig===SEA.sig)return;SEA.sig=sig;
 const WP=[],P=[],I=[],SP=[],SK=[],SI=[],Q=[],lim=9000;
 for(const f of F){if(f.geometry.type!=='Polygon'&&f.geometry.type!=='MultiPolygon')continue;const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
  for(const rs of polys){const R=rs.map(r=>{const o=r.map(p=>new T.Vector2((mx(p[0])-ax)/M0,(my(p[1])-ay)/M0));if(o.length>1&&o[0].distanceTo(o[o.length-1])<.01)o.pop();return o}).filter(r=>r.length>2);if(!R.length)continue;let near=false;for(const p of R[0])if(Math.abs(p.x)<lim&&Math.abs(p.y)<lim){near=true;break}if(!near&&R[0].length>12)continue;
   const ar=T.ShapeUtils.area(R[0]);if(ar<0)R[0].reverse();for(let i=1;i<R.length;i++)if(T.ShapeUtils.area(R[i])>0)R[i].reverse();
   if(z>14.6&&Math.abs(ar)>50000)WP.push(R);const b=P.length/3;for(const r of R)for(const p of r)P.push(p.x,-1.2,p.y);for(const t of T.ShapeUtils.triangulateShape(R[0],R.slice(1)))I.push(b+t[0],b+t[1],b+t[2]);
   if(z>13.4)for(const r of R){const n=r.length;for(let i=0;i<n;i++){const a=r[i],q=r[(i+1)%n],dx=q.x-a.x,dz=q.y-a.y,l=Math.hypot(dx,dz);if(l<.5||Math.abs(dx)<.02||Math.abs(dz)<.02||Math.min(Math.hypot(a.x,a.y),Math.hypot(q.x,q.y))>4200)continue;
     const p0=r[(i+n-1)%n],q1=r[(i+2)%n],nr=(u,v)=>{const x=v.x-u.x,y=v.y-u.y,L2=Math.hypot(x,y)||1;return[-y/L2,x/L2]},m0=nr(p0,a),m1=nr(a,q),m2=nr(q,q1),jn=(u,v)=>{let x=u[0]+v[0],y=u[1]+v[1];const L2=Math.hypot(x,y);if(L2<.5)return v;x/=L2;y/=L2;const k=1/Math.max(.55,x*v[0]+y*v[1]);return[x*k,y*k]},na=jn(m0,m1),nb=jn(m1,m2),o=SP.length/3,W=34;
     SP.push(a.x,-1.1,a.y,q.x,-1.1,q.y,q.x+nb[0]*W,-1.1,q.y+nb[1]*W,a.x+na[0]*W,-1.1,a.y+na[1]*W);SK.push(0,0,0,l,1,l,1,0);SI.push(o,o+1,o+2,o,o+2,o+3);if(l>9&&Q.length<900)Q.push([a.x,a.y,dx/l,dz/l,m1[0],m1[1],l])}}}}
 const g=new T.Group();g.mx=ax;g.my=ay;const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(P,3));wg.setIndex(I);const w=new T.Mesh(wg,seaM);w.frustumCulled=false;w.renderOrder=.4;g.add(w);
 if(SI.length){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(SP,3));q.setAttribute('k',new T.Float32BufferAttribute(SK,2));q.setIndex(SI);const m=new T.Mesh(q,shoM);m.frustumCulled=false;m.renderOrder=-8;g.add(m)}
 /* the Kuwait Towers headland is missing from the coastline data: hold its place, so no water is drawn over it */
 {const K=S.cape&&S.cape.map(p=>new T.Vector2((mx(p[0])-ax)/M0,-(my(p[1])-ay)/M0));if(K){const q=new T.ShapeGeometry(new T.Shape(K)).rotateX(-Math.PI/2),m=new T.Mesh(q,capeM);m.frustumCulled=false;m.renderOrder=.3;g.add(m)}}
 g.boats=[];if(z>14.6&&qual<3){if(!SEA.bg){SEA.bg=boatG();SEA.bm=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.1,side:T.DoubleSide}),{k:'boat'})}
  const o=new T.Object3D(),mk=(gm,L2)=>{if(!L2.length)return;const m=new T.InstancedMesh(gm,SEA.bm,L2.length);m.frustumCulled=false;L2.forEach(([x,y,r,s],i)=>{o.position.set(x,0,y);o.rotation.set(0,r,0);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});g.add(m);g.boats.push(m)};
  const Y=[];
  /* piers: footpaths that run out over the water become real decks on piles, with boats moored both sides */
  {const inR=(r,x,y)=>{let k=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)k=!k}return k},CK=(S.cape||[]).map(p=>new T.Vector2((mx(p[0])-ax)/M0,(my(p[1])-ay)/M0)),wet=(x,y)=>{if(CK.length&&inR(CK,x,y))return false;for(const R of WP){if(!inR(R[0],x,y))continue;let h=false;for(let i=1;i<R.length;i++)if(inR(R[i],x,y)){h=true;break}if(!h)return true}return false},C={P:[],N:[],C:[],I:[]},seen=new Set();
   for(const f of map.querySourceFeatures('v',{sourceLayer:'road',filter:['>=',['get','k'],9]})){const G0=f.geometry,LL=G0.type==='LineString'?[G0.coordinates]:G0.type==='MultiLineString'?G0.coordinates:[];for(const l of LL)for(let i=1;i<l.length;i++){const x0=(mx(l[i-1][0])-ax)/M0,z0=(my(l[i-1][1])-ay)/M0,x1=(mx(l[i][0])-ax)/M0,z1=(my(l[i][1])-ay)/M0,D=Math.hypot(x1-x0,z1-z0);if(D<4||Math.hypot(x0,z0)>1900||C.P.length>120000)continue;const ky=[x0,z0,x1,z1].map(v=>Math.round(v/2)).join();if(seen.has(ky))continue;seen.add(ky);if(!wet((x0+x1)/2,(z0+z1)/2))continue;const ux=(x1-x0)/D,uz=(z1-z0)/D,rot=Math.atan2(uz,ux);box(C,(x0+x1)/2,-.15,(z0+z1)/2,D/2+1,.75,1.5,rot,[.62,.57,.49]);for(let t=5;t<D;t+=12)for(const s of[-1,1])box(C,x0+ux*t-uz*s*1.3,-1.4,z0+uz*t+ux*s*1.3,.18,2.9,.18,rot,[.35,.30,.25]);
}}
   {const PL=[];for(const f of map.querySourceFeatures('v',{sourceLayer:'land',filter:['==',['get','k'],'q']})){const G0=f.geometry;for(const pl of G0.type==='Polygon'?[G0.coordinates]:G0.type==='MultiPolygon'?G0.coordinates:[]){let d=1e9;for(const p of pl[0])d=Math.min(d,Math.hypot(mx(p[0])-ax,my(p[1])-ay));PL.push([d,pl])}}PL.sort((a,b)=>a[0]-b[0]);for(const[,pl]of PL){let r=pl[0].map(p=>new T.Vector2((mx(p[0])-ax)/M0,(my(p[1])-ay)/M0));if(r.length>1&&r[0].distanceTo(r[r.length-1])<.01)r.pop();if(r.length<3||C.P.length>240000||Math.min(...r.map(p=>p.length()))>2200)continue;if(T.ShapeUtils.area(r)<0)r.reverse();{let sea=0;r.forEach((a,i)=>{const b=r[(i+1)%r.length],dx=b.x-a.x,dz=b.y-a.y,l=Math.hypot(dx,dz)||1;if(wet((a.x+b.x)/2+dz/l*4,(a.y+b.y)/2-dx/l*4))sea+=l});if(sea<12)continue}const o=C.P.length/3,H=.5;for(const p of r){C.P.push(p.x,H,p.y);C.N.push(0,1,0);C.C.push(.50,.48,.43)}for(const t of T.ShapeUtils.triangulateShape(r,[]))C.I.push(o+t[0],o+t[2],o+t[1]);
     r.forEach((a,i)=>{const b=r[(i+1)%r.length],dx=b.x-a.x,dz=b.y-a.y,l=Math.hypot(dx,dz);if(l<.1)return;const nx=dz/l,nz=-dx/l;quad(C,[a.x,-1.6,a.y],[b.x,-1.6,b.y],[b.x,H,b.y],[a.x,H,a.y],[nx,0,nz],[.40,.38,.34]);for(let t=4;t<l-3;t+=5.4){const px=a.x+dx*t/l,pz=a.y+dz*t/l,h=hsh(Math.round(px+ax/M0)*1.3+Math.round(pz+ay/M0)*2.9);if(h<.28||Y.length>620)continue;const x=px+nx*6.6,y=pz+nz*6.6;if(!wet(x,y)||!wet(px+nx*11,pz+nz*11))continue;Y.push([x,y,Math.atan2(nx,nz),.55+h*.42])}})}}
   if(C.P.length){const m=mesh(C,concM);m.receiveShadow=true;m.frustumCulled=false;g.add(m)}}
for(const[lo,la,r]of MARINA){const X=(mx(lo)-ax)/M0,Z=(my(la)-ay)/M0;for(const[a,b,tx,tz,nx,nz,l]of Q)for(let t=6;t<l-4;t+=6.5){const x=a+tx*t+nx*8.5,y=b+tz*t+nz*8.5,h=hsh(Math.round((x+ax/M0)*3)+Math.round((y+ay/M0)*7)*13.7);if(h<.34||Math.hypot(x-X,y-Z)>r||Y.length>260)continue;Y.push([x,y,Math.atan2(-nx,-nz)+(h>.8?Math.PI:0),.62+h*.5])}}mk(SEA.bg[0],Y);
  mk(SEA.bg[1],DHOW.map(([lo,la,r])=>[(mx(lo)-ax)/M0,(my(la)-ay)/M0,r,1.1]).filter(q=>Math.hypot(q[0],q[1])<5000))}
 if(SEA.g){sc.remove(SEA.g);SEA.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.geometry)o.geometry.dispose()})}SEA.g=g;sc.add(g)};
const capeM=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
const MARINA=[[47.9818,29.3915,420],[48.0668,29.3427,420],[48.0985,29.3405,350],[48.1300,29.0800,900]];
const DHOW=[[47.9905,29.3985,.7],[48.0140,29.3930,2.2],[48.0260,29.3880,1.1],[47.9720,29.3900,.2],[48.0480,29.3560,2.6],[48.0790,29.3560,.9],[48.0920,29.3500,2.9],[47.9560,29.3760,1.7],[47.9440,29.3660,.5],[48.1100,29.3330,1.4]];
S.seaMs=()=>SEA.ms;S._sea=()=>SEA.g;
S.render=(gl,args)=>{const c=map.getCenter(),z=map.getZoom();ox=mx(c.lng);oy=my(c.lat);const A=args.defaultProjectionData?args.defaultProjectionData.mainMatrix:args;ren.resetState();
 if(envDirty){envDirty=false;const pm=new T.PMREMGenerator(ren);if(env)env.dispose();env=pm.fromScene(envS,0,.1,100);sc.environment=env.texture;pm.dispose();ren.resetState()}
 m4.fromArray(A);l4.set(M0,0,0,ox, 0,0,M0,oy, 0,M0,0,0, 0,0,0,1);m4.multiply(l4);inv.copy(m4).invert();v4.set(0,0,1,0).applyMatrix4(inv);const ex=v4.x/v4.w,ey=v4.y/v4.w,ez=v4.z/v4.w;e4.makeTranslation(ex,ey,ez);cam.matrixWorld.copy(e4);cam.matrixWorldInverse.makeTranslation(-ex,-ey,-ez);cam.projectionMatrix.copy(m4).multiply(e4);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 if(carOn&&car.cut){v4.set((car.mx-ox)/M0,1,(car.my-oy)/M0,1);const d=Math.hypot(v4.x-ex,1-ey,v4.z-ez);v4.applyMatrix4(m4);const w=map.getCanvas();U.cut.value.set((v4.x/v4.w+1)/2*w.width,(v4.y/v4.w+1.25)/2*w.height,w.width*(w.width<w.height?.34:.16),d-6)}else U.cut.value.w=0;let anim=false;const pl=o=>o.position.set((o.mx-ox)/M0,0,(o.my-oy)/M0);const dR=qual>1?240:qual?300:380;for(const t of tiles.values())if(t.geometry){pl(t);if(t.kids)for(const k of t.kids){const c=k.geometry.boundingSphere,x=t.position.x+c.center.x,y=t.position.z+c.center.z;k.visible=Math.hypot(x,y)<dR+c.radius*.6&&z>15.6}if(t.scale.y<1){t.scale.y=Math.min(1,t.scale.y+.07);anim=true}}marks.forEach(g=>{pl(g);g.visible=z>11.5&&!g.off});pl(treeI);if(furnI)for(const k in furnI)pl(furnI[k]);if(wtI.did)pl(wtI);if(RD.g)pl(RD.g);if(carOn){pl(car);car.position.y=car.y3||0;car.rotation.y=Math.PI/2-car.h;car.scale.setScalar(car.k)}
 const cv=map.getCanvas(),r=Math.max(150,Math.min(1500,360*2**(16.6-z))),b=map.getBearing()*Math.PI/180,f=Math.min(.7,map.getPitch()/90)*r*.8,tx=Math.sin(b)*f,tz=-Math.cos(b)*f,g=r/512,wx=ox/M0,wz=oy/M0,qx=Math.round((tx+wx)/g)*g-wx,qz=Math.round((tz+wz)/g)*g-wz;sun.target.position.set(qx,0,qz);sun.position.copy(S.sun).multiplyScalar(2400).add(sun.target.position);const s=sun.shadow.camera;s.left=s.bottom=-r;s.right=s.top=r;s.near=200;s.far=5200;s.updateProjectionMatrix();sun.shadow.normalBias=r/700;shadowP.visible=sun.castShadow=z>14.1&&qual<3;
 if(car&&car.userData.beams)car.userData.beams.visible=!!S.night&&carOn;imgStep(z);const lv=lifeStep(z,performance.now()/1000,ey);sigTick();seaStep(z);lodCars();ren.setViewport(0,0,cv.width,cv.height);try{skyStep(cv,ex,ey,ez)}catch(e){}ren.render(sc,cam);ren.resetState();if(anim)map.triggerRepaint();else if(lv&&!S.lt){S.lt=setTimeout(()=>{S.lt=0;map.triggerRepaint()},40)}};
/* second pass: the overhead signs and their gantries, drawn after the road names so no name is printed across a sign */
S.L2={id:'city3d-signs',type:'custom',renderingMode:'3d',render:()=>{const g=RD.sg;if(!g||!RD.g||!RD.g.visible||!ren)return;ren.resetState();g.position.set((g.mx-ox)/M0,0,(g.my-oy)/M0);const cv=map.getCanvas();ren.setViewport(0,0,cv.width,cv.height);ren.render(S.sc2,cam);ren.resetState()}};
S._sc=()=>sc;S._rd=()=>({RD,hOf});S.stats=()=>({tiles:[...tiles.values()].filter(t=>t.geometry).length,want:want.length,tri:ren.info.render.triangles});
return S})();
