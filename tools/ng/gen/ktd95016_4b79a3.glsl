/* surface ktd95016_4b79a3 (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;
varying vec3 vO;float dM=0.,gB=0.;vec2 dL=vec2(0.);float dH=0.;float kh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
vec3 kc(float h){float i=floor(h*8.);return i<1.?vec3(.035,.17,.32):i<2.?vec3(.05,.30,.45):i<3.?vec3(.09,.44,.55):i<4.?vec3(.07,.37,.35):i<5.?vec3(.20,.55,.52):i<6.?vec3(.38,.62,.68):i<7.?vec3(.36,.42,.45):vec3(.62,.72,.73);}






/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
{const float R=9.5,D=0.52;vec3 q=normalize(vO);float th=acos(clamp(q.y,-1.,1.)),ph=atan(q.z,q.x)/6.28318+.5,rw=floor(th*R/(D*.9)),tc=(rw+.5)*D*.9/R,n=max(3.,floor(6.28318*R*sin(tc)/D)),sx=ph*n+rw*.5,cl=floor(sx);dL=vec2(fract(sx)-.5,fract(th*R/(D*.9))-.5);
  float e=fwidth(th*R/D)*1.2,fr=smoothstep(.35,1.1,e);dM=mix(smoothstep(.5,.5-max(.05,e),length(dL)),.8,fr);dH=kh(vec2(cl,rw));
  float sw=sin(ph*6.28318*3.+th*7.)*.5+.5,pk=clamp(kh(vec2(cl*1.7,rw*3.1))*.72+sw*.28,0.,.999);vec3 cc=kc(pk),av=mix(vec3(.10,.38,.46),vec3(.26,.48,.52),sw);
  vec3 base=mix(vec3(.05,.13,.17),mix(cc,av,fr*.75),dM);
  float yy=q.y;gB=smoothstep((-0.160)-.004,(-0.160)+.004,yy)*smoothstep((0.200)+.004,(0.200)-.004,yy);
  if(gB>0.){float t=(yy-(-0.160))/0.360,u=ph*24.;float m1=abs(fract(u+t*.5)-.5),m2=abs(fract(u-t*.5)-.5);float mu=min(min(.5-m1,.5-m2)*2.,min(t,1.-t)*1.4);float mw=fwidth(u)*1.5;float fm=1.-smoothstep(.05,.05+max(.05,mw),mu);base=mix(base,mix(vec3(.03,.06,.08),vec3(.80,.82,.80),fm),gB);dM=mix(dM,1.-fm,gB);}
  diffuseColor.rgb=base;}
return diffuseColor;}
float roughMain(float rIn){float roughnessFactor=rIn;
roughnessFactor=mix(mix(.6,.2,dM),.06,gB);
return roughnessFactor;}
vec3 normalMain(vec3 nIn){vec3 normal=nIn;
normal=normalize(normal+(vec3(dH-.5,kh(vec2(dH*91.,3.))-.5,kh(vec2(dH*57.,8.))-.5)*.16+vec3(dL.x,-dL.y,dL.x)*.10)*(1.-gB)*(1.-smoothstep(.4,1.2,fwidth(dL.x))));
return normal;}
vec3 emissiveMain(vec3 eIn,vec4 diffuseColor,vec3 normal){vec3 totalEmissiveRadiance=eIn;
totalEmissiveRadiance+=diffuseColor.rgb*uNight*(.10+.22*smoothstep(.3,-1.,normalize(vO).y))*(1.-gB)+vec3(1.,.74,.42)*uNight*gB*dM*.55;
return totalEmissiveRadiance;}
/* VERTEX
v:HEAD: varying float vFd;
varying vec3 vO;
v:begin_vertex: vO=position;
 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
