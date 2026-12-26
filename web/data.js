/* Map data: packs, tiles, search, routing. Everything is served from this page's own files. */
window.KW=(()=>{
const K={};const wait={};
const dec=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const gun=async u=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const jget=async n=>{for(let k=0;;k++){try{const r=await fetch('data/'+n);if(!r.ok)throw Error(r.status);return r}catch(e){if(k>1)throw e;await new Promise(r=>setTimeout(r,500*(k+1)))}}};
const part=async n=>(await file(K.ix.f[n]))[n];K.gz=async n=>gun(dec(n in K.ix.f?await part(n):(await (await jget(n+'.json')).json()).gz));
const lru=(max,fn)=>{const m=new Map();return k=>{let v=m.get(k);if(v){m.delete(k);m.set(k,v);return v}v=fn(k);m.set(k,v);v.catch(()=>m.delete(k));if(m.size>max)m.delete(m.keys().next().value);return v}};
const file=lru(5,async k=>(await jget('m'+k+'.json')).json());
K.pack=lru(34,async n=>{const b=await K.gz(n),l=new DataView(b.buffer).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+l)));return{get:k=>{const e=h[k];return e&&b.slice(4+l+e[0],4+l+e[0]+e[1])},keys:Object.keys(h)}});
const img=lru(8,async n=>createImageBitmap(new Blob([dec(await part(n))],{type:'image/webp'})));
K.init=async()=>{K.ix=await (await jget('index.json')).json();K.vs=new Set(K.ix.v);K.bs=new Set(K.ix.b);const t=K.ix.tree;K.trees=new Float64Array(t.length);let x=0,y=0;for(let i=0;i<t.length;i+=2){x+=t[i];y+=t[i+1];K.trees[i]=46+x/1e5;K.trees[i+1]=28+y/1e5}const bt=K.ix.btree||[];K.btrees=new Float64Array(bt.length);x=0;y=0;for(let i=0;i<bt.length;i+=2){x+=bt[i];y+=bt[i+1];K.btrees[i]=46+x/1e5;K.btrees[i+1]=28+y/1e5}};
let fonts=null;const E0=new ArrayBuffer(0);
const crop=async(b,x,y,s)=>createImageBitmap(b,x,y,s,s,{resizeWidth:256,resizeHeight:256,resizeQuality:'medium'});
K.protocol=async p=>{const u=p.url.slice(5).split('/');
 if(u[0]==='g'){fonts=fonts||jget('fonts.json').then(r=>r.json());const f=(await fonts)[decodeURIComponent(u[1])+'-'+u[2]];return{data:f?dec(f).buffer:E0}}
 const z=+u[1],x=+u[2],y=+u[3];
 if(u[0]==='v'){let n='v_base';if(z>10){const a=(x>>z-11)+'_'+(y>>z-11);if(!K.vs.has(a))return{data:E0};n='v_'+a}const d=(await K.pack(n)).get(z+'/'+x+'/'+y);return{data:d?d.buffer:E0}}
 const base=async()=>{const s=256*2**(11-z);return{data:await crop(await img('s_base'),x*s-1288*256,y*s-844*256,s)}};
 if(z<=11)return base();const k=z-11,a=(x>>k)+'_'+(y>>k),n=K.ix.s[a];if(!n)return base();const s=n/2**k;return{data:await crop(await img('s_'+a),(x&(1<<k)-1)*s,(y&(1<<k)-1)*s,s)}};
