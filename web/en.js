/* English names for the screen (his words: "In English no Arabic").
   Streets and places come only from the map data's own English: a place's own English name; an area's English name; streets and
   roads that are numbers or letters ("Street 101", "Avenue 5", "Road E", "Block 4"); ring roads; and "<area> Road" where the road is named
   after an area whose English name the data has. A name with no English in the data stays as the data has it, never made up. */
window.EN=(()=>{const AR=/[\u0600-\u06ff]/,KW={'شارع':'Street','طريق':'Road','جادة':'Avenue','بوابة':'Gate','قطعة':'Block'};let R=null,AE=null,PE=null;
 fetch('data/roads_en.json').then(r=>r.json()).then(j=>{R=j}).catch(()=>{});
 const maps=()=>{if(PE||!window.KW||!KW.P)return;PE=new Map;AE=[];for(const p of KW.P)if(p.e&&!AR.test(p.e)&&!PE.has(p.n))PE.set(p.n,p.e);if(KW.areas)AE=KW.areas.map(a=>PE.get(a)||PE.get(a.replace(/^ال/,''))||a)};
 const road=s=>{if(!s||!AR.test(s))return s;if(R&&R[s])return R[s];let m=s.match(/^(شارع|طريق|جادة|بوابة|قطعة) ?([0-9A-Za-z]+)$/);if(m)return KW[m[1]]+' '+m[2];if((m=s.match(/^([0-9]+) (شارع|طريق)$/)))return KW[m[2]]+' '+m[1];maps();if(PE&&PE.has(s))return PE.get(s);return s};
 const CAT=['Area','Block','Street','Restaurant','Coffee','Petrol','Hospital and clinic','Pharmacy','Mall and shopping','Bank','Hotel','Mosque','School and university','Park','Beach','Government office','Sport','Supermarket','Cars','Parking','Landmark','Airport','Shop','Place'];
 /* a name the data has no English for is not shown in Arabic and not made up: the caller gets '' and shows what it does know */
 const roadE=s=>{const r=road(s);return r&&!AR.test(r)?r:''};
 const name=s=>{if(!s)return'';if(!AR.test(s))return s;const r=roadE(s);if(r)return r;maps();const e=PE&&(PE.get(s)||PE.get(s.replace(/^ال/,'')));return e||''};
 /* a place with no English name shows as its kind and area ("Restaurant, Salmiya") */
 const place=p=>{if(!p)return'';if(p.e&&!AR.test(p.e))return p.e;const r=name(p.n||'');if(r)return r;const a=p.a!=null?area(p.a):'';return[CAT[p.c]||'Place',a&&!AR.test(a)?a:''].filter(Boolean).join(', ')};
 const list=s=>String(s||'').split(/،|, /).map(x=>name(x.trim())).filter(Boolean).filter((v,i,A)=>A.indexOf(v)===i).join(', ');
 const area=i=>{maps();return AE&&AE[i]!=null?AE[i]:(window.KW&&KW.areas?KW.areas[i]:'')};
 const has=s=>!AR.test(s||'');
 /* map labels: the data's English name where it has one; a label with no English name is left off the map rather than shown in Arabic */
 const tf=()=>{maps();const seen=new Set,pr=[];const add=(a,e)=>{if(!a||!e||e===a||seen.has(a)||AR.test(e))return;seen.add(a);pr.push(a,e)};
  if(R)for(const k in R)add(k,R[k]);if(window.KW&&KW.G)for(const n of KW.G.names)add(n,road(n));if(window.KW&&KW.P)for(const p of KW.P)if(p.c<=2||p.c===20)add(p.n,place(p));
  return pr.length?['match',['get','n'],...pr,'']:['get','n']};
 const apply=m=>{let k=0;const go=()=>{if((!R||!PE||!(window.KW&&KW.G))&&k++<40){maps();setTimeout(go,1000);return}try{const f=tf();for(const id of['rn','lb','la','lc'])if(m.getLayer(id))m.setLayoutProperty(id,'text-field',f)}catch(e){console.warn('labels',e)}};go()};
 return{road,roadE,name,place,area,list,has,apply,on:true}})();
