/* surface sHMUssvertex_5b62ee (shadow, {}) */
uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;


varying vec3 vWq;



/* UNHANDLED logdepthbuf_fragment:
gl_FragColor = vec4( color, 1.-(1.-opacity*(1.-getShadowMask()))*mix(1.,fxAO(vec3(vWq.x,0.,vWq.z),vec3(0.,1.,0.)),.8));
*/
/* VERTEX
v:HEAD: varying vec3 vWq;
v:worldpos_vertex: vWq=(modelMatrix*vec4(transformed,1.)).xyz;
*/