/* ---- search ---- */
K.norm=t=>(t||'').toLowerCase().replace(/[ً-ٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ڤ/g,'ف').replace(/چ/g,'ج').replace(/پ/g,'ب').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[^a-z0-9ء-ي]+/g,' ').trim();
/* corrections to the open place data: wrong pins, adverts, wrong categories and the names people really use */
const RING=[['صباح الاول','الاول','1st','first'],['خالد يوسف المرزوق','الثاني','2nd','second'],['عبدالله علي عبدالوهاب المطوع','الثالث','3rd','third'],['حسين بن علي الرومي','الرابع','4th','fourth'],['الشيخ زايد بن سلطان','الخامس','5th','fifth'],['جاسم محمد الخرافي','السادس','6th','sixth'],['السلطان قابوس','السابع','7th','seventh']];
const HOSP=[[/جابر.*(مسلح|عسكر)|عسكري|armed forces|military|askari/i,48.0386,29.2509],[/صباح|\bal ?-?saba\b|sabah hosp|saba hosp|tb saba/i,47.90407,29.3261],[/[اأ]مير[يى]|amiri|amerii|amery/i,47.9877,29.3878],[/جهرا|الجَهْر|jahra|jahara|jhara/i,47.6781,29.337],[/فرواني|farwan/i,47.9049,29.2711],[/عدان|\badan/i,48.0957,29.1355],[/مبارك|mubarak|mbarak/i,48.0344,29.327],[/جابر|jaber/i,48.0156,29.2765],[/راز[يى]|razi/i,47.8932,29.3228],[/سينا|sina/i,47.9024,29.3227],[/هادي|hadi/i,48.0459,29.3216],[/سيف|seef|saif/i,48.0924,29.3332],[/[اأ]حمدي|ahmadi/i,48.0672,29.0948],[/راشد|rashed|rashid/i,48.056,29.3284]];
const AD=/\d{8}|\d{4}[ -]\d{4}|نقل عفش|شراء ال?[اأ]ثاث|ال?[اأ]ثاث ال?مستعمل|تسليك|فني صحي|رقم فني|فني ستلايت|مكافحة حشرات|كراج متنقل|بنشر متنقل|خايس/;
const PARK=/حديق|منتز|حدائق|حدايق|\bparks?\b(?! tower)|garden|ممش|بارك|zoo|واح|playground|oasis|lake|بحيرة|reserve|محمية|مزرع|farm|لاند|land|walk|ساحة|square|مشتل|نافور|fountain|resort|زهور|green|corniche|كورنيش|boulevard|magic planet|future kid|خضرا/i;
const TOOTH=/[اأ]سنان|dental|dent|teeth|smile|ابتسام|ortho(dont)|مختبر|laborat|\blabs?\b|بيطر|\bvet|animal|pharm|صيدل|optic|نظار|جناح|ward|\bW\d|عمليات|مشرح|laser|ليزر|تجميل|beauty|spa\b|cosmetic|masjid|مسجد|كوفي|coffee|PCR|company|medical devices|equipment/i;
const fixPlaces=()=>{const out=[];for(const p of K.P){const t=p.n+' '+p.e;if(!p.n.trim()||AD.test(p.n))continue;
  /* places named after Kuwait airport that stand far from it, like one inside the old Ahmadi souq */if(/مطار|airport/i.test(t)&&!/^طريق|hotel|فندق|\bway\b/i.test(t)&&K.dist(p.x,p.y,47.975,29.245)>6500)continue;
  if(p.c===6||p.c===23){if(p.r<3&&/مستشف|hospital|حوادث/i.test(t)&&!/عبد ?ال?الله|abdull|clinic of/i.test(t)){const h=HOSP.find(h=>h[0].test(t));if(h&&K.dist(p.x,p.y,h[1],h[2])>2300)continue}}
  if(p.c===13&&p.r<10&&!PARK.test(t))p.c=22;
  if(p.c===8&&/مستشف|hospital/i.test(t))p.c=6;
  let al=p.al||'';if(p.c===2){const q=RING.find(q=>p.n.includes(q[0]));if(q){al+=` الدائري ${q[1]} الدايري ${q[1]} ${q[2]} ring road ${q[3]} ring`;p.ring='الدائري '+q[1];p.r=4}}
  if(/^استاد /.test(p.n))al+=' ستاد '+p.n.slice(6)+' ملعب';if(p.n==='حديقة الشهيد')al+=' الشهيد بارك شهيد بارك';if(/discovery mall/i.test(p.n)){if(p.x<47.95)continue;al+=' ديسكفري مول ديسكفري'}
  if(p.c===0)al+=` مدينة ${p.n} ضاحية ${p.n} منطقة ${p.n} ${p.n.replace(/عبد الله/g,'عبدالله')} مدينة ${p.n.replace(/عبد الله/g,'عبدالله')}`;
  if(p.n==='مستشفى صباح'){p.n='مستشفى الصباح';p.r=10}else if(p.n==='مستفى الراشد')p.n='مستشفى الراشد';else if(p.r===3&&p.c===6&&/^مستشفى (الجهراء|الفروانية|العدان|مبارك الكبير|جابر)$/.test(p.n))p.r=10;
  if(p.n==='مستشفى جابر للقوات المسلحه'){al+=' المستشفى العسكري مستشفى العسكري';p.r=10}if(p.c===8)p.w=p.r<10&&!/مول|mall|[أا]فنيوز|avenue|مجمع|complex|plaza|cent(er|re)|سنتر|سوق|[أا]سواق|souq/i.test(t)?2:1;if(p.c===6)p.h=p.r>=3&&/مستشف|hospital|hadi clinic/i.test(t)&&!TOOTH.test(t)?2:TOOTH.test(t)?0:1;
  p.al=al;out.push(p)}out.forEach((p,i)=>p.i=i);K.P=out};
