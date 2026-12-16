/* Real-car models built from each car's published size and side outline. Front is +x, up is +y, units are metres.
   The body is the car's side outline pushed out to its width with rounded edges; the glass house sits on top and leans in;
   grille, lamps, badges and door lines are painted on the faces, so the shapes stay light. */
window.Cars=(()=>{const T=window.THREE;if(!T)return{LIST:[],COL:[]};T.ColorManagement.enabled=true;
/* the newest models on Kuwait's roads: length, width, wheelbase, tyre size, ride height and side outline */
const LIST=[
{id:'patrol',n:'نيسان باترول',k:'جيب',c:'#f2f3f1',L:5.35,W:2.03,wb:3.075,fa:1.72,r:.42,rim:.28,tw:.275,bot:.47,fb:.4,rb:.52,fl:.07,hf:1.2,hb:.03,cw:[1.16,1.31],be:[-2.5,1.36],tl:.06,tt:1.37,roof:[.56,1.9,-2.42,1.88],tum:.13,bev:.085,pil:[[0,.13,.02],[-1.15,.1,0]],dp:.16,arch:.03,flare:.012,rails:1,step:1,wheel:{n:6,twin:1,col:'silv'}},
{id:'lc',n:'تويوتا لاندكروزر',k:'جيب',c:'#15181b',L:4.985,W:1.98,wb:2.85,fa:1.58,r:.4,rim:.255,tw:.265,bot:.46,fb:.4,rb:.5,fl:.08,hf:1.18,hb:.03,cw:[1.08,1.28],be:[-2.3,1.33],tl:.06,tt:1.34,roof:[.47,1.9,-2.22,1.88],tum:.13,bev:.08,pil:[[.02,.12,.02],[-1.08,.1,0]],dp:.15,arch:.05,flare:.03,rails:1,step:1,wheel:{n:6,twin:0,col:'silv'}},
{id:'prado',n:'تويوتا برادو',k:'جيب',c:'#cdb58a',L:4.925,W:1.98,wb:2.85,fa:1.6,r:.413,rim:.255,tw:.265,bot:.48,fb:.42,rb:.52,fl:.03,hf:1.2,hb:.01,cw:[1.18,1.27],be:[-2.34,1.3],tl:.03,tt:1.31,roof:[.62,1.84,-2.3,1.83],tum:.1,bev:.07,pil:[[.05,.12,0],[-1.05,.14,0]],dp:.17,arch:.1,flare:.05,rock:.13,rails:1,step:0,wheel:{n:6,twin:0,col:'dark',fat:1}},
{id:'yukon',n:'جمس يوكن',k:'جيب',c:'#22272b',L:5.34,W:2.06,wb:3.07,fa:1.7,r:.42,rim:.28,tw:.275,bot:.48,fb:.4,rb:.52,fl:.06,hf:1.26,hb:.02,cw:[1.2,1.33],be:[-2.52,1.37],tl:.05,tt:1.38,roof:[.5,1.9,-2.47,1.89],tum:.13,bev:.08,pil:[[0,.13,.02],[-1.2,.11,0]],dp:.16,arch:.03,flare:.012,rails:1,step:1,wheel:{n:6,twin:1,col:'chrome'}},
{id:'tahoe',n:'شفروليه تاهو',k:'جيب',c:'#8d9499',L:5.35,W:2.06,wb:3.07,fa:1.7,r:.42,rim:.28,tw:.275,bot:.48,fb:.4,rb:.52,fl:.06,hf:1.23,hb:.02,cw:[1.18,1.31],be:[-2.52,1.36],tl:.05,tt:1.37,roof:[.5,1.89,-2.47,1.88],tum:.13,bev:.08,pil:[[0,.13,.02],[-1.2,.11,0]],dp:.16,arch:.03,flare:.012,rails:1,step:1,wheel:{n:5,twin:1,col:'silv'}},
{id:'lx',n:'لكزس LX',k:'جيب',c:'#f2f3f1',L:5.1,W:1.99,wb:2.85,fa:1.55,r:.413,rim:.28,tw:.265,bot:.46,fb:.38,rb:.5,fl:.1,hf:1.16,hb:.04,cw:[1.1,1.27],be:[-2.4,1.32],tl:.07,tt:1.33,roof:[.44,1.86,-2.32,1.84],tum:.14,bev:.085,pil:[[.02,.12,.02],[-1.08,.1,0]],dp:.15,arch:.03,flare:.012,rails:1,step:1,wheel:{n:10,twin:0,col:'chrome'}},
{id:'x5',n:'بي إم دبليو X5',k:'جيب',c:'#1d4f91',L:4.935,W:2.0,wb:2.975,fa:1.6,r:.39,rim:.267,tw:.275,bot:.4,fb:.33,rb:.45,fl:.14,hf:.98,hb:.06,cw:[1.0,1.14],be:[-2.25,1.17],tl:.12,tt:1.15,roof:[.12,1.72,-1.85,1.64],tum:.18,bev:.1,pil:[[-.05,.12,.06],[-1.22,.1,-.25]],dp:.12,arch:.02,flare:.01,rails:1,step:0,wheel:{n:5,twin:1,col:'dark'}},
{id:'g',n:'مرسيدس G',k:'جيب',c:'#15181b',L:4.66,W:1.93,wb:2.89,fa:1.6,r:.4,rim:.255,tw:.275,bot:.5,fb:.45,rb:.55,fl:0,hf:1.24,hb:0,cw:[1.15,1.3],be:[-2.3,1.32],tl:0,tt:1.32,roof:[.93,1.94,-2.28,1.94],tum:.05,bev:.05,pil:[[.1,.1,0],[-1.05,.12,0]],dp:.12,arch:.08,flare:.05,rails:0,step:1,body:1,spare:1,wheel:{n:5,twin:1,col:'silv'}}];
LIST.forEach(s=>{s.hood=s.hf;s.nose=s.hf});
/* cars saved before this list, matched to the nearest new one */
const OLD={sport:'x5',lux:'lx',calm:'lx',big:'yukon',desert:'prado',mid:'lc'};
const COL=['#f2f3f1','#15181b','#8d9499','#1d4f91','#7c1620','#cdb58a','#2d4a3c'];
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),archR=s=>s.r+.075+(s.arch>.06?.02:0);

/* ---------- outlines ---------- */
/* round each corner that has a radius (third number) */
const fillet=P=>{const o=[],n=P.length;for(let i=0;i<n;i++){const p=P[i],r=p[2]||0;if(!r){o.push([p[0],p[1]]);continue}const a=P[(i+n-1)%n],b=P[(i+1)%n];let ux=a[0]-p[0],uy=a[1]-p[1],vx=b[0]-p[0],vy=b[1]-p[1];const la=Math.hypot(ux,uy),lb=Math.hypot(vx,vy);ux/=la;uy/=la;vx/=lb;vy/=lb;const t=Math.min(r,la*.45,lb*.45),s=[p[0]+ux*t,p[1]+uy*t],e=[p[0]+vx*t,p[1]+vy*t];for(let k=0;k<=6;k++){const q=k/6,w0=(1-q)*(1-q),w1=2*(1-q)*q,w2=q*q;o.push([w0*s[0]+w1*p[0]+w2*e[0],w0*s[1]+w1*p[1]+w2*e[1]])}}return o};
const dense=(P,st)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let k=0;k<n;k++)o.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}return o};
const archPts=(cx,r,ar,bot,n)=>{const t0=Math.asin(cl((bot-r)/ar,-.99,.99)),o=[];for(let k=0;k<=n;k++){const a=lerp(Math.PI-t0,t0,k/n);o.push([cx+ar*Math.cos(a),r+ar*Math.sin(a)])}return o};
/* lower body side outline */
const bodyOut=(s,lo)=>{const h=s.L/2,ra=s.fa-s.wb,ar=archR(s),n=lo?5:16,hx=h-s.fl,cx=s.cw[0];
 const P=[[h,s.fb,lo?0:.06],[hx,s.hf,lo?.05:.09],[lerp(hx,cx,.35),lerp(s.hf,s.cw[1],.35)+s.hb,0],[cx,s.cw[1],lo?0:.03],[s.be[0],s.be[1],lo?0:.03],[-h+s.tl,s.tt,lo?.05:.07],[-h,s.rb,lo?0:.06],[-h+.25,Math.max(s.bot,s.rb-.04),0]];
 for(const p of archPts(ra,s.r,ar,s.bot,n))P.push(p);for(const p of archPts(s.fa,s.r,ar,s.bot,n))P.push(p);P.push([h-.2,Math.max(s.bot,s.fb),0]);return fillet(P)};
