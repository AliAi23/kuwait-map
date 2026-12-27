/* surface shshuniforms_ee0156 (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;





varying vec4 vRd;varying vec2 vRk;varying vec2 vLp;varying float vU;uniform sampler2D uNg;float dh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float dv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dh(i),dh(i+vec2(1,0)),f.x),mix(dh(i+vec2(0,1)),dh(i+vec2(1,1)),f.x),f.y);}

/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
{float u=vRd.x,w=vRd.z,k=vRk.x;if(k>1.5||w<2.||vRd.w<.5)discard;vec2 q=vLp;float gr=texture2D(uNg,q*.55).b,ed=min(u,w-u)+(gr-.5)*.28+(dv(q*1.7)-.5)*.22,dw=(.2+.8*dv(q*vec2(.11,.031)+vec2(floor(vRk.y+.5)*.001,0.)))*mix(1.,.45,vU),a=(1.-smoothstep(dw*.35,dw,ed))*(.55+.45*dv(q*.6))*mix(1.,.16,vU);if(a<.03)discard;diffuseColor=vec4(vec3(.37,.30,.21)*(.82+.36*texture2D(uNg,q*.9+.4).b),min(.88,a*.95));}
return diffuseColor;}
/* VERTEX
v:common: attribute vec4 rd;attribute vec2 rk;attribute float ru;varying vec4 vRd;varying vec2 vRk;varying vec2 vLp;varying float vU;
v:begin_vertex: vRd=rd;vRk=rk;vLp=position.xz;vU=ru;
*/
