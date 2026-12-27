varying vec2 u;varying float fd;uniform sampler2D t;vec4 smMain(){vec4 fragOut=vec4(0.);float a=texture2D(t,u).a;fragOut=vec4(vec3(1.,.70,.34)*(a*a*1.1+pow(a,6.)*(.5+.6*fd))*fd,1.);
return fragOut;}