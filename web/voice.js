/* Live conversation: listen, think with Claude, speak sentence by sentence. */
window.Voice=(()=>{const C=window.CFG,NOAI='ما أقدر أسولف معاك من هني. افتح البرنامج وانت داخل بحسابك في كلود.',ERR={not_granted:'لازم توافق على الإذن عشان أقدر أسولف معاك.',rate_limited:'وصلت حد الاستخدام الحين، جرب عقب شوي.',no_key:'حط مفتاح كلود بالإعدادات أول، عشان أقدر أسولف معاك.',bad_key:'مفتاح كلود مو صحيح. شيك عليه بالإعدادات.',no_credit:'رصيد حساب كلود للمطورين خالص، عبيه وارجع لي.'};
const V={mute:false,voice:C.voice,rate:1,dev:'',chat:C.chatLevel>0,level:C.chatLevel||1,dirs:C.directions,speaking:false,hist:[],state:'idle'};let tts=null,sample=null,dict=null,ctl=null,tok=0,lang='ar-KW',buf='',hands=false;
try{V.hist=(JSON.parse(localStorage.getItem('kwm-talk')||'[]')||[]).slice(-30)}catch(e){}
const keep=()=>{V.hist=V.hist.slice(-40);try{localStorage.setItem('kwm-talk',JSON.stringify(V.hist))}catch(e){}V.onHist&&V.onHist()};
const set=s=>{V.state=s;V.onState&&V.onState(s)};
V.forget=()=>{V.stop();V.hist=[];keep()};
const caps={};V.ready=n=>caps[n]||Promise.resolve(null);
if(window.claude&&window.claude.use)for(const[n,f]of[['tts',t=>{tts=t;V.hasTTS=!!t}],['sample',t=>{sample=t;V.hasAI=!!t}],['dictation',t=>{dict=t;V.dict=t;if(t)wire()}]])caps[n]=window.claude.use(n).then(t=>{f(t);V.known=V.known||{};V.known[n]=1;V.onCaps&&V.onCaps(n);return t}).catch(()=>null);
V.devices=()=>{const v=window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^ar/i.test(v.lang)):[];return v.sort((a,b)=>/KW/i.test(b.lang)-/KW/i.test(a.lang))};
V.audible=()=>!V.mute&&(!!tts||V.devices().length>0);
V.hush=()=>{tok++;try{const p=tts&&tts.stop();p&&p.catch&&p.catch(()=>{})}catch(e){}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}V.speaking=false};
V.stop=()=>{hands=false;if(ctl){ctl.abort();ctl=null}V.hush();try{dict&&dict.stop().catch(()=>{})}catch(e){}buf='';set('idle')};
/* the ear needs چ spelled out; the screen keeps it */
const ear=t=>t.replace(/چ/g,'تش').replace(/گ/g,'ق').replace(/[*#_`]|\p{Extended_Pictographic}/gu,'');
const devSay=(t,my)=>new Promise(r=>{const D=V.devices(),v=V.dev&&D.find(v=>v.name===V.dev)||D[0];if(!window.speechSynthesis||!v||tok!==my)return r(false);try{const u=new SpeechSynthesisUtterance(ear(t));u.voice=v;u.lang=v.lang;u.rate=V.rate;u.onend=()=>r(true);u.onerror=()=>r(false);speechSynthesis.speak(u);setTimeout(()=>r(true),Math.max(8000,t.length*140))}catch(e){r(false)}});
const speak=async(t,my)=>{if(V.mute||tok!==my||!t.trim())return;if(tts&&!V.dev){for(let k=0;k<2;k++){try{await tts.speak(ear(t).slice(0,1900),{voice:V.voice,rate:V.rate,language:lang});return}catch(e){if(tok!==my)return;const c=e&&e.code;if(c==='not_granted'){tts=null;V.hasTTS=false;V.onCaps&&V.onCaps('tts');break}if(c==='busy'&&k===0){await new Promise(r=>setTimeout(r,350));continue}if(['viewer_stopped','busy','rate_limited'].includes(c))return;if(lang==='ar-KW'){lang='ar';continue}break}}}await devSay(t,my)};
V.say=async(t,kind='chat')=>{V.hush();const my=tok;V.speaking=kind;V.onText&&V.onText(t,kind);await speak(t,my);if(tok===my)V.speaking=false};
/* speaks whole sentences while the rest of the answer is still being written */
const talker=my=>{let done=0,q=Promise.resolve();const cut=(t,end)=>{const r=t.slice(done);let m=-1;const re=/[.!؟?…\n]+(\s|$)/g;let x;while(x=re.exec(r))if(end||x.index+x[0].length<r.length)m=x.index+x[0].length;if(end)m=r.length;if(m<=0||(!end&&m<18))return;const s=r.slice(0,m);done+=m;q=q.then(()=>{if(tok!==my)return;V.speaking='chat';set('speaking');return speak(s,my)})};return{feed:t=>cut(t,false),end:t=>{cut(t,true);return q}}};
const persona=()=>C.persona.replace('{name}',V.me||C.companion)+(V.you?'\nاسمه '+V.you+'. ناديه باسمه أحيان بس.':'')+(V.extra?'\nيحب السوالف عن: '+V.extra:'');
/* small talk it can answer on the phone with no Claude key, in Kuwaiti */
let keyTold=0;const clockSay=()=>{const d=new Date();let h=d.getHours()%12||12,m=d.getMinutes(),t;if(m<8)t='';else if(m<23)t=' وربع';else if(m<38)t=' ونص';else if(m<53){h=h%12+1;t=' إلا ربع'}else{h=h%12+1;t=''}return 'الساعة '+h+t+' تقريباً.'};
V.local=t=>{const n=(t||'').toLowerCase().replace(/[ً-ْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').trim();
 if(/السلام/.test(n))return 'وعليكم السلام، هلا والله.';if(/^صباح/.test(n))return 'صباح النور، شلونك اليوم؟';if(/^مسا/.test(n))return 'مسا النور، شلونك؟';
 if(/شلونك|شلونج|شلونچ|كيفك|شخبارك|شخبارج|how are you/.test(n))return 'بخير الحمدلله، انت شلونك؟';
 if(/^(hi|hello|hey|هلو|هالو|هاي|هلا|اهلين|اهلا|مرحبا|مرحبتين|حياك)(\s|$|[،,!.؟?])/.test(n)||/^(hi|hello|hey)$/.test(n))return 'هلا والله، شلونك؟';
 if(/^(بخير|الحمدلله|زين|تمام|ماشي)/.test(n))return 'الحمدلله، دوم يارب.';
 if(/شكرا|مشكور|مشكوره|يعطيج العافيه|يعطيك العافيه|تسلم|thank/.test(n))return 'العفو، ولا يهمك.';
 if(/الساعه|what time/.test(n))return clockSay();
 if(/منو انت|منو انتي|شسمج|شسمك|who are you/.test(n))return 'أنا '+(V.me||C.companion)+'، أسولف معاك وانت تسوق.';
 const c=V.cmd&&V.cmd(t);if(c)return c;
 if(keyTold++)return 'هالسالفة تبيلها مفتاح كلود بالإعدادات.';
 return 'أقدر أوديك أي مكان وأدور لك أقرب بنزين أو قهوة، بس السوالف الطويلة تبيلها مفتاح كلود. تحطه من الإعدادات.'};
V.context=()=>'';V.tools=[];
V.ask=async(text,auto)=>{if(auto&&(ctl||V.speaking||V.state!=='idle'))return;if(ctl)ctl.abort();V.hush();const my=tok,ac=ctl=new AbortController();if(!auto){V.hist.push({role:'user',content:text});keep()}set('thinking');
 if(!sample&&caps.sample&&!V.known?.sample)await Promise.race([caps.sample,new Promise(r=>setTimeout(r,9000))]);if(ac.signal.aborted)return;
 if(!sample){ctl=null;if(!auto){const a=V.local(text)||NOAI;V.hist.push({role:'assistant',content:a});keep();V.onText&&V.onText(a,'chat');V.speaking='chat';await speak(a,my);if(tok===my)V.speaking=false}if(tok===my)set('idle');return}
 const H=V.hist.slice(-24);while(H.length&&H[0].role!=='user')H.shift();const out=[];for(const m of[...H,...(auto?[{role:'user',content:'[هو ساكت من فترة. '+text+' لا تعيدين سالفة قلتيها.]'}]:[])]){const l=out[out.length-1];if(l&&l.role===m.role)l.content+='\n'+m.content;else out.push({...m})}
 out[0]={role:'user',content:persona()+'\n\n--- بداية السوالف ---\n'+out[0].content};out[out.length-1].content+='\n\n['+V.context()+' هذي معلومة لچ، لا تذكرينها إلا إذا لها داعي. ردي بالكويتي الحضري.]';
 const tk=talker(my);let full='';const to=setTimeout(()=>{ac.slow=1;ac.abort()},45000);V.err='';try{const r=await sample(out,{modelTier:'default',cache:false,signal:ac.signal,tools:V.tools,onText:({text:t})=>{if(ac.signal.aborted||tok!==my||/^Thinking/.test(t))return;full=t;V.live=t;V.onLive&&V.onLive(t);tk.feed(t)}});if(ac.signal.aborted)return;full=(r.text||full).trim();V.live='';if(full){V.hist.push({role:'assistant',content:full});keep();V.onText&&V.onText(full,'chat');if(ctl===ac)ctl=null;await tk.end(r.text||full)}}catch(e){V.live='';if(ac.signal.aborted&&!ac.slow)return;const c=e&&e.code;if(c==='not_granted'){sample=null;V.hasAI=false;V.onCaps&&V.onCaps('sample')}if(c==='rate_limited')V.quiet=Date.now()+180000;else if(['no_key','bad_key','no_credit'].includes(c))V.quiet=Date.now()+36e5;if(!auto&&c==='no_key'){const a=V.local(text);V.hist.push({role:'assistant',content:a});keep();V.onText&&V.onText(a,'chat');V.speaking='chat';await speak(a,my)}else if(!auto){V.err=ERR[c]||'النت قطع علي، عيد علي.';V.onHist&&V.onHist();V.onText&&V.onText(V.err,'chat')}}finally{clearTimeout(to);if(ctl===ac)ctl=null;if(tok===my){V.speaking=false;set('idle');if(hands&&!V.err)relisten()}}};
/* microphone: tap once, then it keeps listening after each answer where the browser allows it */
let sil=0;const flush=()=>{clearTimeout(sil);const t=buf.trim();buf='';if(!t)return false;V.onHear&&V.onHear('');const go=()=>V.ask(t);try{Promise.resolve(dict.stop()).then(go,go)}catch(e){go()}return true};
const wire=()=>{dict.onPartial(({text})=>{clearTimeout(sil);V.onHear&&V.onHear((buf+' '+text).trim());if(buf)sil=setTimeout(flush,1800)});dict.onFinal(({text})=>{buf=(buf+' '+text).trim();V.onHear&&V.onHear(buf);clearTimeout(sil);sil=setTimeout(flush,1300)});dict.onState(({state,reason})=>{if(state==='listening')set('listening');else if(V.state==='listening'){if(!flush()){set('idle');if(reason==='viewer_stopped')hands=false}}})};
const relisten=()=>{if(!dict||V.state!=='idle')return;dict.start().catch(()=>{hands=false;set('idle')})};
V.listen=()=>{if(!dict)return false;if(V.state==='listening'){hands=false;if(!flush()){try{dict.stop().catch(()=>{})}catch(e){}set('idle')}return true}if(ctl){ctl.abort();ctl=null}V.hush();buf='';hands=true;const p=dict.start();set('listening');p.catch(e=>{hands=false;set('idle');V.onMic&&V.onMic(e&&e.code)});return true};
/* distances the way people say them, for anyone who turns spoken directions on */
const HUN={50:'خمسين متر',100:'مية متر',200:'ميتين متر',300:'ثلاثمية متر',500:'خمسمية متر',1000:'كيلو',2000:'كيلوين'};V.dist=m=>{if(m>2600)return Math.round(m/1000)+' كيلو';let b=50;for(const k in HUN)if(Math.abs(k-m)<Math.abs(b-m))b=+k;return HUN[b]};
return V})();