/* glass house side outline */
const houseOut=s=>{const[xa,ya,xd,yd]=s.roof;return fillet([[s.cw[0]+.04,s.cw[1]-.06,0],[xa,ya,.07],[lerp(xa,xd,.5),Math.max(ya,yd)+.012,0],[xd,yd,.06],[s.be[0]-.04,s.be[1]-.06,0]])};
const extrude=(P,half,bev,seg,cs)=>{const sh=new T.Shape(P.map(p=>new T.Vector2(p[0],p[1]))),d=2*half-2*bev;let g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:seg,curveSegments:cs||3,steps:1});g.translate(0,0,-d/2);if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');g.deleteAttribute('normal');return g};
/* average normals across soft edges only, so creases stay crisp */
const smooth=(g,cosA)=>{const p=g.attributes.position.array,n=p.length/9,F=[],m=new Map(),N=new Float32Array(p.length),K=i=>Math.round(p[i]*2000)+'_'+Math.round(p[i+1]*2000)+'_'+Math.round(p[i+2]*2000),a=new T.Vector3,b=new T.Vector3,c=new T.Vector3;for(let i=0;i<n;i++){const o=i*9;a.fromArray(p,o);b.fromArray(p,o+3).sub(a);c.fromArray(p,o+6).sub(a);const f=b.clone().cross(c),l=f.length();F.push({v:f.clone().divideScalar(l||1),l});for(let j=0;j<3;j++){const k=K(o+j*3);(m.get(k)||m.set(k,[]).get(k)).push(i)}}for(let i=0;i<n;i++)for(let j=0;j<3;j++){const o=i*9+j*3,s=new T.Vector3;for(const q of m.get(K(o)))if(F[q].v.dot(F[i].v)>cosA||q===i)s.addScaledVector(F[q].v,F[q].l);s.normalize().toArray(N,o)}g.setAttribute('normal',new T.BufferAttribute(N,3));return g};
/* split one mesh into parts by a rule on each triangle (its face normal and centre) */
const split=(g,rule)=>{const p=g.attributes.position.array,nm=g.attributes.normal.array,o={},a=new T.Vector3,b=new T.Vector3,c=new T.Vector3;for(let i=0;i<p.length;i+=9){a.fromArray(p,i);b.fromArray(p,i+3).sub(a);c.fromArray(p,i+6).sub(a);const f=b.cross(c).normalize(),k=rule(f,(p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3);(o[k]||(o[k]={p:[],n:[]}));for(let j=0;j<9;j++){o[k].p.push(p[i+j]);o[k].n.push(nm[i+j])}}const r={};for(const k in o){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(o[k].p,3));q.setAttribute('normal',new T.Float32BufferAttribute(o[k].n,3));r[k]=q}return r};
const bend=(g,f)=>{const p=g.attributes.position.array;for(let i=0;i<p.length;i+=3)p[i+2]=f(p[i],p[i+1],p[i+2])};
/* body: rounded slab of the side outline, ends pulled in a little in plan */
const bodyGeo=(s,lo)=>{const h=s.L/2,x0=h-.42,g=extrude(dense(bodyOut(s,lo),lo?9:.07),s.W/2,lo?.07:s.bev,lo?1:4,lo?1:3);bend(g,(x,y,z)=>{const u=Math.max(0,(Math.abs(x)-x0)/(h-x0));return z*(1-.045*u*u)});return g};
const gHalf=s=>s.W/2-(s.body?.035:.075);
const tumZ=(s,y,z)=>{const y0=Math.min(s.cw[1],s.be[1])-.06,y1=Math.max(s.roof[1],s.roof[3]);return z*(1-s.tum*cl((y-y0)/(y1-y0),0,1.2))};
const houseGeo=(s,lo)=>{const g=extrude(houseOut(s),gHalf(s),lo?.04:.05,lo?1:3,lo?1:4);bend(g,(x,y,z)=>tumZ(s,y,z));return g};