K.loadPlaces=async()=>{const d=JSON.parse(new TextDecoder().decode(await K.gz('places')));K.cats=d.cats;K.areas=d.areas;K.P=d.p.map((r,i)=>({i,n:r[0],e:r[1],c:r[2],x:r[3],y:r[4],r:r[5],ph:r[6],a:r[7],al:r[8]}));fixPlaces();for(const p of K.P){p.k=' '+K.norm(p.n+' '+p.e+' '+(p.al||''));p.q=p.k+(p.c===0?'':' '+K.norm(K.areas[p.a]))}K.ready=true};
K.dist=(a,b,c,d)=>Math.hypot((a-c)*97080,(b-d)*110850);
const hit=(s,t)=>s.includes(' '+t)||(t.length>2&&(s.includes(' ال'+t)||(t.startsWith('ال')&&t.length>4&&s.includes(' '+t.slice(2)))));
K.search=(q,at,n=20,cat=-1)=>{if(!K.ready)return[];const T=K.norm(q).split(' ').filter(Boolean),o=[];if(!T.length&&cat<0)return[];const full=T.join(' ');
 for(const p of K.P){if(cat>=0&&p.c!==cat)continue;let ok=true,own=0;for(const t of T){if(hit(p.k,t))own++;else if(!hit(p.q,t)){ok=false;break}}if(!ok||(T.length&&!own))continue;
  const d=K.dist(p.x,p.y,at[0],at[1]);if(cat>=0&&!T.length){if(cat===6&&!p.h)continue;o.push([-d*(p.r>=10?.6:p.r>=3?.85:p.r>=2?1:1.4)*(p.w||1),p,d]);continue}let s=p.r*9+own*14-Math.log(1+d/400)*7-Math.min(p.k.length,60)*.22;if(T.length&&(p.k===' '+full||p.k.startsWith(' '+full+' ')||p.k.startsWith(' ال'+full+' ')||p.k===' ال'+full))s+=40;if(p.c===0){s+=18;if(p.k.includes(' '+full+' ')||p.k.endsWith(' '+full))s+=30}if(p.ring&&T[0]==='الدايري')s+=30;if(p.c===19&&!/موقف|مواقف|park/.test(full))s-=30;o.push([s,p,d])}
 o.sort((a,b)=>b[0]-a[0]);if(cat===6&&!T.length){const H=o.filter(a=>a[1].h===2).slice(0,6).filter((a,i)=>i<2||a[2]<15000),S=new Set(H);return[...H,...o.filter(a=>!S.has(a))].slice(0,n).map(a=>({...a[1],d:a[2]}))}if(o.length&&o[0][1].ring){const seen=new Set();for(let i=0;i<o.length;i++){const q=o[i][1];if(q.ring){if(seen.has(q.ring)){o.splice(i--,1);continue}seen.add(q.ring)}}}
 const tops=new Set(o.slice(0,30).filter(a=>a[1].r>=10).map(a=>K.norm(a[1].n)));const u=cat>=0?o:o.filter(a=>a[1].r>=10||!tops.has(K.norm(a[1].n)));return u.slice(0,n).map(a=>({...a[1],d:a[2]}))};
