/* surface shshuniforms_e20668 (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;





varying vec3 vCp;uniform sampler2D uNp;
uniform float uNm,fxR;
vec3 nmTurn(vec3 N,vec3 pos,vec2 uv,vec2 m){vec3 q0=dFdx(pos),q1=dFdy(pos);vec2 a=dFdx(uv),b=dFdy(uv);vec3 p=cross(q1,N),q=cross(N,q0),T=p*a.x+q*b.x,B=p*a.y+q*b.y;float d=max(dot(T,T),dot(B,B));return d<=0.?N:normalize(N+(T*m.x+B*m.y)*inversesqrt(d));}


float roughMain(float rIn){float roughnessFactor=rIn;
if(fxR>0.)roughnessFactor=mix(.6,1.,texture2D(uNp,vCp.xz*.09+vCp.y*vec2(.11,.17)).a);
return roughnessFactor;}
vec3 normalMain(vec3 nIn){vec3 normal=nIn;
if(uNm>0.){vec3 a=abs(normal);vec2 q=a.y>.7?vCp.xz:a.x>a.z?vCp.zy:vCp.xy;normal=nmTurn(normal,-vViewPosition,q,((texture2D(uNp,q*.36).xy-.5)*.9+(texture2D(uNp,q*.075).xy-.5)*.7)*uNm*.38);}
return normal;}
/* VERTEX
v:common: varying vec3 vCp;
v:begin_vertex: vCp=position;
*/