/* ---------- painted faces ---------- */
/* colour, glow, roughness, metal */
const TY={chrome:['#dfe3e7',0,.08,1],sat:['#9aa0a6',0,.28,1],blk:['#070809',0,.16,0],mat:['#141516',0,.78,0],mesh:['#0b0c0d',0,.6,0],lens:['#1c2228',0,.04,.35],led:['#ffffff','#ffffff',.1,0],ledb:['#e6efff','#c9dcff',.1,0],proj:['#9aa9b8','#6f8aa8',.05,.6],amb:['#ff9c28','#5a2a00',.15,0],red:['#c0121c','#ff2a2a',.15,0],redd:['#5c0a10','#1a0000',.08,0],plate:['#f4f4f0',0,.55,0],ink:['#121212',0,.6,0],silv:['#b6bbc0',0,.35,.75],gold:['#d8b25a',0,.22,1],rbadge:['#d0102c',0,.3,0],blue:['#2f6fb8',0,.3,0],paint:['#888888',0,.3,.5]};
const painter=(wm,hm,y0,PX)=>{const cw=PX||1024,ch=Math.max(64,Math.min(1024,Math.round(cw*hm/wm/8)*8)),mk=()=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;return c},C=mk(),E=mk(),R=mk(),cx=C.getContext('2d'),ex=E.getContext('2d'),rx=R.getContext('2d');ex.fillStyle='#000';ex.fillRect(0,0,cw,ch);rx.fillStyle='rgb(0,140,0)';rx.fillRect(0,0,cw,ch);
 const X=z=>(z/wm+.5)*cw,Y=y=>(1-(y-y0)/hm)*ch,S=m=>m/wm*cw;
 const go=(t,draw)=>{const q=TY[t];for(const[k,col]of[[cx,q[0]],[ex,q[1]||'#000'],[rx,`rgb(0,${q[2]*255|0},${q[3]*255|0})`]]){k.save();k.fillStyle=k.strokeStyle=col;draw(k);k.restore()}};
 const P={X,Y,S,
  rect(t,z0,a0,z1,a1,r=0){const a=Math.min(z0,z1),b=Math.max(z0,z1),lo=Math.min(a0,a1),hi=Math.max(a0,a1);go(t,k=>{k.beginPath();if(k.roundRect&&r)k.roundRect(X(a),Y(hi),S(b-a),Y(lo)-Y(hi),S(r));else k.rect(X(a),Y(hi),S(b-a),Y(lo)-Y(hi));k.fill()})},
  poly(t,pts){go(t,k=>{k.beginPath();pts.forEach((p,i)=>i?k.lineTo(X(p[0]),Y(p[1])):k.moveTo(X(p[0]),Y(p[1])));k.closePath();k.fill()})},
  circ(t,z,y,r,r2){go(t,k=>{k.beginPath();k.arc(X(z),Y(y),S(r),0,7);if(r2)k.arc(X(z),Y(y),S(r2),7,0,true);k.fill('evenodd')})},
  wedge(t,z,y,r,a0,a1){go(t,k=>{k.beginPath();k.moveTo(X(z),Y(y));k.arc(X(z),Y(y),S(r),a0,a1);k.closePath();k.fill()})},
  ell(t,z,y,a,b){go(t,k=>{k.beginPath();k.ellipse(X(z),Y(y),S(a),S(b),0,0,7);k.fill()})},
  line(t,pts,w){go(t,k=>{k.lineWidth=Math.max(1.5,S(w));k.lineJoin=k.lineCap='round';k.beginPath();pts.forEach((p,i)=>i?k.lineTo(X(p[0]),Y(p[1])):k.moveTo(X(p[0]),Y(p[1])));k.stroke()})},
  text(t,s,z,y,hgt,wt='bold',sp=0){go(t,k=>{k.font=`${wt} ${S(hgt)|0}px Arial, Helvetica, sans-serif`;k.textAlign='center';k.textBaseline='middle';if(sp&&'letterSpacing'in k)k.letterSpacing=(S(sp)|0)+'px';k.fillText(s,X(z),Y(y))})},
  sym(f){f(1);f(-1)},
  plate(z,y){P.rect('ink',z-.265,y-.06,z+.265,y+.06,.012);P.rect('plate',z-.258,y-.053,z+.258,y+.053,.01);P.text('ink','12345',z+.04,y-.004,.075);P.rect('ink',z-.24,y-.042,z-.15,y+.042,.004);P.text('plate','KWT',z-.195,y,.028)},
  grid(t,z0,a0,z1,a1,st,w){const a=Math.min(z0,z1),b=Math.max(z0,z1);for(let z=a+st/2;z<b;z+=st)P.rect(t,z-w/2,a0,z+w/2,a1);for(let y=a0+st/2;y<a1;y+=st)P.rect(t,a,y-w/2,b,y+w/2)},
  tex(){const t=new T.CanvasTexture(C),e=new T.CanvasTexture(E),r=new T.CanvasTexture(R);t.encoding=e.encoding=T.sRGBEncoding;for(const q of[t,e,r])q.anisotropy=4;return{map:t,emissiveMap:e,roughnessMap:r,metalnessMap:r}}};return P};
