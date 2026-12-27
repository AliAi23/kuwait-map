/* surface ydp_465108 (standard, {"sss":"ydp"}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;
varying float vFd;uniform float uNight,uFogD,fxVl;uniform vec3 uFogC,uSunD;





uniform float fxSs;

/* UNHANDLED aomap_fragment:
#if NUM_DIR_LIGHTS>0
if(fxSs>0.&&(abs(normal.y)>.5&&cameraPosition.y-vViewPosition.y>2.75)){vec3 L=directionalLights[0].direction,V=normalize(vViewPosition);float nl=dot(normal,L),bk=clamp(-nl,0.,1.),fw=pow(clamp(dot(-V,L),0.,1.),5.),ed=pow(1.-clamp(dot(normal,V),0.,1.),1.6);
 reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.12,1.04,.94)*directionalLights[0].color*fxSs*(.55*bk*(.55+1.1*fw)+0.*ed*(.18+.9*fw)*clamp(L.y*4.,0.,1.)+.55*.35*clamp((nl+.5)/1.5,0.,1.)*(1.-clamp(nl,0.,1.)));}
#endif
*/
/* VERTEX
v:HEAD: varying float vFd;
v:begin_vertex: vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vFd=length((modelViewMatrix*wq).xyz);
*/
