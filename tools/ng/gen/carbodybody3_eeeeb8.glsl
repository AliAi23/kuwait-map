/* surface carbodybody3_eeeeb8 (physical, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
uniform vec3 uPC;uniform float uFk,uCRk;uniform samplerCube uCR;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;




float pMask=0.;

/*map_fragment*/
vec4 colorMain_map_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
pMask=diffuseColor.a;
diffuseColor=vec4(diffuseColor.rgb+uPC*diffuseColor.a*1.6,1.);
return diffuseColor;}
/* UNHANDLED lights_fragment_end:
#if NUM_DIR_LIGHTS>0
#define KW_UV vMapUv
#else
#define KW_UV vec2(0.)

if(uFk>0.){vec2 cid=floor(KW_UV*1600.);vec3 h=fract(sin(vec3(dot(cid,vec2(127.1,311.7)),dot(cid,vec2(269.5,183.3)),dot(cid,vec2(419.2,371.9))))*43758.5453);
 vec3 Hh=normalize(directionalLights[0].direction+normalize(vViewPosition)),fn=normalize(normal*1.4+(h-.5));
 float fd=(1.-smoothstep(5.*uFk,35.*uFk,length(vViewPosition)))*min(uFk,1.);
 reflectedLight.directSpecular+=directionalLights[0].color*pow(max(dot(fn,Hh),0.),90.)*step(.4,h.x)*smoothstep(.02,.12,pMask)*2.2*fd;
 reflectedLight.directSpecular+=directionalLights[0].color*(uPC*.7+.08)*pow(max(dot(normal,Hh),0.),14.)*.5*smoothstep(.02,.12,pMask)*min(uFk,1.);}
#endif
if(uCRk>0.){vec3 Vv=normalize(vViewPosition),Rw=reflect(-inverseTransformDirection(Vv,viewMatrix),inverseTransformDirection(normal,viewMatrix));float nv=clamp(dot(normal,Vv),0.,1.);
 reflectedLight.indirectSpecular+=textureCube(uCR,Rw).rgb*(.04+.96*pow(1.-nv,5.))*.9*uCRk;}
*/
/* VERTEX
v:HEAD: varying float vFd;
v:begin_vertex: vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