const decalMat=(P,glow)=>new T.MeshStandardMaterial(Object.assign(P.tex(),{transparent:true,depthWrite:false,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:glow||1,roughness:1,metalness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));

/* fronts, in metres: z across the car from its centre, y height above the road */
const FR={
patrol(p){p.rect('blk',-.5,.66,.5,1.1,.04);for(let y=.7;y<1.07;y+=.062)p.rect('chrome',-.47,y,.47,y+.02,.008);
 p.poly('chrome',[[-.57,1.12],[-.5,1.12],[-.46,.72],[0,.64],[.46,.72],[.5,1.12],[.57,1.12],[.54,.69],[0,.585],[-.54,.69]]);
 p.circ('chrome',0,.88,.09,.072);p.rect('chrome',-.12,.862,.12,.898,.004);p.text('blk','NISSAN',0,.88,.028);
 p.sym(k=>{p.poly('lens',[[k*.57,1.135],[k*.95,1.125],[k*.96,1.0],[k*.6,.99]]);p.poly('led',[[k*.585,1.128],[k*.935,1.118],[k*.935,1.103],[k*.585,1.112]]);p.poly('led',[[k*.6,1.0],[k*.63,1.11],[k*.645,1.11],[k*.616,1.0]]);for(let i=0;i<3;i++)p.circ('proj',k*(.71+i*.075),1.05,.026);
  p.rect('mat',k*.64,.47,k*.93,.64,.03);p.rect('led',k*.68,.6,k*.89,.618,.006);p.rect('amb',k*.68,.57,k*.89,.585)});
 p.rect('mesh',-.6,.47,.6,.63,.04);p.grid('blk',-.58,.49,.58,.61,.03,.008);p.rect('silv',-.42,.41,.42,.47,.02);p.plate(0,.55)},
lc(p){p.poly('chrome',[[-.59,1.11],[.59,1.11],[.64,.62],[-.64,.62]]);p.poly('blk',[[-.55,1.09],[.55,1.09],[.6,.64],[-.6,.64]]);
 for(const y of[.7,.82,.94,1.03])p.rect('chrome',-.57,y,.57,y+.035,.008);p.ell('chrome',0,.88,.11,.075);p.ell('blk',0,.88,.09,.058);p.ell('chrome',0,.892,.045,.03);p.rect('chrome',-.008,.83,.008,.89);
 p.sym(k=>{p.poly('lens',[[k*.62,1.1],[k*.93,1.08],[k*.95,.95],[k*.64,.95]]);for(let i=0;i<3;i++)p.circ('proj',k*(.68+i*.085),1.03,.03);p.poly('led',[[k*.66,.96],[k*.93,.96],[k*.94,.98],[k*.67,.98]]);p.poly('led',[[k*.92,.96],[k*.945,.96],[k*.95,1.06],[k*.93,1.06]]);
  p.rect('mat',k*.66,.46,k*.94,.6,.03);p.rect('ledb',k*.7,.53,k*.82,.56,.01)});
 p.rect('mesh',-.64,.46,.64,.6,.03);p.grid('blk',-.62,.47,.62,.59,.035,.008);p.rect('silv',-.38,.4,.38,.46,.02);p.plate(0,.53)},
prado(p){p.rect('blk',-.66,.76,.66,1.13,.03);for(let y=.8;y<1.1;y+=.06)p.rect('mat',-.64,y,.64,y+.028);p.text('silv','TOYOTA',0,.945,.12,'900',.04);
 p.sym(k=>{p.rect('lens',k*.67,.92,k*.95,1.13,.02);p.rect('ledb',k*.7,1.02,k*.79,1.11,.01);p.rect('ledb',k*.81,1.02,k*.9,1.11,.01);p.rect('led',k*.69,.94,k*.93,.965,.006);p.rect('led',k*.915,.94,k*.935,1.11);p.rect('amb',k*.69,.975,k*.9,.995)});
 p.rect('mat',-.96,.42,.96,.74,.04);p.rect('mesh',-.6,.5,.6,.7,.02);p.grid('blk',-.58,.52,.58,.68,.04,.01);p.sym(k=>{p.rect('blk',k*.66,.5,k*.9,.66,.02);p.rect('led',k*.7,.62,k*.86,.64)});p.rect('silv',-.45,.42,.45,.48,.015);p.plate(0,.62)},
yukon(p){p.rect('sat',-.64,.6,.64,1.14,.05);p.rect('mesh',-.6,.64,.6,1.1,.04);p.grid('sat',-.58,.66,.58,1.08,.045,.008);p.rect('sat',-.6,.86,.6,.9);p.rect('rbadge',-.2,.82,.2,.95,.012);p.text('plate','GMC',0,.884,.11,'900');
 p.sym(k=>{p.poly('lens',[[k*.65,1.13],[k*.96,1.12],[k*.96,.98],[k*.66,.99]]);p.poly('led',[[k*.88,1.11],[k*.945,1.11],[k*.945,.7],[k*.92,.7],[k*.92,1.06],[k*.88,1.06]]);for(let i=0;i<2;i++)p.rect('proj',k*(.69+i*.09),1.02,k*(.76+i*.09),1.08,.01);
  p.rect('mat',k*.66,.46,k*.9,.66,.03)});p.rect('mat',-.66,.44,.66,.58,.03);p.rect('silv',-.4,.4,.4,.45,.02);p.plate(0,.51)},
tahoe(p){p.rect('mesh',-.62,.62,.62,1.06,.04);p.grid('blk',-.6,.64,.6,1.04,.05,.01);p.rect('chrome',-.66,.82,.66,.87,.01);p.poly('gold',[[-.12,.825],[-.04,.825],[-.04,.8],[.04,.8],[.04,.825],[.12,.825],[.12,.865],[.04,.865],[.04,.89],[-.04,.89],[-.04,.865],[-.12,.865]]);
 p.rect('chrome',-.98,1.08,.98,1.11,.008);p.sym(k=>{p.rect('led',k*.62,1.112,k*.96,1.135,.008);p.rect('lens',k*.66,.7,k*.95,1.06,.03);p.rect('proj',k*.7,.92,k*.78,1.02,.01);p.rect('proj',k*.82,.92,k*.9,1.02,.01);p.rect('amb',k*.7,.76,k*.9,.79);
  p.rect('mat',k*.66,.46,k*.92,.66,.03)});p.rect('mat',-.64,.44,.64,.6,.03);p.rect('silv',-.36,.4,.36,.45,.02);p.plate(0,.52)},
lx(p){const sp=[[-.5,1.1],[.5,1.1],[.42,.84],[.62,.44],[-.62,.44],[-.42,.84]];p.poly('chrome',sp.map(([z,y])=>[z*1.07,y+(y>1?.018:y<.5?-.018:0)]));p.poly('blk',sp);
 for(let y=.48;y<1.08;y+=.034){const w=y>.84?lerp(.42,.5,(y-.84)/.26):lerp(.62,.42,(y-.44)/.4);p.rect('chrome',-w+.02,y,w-.02,y+.012)}p.ell('chrome',0,.92,.11,.07);p.ell('blk',0,.92,.09,.055);p.text('chrome','L',0,.92,.09,'italic 700');
 p.sym(k=>{p.poly('lens',[[k*.56,1.1],[k*.94,1.08],[k*.95,.97],[k*.58,.98]]);for(let i=0;i<3;i++)p.circ('proj',k*(.63+i*.085),1.04,.024);p.poly('led',[[k*.57,.985],[k*.94,.975],[k*.94,.99],[k*.57,1.0]]);p.poly('led',[[k*.9,.98],[k*.93,.98],[k*.92,1.07],[k*.89,1.07]]);
  p.poly('mat',[[k*.66,.45],[k*.93,.45],[k*.93,.75],[k*.8,.75]]);p.poly('led',[[k*.72,.5],[k*.76,.5],[k*.86,.72],[k*.82,.72]])});p.rect('silv',-.3,.38,.3,.42,.01);p.plate(0,.58)},
x5(p){p.sym(k=>{p.rect('led',k*.04,.68,k*.35,.95,.07);p.rect('chrome',k*.05,.69,k*.34,.94,.065);p.rect('blk',k*.07,.71,k*.32,.92,.05);for(let z=.09;z<.31;z+=.035)p.rect('sat',k*z,.71,k*(z+.012),.92);
  p.poly('lens',[[k*.43,.93],[k*.9,.9],[k*.92,.84],[k*.45,.86]]);p.poly('led',[[k*.47,.905],[k*.8,.89],[k*.8,.875],[k*.47,.89]]);p.poly('led',[[k*.78,.89],[k*.8,.89],[k*.77,.845],[k*.75,.845]]);p.circ('proj',k*.6,.875,.018);p.circ('proj',k*.68,.872,.018);
  p.poly('mat',[[k*.6,.42],[k*.92,.42],[k*.92,.74],[k*.78,.74]]);p.grid('blk',k*.66,.45,k*.9,.7,.03,.006)});
 p.circ('chrome',0,.965,.04);p.circ('ink',0,.965,.033);p.wedge('blue',0,.965,.024,Math.PI,1.5*Math.PI);p.wedge('blue',0,.965,.024,0,.5*Math.PI);p.wedge('plate',0,.965,.024,.5*Math.PI,Math.PI);p.wedge('plate',0,.965,.024,1.5*Math.PI,2*Math.PI);
 p.poly('mesh',[[-.42,.42],[.42,.42],[.46,.6],[-.46,.6]]);p.grid('blk',-.42,.44,.42,.58,.03,.006);p.plate(0,.585)},
g(p){p.rect('blk',-.44,.78,.44,1.18,.02);for(const y of[.86,.96,1.06])p.rect('paint',-.42,y,.42,y+.06,.01);p.circ('chrome',0,.99,.095,.08);p.circ('blk',0,.99,.08);
 p.line('chrome',[[0,.99],[0,1.07]],.014);p.line('chrome',[[0,.99],[-.068,.95]],.014);p.line('chrome',[[0,.99],[.068,.95]],.014);
 p.sym(k=>{p.circ('chrome',k*.66,1.0,.135);p.circ('lens',k*.66,1.0,.125);p.circ('led',k*.66,1.0,.112,.096);p.circ('proj',k*.66,1.0,.05);
  p.rect('mat',k*.6,.46,k*.95,.72,.02);p.circ('ledb',k*.82,.6,.04)});p.rect('mat',-.95,.46,.95,.6,.02);p.rect('silv',-.3,.46,.3,.5,.01);p.plate(0,.68)}};
/* backs, z across as seen from behind */
const RR={
patrol(p){p.sym(k=>{p.poly('red',[[k*.44,1.25],[k*.97,1.24],[k*.97,1.0],[k*.9,1.0],[k*.9,1.17],[k*.44,1.17]]);p.poly('led',[[k*.46,1.215],[k*.95,1.21],[k*.95,1.2],[k*.46,1.205]])});p.rect('chrome',-.44,1.18,.44,1.24,.01);p.text('blk','PATROL',0,1.21,.045,'700',.03);
 p.rect('blk',-.36,.8,.36,.98,.02);p.plate(0,.89);p.rect('mat',-.98,.54,.98,.7,.03);p.sym(k=>p.rect('redd',k*.78,.6,k*.92,.64))},
lc(p){p.sym(k=>{p.poly('red',[[k*.66,1.27],[k*.97,1.27],[k*.97,.95],[k*.88,.95],[k*.88,1.16],[k*.66,1.16]]);p.rect('led',k*.7,1.235,k*.95,1.25)});p.rect('chrome',-.62,1.17,.62,1.22,.01);p.text('blk','LAND CRUISER',0,1.195,.035,'700',.02);
 p.rect('blk',-.36,.8,.36,.98,.02);p.plate(0,.89);p.rect('mat',-.96,.52,.96,.7,.03);p.rect('silv',-.5,.52,.5,.58)},
prado(p){p.sym(k=>{p.rect('red',k*.82,.86,k*.96,1.27,.02);p.rect('led',k*.86,.9,k*.875,1.23)});p.text('chrome','TOYOTA',0,1.17,.07,'900',.03);p.text('chrome','PRADO',-.62,1.06,.035,'700',.02);
 p.rect('blk',-.36,.8,.36,.98,.02);p.plate(0,.89);p.rect('mat',-.97,.55,.97,.74,.03);p.rect('silv',-.4,.55,.4,.6);p.sym(k=>p.rect('redd',k*.7,.62,k*.85,.66))},
yukon(p){p.sym(k=>{p.poly('red',[[k*.72,1.32],[k*.98,1.32],[k*.98,.86],[k*.72,.86],[k*.72,.92],[k*.92,.92],[k*.92,1.26],[k*.72,1.26]]);p.rect('led',k*.94,.9,k*.955,1.28);p.rect('lens',k*.74,.94,k*.9,1.24,.01)});
 p.rect('sat',-.7,1.18,.7,1.23,.01);p.rect('rbadge',-.13,1.1,.13,1.17,.01);p.text('plate','GMC',0,1.135,.06,'900');p.text('chrome','YUKON',.5,1.06,.04,'700',.02);p.rect('blk',-.36,.8,.36,.98,.02);p.plate(0,.89);p.rect('mat',-1,.54,1,.72,.03)},
tahoe(p){p.sym(k=>{p.rect('red',k*.74,.92,k*.98,1.31,.02);p.rect('led',k*.76,1.12,k*.96,1.14);p.rect('led',k*.94,.95,k*.955,1.29);p.rect('redd',k*.76,.95,k*.9,1.08,.01)});
 p.rect('mat',-.72,1.17,.72,1.22,.01);p.poly('gold',[[-.09,1.18],[-.03,1.18],[-.03,1.16],[.03,1.16],[.03,1.18],[.09,1.18],[.09,1.21],[.03,1.21],[.03,1.23],[-.03,1.23],[-.03,1.21],[-.09,1.21]]);p.text('chrome','TAHOE',-.5,1.06,.04,'700',.02);
 p.rect('blk',-.36,.8,.36,.98,.02);p.plate(0,.89);p.rect('mat',-1,.54,1,.72,.03)},
lx(p){p.rect('red',-.96,1.21,.96,1.24,.01);p.rect('led',-.94,1.222,.94,1.23);p.sym(k=>{p.poly('red',[[k*.7,1.24],[k*.97,1.24],[k*.97,1.0],[k*.9,1.0],[k*.88,1.17],[k*.7,1.18]]);p.poly('led',[[k*.72,1.235],[k*.95,1.235],[k*.95,1.02],[k*.935,1.02],[k*.935,1.22],[k*.72,1.22]])});
 p.text('chrome','L E X U S',0,1.14,.05,'500',.02);p.rect('blk',-.36,.8,.36,.98,.02);p.plate(0,.89);p.rect('mat',-.98,.52,.98,.7,.03);p.rect('chrome',-.7,.56,.7,.58)},
x5(p){p.sym(k=>{p.poly('red',[[k*.42,1.1],[k*.96,1.08],[k*.97,.94],[k*.86,.94],[k*.84,1.02],[k*.44,1.04]]);p.poly('led',[[k*.46,1.075],[k*.94,1.06],[k*.94,1.045],[k*.46,1.06]]);p.poly('led',[[k*.88,1.05],[k*.9,1.05],[k*.89,.96],[k*.875,.96]]);p.poly('redd',[[k*.6,1.04],[k*.84,1.03],[k*.84,1.0],[k*.6,1.01]])});
 p.circ('chrome',0,1.03,.038);p.circ('ink',0,1.03,.031);p.wedge('blue',0,1.03,.022,Math.PI,1.5*Math.PI);p.wedge('blue',0,1.03,.022,0,.5*Math.PI);p.wedge('plate',0,1.03,.022,.5*Math.PI,Math.PI);p.wedge('plate',0,1.03,.022,1.5*Math.PI,2*Math.PI);
 p.text('chrome','X5',.6,.92,.05,'700');p.rect('blk',-.34,.74,.34,.9,.02);p.plate(0,.82);p.rect('mat',-.98,.46,.98,.64,.03);p.sym(k=>p.rect('chrome',k*.52,.47,k*.76,.53,.025))},
g(p){p.sym(k=>{p.rect('chrome',k*.82,.64,k*.95,.98,.01);p.rect('red',k*.83,.82,k*.94,.97,.008);p.rect('amb',k*.83,.73,k*.94,.81);p.rect('plate',k*.83,.65,k*.94,.72)});p.plate(-.45,.75);p.rect('mat',-.96,.56,.96,.66,.02)}};

/* side: door cut lines, handle recesses, fuel door */
const sideDecal=s=>{const h=s.L/2,x0=h-.44,y0=s.bot+s.bev+.02,y1=Math.min(s.cw[1],s.be[1])-s.bev-.03,p=painter(2*x0,y1-y0,y0,2048),ra=s.fa-s.wb,ar=archR(s)+.05,B=s.pil[0][0],C=s.pil[1][0],cx=Math.max(s.cw[0]-.03,s.fa+ar*.97),L=pts=>p.line('mat',pts,.007);
 L([[cx,y1],[cx,y0]]);L([[B+.07,y1],[B+.07,y0]]);
 const a0=Math.acos(cl((C+.05-ra)/ar,-1,1)),arc=[];for(let k=0;k<=10;k++){const a=lerp(a0,Math.PI*.97,k/10);arc.push([ra+ar*Math.cos(a),s.r+ar*Math.sin(a)])}L([[C+.05,y1],...arc]);
 L([[cx,y0+.015],[arc[arc.length-1][0],y0+.015]]);L([[ra-.42,s.be[1]-.27],[ra-.24,s.be[1]-.27],[ra-.24,s.be[1]-.13],[ra-.42,s.be[1]-.13],[ra-.42,s.be[1]-.27]]);if(s.body)p.rect('mat',-x0,s.bot+.2,x0,s.bot+.26,.01);
 const g=new T.PlaneGeometry(2*x0,y1-y0);g.translate(0,(y0+y1)/2,s.W/2+.004);const m=decalMat(p),a=new T.Mesh(g,m),b=new T.Mesh(g,m);b.scale.z=-1;return[a,b]};

/* ---------- wheels ---------- */
const rimGeo=(w,ri,ro,R)=>{const sh=new T.Shape();sh.absarc(0,0,R,0,Math.PI*2,false);const n=w.n,sp=[],d=w.twin?.11:0;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.PI/2;if(d)sp.push(a-d/2,a+d/2);else sp.push(a)}const sw=(w.twin?.022:.034)*(w.fat?1.5:1);
 for(let i=0;i<sp.length;i++){const a0=sp[i],a1=i+1<sp.length?sp[i+1]:sp[0]+Math.PI*2,gap=a1-a0,rin=Math.max(ri,sw*1.3/Math.max(.02,gap/2-.001));if(rin>ro-.02)continue;const o0=a0+sw/ro,o1=a1-sw/ro,i0=a0+sw/rin,i1=a1-sw/rin;if(i1<=i0+.01||o1<=o0+.01)continue;const hp=new T.Path();
  for(let k=0;k<=8;k++){const a=lerp(o0,o1,k/8);k?hp.lineTo(ro*Math.cos(a),ro*Math.sin(a)):hp.moveTo(ro*Math.cos(a),ro*Math.sin(a))}for(let k=8;k>=0;k--){const a=lerp(i0,i1,k/8);hp.lineTo(rin*Math.cos(a),rin*Math.sin(a))}hp.closePath();sh.holes.push(hp)}
 return new T.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelThickness:.008,bevelSize:.006,bevelSegments:1,curveSegments:24})};
