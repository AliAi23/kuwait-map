uniform sampler2D tS,tA,tN;uniform vec2 org;uniform float img,nt,fd;varying vec3 vw;varying float vd;
vec4 smMain(){vec4 fragOut=vec4(0.);vec2 p=vw.xz+org;float px=max(length(fwidth(p)),1e-4);
 vec4 a=texture2D(tN,p/512.),b=texture2D(tN,p/128.+.37),c=texture2D(tN,p/32.+.71);
 float amp=mix(1.,.42,img)*(1.-.35*nt);
 #define FP(P) (1.-smoothstep(P/16.,P/5.,px))
 float mac=(a.r-.5)*.95+(b.g-.5)*.7*FP(128.)+(c.b-.5)*.45*FP(32.);
 float pk=smoothstep(.42,.72,b.a*.6+a.b*.4),gp=smoothstep(.52,.78,b.r*.55+c.g*.45);
 float m=1.+mac*.30*amp;
 float g1=texture2D(tA,p/16.+.29).b-.5,g2=texture2D(tA,p*.25+.13).b-.5,sd=texture2D(tS,p*.5).b-.5,sd2=texture2D(tS,p/7.+.6).b-.5;
 m*=1.+(g1*.34*(.45+gp)*FP(16.)+sd2*.22*(1.-pk)*FP(7.))*amp;
 m*=1.+(sd*.30*(1.-pk*.6)+g2*.55*gp)*(1.-smoothstep(.04,.16,px));
 float t0=texture2D(tN,p/96.+3.1).r,tx=texture2D(tN,(p+vec2(.5,0.))/96.+3.1).r,ty=texture2D(tN,(p+vec2(0.,.5))/96.+3.1).r;
 vec2 gr=vec2(tx-t0,ty-t0)*2.;float d=(t0-.5)/max(length(gr),.002),on=smoothstep(.56,.68,texture2D(tN,p/256.+5.3).g)*(1.-gp);
 float aa=px*1.2+.02,tr=(1.-smoothstep(.12-aa,.12+aa,abs(abs(d)-.85)))*on*(1.-smoothstep(.25,.9,px));
 m*=1.-tr*.20*mix(1.,.45,img)*(1.-.35*nt);m*=1.+(1.-smoothstep(.0,.7,abs(d)))*on*.05*(1.-img);
 m=mix(1.,m,(1.-smoothstep(fd*.45,fd,vd))*(1.-smoothstep(2.5,7.,px)));
 vec3 col=vec3(m)*mix(vec3(1.),vec3(.95,.93,.90),pk*amp*.7);
 fragOut=vec4(clamp(col*.5,0.,1.),1.);
return fragOut;}