K.near=(x,y,r,f)=>{let b=null,m=r;for(const p of K.P||[]){if(Math.abs(p.x-x)>r/90000||f&&!f(p))continue;const d=K.dist(p.x,p.y,x,y);if(d<m){m=d;b=p}}return b};
/* ---- road network ---- */
const SP=[108,88,70,56,46,42,34,18,15],LK=[58,50,42,38,32,30,28,18,15];
K.loadRoads=async()=>{const b=await K.gz('roads'),l=new DataView(b.buffer).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+l)));let o=4+l;const t=(C,n)=>{const a=new C(b.buffer,o,n);o+=Math.ceil(a.byteLength/4)*4;return a};
 const G={n:h.n,e:h.e,names:h.names.map(s=>/^\d+$/.test(s)?'شارع '+s:s)};G.N=t(Int32Array,2*h.n);G.a=t(Uint32Array,h.e);G.b=t(Uint32Array,h.e);G.len=t(Float32Array,h.e);G.go=t(Uint32Array,h.e+1);G.rs=t(Uint32Array,h.r);G.nm=t(Uint16Array,h.e);G.g=t(Int16Array,h.g);G.cl=t(Uint8Array,h.e);G.fl=t(Uint8Array,h.e);G.ms=t(Uint8Array,h.e);
 G.ban=new Set();for(let i=0;i<G.rs.length;i+=2)G.ban.add(G.rs[i]*524288+G.rs[i+1]);
 const c=new Uint32Array(h.n+1);for(let i=0;i<h.e;i++){if(G.fl[i]&1)c[G.a[i]+1]++;if(G.fl[i]&2)c[G.b[i]+1]++}for(let i=0;i<h.n;i++)c[i+1]+=c[i];const p=c.slice(),O=new Uint32Array(c[h.n]);for(let i=0;i<h.e;i++){if(G.fl[i]&1)O[p[G.a[i]]++]=i*2;if(G.fl[i]&2)O[p[G.b[i]]++]=i*2+1}G.c=c;G.O=O;
 G.sp=new Float32Array(h.e);G.h1=new Float32Array(h.e*2);G.h2=new Float32Array(h.e*2);
 for(let i=0;i<h.e;i++){const k=G.cl[i];let v=G.fl[i]&4?LK[k]:SP[k];if(G.ms[i]&&!(G.fl[i]&4))v=Math.min(v*1.15,G.ms[i]*.93);if(G.fl[i]&8)v=Math.min(v,28);G.sp[i]=v/3.6;const a=G.a[i],b=G.b[i],s=G.go[i],e=G.go[i+1],ax=G.N[2*a],ay=G.N[2*a+1],bx=G.N[2*b],by=G.N[2*b+1];let dx=bx-ax,dy=by-ay,ex=dx,ey=dy;if(e>s){dx=G.g[2*s];dy=G.g[2*s+1];let x=ax,y=ay;for(let q=s;q<e;q++){x+=G.g[2*q];y+=G.g[2*q+1]}ex=bx-x;ey=by-y}
  const f=Math.atan2(dx*.876,dy),g=Math.atan2(ex*.876,ey);G.h1[2*i]=f;G.h2[2*i]=g;G.h1[2*i+1]=g+Math.PI;G.h2[2*i+1]=f+Math.PI}
 const gr=new Map();for(let i=0;i<h.e;i++){const pts=K.geo(i*2,G);let last='';for(let j=0;j<pts.length-1;j++){const n=Math.max(1,Math.ceil(K.dist(...pts[j],...pts[j+1])/250));for(let m=0;m<=n;m++){const x=pts[j][0]+(pts[j+1][0]-pts[j][0])*m/n,y=pts[j][1]+(pts[j+1][1]-pts[j][1])*m/n,k=Math.floor(x*300)*100000+Math.floor(y*300);if(k!==last){let a=gr.get(k);if(!a)gr.set(k,a=[]);if(a[a.length-1]!==i)a.push(i);last=k}}}}G.gr=gr;K.G=G;rounds(G);limits(G)};
/* the open road data does not mark roundabouts, so find them: small one-way circles turning left */
const rounds=G=>{const seen=new Uint8Array(G.e);let n=0;for(let i=0;i<G.e;i++){const f=G.fl[i]&3;if(f!==1&&f!==2||G.fl[i]&4||seen[i]||G.len[i]>260||G.cl[i]>6)continue;let d=f===1?i*2:i*2+1,L=G.len[i],ok=false;const sv=d&1?G.b[i]:G.a[i],path=[d];for(let k=0;k<26;k++){const e=d>>1,v=d&1?G.a[e]:G.b[e];if(v===sv){ok=true;break}let best=-1,ba=-.6;for(let q=G.c[v];q<G.c[v+1];q++){const w=G.O[q],j=w>>1;if((G.fl[j]&3)===3||j===e||G.fl[j]&4)continue;const a=-wrap(G.h1[w]-G.h2[d]);if(a>ba&&a<2){ba=a;best=w}}if(best<0)break;d=best;path.push(d);L+=G.len[d>>1];if(L>480)break}
  if(!ok||L<45||path.length<2)continue;const P=[];for(const w of path)P.push(...K.geo(w,G).slice(0,-1));let cx=0,cy=0;for(const q of P){cx+=q[0]/P.length;cy+=q[1]/P.length}const m=L/6.283;let bad=P.length<6;let area=0;for(let q=0;q<P.length;q++){const r=K.dist(P[q][0],P[q][1],cx,cy);if(r<m*.62||r>m*1.45)bad=true;const z=P[(q+1)%P.length];area+=((P[q][0]-cx)*(z[1]-cy)-(z[0]-cx)*(P[q][1]-cy))*97080*110850/2}if(bad||area<.8*Math.PI*m*m)continue;n++;for(const w of path){seen[w>>1]=1;G.fl[w>>1]|=8;G.sp[w>>1]=Math.min(G.sp[w>>1],28/3.6)}}G.rounds=n};