const tireGeo=(r,rim,tw)=>{const w=tw/2,P=[[rim*.99,-w*.8],[rim*1.06,-w*.95],[lerp(rim,r,.55),-w*1.04],[r*.97,-w*.95],[r,-w*.72],[r,w*.72],[r*.97,w*.95],[lerp(rim,r,.55),w*1.04],[rim*1.06,w*.95],[rim*.99,w*.8]];return new T.LatheGeometry(P.map(p=>new T.Vector2(p[0],p[1])),40).rotateX(Math.PI/2)};
const wheels=(s,M)=>{const g=new T.Group(),w=s.wheel,R=s.rim,trk=s.W/2-s.tw/2-.03,oz=s.tw/2*.62,tire=tireGeo(s.r,R,s.tw),rim=rimGeo(w,R*.3,R*.86,R*.985),barrel=new T.CylinderGeometry(R,R,s.tw*.8,28,1,true).rotateX(Math.PI/2),back=new T.CircleGeometry(R,24),disc=new T.CylinderGeometry(R*.7,R*.7,.03,28).rotateX(Math.PI/2),cap=new T.CylinderGeometry(R*.15,R*.15,.02,20).rotateX(Math.PI/2),lip=new T.TorusGeometry(R*.985,.012,6,40),cal=new T.BoxGeometry(.12,.2,.07),rm=M[w.col]||M.silv;
 for(const x of[s.fa,s.fa-s.wb])for(const sd of[1,-1]){const q=new T.Group();q.position.set(x,s.r,sd*trk);if(sd<0)q.scale.z=-1;const add=(geo,m,z,px,py)=>{const o=new T.Mesh(geo,m);o.position.set(px||0,py||0,z||0);o.castShadow=true;q.add(o);return o};add(tire,M.t);add(rim,rm,oz);add(lip,M.chrome,oz+.03);add(barrel,M.d,-.02);add(back,M.d,-s.tw*.3);add(disc,M.rot,oz-.09);add(cal,M.cal,oz-.06,-R*.55,R*.1);add(cap,M.blkG,oz+.04);g.add(q)}return g};

