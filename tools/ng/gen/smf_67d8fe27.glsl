varying vec2 u;uniform sampler2D t;vec4 smMain(){vec4 fragOut=vec4(0.);float a=texture2D(t,u).a;fragOut=vec4(vec3(1.,.78,.46)*(a*a*.9+pow(a,6.)),1.);
return fragOut;}