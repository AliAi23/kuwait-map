/* the drive screen laid out like your Tesla photos: speed big and thin in the top left corner with the speed limit sign under it, the turn beside it with no box, clock and weather top right, and small dark see-through cards at the bottom.
   It shows only what the app really knows: speed from the GPS, the limit from the road, the turn, the time, the weather and your trip. Gear, battery or fuel, the song playing and the car's own lights are not given to the app, so they are left out. */
(()=>{const $=i=>document.getElementById(i),D=document.documentElement,CAR=D.classList.contains('car')||/(^|[#&])car=1/.test(location.hash);
const ic={sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/>',moon:'<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/>',cloud:'<path d="M7 18h10.5a3.8 3.8 0 0 0 .4-7.6A5.6 5.6 0 0 0 7.2 11 3.5 3.5 0 0 0 7 18z" fill="currentColor"/>',rain:'<path d="M7 15h10.5a3.6 3.6 0 0 0 .4-7.2A5.4 5.4 0 0 0 7.2 8.3 3.4 3.4 0 0 0 7 15z" fill="currentColor"/><path d="M9 17.5l-1 2.5M13 17.5l-1 2.5M17 17.5l-1 2.5"/>',fog:'<path d="M4 9h16M6 13h12M4 17h16"/>',dust:'<path d="M3 9c3-2 6 2 9 0s6-2 9 0M3 14c3-2 6 2 9 0s6-2 9 0"/><circle cx="7" cy="18.5" r=".8" fill="currentColor"/><circle cx="14" cy="19" r=".8" fill="currentColor"/>',
 pin:'<path d="M12 21s6-5.6 6-10.4A6 6 0 0 0 6 10.6C6 15.4 12 21 12 21z"/><circle cx="12" cy="10.6" r="2.1"/><path d="M8.5 21h7"/>',top:'<rect x="8" y="3.5" width="8" height="17" rx="3.2"/><path d="M9.5 8h5M9.5 16h5"/>'};
const svg=(p,c)=>`<svg class="${c||''}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const h=document.createElement('div');h.id='hud';h.hidden=true;h.innerHTML=
 `<div id="hL"><div id="hSp"><b id="hS">0</b><small>km/h</small></div><div id="hTn"><svg id="hA" viewBox="0 0 24 24" aria-hidden="true"><path d=""/></svg><div class="tx"><b id="hD"></b><span id="hT"></span><div id="hSim"></div></div></div></div>`+
 `<div id="hLim" hidden><small>SPEED<br>LIMIT</small><b></b></div>`+
 `<div id="hR"><span id="hC"></span><span id="hW"></span></div>`+
 `<div id="hTrip" class="hc"><div class="r1"><b id="hE"></b><span id="hM"></span><span id="hK"></span></div><div class="r2"><span id="hP"></span><span id="hF" hidden></span></div><div class="r3"><button id="hEnd">End Trip</button></div></div>`+
 `<div id="hMd" class="hc" hidden><div class="top"><img id="hMi" alt=""><div class="ti"><b id="hMt"></b><span id="hMa"></span></div></div><div class="pg"><i id="hMp"></i></div><div class="ct"><button data-m="prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9.5 12z"/></svg></button><button data-m="toggle" aria-label="Pause or play" id="hMpp"></button><button data-m="next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l10.5-7z"/></svg></button></div></div>`+
 `<div id="hB"><button id="hMap">${svg(ic.pin)}<span>Map</span></button><button id="hMoon" aria-label="Night screen">${svg(ic.moon)}</button><button id="hTop" aria-label="View from above">${svg(ic.top)}</button></div>`;
document.body.appendChild(h);
/* the simulation label and its speed buttons move under the street name */
const mv=()=>{const a=$('simT'),b=$('simB'),d=$('hSim');if(d&&a&&a.parentNode!==d){d.appendChild(a);if(b)d.appendChild(b)}};mv();
/* the song card: only from a car app version that reads what is playing, with your notification access; it shows the song, artist, cover and progress, and sends previous, pause and next back. No song or no access: no card. */
const PLAY='<svg viewBox="0 0 24 24"><path d="M7 4.5v15L19.5 12z"/></svg>',PAUSE='<svg viewBox="0 0 24 24"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></svg>';
document.querySelectorAll('#hMd .ct button').forEach(b=>b.onclick=()=>{try{window.KWApp&&KWApp.mediaCmd&&KWApp.mediaCmd(b.dataset.m)}catch(e){}});
let mKey='';const media=()=>{const m=window.__media,c=$('hMd');if(!m||!m.t){c.hidden=true;return}c.hidden=false;if(m.t+'|'+m.a+'|'+(m.i||'').length!==mKey){mKey=m.t+'|'+m.a+'|'+(m.i||'').length;$('hMt').textContent=m.t;$('hMa').textContent=m.a||'';const im=$('hMi');if(m.i)im.src=m.i;else im.removeAttribute('src')}
 const pos=m.p+(m.on?(Date.now()-(m.at||Date.now()))/1000:0);$('hMp').style.width=m.d>0?Math.min(100,pos/m.d*100)+'%':'0';const pp=$('hMpp'),k=m.on?'pa':'pl';if(pp.dataset.k!==k){pp.dataset.k=k;pp.innerHTML=m.on?PAUSE:PLAY}};
const clk=d=>{const H=d.getHours();return(H%12||12)+':'+String(d.getMinutes()).padStart(2,'0')+(H<12?' am':' pm')};
const mins=s=>{const m=Math.max(1,Math.round(s/60));return m<60?m+' min':Math.floor(m/60)+' hr '+(m%60)+' min'};
const km=m=>m>=950?(m/1000).toFixed(m>=10000?0:1)+' km':Math.max(0,Math.round(m/10)*10)+' m';
const wxIc=()=>{const w=window.__wx;if(!w)return'';if(w.dust)return ic.dust;const c=w.c|0,n=D.classList.contains('night');if(c>=51&&c<=67||c>=80)return ic.rain;if(c===45||c===48)return ic.fog;if(c>=2)return ic.cloud;return n?ic.moon:ic.sun};
let moon=+(localStorage.getItem('kwm-moon')||0);
$('hMap').onclick=()=>{const b=$('rvB');if(b)b.click();sync()};
$('hMoon').onclick=()=>{moon=moon?0:1;localStorage.setItem('kwm-moon',moon);try{window.__app.sky(moon?'night':'now')}catch(e){}sync()};
$('hTop').onclick=()=>{const v=window.__topV&&window.__topV(!(window.__rev&&window.__rev.btn));$('hTop').setAttribute('aria-pressed',v?'true':'false')};
$('hEnd').onclick=()=>{const x=$('vX');if(x)x.click()};
let last='';const sync=()=>{const nav=$('nav'),on=!!nav&&!nav.hidden;if(h.hidden===on)h.hidden=!on;D.classList.toggle('hud',on);if(!on)return;mv();
 const s=$('kmh'),l=$('lim'),sp=$('spd');$('hS').textContent=s?s.textContent:'0';$('hSp').classList.toggle('over',!!(sp&&sp.classList.contains('over')));
 const lb=$('hLim'),lt=l&&!l.hidden&&l.textContent.trim();lb.hidden=!lt;if(lt){lb.querySelector('b').textContent=lt;lb.classList.toggle('est',l.classList.contains('est'))}
 const a=$('nA');if(a){const d=a.getAttribute('d')||'';const p=$('hA').firstChild;if(p.getAttribute('d')!==d)p.setAttribute('d',d)}$('hD').textContent=($('nD')||{}).textContent||'';$('hT').textContent=($('nT')||{}).textContent||'';
 const n=new Date;$('hC').textContent=clk(n);const w=window.__wx,wi=wxIc();const ws=(wi?svg(wi,'wi'):'')+(w&&w.t!=null?'<i>'+w.t+'°</i>':'');if(ws!==last){last=ws;$('hW').innerHTML=ws}
 media();const fu=window.__fuel,hf=$('hF');hf.hidden=!fu;if(fu)hf.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M4 21h12M7 8h6M15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9l-3-3"/></svg>'+Math.round(fu.p)+'%';const t=window.__trip;$('hTrip').hidden=!t;if(t){$('hE').textContent=clk(new Date(Date.now()+t.left*1000));$('hM').textContent=mins(t.left);$('hK').textContent=km(t.rem);$('hP').textContent=t.to||''}
 $('hMap').querySelector('span').textContent=($('rvB')&&$('rvB').textContent==='Real')?'Real':'Map';$('hMoon').setAttribute('aria-pressed',moon?'true':'false');$('hTop').setAttribute('aria-pressed',window.__rev&&window.__rev.btn?'true':'false')};
setInterval(sync,200);if(moon)setTimeout(()=>{try{window.__app.sky('night')}catch(e){}},2500);
/* turning the view by hand on the phone while you drive: drag sideways turns it round your car, two fingers zoom; a plain tap still shows the trip buttons. The view swings back behind the car 5 seconds after you let go. */
if(!CAR){const P=new Map;let moved=0,d0=0;const tgt=()=>document.querySelector('#map canvas.maplibregl-canvas')||$('map');const box=$('map');
 box.addEventListener('pointerdown',e=>{if(h.hidden)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;if(P.size===2){const[a,b]=[...P.values()];d0=Math.hypot(a.x-b.x,a.y-b.y)}},true);
 box.addEventListener('pointermove',e=>{if(h.hidden||!P.has(e.pointerId))return;const q=P.get(e.pointerId),dx=e.clientX-q.x;if(P.size===1){if(Math.abs(dx)>3||moved){moved=1;window.__orbit&&window.__orbit(dx)}}else if(P.size===2){q.x=e.clientX;q.y=e.clientY;const[a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(d0>0&&d>0){window.__orbZ&&window.__orbZ(Math.log2(d/d0));d0=d;moved=1}return}q.x=e.clientX;q.y=e.clientY},true);
 const up=e=>{P.delete(e.pointerId);if(P.size<2)d0=0};box.addEventListener('pointerup',up,true);box.addEventListener('pointercancel',up,true);
 box.addEventListener('click',e=>{if(moved&&!h.hidden){e.stopPropagation();e.preventDefault();moved=0}},true);void tgt}
})();
