/* surface tree_f72db8 (standard, {"sss":"tree"}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;
varying vec3 vT;
float th(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}





uniform float fxAm;
uniform float fxSs;

/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
if(vT.y>1.95){float n=th(floor(vT*7.))*.55+th(floor(vT*15.))*.45;float fr=1.-smoothstep(.15,.5,fwidth(vT.y)*7.);diffuseColor.rgb*=mix(1.,.55+.95*n,fr);}
return diffuseColor;}
/*alphatest_fragment*/
vec4 colorMain_alphatest_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
if(fxAm>0.&&(vT.y>1.95&&vColor.g>vColor.r*1.3)){vec3 wq=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,lq=wq*3.6;float ed=1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),h=fract(sin(dot(floor(lq),vec3(12.9898,78.233,37.719)))*43758.5453),fw=length(fwidth(lq));if(h<smoothstep(.35,.92,ed)*.8*(1.-smoothstep(.35,.9,fw)))discard;}
return diffuseColor;}
/* UNHANDLED aomap_fragment:
#if NUM_DIR_LIGHTS>0
if(fxSs>0.&&(vT.y>1.95&&vColor.g>vColor.r*1.3)){vec3 L=directionalLights[0].direction,V=normalize(vViewPosition);float nl=dot(normal,L),bk=clamp(-nl,0.,1.),fw=pow(clamp(dot(-V,L),0.,1.),5.),ed=pow(1.-clamp(dot(normal,V),0.,1.),1.6);
 reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.3,1.2,.40)*directionalLights[0].color*fxSs*(.20*bk*(.55+1.1*fw)+.75*ed*(.18+.9*fw)*clamp(L.y*4.,0.,1.)+.20*.35*clamp((nl+.5)/1.5,0.,1.)*(1.-clamp(nl,0.,1.)));}
#endif
*/
/* VERTEX
v:HEAD: varying float vFd;
varying vec3 vT;
uniform float uTm,fxWd;
vec3 windOff(vec3 p,float fl){float ph=0.,s2=1.;vec3 wd=vec3(.62,0.,.78);
#ifdef USE_INSTANCING
ph=instanceMatrix[3].x*.11+instanceMatrix[3].z*.07;s2=dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);
#endif
float h=max(0.,p.y),sw=(sin(uTm*1.1+ph)*.55+sin(uTm*2.7+ph*1.7)*.22+.35)*h*h*.0035+fl*sin(uTm*6.3+ph+p.x*3.1+p.z*2.3)*.06;vec3 o=wd*sw*fxWd;
#ifdef USE_INSTANCING
o=(vec4(o,0.)*instanceMatrix).xyz/s2;
#endif
return o;}
v:begin_vertex: vT=position;transformed+=windOff(transformed,step(1.95,position.y)*.4);
 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
