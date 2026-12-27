/* surface hamra_c81478 (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;
varying vec3 vP;




float fl=0.;float a1=0.;float ln=0.;

/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
fl=vP.y/4.3;a1=1.-smoothstep(.3,.9,fwidth(fl));ln=mix(.2,step(fract(fl),.2),a1);diffuseColor.rgb*=mix(1.,.42,ln);
return diffuseColor;}
vec3 emissiveMain(vec3 eIn,vec4 diffuseColor,vec3 normal){vec3 totalEmissiveRadiance=eIn;
float hk=fract(sin(dot(floor(vec2((vP.x+vP.z)*.22,fl)),vec2(12.9,78.2)))*43758.5);totalEmissiveRadiance+=vec3(1.,.74,.45)*uNight*.8*mix(.3,step(.6,hk),a1)*(1.-ln);
return totalEmissiveRadiance;}
/* VERTEX
v:HEAD: varying float vFd;
varying vec3 vP;
v:begin_vertex: vP=position;
 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
