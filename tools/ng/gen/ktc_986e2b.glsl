/* surface ktc_986e2b (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;
varying vec3 vO;






/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
float an=atan(vO.z,vO.x)*24./6.28318,fw=fwidth(an),rb=mix(abs(fract(an)-.5)*2.,.5,smoothstep(.3,.9,fw));diffuseColor.rgb*=.86+.16*smoothstep(.08,.4,rb);float lf=fract(vO.y/3.6);diffuseColor.rgb*=1.-.07*smoothstep(.95,1.,lf)*(1.-smoothstep(.1,.4,fwidth(vO.y)));diffuseColor.rgb*=.95+.05*sin(vO.y*.37+an);
return diffuseColor;}
vec3 emissiveMain(vec3 eIn,vec4 diffuseColor,vec3 normal){vec3 totalEmissiveRadiance=eIn;
totalEmissiveRadiance+=vec3(1.,.76,.55)*uNight*(.30*exp(-vO.y*.012)+.09);
return totalEmissiveRadiance;}
/* VERTEX
v:HEAD: varying float vFd;
varying vec3 vO;
v:begin_vertex: vO=(modelMatrix*vec4(position,1.)).xyz-modelMatrix[3].xyz;
 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