/* speed limit of a road: known from the map, or an estimate from the rest of the same road, or from its type. Ramps: only when known */
const GUESS=[120,100,80,60,60,45,45,0,0];
const limits=G=>{const m=new Map();for(let i=0;i<G.e;i++)if(G.ms[i]&&G.names[G.nm[i]]&&!(G.fl[i]&4)){const k=G.nm[i];let o=m.get(k);if(!o)m.set(k,o={t:0});o[G.ms[i]]=(o[G.ms[i]]||0)+G.len[i];o.t+=G.len[i]}G.ln=new Map();for(const[k,o]of m){let b=0;for(const v in o)if(v!=='t'&&(!b||o[v]>o[b]))b=v;if(o.t>300&&o[b]>o.t*.6)G.ln.set(k,+b)}};
K.limit=e=>{const G=K.G;if(!G||e==null||e<0)return{v:0};if(G.ms[e]>=20)return{v:G.ms[e]};if(G.fl[e]&12)return{v:0};const n=G.ln.get(G.nm[e]);return{v:n&&n>=20&&G.names[G.nm[e]]?n:GUESS[G.cl[e]]||0,est:true}};
K.geo=(d,G=K.G)=>{const i=d>>1,a=G.a[i],o=[[G.N[2*a]/1e6,G.N[2*a+1]/1e6]];let x=G.N[2*a],y=G.N[2*a+1];for(let q=G.go[i];q<G.go[i+1];q++){x+=G.g[2*q];y+=G.g[2*q+1];o.push([x/1e6,y/1e6])}const b=G.b[i];o.push([G.N[2*b]/1e6,G.N[2*b+1]/1e6]);return d&1?o.reverse():o};
K.snap=(x,y,max=3000,svc=true,hd=null)=>{const G=K.G,X=Math.floor(x*300),Y=Math.floor(y*300);let b=null;for(let r=1;r<9;r++){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(r>1&&Math.max(Math.abs(i),Math.abs(j))<r)continue;for(const e of G.gr.get((X+i)*100000+Y+j)||[]){if(!svc&&G.cl[e]>6)continue;const p=K.geo(e*2);let s=0;for(let q=0;q<p.length-1;q++){const ax=p[q][0],ay=p[q][1],dx=(p[q+1][0]-ax)*97080,dy=(p[q+1][1]-ay)*110850,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((x-ax)*97080*dx+(y-ay)*110850*dy)/L)):0,px=ax+dx*t/97080,py=ay+dy*t/110850,d=K.dist(px,py,x,y)+(hd===null?(G.cl[e]<2?60:0)+(G.fl[e]&4?30:0):(()=>{const a=Math.atan2(dx,dy),f=Math.cos(a-hd);return(G.fl[e]&3)===1?(f<-.2?90:(1-f)*18):(G.fl[e]&3)===2?(f>.2?90:(1+f)*18):(1-Math.abs(f))*18})());if(!b||d<b.d)b={e,d,x:px,y:py,s:s+Math.sqrt(L)*t};s+=Math.sqrt(L)}}}if(b&&b.d<r*290)break}if(b)b.d=(K.dist(b.x,b.y,x,y));if(b&&hd!==null)b.h=hd;return b&&b.d<max?b:null};
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};K.wrap=wrap;
K.route=(A,B,pen)=>{const G=K.G,n=G.e*2,D=new Float32Array(n).fill(1e9),P=new Int32Array(n).fill(-1),done=new Uint8Array(n),cost=i=>G.len[i]/G.sp[i]*(pen&&pen.has(i)?1.5:1);
 let H=[],V=[];const push=(k,v)=>{let i=H.length;H.push(k);V.push(v);while(i){const p=i-1>>1;if(H[p]<=k)break;H[i]=H[p];V[i]=V[p];i=p}H[i]=k;V[i]=v},pop=()=>{const r=V[0],k=H.pop(),v=V.pop(),m=H.length;if(m){let i=0;for(;;){let c=2*i+1;if(c>=m)break;if(c+1<m&&H[c+1]<H[c])c++;if(H[c]>=k)break;H[i]=H[c];V[i]=V[c];i=c}H[i]=k;V[i]=v}return r};
 const h=d=>{const v=d&1?G.a[d>>1]:G.b[d>>1];return K.dist(G.N[2*v]/1e6,G.N[2*v+1]/1e6,B.x,B.y)/33};
 for(const s of[0,1])if(G.fl[A.e]&(s?2:1)){const d=A.e*2+s;D[d]=Math.max(0,(s?A.s:G.len[A.e]-A.s))/G.sp[A.e]+(A.h!==undefined&&Math.cos(G.h1[d]-A.h)<-.1?90:0);push(D[d]+h(d),d)}
 if(A.e===B.e&&((B.s>=A.s&&G.fl[A.e]&1)||(B.s<=A.s&&G.fl[A.e]&2)))return[A.e*2+(B.s>=A.s?0:1)];
 let end=-1,best=1e9;while(H.length){const k0=H[0],u=pop();if(k0>=best)break;if(done[u])continue;done[u]=1;const i=u>>1,v=u&1?G.a[i]:G.b[i];for(let q=G.c[v];q<G.c[v+1];q++){const w=G.O[q],j=w>>1;if(done[w]||G.ban.size&&G.ban.has(u*524288+w))continue;const a=Math.abs(wrap(G.h1[w]-G.h2[u]));if(j===i)continue;let t=a>2.7?(G.cl[j]<5?28:60):a>.6?(G.cl[j]<5||G.cl[i]<5?7:3):0;if(G.cl[j]>=7&&G.cl[i]<7)t+=12;const c=D[u]+t+cost(j);if(j===B.e){const f=c-cost(j)+(w&1?G.len[j]-B.s:B.s)/G.sp[j];if(f<best){best=f;end=w;P[w]=u}}if(c<D[w]&&w!==end){D[w]=c;P[w]=u;push(c+h(w),w)}}}
 if(end<0)return null;const o=[end];let u=P[end],g=0;while(u>=0&&g++<60000){o.push(u);u=P[u]}return o.reverse()};
