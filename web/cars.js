/* Cars. The bodies are sculpted, unbranded models from the public domain (CC0, mint.gg free 3D models), prepared for this map:
   the paint is separated so any colour works, the glass is real glass, and the back of each car has its own sharp lamps and plate.
   data/car-<id>.glb is the full car, data/cars-lite.glb holds the light copies used for traffic and parked cars. Front is +x, up is +y, metres. */
window.Cars=(()=>{const T=window.THREE;if(!T)return{LIST:[],COL:[],OLD:{}};T.ColorManagement.enabled=true;
const J='جيبات',S='سيارات صالون',O='أنواع ثانية';
/* f: front lamps (height, side), t: back lamps (height, side). The Nissan Patrol is the 2025 model at its real size (5.33 x 2.04 x 1.95 m), shaped from the big SUV body with its own back: the full-width red light over a black band, tall corner lamps, glass roof panel, body-colour mirrors and two bumper guards; it borrows the big SUV's light copy */
const LIST=[
{id:'patrol',n:'نيسان باترول',k:J,c:'#f2f3f1',L:5.33,W:2.04,H:1.95,hood:1.21,bot:.36,f:[1.08,.81],t:[1.21,.90],lite:'big'},
{id:'big',n:'جيب كبير',k:J,c:'#f2f3f1',L:5.20,W:2.10,H:2.04,hood:1.24,bot:.36,f:[1.10,.86],t:[1.24,.95]},
{id:'mid',n:'جيب وسط',k:J,c:'#15181b',L:4.90,W:2.05,H:2.12,hood:1.28,bot:.38,f:[1.13,.82],t:[1.30,.90]},
{id:'desert',n:'جيب بر',k:J,c:'#cdb58a',L:4.80,W:2.16,H:2.26,hood:1.34,bot:.48,f:[1.12,.82],t:[1.24,.98]},
{id:'lux',n:'جيب فخم',k:J,c:'#22272b',L:5.15,W:2.14,H:2.06,hood:1.26,bot:.36,f:[1.10,.92],t:[1.32,.92]},
{id:'cross',n:'كروس أوفر',k:J,c:'#1d4f91',L:4.55,W:1.98,H:1.80,hood:1.08,bot:.32,f:[.92,.80],t:[1.14,.86]},
{id:'sedan',n:'سيدان',k:S,c:'#8d9499',L:4.90,W:1.86,H:1.54,hood:.94,bot:.21,f:[.74,.74],t:[.97,.78]},
{id:'saloon',n:'سيدان فخمة',k:S,c:'#15181b',L:5.30,W:2.04,H:1.66,hood:1.02,bot:.21,f:[.84,.80],t:[.97,.84]},
{id:'coupe',n:'كوبيه رياضية',k:S,c:'#7c1620',L:4.70,W:1.98,H:1.36,hood:.84,bot:.15,f:[.68,.76],t:[.93,.78]},
{id:'pickup',n:'ونيت',k:O,c:'#f2f3f1',L:5.50,W:2.10,H:1.93,hood:1.24,bot:.43,f:[1.04,.86],t:[1.16,.98]},
{id:'van',n:'فان عائلي',k:O,c:'#8d9499',L:5.15,W:1.99,H:1.85,hood:1.06,bot:.26,f:[.84,.80],t:[1.10,.90]}];
LIST.forEach(s=>{s.hf=s.hood;s.roof=[0,s.H]});
const OLD={sport:'cross',calm:'lux',lc:'mid',prado:'desert',yukon:'big',tahoe:'big',lx:'lux',x5:'cross',g:'desert'};
const COL=['#f2f3f1','#15181b','#8d9499','#1d4f91','#7c1620','#cdb58a','#2d4a3c'];
const spec=id=>LIST.find(x=>x.id===(OLD[id]||id))||LIST[0];
const api={LIST,COL,OLD,changed:null};const tell=()=>{try{api.changed&&api.changed()}catch(e){}};

/* ---------- reading the files ---------- */
const read=async u=>{let e0;for(let k=0;k<3;k++){try{const r=await fetch(u);if(!r.ok&&r.status)throw Error(u+' '+r.status);const b=await r.arrayBuffer();if(b.byteLength<1000)throw Error(u+' empty');return b}catch(e){e0=e;await new Promise(r=>setTimeout(r,400*(k+1)))}}throw e0};
const parse=async(b,srgb)=>{const dv=new DataView(b),n=dv.getUint32(12,true),G=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n))),o=28+n,bv=i=>{const v=G.bufferViews[i],a=o+(v.byteOffset||0);return b.slice(a,a+v.byteLength)};
 const at=i=>{const a=G.accessors[i];return new T.BufferAttribute(new({5126:Float32Array,5123:Uint16Array}[a.componentType])(bv(a.bufferView)),{SCALAR:1,VEC2:2,VEC3:3}[a.type])};
 const geo={};G.meshes.forEach(m=>{const p=m.primitives[0],g=new T.BufferGeometry();g.setAttribute('position',at(p.attributes.POSITION));g.setAttribute('normal',at(p.attributes.NORMAL));g.setAttribute('uv',at(p.attributes.TEXCOORD_0));g.setIndex(at(p.indices));g.computeBoundingSphere();geo[m.name]=g});
 const tex=await Promise.all((G.images||[]).map(async(im,i)=>{const bm=await createImageBitmap(new Blob([bv(im.bufferView)],{type:im.mimeType}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new T.Texture(bm);t.flipY=false;t.anisotropy=4;if(srgb[i])t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}));return{geo,tex}};
/* paint: the picture holds everything that is not painted, and its alpha says how much paint shows and how light it is there */
const PAINT='#include <map_fragment>\ndiffuseColor=vec4(diffuseColor.rgb+PC*diffuseColor.a*1.6,1.);';
/* metallic flake under the clear coat: tiny mirror flakes, each tipped its own way, catch the sun one by one as the car turns; only where there is paint */
const FK={value:1},CRT={value:null},CRK={value:0},LP={value:1};
const FLAKE='float pMask=diffuseColor.a;\n';
const FLAKE2=`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
#ifdef USE_MAP\n#define KW_UV vMapUv\n#else\n#define KW_UV vec2(0.)\n#endif\nif(uFk>0.){vec2 cid=floor(KW_UV*1600.);vec3 h=fract(sin(vec3(dot(cid,vec2(127.1,311.7)),dot(cid,vec2(269.5,183.3)),dot(cid,vec2(419.2,371.9))))*43758.5453);
 vec3 Hh=normalize(directionalLights[0].direction+normalize(vViewPosition)),fn=normalize(normal*1.4+(h-.5));
 float fd=(1.-smoothstep(5.*uFk,35.*uFk,length(vViewPosition)))*min(uFk,1.);
 reflectedLight.directSpecular+=directionalLights[0].color*pow(max(dot(fn,Hh),0.),90.)*step(.4,h.x)*smoothstep(.02,.12,pMask)*2.2*fd;
 reflectedLight.directSpecular+=directionalLights[0].color*(uPC*.7+.08)*pow(max(dot(normal,Hh),0.),14.)*.5*smoothstep(.02,.12,pMask)*min(uFk,1.);}
#endif
if(uCRk>0.){vec3 Vv=normalize(vViewPosition),Rw=reflect(-inverseTransformDirection(Vv,viewMatrix),inverseTransformDirection(normal,viewMatrix));float nv=clamp(dot(normal,Vv),0.,1.);
 reflectedLight.indirectSpecular+=textureCube(uCR,Rw).rgb*(.04+.96*pow(1.-nv,5.))*.9*uCRk;}`;
const chain=(m,f,key)=>{const a=m.onBeforeCompile,k=m.customProgramCacheKey?m.customProgramCacheKey():'';m.onBeforeCompile=(s,r)=>{if(a)a.call(m,s,r);f(s)};m.customProgramCacheKey=()=>k+key;return m};
const own=(m,...tx)=>{m.addEventListener('dispose',()=>tx.forEach(t=>t.dispose()));return m};

/* ---------- light copies: traffic and parked cars ---------- */
const lites={};let liteTex=null,liteP=null;const LM=[];
const liteLoad=()=>liteP||(liteP=(async()=>{const{geo,tex}=await parse(await read('data/cars-lite.glb'),[1]);liteTex=tex;tex[0].anisotropy=2;for(const k in geo){const g=lites[k]||(lites[k]=new T.BufferGeometry()),q=geo[k];for(const a in q.attributes)g.setAttribute(a,q.attributes[a]);g.setIndex(q.index);g.boundingSphere=q.boundingSphere}LM.forEach(f=>f());tell()})().catch(e=>{console.warn('cars-lite',e);liteP=null;setTimeout(liteLoad,8000)}));
/* the light copies face +z, as the traffic expects */
const lo=(id,far)=>{const k=(spec(id).lite||spec(id).id)+(far?1:0);if(!lites[k])lites[k]=new T.BufferGeometry();if(!lites[k].attributes.position){const g=lites[k];g.setAttribute('position',new T.Float32BufferAttribute(9,3));g.setAttribute('normal',new T.Float32BufferAttribute(9,3));g.setAttribute('uv',new T.Float32BufferAttribute(6,2));g.boundingSphere=new T.Sphere(new T.Vector3(),1)}liteLoad();return lites[k]};
let white=null;const blank=()=>{if(!white){white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true}return white};
const loMat=(wrap,turn=true)=>{const m=new T.MeshStandardMaterial({map:blank(),roughness:.30,metalness:.30});wrap&&wrap(m,'car-lite');chain(m,s=>{let v=s.vertexShader;
  if(turn)v=v.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=vec3(-objectNormal.z,objectNormal.y,objectNormal.x);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=vec3(-transformed.z,transformed.y,transformed.x);');s.vertexShader=v;
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat lpm,llu;{vec3 pc=vec3(1.);\n#ifdef USE_COLOR\npc=vColor.rgb;\n#endif\nlpm=diffuseColor.a;llu=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor=vec4(diffuseColor.rgb+pc*diffuseColor.a*1.6,1.);}').replace('#include <color_fragment>','').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(uLp>0.){float gl=(1.-smoothstep(.02,.08,lpm))*(1.-smoothstep(.10,.22,llu));float pm=smoothstep(.02,.12,lpm);roughnessFactor=mix(mix(.72,.07,gl),.30,pm);}').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(uLp>0.){float pm=smoothstep(.02,.12,lpm);metalnessFactor=mix(.05,.45,pm);}');s.uniforms.uLp=LP;s.fragmentShader='uniform float uLp;\n'+s.fragmentShader},'lite'+(turn?1:0));
 const put=()=>{m.map=liteTex[0];m.needsUpdate=true};if(liteTex)put();else LM.push(put);return m};
const loLamps=id=>{const s=spec(id),P=[],N=[],C=[];const b=(w,h,x,y,z,c)=>{const g=new T.BoxGeometry(w,h,.05).translate(x,y,z).toNonIndexed();P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(...c)};for(const g of[1,-1]){b(.26,.08,g*s.f[1]*.88,s.f[0],s.L/2-.16,[1.6,1.5,1.25]);b(.20,s.t[0]>1.2?.22:.08,g*s.t[1]*.94,s.t[0],-s.L/2+.06,[1.5,.08,.05])}const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(P,3));r.setAttribute('normal',new T.Float32BufferAttribute(N,3));r.setAttribute('color',new T.Float32BufferAttribute(C,3));return r};

/* ---------- the full car. It shows its light copy until the full file is in ---------- */
const kept=[];const file=id=>{let q=kept.find(x=>x[0]===id);if(!q){q=[id,read('data/car-'+id+'.glb')];q[1].catch(()=>{const i=kept.indexOf(q);if(i>=0)kept.splice(i,1)});kept.push(q);if(kept.length>2)kept.shift()}return q[1]};
const build=(s,color,wrap)=>{const o=new T.Group(),W=wrap||(m=>m),pc=new T.Color(color);o.spec=s;o.paint={color:pc};let dead=false;
 const st=new T.InstancedMesh(lo(s.id),loMat(wrap,false),1);st.setMatrixAt(0,new T.Matrix4());st.setColorAt(0,pc);st.frustumCulled=false;st.castShadow=true;st.material.addEventListener('dispose',()=>{dead=true});o.add(st);
 const go=async k=>{try{const{geo,tex}=await parse(await file(s.id),[1,0,0,1,1,1,0,1]);if(dead){tex.forEach(t=>t.dispose());return}
   const bodyM=(mp,rm,nm,key)=>{const m=new T.MeshPhysicalMaterial({map:mp,roughnessMap:rm,metalnessMap:rm,normalMap:nm||null,roughness:1,metalness:1,clearcoat:.9,clearcoatRoughness:.05});W(m,'car-body');chain(m,x=>{x.uniforms.uPC={value:pc};x.uniforms.uFk=FK;x.uniforms.uCR=CRT;x.uniforms.uCRk=CRK;x.fragmentShader='uniform vec3 uPC;uniform float uFk,uCRk;uniform samplerCube uCR;\n'+x.fragmentShader.replace('#include <map_fragment>',PAINT.replace('PC','uPC').replace('\ndiffuseColor=','\n'+FLAKE+'diffuseColor=')).replace('#include <lights_fragment_end>',FLAKE2)},key);return m};
   const m=bodyM(tex[0],tex[1],tex[2],'body3');own(m,tex[0],tex[1],tex[2]);
   const t=new T.MeshStandardMaterial({map:tex[3],emissiveMap:tex[4],emissive:0xffffff,emissiveIntensity:.85,transparent:true,depthWrite:false,roughness:.22,metalness:.1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});W(t,'car-tail');own(t,tex[3],tex[4]);
   const a=new T.Mesh(geo.body,m),b=new T.Mesh(geo.tail,t);a.castShadow=a.receiveShadow=true;b.receiveShadow=true;b.renderOrder=1;o.remove(st);st.material.dispose();st.dispose&&st.dispose();o.add(a,b);/* a car with its own front panel (the Patrol's face) */if(geo.face&&tex[6]){const fm=bodyM(tex[5],tex[6],null,'body3f');if(tex[7]){fm.emissiveMap=tex[7];fm.emissive=new T.Color(0xffffff);fm.emissiveIntensity=.9}own(fm,tex[5],tex[6],...(tex[7]?[tex[7]]:[]));const fc=new T.Mesh(geo.face,fm);fc.castShadow=fc.receiveShadow=true;o.add(fc)}o.full=true;if(o.onfull)o.onfull();tell()}catch(e){console.warn('car',s.id,e);if(k<4&&!dead)setTimeout(()=>go(k+1),3000*(k+1))}};go(0);return o};

/* turntable preview */
const show=(img,id,color)=>{let R;const gc=document.createElement('canvas');try{R=new T.WebGLRenderer({canvas:gc,antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){return null}R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 const Sc=new T.Scene,C=new T.PerspectiveCamera(26,1,.1,60),E=new T.Scene;E.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=n.y>0.?mix(vec3(.74,.82,.9),vec3(.30,.46,.72),smoothstep(0.,.7,n.y)):vec3(.30,.29,.27);c+=vec3(4.)*pow(max(dot(n,normalize(vec3(.4,.7,.5))),0.),260.);c+=vec3(1.3)*smoothstep(.45,.5,n.y)*(1.-smoothstep(.62,.68,n.y))*smoothstep(.1,.3,abs(n.z));gl_FragColor=vec4(c,1.);}'})));
 const pm=new T.PMREMGenerator(R);Sc.environment=pm.fromScene(E,.01).texture;Sc.add(new T.HemisphereLight(0xdfeaff,0x6b5f50,.35*Math.PI));const l=new T.DirectionalLight(0xfff4e6,1.9*Math.PI);l.position.set(3,7,4);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.03;Object.assign(l.shadow.camera,{left:-4,right:4,top:4,bottom:-4});Sc.add(l);const f=new T.Mesh(new T.PlaneGeometry(20,20).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.4}));f.receiveShadow=true;Sc.add(f);
 const o={a:.62,car:null,on:true,set(i,c){if(o.car)o.free();o.car=build(spec(i),c);const k=o.car;k.onfull=()=>{if(o.on&&o.car===k)o.draw()};Sc.add(k);o.draw()},color(c){o.set(o.car.spec.id,c)},free(){Sc.remove(o.car);o.car.traverse(m=>{if(m.isInstancedMesh){m.material.dispose();return}if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()})},
  draw(){if(!o.on)return;const w=img.clientWidth||300,h=img.clientHeight||170,p=Math.min(2,devicePixelRatio||1);if(gc.width!==Math.round(w*p)||gc.height!==Math.round(h*p)){R.setPixelRatio(1);R.setSize(Math.round(w*p),Math.round(h*p),false);C.aspect=w/h;C.updateProjectionMatrix()}const d=Math.max(9.2,17.5/(w/h));C.position.set(Math.cos(o.a)*d,d*.2+.4,Math.sin(o.a)*d);C.lookAt(0,.85,0);R.render(Sc,C);img.src=gc.toDataURL('image/png')},end(){o.on=false;o.free();Sc.environment.dispose();pm.dispose();R.dispose();R.forceContextLoss()}};liteLoad().then(()=>o.on&&o.draw());o.set(id,color);return o};
return Object.assign(api,{build,show,lo,loMat,loLamps,FK,CRT,CRK,LP})})();
