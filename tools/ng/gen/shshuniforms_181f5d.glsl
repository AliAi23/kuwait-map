/* surface shshuniforms_181f5d (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;





varying vec4 vRd;varying vec2 vRk;varying vec2 vLp;uniform sampler2D uNb,uNg;vec2 nQ=vec2(0.);float nK=0.;
uniform float uPom;
/* parallax occlusion: the joints between paving blocks are really sunk, so up close and low down a block's edge hides part of the joint behind it */
float pjH(vec2 q){q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);float e=min(min(f.x,1.-f.x)*.42,min(f.y,1.-f.y)*.21);return 1.-smoothstep(.004,.014,e);}
vec2 pomQ(vec2 q,vec3 N){vec3 P=-vViewPosition,q0=dFdx(P),q1=dFdy(P);vec2 a=dFdx(q),b=dFdy(q);vec3 p=cross(q1,N),r=cross(N,q0);float det=dot(q0,p);det=abs(det)<1e-12?1e-12:det;
 vec3 Tq=(p*a.x+r*b.x)/det,Bq=(p*a.y+r*b.y)/det,V=normalize(vViewPosition);float vn=max(dot(V,N),.12);vec2 dir=-vec2(dot(Tq,V),dot(Bq,V))/vn*.018;
 float l=0.;vec2 cq=q;for(int i=0;i<10;i++){if(l>=pjH(cq))break;l+=.1;cq=q+dir*l;}return cq;}
uniform float uNm,fxR;
vec3 nmTurn(vec3 N,vec3 pos,vec2 uv,vec2 m){vec3 q0=dFdx(pos),q1=dFdy(pos);vec2 a=dFdx(uv),b=dFdy(uv);vec3 p=cross(q1,N),q=cross(N,q0),T=p*a.x+q*b.x,B=p*a.y+q*b.y;float d=max(dot(T,T),dot(B,B));return d<=0.?N:normalize(N+(T*m.x+B*m.y)*inversesqrt(d));}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}

/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
{float d=min(vRd.x,vRd.z-vRd.x),sw=vRd.w,k=vRk.x;vec2 q=vRd.z>0.?vec2(vRd.y,d)/vec2(.42,.21):vLp/vec2(.42,.42);float pl=0.;if(uPom>0.&&vRd.z>0.&&length(vViewPosition)<60.){vec2 q2=pomQ(q,normalize(vNormal));pl=pjH(q2);q=q2;}nQ=q;nK=1.;q.x+=.5*mod(floor(q.y),2.);vec2 w=fwidth(q),f=fract(q);float fr=1.-smoothstep(.25,.8,max(w.x,w.y));
  vec3 a=k>.5?vec3(.40,.31,.26):vec3(.43,.41,.38),b=k>.5?vec3(.50,.42,.36):vec3(.52,.50,.46);vec3 c=mix(a,b,hs(floor(q))*fr+.5*(1.-fr));float jt=max(step(f.x,.06),step(f.y,.1))*fr;c*=1.-.25*jt;c=mix(c,vec3(.56,.48,.37),jt*.35);c*=.78+.44*texture2D(uNg,vLp*.62+hs(floor(q))*.5).b;
  if(vRd.z>0.){float e=d-(sw-.34),fw=fwidth(d)+.01;float kb=smoothstep(-fw,fw,e);float yb=step(.5,fract(vRd.y/2.));float ym=1.-smoothstep(.2,.7,fwidth(vRd.y));vec3 kc=k>.5?mix(vec3(.52,.42,.14),mix(vec3(.07),vec3(.80,.60,.06),yb),ym):vec3(.60,.59,.56);c=mix(c,kc,kb);c*=1.-.25*smoothstep(.28,0.,d);}
  if(vRd.z>0.&&d>sw-.34)nK=0.;diffuseColor.rgb=c*.52*(1.-.4*pl);}
return diffuseColor;}
float roughMain(float rIn){float roughnessFactor=rIn;
if(fxR>0.)roughnessFactor=mix(.95,mix(.5,1.,texture2D(uNb,nQ*.25).a),nK);
return roughnessFactor;}
vec3 normalMain(vec3 nIn){vec3 normal=nIn;
if(uNm>0.)normal=nmTurn(normal,-vViewPosition,nQ,(texture2D(uNb,nQ*.25).xy-.5)*1.9*nK*uNm);
return normal;}
/* VERTEX
v:common: attribute vec4 rd;attribute vec2 rk;varying vec4 vRd;varying vec2 vRk;varying vec2 vLp;
v:begin_vertex: vRd=rd;vRk=rk;vLp=position.xz;
*/