/* turn a list of directed edges into a line, speeds and spoken steps */
K.plan=(A,B,pen,dest)=>{const G=K.G,es=K.route(A,B,pen);if(!es)return null;const pts=[],ei=[];es.forEach((d,q)=>{let p=K.geo(d);const i=d>>1;const cut=(S,keepAfter)=>{let s=0;for(let k=0;k<p.length-1;k++){const l=K.dist(...p[k],...p[k+1]);if(s+l>=S-1e-3){const t=l?Math.max(0,Math.min(1,(S-s)/l)):0,m=[p[k][0]+(p[k+1][0]-p[k][0])*t,p[k][1]+(p[k+1][1]-p[k][1])*t];p=keepAfter?[m,...p.slice(k+1)]:[...p.slice(0,k+1),m];return}s+=l}};
  const L=G.len[i];if(q===es.length-1)cut(d&1?L-B.s:B.s,false);if(q===0)cut(Math.min(d&1?L-A.s:A.s,L),true);p.forEach((c,k)=>{if(k===0&&pts.length)return;pts.push(c);ei.push(d)})});
 if(pts.length<2)pts.push([...pts[0]]),ei.push(es[0]);const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+K.dist(...pts[i],...pts[i-1]));const T=[0];for(let i=1;i<pts.length;i++)T.push(T[i-1]+(cum[i]-cum[i-1])/G.sp[ei[i]>>1]);
 const start=[];let k=0;es.forEach((d,q)=>{while(k<ei.length&&ei[k]!==d)k++;start[q]=q?Math.max(0,cum[Math.max(0,k-1)]):0});
 const name=q=>{for(let j=q,l=0;j<es.length&&l<700;j++){const n=G.names[G.nm[es[j]>>1]];if(n)return n;l+=G.len[es[j]>>1]}return''};
 const st=[{s:0,t:'go',road:name(0)}];
 for(let q=1;q<es.length;q++){const a=es[q-1],b=es[q],i=a>>1,j=b>>1,v=a&1?G.a[i]:G.b[i],an=wrap(G.h1[b]-G.h2[a]);let o=0;for(let w=G.c[v];w<G.c[v+1];w++)if(G.O[w]>>1!==i)o++;
  if(G.fl[j]&8&&!(G.fl[i]&8)){let x=0,r=q;while(r<es.length&&G.fl[es[r]>>1]&8){const e=es[r],w=e&1?G.a[e>>1]:G.b[e>>1];for(let m=G.c[w];m<G.c[w+1];m++)if(!(G.fl[G.O[m]>>1]&8)&&(G.cl[G.O[m]>>1]<7||r+1<es.length&&es[r+1]===G.O[m])){x++;break}r++}if(r<es.length)st.push({s:start[q],t:'rb',x:Math.max(1,x),road:name(r)});continue}
  if(G.fl[i]&8)continue;const l=G.fl[j]&4,li=G.fl[i]&4;let t=null;
  if(Math.abs(an)>2.6)t='u';else if(l&&!li&&G.cl[i]<4)t=(G.cl[i]<2||G.len[j]>130?'x':'')+(an>=-.02?'r':'l');else if(Math.abs(an)>.55&&(o>1||G.nm[i]!==G.nm[j]))t=an>0?'r':'l';else if(li&&!l&&G.cl[j]<4)t='m';else if(o>1&&Math.abs(an)>.22&&li)t=an>0?'kr':'kl';
  if(!t)continue;const p=st[st.length-1];if(st.length>1&&start[q]-p.s<32){if(p.t===t&&(t==='l'||t==='r')){p.t='u';p.road=name(q);continue}if(p.t==='u'||t==='m'||p.t[0]==='x'&&(t[0]==='k')){p.road=name(q);continue}}if((t==='m'||t[0]==='k')&&start[q]-p.s<90){p.road=name(q);continue}st.push({s:start[q],t,road:name(q)})}
 const len=cum[cum.length-1];st.push({s:len,t:'end',road:dest||''});return{pts,ei,cum,T,len,time:T[T.length-1],st,es,set:new Set(es.map(d=>d>>1))}};
