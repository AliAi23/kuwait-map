/* surface ydf_f255a1 (standard, {"sss":"pool"}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;





uniform float fxCa,uTm;float caus(vec2 p,float t){p=mod(p*6.2832,6.2832)-250.;vec2 i=p;float c=1.;for(int n=0;n<4;n++){float s=t*(1.-3.5/float(n+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005)));}c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,1.);}


/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
if(fxCa>0.&&normalize(vNormal).y>.8&&diffuseColor.b>diffuseColor.r*1.5){vec2 p=(cameraPosition-vViewPosition).xz;diffuseColor.rgb+=vec3(.34,.42,.40)*caus(fract(p/2.7),uTm*.8)*(1.-smoothstep(.04,.25,fwidth(p.x)+fwidth(p.y)))*(1.-uNight);}
return diffuseColor;}
/* VERTEX
v:HEAD: varying float vFd;
v:begin_vertex: vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
