uniform sampler2D hmT;
uniform vec4 hmB;
uniform vec4 hmC;
uniform float fxAo;
uniform float hmY;
uniform float hmV;
uniform vec3 camP;
/* the new engine reads pictures from the top down */
vec2 fy(vec2 v){return vec2(v.x,1.-v.y);}
float aoTap(vec2 c,vec2 o,float lv,float y,bool gr,float far){vec4 q=textureLod(hmT,fy(c+o*hmB.z),lv);float h=max(0.,q.r*16.-y-far);float k=h/(h+.7);if(far>0.){k=h/(h+2.);}float g=q.g;if(far>0.){g=q.a;}float r=k*.6;if(far>0.){r=k*.62;}if(gr){r=g*.6;if(far>0.){r=g*.62;}}return r;}
float aoMain(vec3 P,vec3 N){
 float res=1.;
 if(hmB.w>0.&&fxAo>0.&&P.y<14.){
  float vd=distance(P,camP);
  vec2 c=(P.xz-hmB.xy)*hmB.z;
  float ed=1.-smoothstep(.40,.48,max(abs(c.x),abs(c.y)));
  if(vd<420.&&ed>0.){
   c+=.5;
   float hf=1.-smoothstep(10.,14.,P.y);float up=clamp(N.y,0.,1.);float y=P.y+.12+up*.1;float o=0.;float lo=1e3;vec2 n=N.xz*(1.-up);
   vec2 d0=vec2(.92,.38);vec2 d1=vec2(-.38,.92);vec2 d2=-d0;vec2 d3=-d1;
   bool gr=up>.5&&P.y<1.;
   bool op=gr&&textureLod(hmT,fy(c),4.).r*16.<.05;
   if(!op){
    float s=1.1-.3*up;
    vec4 q0=textureLod(hmT,fy(c+(n*1.6+d0*s)*hmB.z),1.);vec4 q1=textureLod(hmT,fy(c+(n*1.6+d1*s)*hmB.z),1.);vec4 q2=textureLod(hmT,fy(c+(n*1.6+d2*s)*hmB.z),1.);vec4 q3=textureLod(hmT,fy(c+(n*1.6+d3*s)*hmB.z),1.);
    lo=min(min(q0.r,q1.r),min(q2.r,q3.r))*16.;
    o+=aoTap(c,n*1.6+d0*s,1.,y,gr,0.)+aoTap(c,n*1.6+d1*s,1.,y,gr,0.)+aoTap(c,n*1.6+d2*s,1.,y,gr,0.)+aoTap(c,n*1.6+d3*s,1.,y,gr,0.);
    if(vd<hmV){o+=aoTap(c,n*3.9+(d0+d1)*2.3,2.,y,gr,1.7)+aoTap(c,n*3.9+(d1+d2)*2.3,2.,y,gr,1.7)+aoTap(c,n*3.9+(d2+d3)*2.3,2.,y,gr,1.7)+aoTap(c,n*3.9+(d3+d0)*2.3,2.,y,gr,1.7);}
    if(up>.5){vec4 q=textureLod(hmT,fy(c),1.);float h=max(0.,q.r*16.-y);float t=h/(h+.7)*exp(-h*.45);if(gr){t=q.b;}o+=t*1.5;}
   }
   float a=1.-min(.72,o*.25);
   float wf=1.;if(lo<900.){wf=exp(-max(0.,P.y-lo)/1.1);}else{wf=0.;}
   a*=1.-(1.-abs(N.y))*.42*wf;a*=1.-.45*clamp(-N.y,0.,1.);
   a=mix(1.,a,hf*ed*(1.-smoothstep(300.,420.,vd)));
   if(hmY>-90.&&up>.5&&P.y<hmY+.3&&P.y>hmY-1.){vec2 p2=P.xz-hmC.xy;p2=vec2(p2.x*hmC.w-p2.y*hmC.z,p2.x*hmC.z+p2.y*hmC.w);p2=abs(p2)-vec2(.72,2.05);float sd=length(max(p2,0.))+min(max(p2.x,p2.y),0.);a*=mix(.28,1.,smoothstep(-.35,.75,sd));}
   res=mix(1.,a,fxAo*hmB.w);
  }
 }
 return res;}
