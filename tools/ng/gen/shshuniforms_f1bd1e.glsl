/* surface shshuniforms_f1bd1e (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;





varying vec4 vRd;varying vec2 vRk;varying vec2 vLp;uniform float busy,uNm,fxR;uniform sampler2D uNa,uNg;float rdP=0.,gA=.5;float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}

/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
{float u=vRd.x,v=vRd.y,w=vRd.z,ln=vRd.w,k=vRk.x,L=vRk.y;vec2 q=vLp;
  float n=vn(q*1.3)*.5+vn(q*6.)*.3+hs(floor(q*20.))*.2;
  /* the stones in the asphalt, from a photo, laid twice at two sizes and angles and blended by a slow mask so it never repeats */
  float bl=smoothstep(.32,.68,vn(q*.31+7.)),ag=mix(texture2D(uNg,q*.55).b,texture2D(uNg,mat2(.8,-.6,.6,.8)*q*.33+.37).b,bl),am=mix(texture2D(uNg,mat2(.6,.8,-.8,.6)*q*.13+.71).b,texture2D(uNg,q*.071+.19).b,1.-bl);gA=ag;
  float mac=vn(q*.045)*.62+vn(q*.013+3.)*.38;
  vec3 col=vec3(.056,.056,.058)*(.80+mac*.36)*(.70+ag*.60)*(.62+am*.76)*(.96+n*.08);
  float wear=smoothstep(.5,.85,vn(q*.05));col*=1.-wear*.14;
  /* patches dug and filled again: darker newer asphalt in sharp-edged boxes, now and then along a road */
  {float cl=16.,ci=floor(v/cl),sL=floor(L+.5)*.0137+floor(k+.5)*7.,hp=hs(vec2(ci,sL));if(hp>.86&&w>3.){float a0=cl*(.08+.3*hs(vec2(ci+sL*.53,3.1))),a1=a0+cl*(.25+.45*hs(vec2(ci+sL*.53,5.3))),c0=w*(.1+.5*hs(vec2(ci+sL*.53,9.7))),c1=min(w-.2,c0+1.6+w*.35*hs(vec2(ci+sL*.53,2.9)));float vf=v-ci*cl,ef=fwidth(v)+.02;
   float pb=smoothstep(a0-ef,a0+ef,vf)*(1.-smoothstep(a1-ef,a1+ef,vf))*smoothstep(c0-ef,c0+ef,u)*(1.-smoothstep(c1-ef,c1+ef,u));
   float rim=pb*(1.-smoothstep(.0,.09,min(min(vf-a0,a1-vf),min(u-c0,c1-u))));col=mix(col,col*mix(.6,.72,hs(vec2(ci+sL*.53,1.7))),pb);col=mix(col,vec3(.018),rim*.6);}}
  /* each lane: oil drips down the middle, tyres polish the two wheel paths */
  if(k<1.5&&ln>.5&&w>3.){float x=fract((u-.5)/((w-1.)/ln)),ff=1.-smoothstep(.15,.6,fwidth(v)*.3);col*=1.-.17*exp(-pow((x-.5)*7.,2.))*ff*(.6+.6*vn(q*vec2(.5,.05)));col*=1.+.07*(exp(-pow((x-.27)*9.,2.))+exp(-pow((x-.73)*9.,2.)))*ff;}
  if(k<1.5&&ln>.5){float fw=fwidth(u)+.02,wl=0.,yl=0.;
   float end=smoothstep(w*.55,w*.55+2.,min(v,L-v));
   float le=1.-smoothstep(.08,.08+fw,abs(u-.5)),re=1.-smoothstep(.08,.08+fw,abs(w-.5-u));
   wl=re;if(k>.5)yl=le;else wl=max(wl,le);
   float lw=(w-1.)/ln,fv=fwidth(v)/12.+.004,fr=fract(v/12.),dash=smoothstep(0.,fv,fr)*(1.-smoothstep(.34-fv,.34,fr));
   for(int j=1;j<6;j++){if(float(j)>=ln)break;float x=.5+lw*float(j);wl=max(wl,(1.-smoothstep(.07,.07+fw,abs(u-x)))*dash);}
   wl*=end;yl*=end;
   rdP=max(wl,yl)*end;
   col=mix(col,vec3(.62)*(.80+ag*.32),wl*(1.-wear*.5));col=mix(col,vec3(.75,.48,.05),yl*(1.-wear*.4));
   col=mix(col,vec3(.42,.08,.06),busy*.28*step(2.5,ln)*(1.-wl));}
  diffuseColor.rgb=col;}
return diffuseColor;}
float roughMain(float rIn){float roughnessFactor=rIn;
if(fxR>0.){float a=texture2D(uNa,vLp*.21).a,b=texture2D(uNa,vLp*.037+.4).a,tr=0.;if(vRk.x<1.5&&vRd.w>.5){float x=fract((vRd.x-.5)/((vRd.z-1.)/vRd.w));tr=exp(-pow((x-.27)*8.,2.))+exp(-pow((x-.73)*8.,2.));}float gz=mix(.3,1.,smoothstep(.12,.6,normalize(vViewPosition).y));roughnessFactor=clamp(.89+((a-.5)*.26+(b-.5)*.16-tr*.13)*gz,.6,1.);roughnessFactor=mix(roughnessFactor,.5+.25*a,rdP);}
return roughnessFactor;}
vec3 normalMain(vec3 nIn){vec3 normal=nIn;
if(uNm>0.){vec2 m=(texture2D(uNa,vLp*.42).xy-.5)*.8+(texture2D(uNa,vLp*.13+.2).xy-.5)*.9+(texture2D(uNa,vLp*.031).xy-.5)*.35+(texture2D(uNg,vLp*.55).xy-.5)*1.2;normal=normalize(normal+vec3(m.x,0.,m.y)*uNm*mix(.22,1.15,smoothstep(.12,.62,normalize(vViewPosition).y)));}
return normal;}
/* VERTEX
v:common: attribute vec4 rd;attribute vec2 rk;varying vec4 vRd;varying vec2 vRk;varying vec2 vLp;
v:begin_vertex: vRd=rd;vRk=rk;vLp=position.xz;
*/
