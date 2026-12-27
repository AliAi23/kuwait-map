/* surface rockw_8a0677 (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;
uniform float fxTp;varying vec3 vRk;
float rkH(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<=1;x++){for(int y=-1;y<=1;y++){for(int z=-1;z<=1;z++){vec3 o=vec3(x,y,z),r=fract(sin(vec3(dot(i+o,vec3(127.1,311.7,74.7)),dot(i+o,vec3(269.5,183.3,246.1)),dot(i+o,vec3(113.5,271.9,124.6))))*43758.5453);d=min(d,length(o+r-f));}}}return 1.-d;}
float rkV(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec3(1.,57.,113.)))*43758.5),b=fract(sin(dot(i+vec3(1,0,0),vec3(1.,57.,113.)))*43758.5),c2=fract(sin(dot(i+vec3(0,1,0),vec3(1.,57.,113.)))*43758.5),d=fract(sin(dot(i+vec3(1,1,0),vec3(1.,57.,113.)))*43758.5),e=fract(sin(dot(i+vec3(0,0,1),vec3(1.,57.,113.)))*43758.5),f2=fract(sin(dot(i+vec3(1,0,1),vec3(1.,57.,113.)))*43758.5),g=fract(sin(dot(i+vec3(0,1,1),vec3(1.,57.,113.)))*43758.5),h=fract(sin(dot(i+vec3(1,1,1),vec3(1.,57.,113.)))*43758.5);return mix(mix(mix(a,b,f.x),mix(c2,d,f.x),f.y),mix(mix(e,f2,f.x),mix(g,h,f.x),f.y),f.z);}






vec3 normalMain(vec3 nIn){vec3 normal=nIn;
if(fxTp>0.){vec3 nw=abs(inverseTransformDirection(normal,viewMatrix));nw/=nw.x+nw.y+nw.z;float t=rkV(vRk.yzx*3.1)*nw.x+rkV(vRk.xzy*3.1+5.)*nw.y+rkV(vRk*3.1+9.)*nw.z,t2=rkV(vRk.yzx*13.)*nw.x+rkV(vRk.xzy*13.)*nw.y+rkV(vRk*13.)*nw.z,ct=step(.86,rkV(vRk*.7+3.));diffuseColor.rgb*=mix(vec3(1.),(.72+.5*t)*(.85+.3*t2)*mix(1.,1.18,ct)*mix(vec3(1.),vec3(1.08,1.,.88),rkV(vRk*.35)),fxTp);}
return normal;}
/* VERTEX
v:HEAD: varying float vFd;
attribute float aw;uniform float fxDp;varying vec3 vRk;
float rkH(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<=1;x++){for(int y=-1;y<=1;y++){for(int z=-1;z<=1;z++){vec3 o=vec3(x,y,z),r=fract(sin(vec3(dot(i+o,vec3(127.1,311.7,74.7)),dot(i+o,vec3(269.5,183.3,246.1)),dot(i+o,vec3(113.5,271.9,124.6))))*43758.5453);d=min(d,length(o+r-f));}}}return 1.-d;}
float rkV(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec3(1.,57.,113.)))*43758.5),b=fract(sin(dot(i+vec3(1,0,0),vec3(1.,57.,113.)))*43758.5),c2=fract(sin(dot(i+vec3(0,1,0),vec3(1.,57.,113.)))*43758.5),d=fract(sin(dot(i+vec3(1,1,0),vec3(1.,57.,113.)))*43758.5),e=fract(sin(dot(i+vec3(0,0,1),vec3(1.,57.,113.)))*43758.5),f2=fract(sin(dot(i+vec3(1,0,1),vec3(1.,57.,113.)))*43758.5),g=fract(sin(dot(i+vec3(0,1,1),vec3(1.,57.,113.)))*43758.5),h=fract(sin(dot(i+vec3(1,1,1),vec3(1.,57.,113.)))*43758.5);return mix(mix(mix(a,b,f.x),mix(c2,d,f.x),f.y),mix(mix(e,f2,f.x),mix(g,h,f.x),f.y),f.z);}
v:begin_vertex: {vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz;float hh=rkH(wp*.62)*aw*fxDp;transformed.y+=hh*.7-.18*aw*fxDp;transformed.xz+=(vec2(rkV(wp*1.7),rkV(wp*1.7+7.))-.5)*.35*aw*fxDp;vRk=(modelMatrix*vec4(transformed,1.)).xyz;}
 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
