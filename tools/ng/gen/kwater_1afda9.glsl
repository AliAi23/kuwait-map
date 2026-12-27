/* surface kwater_1afda9 (standard, {"sss":"pool"}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;
uniform float fxRp,fxWr;uniform sampler2D uFl;uniform vec4 uB;varying vec3 vLq;
uniform sampler2D uRip;varying vec3 vWq;





uniform float fxCa,uTm;float caus(vec2 p,float t){p=mod(p*6.2832,6.2832)-250.;vec2 i=p;float c=1.;for(int n=0;n<4;n++){float s=t*(1.-3.5/float(n+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005)));}c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,1.);}


/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
if(fxCa>0.&&normalize(vNormal).y>.8&&diffuseColor.b>diffuseColor.r*1.5){vec2 p=(cameraPosition-vViewPosition).xz;diffuseColor.rgb+=vec3(.34,.42,.40)*caus(fract(p/2.7),uTm*.8)*(1.-smoothstep(.04,.25,fwidth(p.x)+fwidth(p.y)))*(1.-uNight);}
return diffuseColor;}
vec3 normalMain(vec3 nIn){vec3 normal=nIn;
if(fxRp>0.){vec2 q=vWq.xz/24.;float e=1./256.;float hx=texture2D(uRip,q+vec2(e,0.)).r-texture2D(uRip,q-vec2(e,0.)).r,hz=texture2D(uRip,q+vec2(0.,e)).r-texture2D(uRip,q-vec2(0.,e)).r;float h0=texture2D(uRip,q).r,lp=texture2D(uRip,q+vec2(e,0.)).r+texture2D(uRip,q-vec2(e,0.)).r+texture2D(uRip,q+vec2(0.,e)).r+texture2D(uRip,q-vec2(0.,e)).r-4.*h0;vec3 nw=normalize(vec3(-hx*1.6,1.,-hz*1.6));normal=normalize(mix(normal,(viewMatrix*vec4(nw,0.)).xyz,fxRp));diffuseColor.rgb*=1.+clamp(-lp*2.2,-.3,.7)*fxRp;diffuseColor.a=min(1.,diffuseColor.a+clamp(length(vec2(hx,hz))*.5,0.,.25)*fxRp);}if(fxWr>0.){vec3 Vw=normalize(vWq-cameraPosition),Nw=inverseTransformDirection(normal,viewMatrix);if(Nw.y<0.)Nw=-Nw;vec3 Rr=refract(Vw,Nw,.752);float pl=1.15/max(.08,-Rr.y);vec2 hit=vLq.xz+Rr.xz*pl;
 vec3 fl=texture2D(uFl,vec2((hit.x-uB.x)/(uB.y-uB.x),1.-(hit.y-uB.z)/(uB.w-uB.z))).rgb*exp(-vec3(.42,.10,.06)*pl);fl+=vec3(.30,.36,.34)*caus(fract(hit/2.7),uTm*.8)*fxCa*(1.-uNight)*exp(-.4*pl);
 diffuseColor=vec4(mix(diffuseColor.rgb,fl,fxWr),mix(diffuseColor.a,.97,fxWr));}
return normal;}
/* VERTEX
v:HEAD: varying float vFd;
varying vec3 vWq,vLq;
v:begin_vertex: vWq=(modelMatrix*vec4(transformed,1.)).xyz;vLq=transformed;
 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