K.at=(r,s)=>{const c=r.cum;s=Math.max(0,Math.min(r.len,s));let a=0,b=c.length-1;while(b-a>1){const m=a+b>>1;c[m]<=s?a=m:b=m}const f=(s-c[a])/(c[b]-c[a]||1),p=r.pts[a],q=r.pts[b];return{x:p[0]+(q[0]-p[0])*f,y:p[1]+(q[1]-p[1])*f,e:r.ei[b]>>1,t:r.T[a]+(r.T[b]-r.T[a])*f}};
/* usual congestion by hour and kind of day (an estimate, not live). Working days Sunday to Thursday; Friday, Saturday and Ramadan differ */
let rmK='',rmV=false;const ramadan=()=>{const d=new Date(Date.now()+108e5),k=d.toISOString().slice(0,10);if(k!==rmK){rmK=k;try{rmV=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric',timeZone:'Asia/Kuwait'}).formatToParts(new Date()).find(p=>p.type==='month').value==='9'}catch(e){rmV=false}}return rmV};
K.dayKind=()=>{const w=new Date(Date.now()+108e5).getUTCDay();return(ramadan()?'r':'')+(w===5?'f':w===6?'s':'w')};
K.jam=(h,k=K.dayKind())=>{h=(h+24)%24;const g=(m,w,q)=>q*Math.exp(-((h-m)**2)/w),base=1.12-g(3,9,.1);
 if(k==='w')return base+g(7.4,1.3,.7)+g(14,1.7,.5)+g(18.4,3.4,.5);
 if(k==='f')return base-g(8,8,.08)+g(12.4,.5,.15)+g(18.8,6,.42);
 if(k==='s')return base-g(7.5,5,.05)+g(13,5,.14)+g(18.8,6,.46);
 return base+(k==='rw'?g(9.4,1.5,.45)+g(14.3,1.8,.5):0)+g(16.7,.8,.4)+g(21.5,5,.4)};
K.dur=(r,h,k)=>r.time*(1+(K.jam(h,k)-1)*.75)+Math.min(150,r.st.length*7);
return K})();