/* ---------- the whole car ---------- */
const mats=(color,wrap)=>{const W=wrap||(m=>m),M={p:new T.MeshPhysicalMaterial({color,roughness:.28,metalness:.55,clearcoat:1,clearcoatRoughness:.05}),g:new T.MeshPhysicalMaterial({color:0x0c1217,roughness:.03,metalness:.2,clearcoat:1,clearcoatRoughness:.02,side:T.DoubleSide}),k:new T.MeshStandardMaterial({color:0x0b0c0d,roughness:.22,metalness:.1}),d:new T.MeshStandardMaterial({color:0x141516,roughness:.85}),chrome:new T.MeshStandardMaterial({color:0xe6e9ec,roughness:.06,metalness:1}),silv:new T.MeshStandardMaterial({color:0xc3c7cb,roughness:.22,metalness:.95}),dark:new T.MeshStandardMaterial({color:0x2c2f33,roughness:.25,metalness:.9}),t:new T.MeshStandardMaterial({color:0x161718,roughness:.93}),rot:new T.MeshStandardMaterial({color:0x3a3c3f,roughness:.6,metalness:.6}),cal:new T.MeshStandardMaterial({color:0x2a2b2d,roughness:.5,metalness:.4}),blkG:new T.MeshStandardMaterial({color:0x0b0c0d,roughness:.2,metalness:.3}),amb:new T.MeshStandardMaterial({color:0xff9a28,emissive:0xff8a10,emissiveIntensity:.35,roughness:.2})};for(const k in M)M[k]=W(M[k],'car-'+k);return M};
const build=(s,color,wrap)=>{const o=new T.Group(),M=mats(color,wrap),h=s.L/2,ra=s.fa-s.wb,ar=archR(s),add=(geo,m,sh=true)=>{const q=new T.Mesh(geo,m);q.castShadow=sh;q.receiveShadow=true;o.add(q);return q};
 /* body: wheel wells and underside dark, the rest paint */
 const bp=split(smooth(bodyGeo(s),.8),(n,x,y)=>n.y<-.55||(Math.hypot(x-s.fa,y-s.r)<ar+.01||Math.hypot(x-ra,y-s.r)<ar+.01)&&Math.abs(n.z)<.9?'d':'p');for(const k in bp)add(bp[k],M[k]);
 /* glass house: windscreen and back glass are glass, roof is paint, sides are the black window surround */
 const hp=split(smooth(houseGeo(s),.85),n=>Math.abs(n.z)<.5&&Math.abs(n.x)>.3?'g':n.y>.6&&Math.abs(n.z)<.6?'p':Math.abs(n.z)>.8?(s.body?'p':'k'):'p');for(const k in hp)add(hp[k],M[k]);
 /* side glass, cut by the pillars */
 {const[xa,ya,xd,yd]=s.roof,yb=Math.max(s.cw[1],s.be[1])+.04,top=x=>lerp(ya,yd,(xa-x)/(xa-xd))-.075,fl=y=>lerp(s.cw[0],xa,(y-s.cw[1])/(ya-s.cw[1]))-.11,rl=y=>lerp(s.be[0],xd,(y-s.be[1])/(yd-s.be[1]))+s.dp;
  const yt=Math.min(top(fl(ya)),top(rl(yd))),q0=[[fl(yb),yb],[fl(yt),yt],[rl(yt),yt],[rl(yb),yb]];
  const clip=(P,f)=>{const r=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],fa=f(a),fb=f(b);if(fa>=0)r.push(a);if(fa*fb<0){const t=fa/(fa-fb);r.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}return r};
  const E=[[1e9,0,0],...s.pil.slice().sort((a,b)=>b[0]-a[0]),[-1e9,0,0]];
  for(let i=0;i<E.length-1;i++){const A=E[i],Bp=E[i+1];let P=q0;if(A[0]<1e8)P=clip(P,p=>(A[0]-A[1]/2+A[2]*(p[1]-yb))-p[0]);if(Bp[0]>-1e8)P=clip(P,p=>p[0]-(Bp[0]+Bp[1]/2+Bp[2]*(p[1]-yb)));if(P.length<3)continue;
   const geo=new T.ShapeGeometry(new T.Shape(fillet(P.map(p=>[p[0],p[1],.03])).map(p=>new T.Vector2(p[0],p[1]))));const pa=geo.attributes.position;for(let j=0;j<pa.count;j++)pa.setZ(j,tumZ(s,pa.getY(j),gHalf(s)+.006));geo.computeVertexNormals();add(geo,M.g,false);add(geo,M.g,false).scale.z=-1}}
 /* arch trims, sill cladding, running boards */
 if(s.arch)for(const x of[s.fa,ra]){const sh=new T.Shape(),t0=Math.asin(cl((s.bot-.04-s.r)/(ar+s.arch),-.99,.99)),t1=Math.asin(cl((s.bot-.04-s.r)/ar,-.99,.99)),wd=s.W+2*s.flare-.02;sh.absarc(x,s.r,ar+s.arch,t0,Math.PI-t0,false);sh.absarc(x,s.r,ar,Math.PI-t1,t1,true);add(new T.ExtrudeGeometry(sh,{depth:wd,bevelEnabled:true,bevelThickness:.01,bevelSize:.008,bevelSegments:1,curveSegments:20}).translate(0,0,-wd/2),s.arch>.04?M.d:M.p)}
 if(s.rock)add(new T.BoxGeometry(s.wb-2*ar-.02,s.rock,s.W+.02).translate(s.fa-s.wb/2,s.bot+s.rock/2-.02,0),M.d);
 if(s.step){const L=s.wb-2*ar-.08;for(const z of[1,-1]){add(new T.BoxGeometry(L,.05,.2).translate(s.fa-s.wb/2,s.bot-.06,z*(s.W/2-.06)),M.k);add(new T.BoxGeometry(L,.012,.03).translate(s.fa-s.wb/2,s.bot-.03,z*(s.W/2+.035)),M.silv)}}
 /* mirrors, handles, rails, spare wheel */
 for(const z of[1,-1]){const mx=s.cw[0]-.16,my=s.cw[1]+.13;add(new T.SphereGeometry(1,18,12).scale(.07,.1,.15).translate(mx,my,z*(s.W/2+.15)),M.p);add(new T.BoxGeometry(.08,.04,.14).translate(mx+.02,my-.05,z*(s.W/2+.05)),M.k);add(new T.BoxGeometry(.012,.018,.1).translate(mx+.055,my-.02,z*(s.W/2+.17)),M.amb);
  for(const x of[s.pil[0][0]-.22,s.pil[1][0]-.18])add(new T.BoxGeometry(.2,.032,.03).translate(x,s.be[1]-.185,z*(s.W/2+.012)),s.wheel.col==='chrome'||s.id==='lx'?M.chrome:M.p);
  if(s.rails){const[xa,ya,xd,yd]=s.roof,zz=z*gHalf(s)*(1-s.tum)*.86;add(new T.BoxGeometry(xa-xd-.1,.035,.035).translate((xa+xd)/2,Math.max(ya,yd)+(s.id==='x5'?.02:.065),zz),s.id==='x5'?M.silv:M.k);if(s.id!=='x5')for(const x of[xa-.12,xd+.12])add(new T.BoxGeometry(.1,.07,.03).translate(x,lerp(ya,yd,(xa-x)/(xa-xd))+.03,zz),M.k)}
  if(s.id==='g'){for(const x of[s.cw[0]-.1,s.pil[0][0]-.12,s.pil[0][0]])add(new T.BoxGeometry(.05,.12,.02).translate(x,s.be[1]-.25,z*(s.W/2+.012)),M.k);add(new T.BoxGeometry(.12,.035,.09).translate(h-.12,s.hf+.015,z*(s.W/2-.08)),M.amb)}}
 if(s.spare){const q=new T.Group();q.position.set(-h-.15,1.0,0);q.rotation.y=Math.PI/2;q.add(new T.Mesh(tireGeo(s.r,s.rim,s.tw),M.t));q.add(new T.Mesh(new T.CylinderGeometry(s.r*1.01,s.r*1.01,s.tw*.9,40).rotateX(Math.PI/2),M.p));const ring=new T.Mesh(new T.TorusGeometry(s.r*.55,.012,6,40),M.chrome);ring.position.z=s.tw*.46;q.add(ring);q.traverse(m=>m.castShadow=true);o.add(q)}
 /* painted front, back and sides */
 TY.paint=[typeof color==='string'?color:'#'+new T.Color(color).getHexString(),0,.28,.55];
 {const y0=s.fb+.04,y1=s.hf-.06,Wd=(s.W-2*s.bev)*(1-.045)-.01,p=painter(Wd,y1-y0,y0,1024);FR[s.id](p,s);const g=new T.PlaneGeometry(Wd,y1-y0).rotateY(Math.PI/2).rotateZ(Math.atan2(s.fl,s.hf-s.fb));const q=add(g,decalMat(p,1.1),false);q.position.set(h-s.fl*((y0+y1)/2-s.fb)/(s.hf-s.fb)+.007,(y0+y1)/2,0);o.front=q}
 {const y0=s.rb+.03,y1=s.tt-.06,Wd=(s.W-2*s.bev)*(1-.045)-.01,p=painter(Wd,y1-y0,y0,1024);RR[s.id](p,s);const g=new T.PlaneGeometry(Wd,y1-y0).rotateY(-Math.PI/2).rotateZ(-Math.atan2(s.tl,s.tt-s.rb));const q=add(g,decalMat(p,1),false);q.position.set(-h+s.tl*((y0+y1)/2-s.rb)/(s.tt-s.rb)-.007,(y0+y1)/2,0)}
 for(const m of sideDecal(s)){m.castShadow=false;o.add(m)}
 o.add(wheels(s,M));o.paint=M.p;o.spec=s;return o};

