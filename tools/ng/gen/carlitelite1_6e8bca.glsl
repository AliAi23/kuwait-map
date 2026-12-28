/* surface carlitelite1_6e8bca (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
uniform float uLp;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;




varying vec3 vIC;float lpm=0.;float llu=0.;

/*map_fragment*/
vec4 colorMain_map_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
{vec3 pc=vIC;

lpm=diffuseColor.a;llu=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor=vec4((diffuseColor.rgb+pc*diffuseColor.a*1.6)/max(pc,vec3(.002)),1.);}
return diffuseColor;}
float roughMain(float rIn){float roughnessFactor=rIn;
if(uLp>0.){float gl=(1.-smoothstep(.02,.08,lpm))*(1.-smoothstep(.10,.22,llu));float pm=smoothstep(.02,.12,lpm);roughnessFactor=mix(mix(.72,.07,gl),.30,pm);}
return roughnessFactor;}
float metalMain(float mIn){float metalnessFactor=mIn;
if(uLp>0.){float pm=smoothstep(.02,.12,lpm);metalnessFactor=mix(.05,.45,pm);}
return metalnessFactor;}
/* VERTEX
v:HEAD: varying float vFd;
v:beginnormal_vertex: objectNormal=vec3(-objectNormal.z,objectNormal.y,objectNormal.x);
v:begin_vertex: transformed=vec3(-transformed.z,transformed.y,transformed.x);

 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
