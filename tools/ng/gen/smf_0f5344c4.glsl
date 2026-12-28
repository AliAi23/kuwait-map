uniform sampler2D rfT;uniform mat4 rfM;uniform float rfK,fxCa,fxAc;uniform float t,nt,lo,fd;uniform vec2 of;uniform vec3 sun,tp,hz;varying vec3 vw;varying vec3 vv;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec2 wv(vec2 p,vec2 d,float L,float a,float s,float px){float k=6.2832/L,f=1.-smoothstep(.18,.5,px/L);return d*a*cos(dot(p,d)*k+t*s)*f;}
vec3 seaN(vec2 p,float px){vec2 q=p+vec2(vn(p*.05),vn(p*.05+9.))*9.,g=wv(q,vec2(.8,.6),31.,.030,.9,px)+wv(q,vec2(-.35,.94),17.,.034,1.3,px)+wv(q,vec2(.97,-.24),9.3,.040,1.8,px)+wv(q,vec2(.2,-.98),4.7,.045,2.5,px)+wv(q,vec2(-.77,-.64),2.3,.045,3.6,px)+wv(q,vec2(.55,.83),1.2,.04,5.,px);return normalize(vec3(-g.x,1.,-g.y));}
vec3 acI(vec3 y){y=pow(clamp(y,0.,.98),vec3(2.2));vec3 q=2.51-2.43*y,b=.59*y-.03;return(b+sqrt(b*b+.56*q*y))/(2.*q);}vec3 acO(vec3 x){return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(.4545));}
vec3 fogs(vec3 c,float d){return mix(c,hz,1.-exp(-pow(d/fd,1.6)));}
float caus(vec2 p,float t){p=mod(p*6.2832,6.2832)-250.;vec2 i=p;float c=1.;for(int n=0;n<4;n++){float s=t*(1.-3.5/float(n+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005)));}c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,1.);}
vec3 kwAces(vec3 c){c*=1.23;const mat3 i=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=i*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(o*c,0.,1.);}
vec4 smMain(){vec4 fragOut=vec4(0.);float d=length(vv);vec3 V=vv/d;vec2 p=vw.xz+of;float px=max(fwidth(p.x),fwidth(p.y));vec3 N=seaN(p,px);float nv=max(dot(N,V),.03),F=.03+.97*pow(1.-nv,5.);F=min(F,.72);
 vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sky=mix(hz,tp,smoothstep(0.,.55,R.y));float rfA=0.;
 if(rfK>0.){vec4 rc=rfM*vec4(vw.x,-1.2,vw.z,1.);if(rc.w>0.){vec2 q=rc.xy/rc.w*.5+.5,j=N.xz*(.30/(1.+d*.012));q+=vec2(-j.x*.35-j.y*.2,-abs(j.y)*.5-abs(j.x)*.25);vec2 b=smoothstep(vec2(0.),vec2(.06),q)*smoothstep(vec2(0.),vec2(.06),1.-q);
  vec2 qf=vec2(q.x,1.-q.y);vec4 r=texture2D(rfT,qf)*.5+texture2D(rfT,qf+vec2(.004,.012))*.25+texture2D(rfT,qf+vec2(-.003,-.010))*.25;rfA=r.a*b.x*b.y*rfK;
  if(rfA>.002){vec3 rl=linearToOutputTexel(vec4(kwAces(r.rgb/max(r.a,.01)),1.)).rgb;sky=mix(sky,rl,rfA);F=max(F,mix(F,.32+.6*F,rfA));}}}
 float pt=vn(p*.0045+t*.004)*.6+vn(p*.017)*.4;vec3 deep=mix(vec3(.035,.24,.33),vec3(.06,.36,.43),pt);deep=mix(deep,vec3(.012,.045,.075),nt);deep=mix(deep,deep*vec3(1.1,.86,.8),lo);
 vec3 c=mix(deep,sky,F);float sp=max(dot(R,sun),0.);{vec3 gc=mix(vec3(1.,.95,.85),vec3(1.,.72,.42),lo);float gn=1.-nt*.75;if(fxAc>0.)c=acO(acI(c)+gc*(pow(sp,520.)*2.4+pow(sp,70.)*.07+pow(sp,14.)*.008)*gn);else c+=gc*(pow(sp,420.)*1.5+pow(sp,60.)*.16)*gn;}
 float cr=smoothstep(.74,.9,vn(p*.11+vec2(t*.05,0.))*(.6+.4*vn(p*.5)))*(1.-smoothstep(.4,1.4,px));c+=cr*.10*(1.-nt);
 fragOut=vec4(fogs(c,d),1.);
return fragOut;}