/* ---------- light copies for traffic and parked cars: one mesh, colour per corner, front along +z ---------- */
const merge=gs=>{let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;for(const g of gs){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);C.set(g.attributes.color.array,o);o+=g.attributes.position.array.length}const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(P,3));r.setAttribute('normal',new T.BufferAttribute(N,3));r.setAttribute('color',new T.BufferAttribute(C,3));r.rotateY(-Math.PI/2);return r};
const tint=(g,f)=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position.array,n=g.attributes.normal.array,c=new Float32Array(p.length);for(let i=0;i<p.length;i+=9){const v=f(n[i],n[i+1],n[i+2],(p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3);for(let j=0;j<3;j++)c.set(v,i+j*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g};
const lo=id=>{const s=LIST.find(x=>x.id===id)||LIST[0],h=s.L/2,ra=s.fa-s.wb,ar=archR(s),W=[1,1,1],D=[.05,.055,.06],G=[.03,.04,.05],S=[.62,.64,.66],gs=[];
 const b=bodyGeo(s,1);b.computeVertexNormals();gs.push(tint(b,(nx,ny,nz,x,y)=>ny<-.5||(Math.hypot(x-s.fa,y-s.r)<ar+.01||Math.hypot(x-ra,y-s.r)<ar+.01)&&Math.abs(nz)<.9?D:W));
 const hs=houseGeo(s,1);hs.computeVertexNormals();gs.push(tint(hs,(nx,ny,nz)=>Math.abs(nz)<.5&&Math.abs(nx)>.3?G:ny>.6&&Math.abs(nz)<.6?W:G));
 gs.push(tint(new T.BoxGeometry(.02,(s.hf-s.fb)*.5,s.W*.55).translate(h-s.fl*.5+.01,(s.fb+s.hf)/2+.04,0),()=>D));
 for(const x of[s.fa,ra])for(const z of[1,-1]){gs.push(tint(new T.CylinderGeometry(s.r,s.r,s.tw,10).rotateX(Math.PI/2).translate(x,s.r,z*(s.W/2-s.tw/2-.03)),()=>D));gs.push(tint(new T.CylinderGeometry(s.rim*.9,s.rim*.9,.01,10).rotateX(Math.PI/2).translate(x,s.r,z*(s.W/2-.03)),()=>S))}
 return merge(gs)};
const loLamps=id=>{const s=LIST.find(x=>x.id===id)||LIST[0],h=s.L/2,gs=[],q=(w,hh,x,y,z,c)=>gs.push(tint(new T.BoxGeometry(.05,hh,w).translate(x,y,z),()=>c));
 for(const z of[1,-1]){q(.34,.07,h-s.fl+.01,s.hf-.1,z*s.W*.36,[1.6,1.5,1.25]);q(.14,.26,-h+s.tl*.5-.01,s.tt-.2,z*s.W*.41,[1.5,.08,.05])}return merge(gs)};

/* turntable preview */
const show=(cv,id,color)=>{let R;const gc=document.createElement('canvas');try{R=new T.WebGLRenderer({canvas:gc,antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){return null}R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;const S=new T.Scene,C=new T.PerspectiveCamera(26,1,.1,60),E=new T.Scene;E.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 n=normalize(d);vec3 sky=mix(vec3(.78,.84,.9),vec3(.38,.52,.75),smoothstep(0.,.7,n.y));vec3 c=n.y>0.?sky:vec3(.3,.29,.27);c+=vec3(5.)*pow(max(dot(n,normalize(vec3(.4,.7,.5))),0.),300.);c+=vec3(1.4)*smoothstep(.04,.1,n.y)*(1.-smoothstep(.2,.3,n.y))*smoothstep(.2,.6,abs(n.z));gl_FragColor=vec4(c*1.1,1.);}'})));const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(E,.01).texture;S.add(new T.HemisphereLight(0xdfeaff,0x6b5f50,.45));const l=new T.DirectionalLight(0xfff4e6,1.8);l.position.set(3,7,4);l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-4,right:4,top:4,bottom:-4});S.add(l);const f=new T.Mesh(new T.PlaneGeometry(20,20).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.4}));f.receiveShadow=true;S.add(f);
 const o={a:.62,car:null,on:true,set(i,c){if(o.car)o.free();o.car=build(LIST.find(x=>x.id===(OLD[i]||i))||LIST[0],c);S.add(o.car);o.draw()},color(c){o.set(o.car.spec.id,c)},free(){S.remove(o.car);o.car.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material){for(const k of['map','emissiveMap','roughnessMap'])if(m.material[k])m.material[k].dispose();m.material.dispose()}})},draw(){const w=cv.clientWidth||300,h=cv.clientHeight||170,p=Math.min(2,devicePixelRatio||1);if(gc.width!==Math.round(w*p)||gc.height!==Math.round(h*p)){R.setPixelRatio(1);R.setSize(Math.round(w*p),Math.round(h*p),false);C.aspect=w/h;C.updateProjectionMatrix()}const d=Math.max(9.2,17.5/(w/h));C.position.set(Math.cos(o.a)*d,d*.2+.4,Math.sin(o.a)*d);C.lookAt(0,.8,0);R.render(S,C);cv.src=gc.toDataURL('image/png')},end(){o.on=false;o.free();S.environment.dispose();pm.dispose();R.dispose();R.forceContextLoss()}};o.set(id,color);return o};
return{LIST,COL,OLD,build,show,lo,loLamps}})();
