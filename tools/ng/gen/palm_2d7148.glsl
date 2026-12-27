/* surface palm_2d7148 (standard, {"sss":"palm"}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;
varying vec2 vLf;





uniform float fxSs;

/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
if(vLf.x>=0.){float q=vLf.x*17.-abs(vLf.y)*1.5,w=fwidth(q),a=abs(vLf.y);if(a>.1&&w<.6&&abs(fract(q)-.5)>.40-.2*a)discard;if(a>.96)discard;diffuseColor.rgb*=.75+.45*(1.-a);}else{float y=-vLf.x*3.;diffuseColor.rgb*=.7+.45*fract(y);}
return diffuseColor;}
/* UNHANDLED aomap_fragment:
#if NUM_DIR_LIGHTS>0
if(fxSs>0.&&(vLf.x>=0.)){vec3 L=directionalLights[0].direction,V=normalize(vViewPosition);float nl=dot(normal,L),bk=clamp(-nl,0.,1.),fw=pow(clamp(dot(-V,L),0.,1.),5.),ed=pow(1.-clamp(dot(normal,V),0.,1.),1.6);
 reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.25,1.18,.42)*directionalLights[0].color*fxSs*(.62*bk*(.55+1.1*fw)+0.*ed*(.18+.9*fw)*clamp(L.y*4.,0.,1.)+.62*.35*clamp((nl+.5)/1.5,0.,1.)*(1.-clamp(nl,0.,1.)));}
#endif
*/
/* VERTEX
v:HEAD: varying float vFd;
attribute vec2 leaf;varying vec2 vLf;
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
v:begin_vertex: vLf=leaf;transformed+=windOff(transformed,step(0.,leaf.x)*leaf.x);
 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
