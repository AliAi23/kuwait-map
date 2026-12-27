/* surface apron_c5e0e5 (standard, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;
varying vec4 vA;varying float vAl;varying vec2 vAp;float ah(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float an(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ah(i),ah(i+vec2(1,0)),f.x),mix(ah(i+vec2(0,1)),ah(i+vec2(1,1)),f.x),f.y);}
vec3 pave(vec2 p,vec2 s,vec3 a,vec3 b){vec2 q=p/s;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),w=fwidth(p/s);float fr=1.-smoothstep(.25,.8,max(w.x,w.y)),jn=max(step(f.x,.05),step(f.y,.07));vec3 c=mix(a,b,ah(floor(q))*fr+.5*(1.-fr));return c*(1.-.28*jn*fr);}
vec3 lawn(vec2 p){float n=an(p*.7)*.5+an(p*3.)*.3+an(p*11.)*.2;return mix(vec3(.085,.17,.045),vec3(.19,.29,.09),n);}






/*color_fragment*/
vec4 colorMain_color_fragment(vec4 dcIn){vec4 diffuseColor=dcIn;
{float d=vA.x,W=vA.y,k=vA.z,s=vA.w;vec2 p=vAp;vec3 c;float e=W-d;
 if(fwidth(p.x)+fwidth(p.y)>1.1){c=k<.5?vec3(.42,.38,.31):k<1.5?vec3(.50,.45,.39):k<2.5?vec3(.52,.52,.49):k<3.5?vec3(.66,.62,.54):vec3(.15,.15,.155);}
 else if(k<.5){c=pave(p,vec2(.9,.45),vec3(.42,.36,.30),vec3(.50,.44,.38));float bed=step(.52,ah(vec2(floor(vAl/7.),s)))*smoothstep(.0,.12,d-2.55)*smoothstep(.0,.12,W-.45-d);if(bed>.01)c=mix(c,lawn(p*1.6)*.9,bed);}
 else if(k<1.5){float t=step(.5,fract(s*7.));c=pave(p,vec2(.6,.6),mix(vec3(.47,.43,.38),vec3(.44,.36,.31),t),mix(vec3(.56,.52,.46),vec3(.53,.44,.37),t));float b=step(.3,d)*step(d,.75);c=mix(c,vec3(.30,.20,.16),b*.7);}
 else if(k<2.5){c=pave(p,vec2(1.8,1.8),vec3(.50,.49,.47),vec3(.60,.59,.56));float g=step(.6,ah(vec2(floor(vAl/14.),s+3.)))*step(3.4,d)*step(.9,e)*step(1.6,mod(vAl,14.));if(g>.01)c=mix(c,lawn(p),g);float r=step(3.1,d)*step(d,3.4)+step(.55,e)*step(e,.9);c=mix(c,vec3(.34,.33,.32),min(1.,r)*.8*step(.6,ah(vec2(floor(vAl/14.),s+3.))));}
 else if(k<3.5){c=pave(p,vec2(1.2,1.2),vec3(.64,.60,.52),vec3(.72,.68,.60));vec2 q=abs(fract(p/4.8)-.5);float st=min(max(q.x,q.y),(q.x+q.y)*.7071);float fw=fwidth(st)+.004;c=mix(c,vec3(.36,.22,.16),(smoothstep(.23,.23-fw,st)-smoothstep(.20,.20-fw,st))*.8*(1.-smoothstep(.05,.25,fw)));}
 else{c=mix(vec3(.115,.115,.12),vec3(.16,.16,.165),an(p*.6)*.6+an(p*9.)*.4);float bay=fract(vAl/2.7),fw=fwidth(vAl)/2.7+.01,ln=(1.-smoothstep(.02,.02+fw,abs(bay-.5)))*step(W-6.2,d)*step(1.,e);c=mix(c,vec3(.66),ln*.8*(1.-smoothstep(.15,.5,fw)));float wk=step(d,3.2);c=mix(c,pave(p,vec2(1.,1.),vec3(.50,.47,.42),vec3(.58,.55,.49)),wk);c=mix(c,vec3(.62),step(3.2,d)*step(d,3.42)*.7);}
 float kb=smoothstep(.30,.26,e);c=mix(c,vec3(.60,.585,.55),kb);c*=k>3.5?1.:.56;diffuseColor.rgb=c;}
return diffuseColor;}
/* VERTEX
v:HEAD: varying float vFd;
attribute vec4 aq;attribute float al;varying vec4 vA;varying float vAl;varying vec2 vAp;
v:begin_vertex: vA=aq;vAl=al;vAp=position.xz;
 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
