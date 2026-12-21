if (!customElements.get("trojka-radio-player")) customElements.define("trojka-radio-player",class extends HTMLElement {
 setConfig(config){
  this.cfg=config;
  const root=this.shadowRoot||this.attachShadow({mode:'open'});
  this.el=id=>root.getElementById(id);
  root.innerHTML=`<style>
 :host{display:block;color:var(--primary-text-color);font:500 15px/1.35 var(--primary-font-family,Roboto,sans-serif);--mint:#86e2c2}
 *{box-sizing:border-box}
 main{max-width:920px;margin:auto;padding:clamp(12px,3vw,32px) 16px 36px;container-type:inline-size}
 header{background:radial-gradient(ellipse at top right,#29575a,transparent 65%),#142731;color:#f5fbfb;border-radius:22px;padding:24px;display:grid;gap:20px}
 .row,.controls,.volume,button{display:flex;align-items:center;gap:12px}
 .row{justify-content:space-between}
 #status,h2{font-size:12px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700}
 #status{color:var(--mint)}
 button{font:inherit;cursor:pointer;border:none;background:none;color:inherit;padding:0;text-align:left;transition:background .15s,transform .15s}
 button:disabled,input:disabled{opacity:.5;cursor:default}
 button:focus-visible,input:focus-visible{outline:3px solid #439aff;outline-offset:2px}
 button:active:enabled{transform:scale(.97)}
 header button{border-radius:50px;height:44px;min-width:44px;justify-content:center;background:#ffffff15}
 #room{background:transparent;height:auto;min-height:32px;font-size:14px;gap:7px}
 #room ha-icon{--mdc-icon-size:18px}
 #toggle{background:var(--mint);color:#132d31}
 .volume{margin-left:auto;width:min(52%,340px);gap:10px}
 input{width:100%;min-width:0;height:36px;margin:0;accent-color:var(--mint);cursor:pointer}
 output{min-width:4ch;text-align:right;font-variant-numeric:tabular-nums}
 #title{font-size:clamp(24px,5cqw,38px);font-weight:650;letter-spacing:-.7px;line-height:1.2}
 #sub{color:#c1d3d8;margin-top:5px;font-weight:400}
 .track{min-width:0;flex:1}
 #title,#sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .disc{display:grid;place-items:center;width:84px;aspect-ratio:1;border-radius:50%;background:repeating-radial-gradient(circle,#fff1 0 1px,transparent 1px 5px),conic-gradient(#101820,#435965,#101820,#101820,#435965,#101820);box-shadow:0 4px 12px #0003}
 .disc:before{content:'';border-radius:50%;width:40%;height:40%;background:radial-gradient(#172731 12%,#f6ba83 14%)}
 article{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
 h2{margin:26px 4px 12px;color:var(--secondary-text-color)}
 section button{width:100%;border-radius:16px;padding:12px 15px;margin-bottom:9px;background:var(--ha-card-background,var(--card-background-color,#fff));border:1px solid var(--divider-color,#8883)}
 section button:hover:enabled{border-color:#39ab90}
 section button[aria-pressed=true]{border-color:#35af90;background:color-mix(in srgb,#35af90 14%,var(--card-background-color,#fff))}
 .badge{display:grid;place-items:center;min-width:44px;height:44px;border-radius:13px;background:var(--tint);color:#233544}
 small{display:block;font-size:13px;font-weight:400;color:var(--secondary-text-color);margin-top:2px}
 .end{margin-left:auto;color:var(--secondary-text-color);--mdc-icon-size:21px}
 [aria-pressed=true] .end{color:#2aa888}
 #msg{color:#ffd7a3}
 #msg:empty{display:none}
 @container(max-width:620px){article{display:block}header{padding:16px;gap:15px}.disc{width:60px}.controls,.volume{gap:6px}.volume{width:auto;flex:1;min-width:0}#status{font-size:11px;letter-spacing:1px}#room{font-size:13px}h2{margin-top:20px}}
 </style><main><header>
 <div class="row"><span id="status" role="status"></span><button id="room"><ha-icon icon="mdi:speaker"></ha-icon>Radio speaker <ha-icon icon="mdi:chevron-right"></ha-icon></button></div>
 <div class="row"><div class="track"><div id="title"></div><div id="sub"></div></div><div class="disc"></div></div>
 <div class="controls"><button id="toggle"><ha-icon id="play"></ha-icon></button><button id="stop" aria-label="Stop" title="Stop"><ha-icon icon="mdi:stop"></ha-icon></button>
 <div class="volume"><button id="mute"><ha-icon id="sound"></ha-icon></button><input id="level" type="range" min="0" max="100" aria-label="Volume"><output id="pct"></output></div></div>
 <div id="msg" role="alert"></div></header>
 <article><section id="music"><h2>Background music</h2></section><section id="pl"><h2>Polish radio</h2></section></article><style>
 #guide{margin-top:20px;padding:20px;border:1px solid var(--divider-color,#8883);border-radius:20px;background:var(--card-background-color,#fff)}
 #guide h3{font-size:21px;margin:0}
 #guide p{font-size:14px;line-height:1.55;font-weight:400;margin:8px 0 16px}
 #guide a{color:var(--primary-color)}
 #guide button{padding:10px 6px;min-height:44px;justify-content:center;border-radius:12px;background:var(--secondary-background-color,#8881);font-size:14px}
 #guide button[aria-pressed=true]{background:#176451;color:white}
 #days{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px}
 #days button{display:block;text-align:center}
 #days small{color:inherit;font-size:12px}
 #list{max-height:430px;overflow:auto;scrollbar-width:thin}
 #list label{display:flex;gap:14px;align-items:center;min-height:58px;padding:9px 10px;border-bottom:1px solid var(--divider-color,#8883);cursor:pointer}
 #list label:has(:checked){background:#31ae8e1c}
 #list input{flex:0 0 21px;width:21px;height:21px;accent-color:#18765e}
 #list time{font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:400}
 #list b{display:block;font-size:11px;color:var(--primary-color);letter-spacing:1px}
 #list span{flex:1}
 #guide .row{margin:12px 0;font-size:14px}
 #guide .row button{padding:8px 12px}
 #guide footer{font-size:12px;font-weight:400;line-height:1.5;margin-top:16px;color:var(--secondary-text-color)}
 #guide [hidden]{display:none}
 @container(max-width:540px){#guide{padding:13px}#days{grid-template-columns:repeat(4,minmax(0,1fr))}#days button:last-child{grid-column:1/-1}#list label{padding:9px 0;gap:9px;font-size:14px}#list time{font-size:12px}}
 </style><div id="guide"><h3>Ramówka Trójki</h3>
 <p>Zaznacz osobno każdą emisję. Wybór powtarza się co tydzień w tym samym dniu i o tej samej godzinie. Gdy gra Classic FM, na czas zaznaczonej emisji włączy się Trójka.</p>
 <div id="days"></div><div class="row"><span id="note"></span><button id="now">Teraz</button></div>
 <div id="list"></div><div id="warn" role="alert"></div>
 <footer><span id="source"></span> <a href="https://trojka.polskieradio.pl/ramowka" target="_blank" rel="noopener noreferrer">Ramówka na stronie Trójki ↗</a></footer></div></main>`;
  const el=this.el;
  this.buttons=config.stations.map((s,i)=>{
   const b=document.createElement('button');
   b.innerHTML='<span class="badge"><ha-icon></ha-icon></span><span><b></b><small></small></span><ha-icon class="end"></ha-icon>';
   b.querySelector('b').textContent=s.name;
   b.querySelector('small').textContent=s.genre;
   b.querySelector('ha-icon').icon='mdi:'+s.icon;
   b.style.setProperty('--tint',['#ffdfb6','#f9c9b9','#c9ddfb','#d9cef9','#b8e9de'][i%5]);
   b.onclick=()=>this.tune(s);
   el(i<7?'music':'pl').append(b);
   return b;
  });
  el('room').onclick=()=>this.dispatchEvent(new CustomEvent('hass-more-info',{bubbles:true,composed:true,detail:{entityId:config.entity}}));
  el('toggle').onclick=()=>this.active?this.send(this.playing?'media_pause':'media_play'):this.tune(this.current||config.stations[0]);
  el('stop').onclick=()=>this.send('media_stop');
  el('mute').onclick=()=>this.send('volume_mute',{is_volume_muted:!this.muted});
  el('level').oninput=e=>{this.drag=true;el('pct').value=e.target.value+'%'};
  el('level').onchange=e=>{this.drag=false;this.send('volume_set',{volume_level:+e.target.value/100})};
  el('level').onpointercancel=()=>{this.drag=false};
  this.index=null;this.guide();this.render();
 }
 tune(s){
  this.send('play_media',{media_content_id:s.url,media_content_type:s.url.endsWith('.m3u8')?'application/vnd.apple.mpegurl':'audio/mpeg',extra:{stream_type:'LIVE',metadata:{metadataType:0,title:s.name,subtitle:s.genre}}});
 }
 async send(action,data={}){
  this.el('msg').textContent='';
  try{await this.h.callService('media_player',action,{entity_id:this.cfg.entity,...data})}
  catch(e){this.el('msg').textContent=e.message||'Could not reach the speaker. Try again.'}
 }
 connectedCallback(){this.index=null;this.jump=true;this.guide();this.clock=setInterval(()=>this.guide(),15000)}
 disconnectedCallback(){clearInterval(this.clock)}
 guide(){
  if(!this.cfg||!this.h)return;
  const el=this.el,feed=this.h.states[this.cfg.schedule_entity || 'sensor.trojka_radio_live'];
  const live=feed&&!['unknown','unavailable'].includes(feed.state)?feed.attributes.days:null;
  const ok=!!live;
  const catalog=[],byDay={},ids=new Map(),days=['Pon','Wt','Śr','Czw','Pt','Sob','Ndz'];
  const picked=new Set(),listed=new Set();
  if(live){
   const register=row=>{
    const ref=JSON.stringify(row);
    if(!ids.has(ref)){
     const [wd,a,b,title]=row;
     ids.set(ref,catalog.length);
     catalog.push([a,b,title,catalog.length,wd,String(wd)]);
    }
    return catalog[ids.get(ref)];
   };
   for(const [k,rows] of Object.entries(live||{}))byDay[k]=rows.map(row=>{const entry=register(row);listed.add(entry[3]);return entry});
   for(const row of feed.attributes.choices||[])picked.add(register(row)[3]);
  }
  el('source').textContent=live?'Ramówka z API Trójki · czas warszawski.':'Ramówka jest chwilowo niedostępna.';
  const stamp=new Date().toLocaleString('sv-SE',{timeZone:'Europe/Warsaw'});
  const date=stamp.slice(0,10),hm=Number(stamp.slice(11,16).replace(':',''));
  const day=(new Date(date+'T12:00Z').getUTCDay()+6)%7;
  if(this.date!==date){this.date=date;this.tab=day;this.jump=true}
  const index=[stamp.slice(0,16),this.tab,feed?.last_updated,this.busy,this.h.states[this.cfg.automation_entity || 'automation.trojka_selected_broadcasts']?.state].join('/');
  if(this.index===index)return;
  this.index=index;
  const list=el('list'),top=list.scrollTop,tab=this.tab;
  const dates=Array.from({length:7},(_,i)=>new Date(Date.parse(date+'T12:00Z')+(i-day+(i<day?7:0))*86400000).toISOString().slice(0,10));
  const pad=n=>String(n).padStart(2,'0'),fmt=n=>pad(Math.floor(n/100))+':'+pad(n%100);
  if(!el('days').children.length){
   for(let i=0;i<8;i++){
    const b=document.createElement('button');
    b.onclick=()=>{this.tab=i;this.jump=true;this.index=null;this.guide()};
    el('days').append(b);
   }
   el('now').onclick=()=>{this.tab=day;this.jump=true;this.index=null;this.guide()};
  }
  Array.from(el('days').children).forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===tab));
   b.textContent=i===7?'Wybrane ('+picked.size+')':days[i];
   if(i<7){const x=document.createElement('small');x.textContent=dates[i].slice(5).split('-').reverse().join('.');b.append(x)}
  });
  el('note').textContent=tab===7?'Wybrane emisje':(tab===day?'Dzisiaj · ':'')+(live?'Wybrano emisji: '+picked.size:'Brak danych');
  el('warn').textContent=!ok?'Wybór jest chwilowo niedostępny.':this.h.states[this.cfg.automation_entity || 'automation.trojka_selected_broadcasts']?.state!=='on'?'Automatyczne przełączanie jest wyłączone.':'';
  list.replaceChildren();
  const rows=tab===7?catalog.filter(r=>picked.has(r[3])).sort((x,y)=>x[4]-y[4]||x[0]-y[0]):byDay[dates[tab]]||[];
  let active;
  if(!rows.length)list.textContent=tab!==7?'Brak ramówki na ten dzień.':'Zaznacz audycje na liście wybranego dnia.';
  for(const [a,b,title,id,wd,k] of rows){
   const label=document.createElement('label'),box=document.createElement('input'),name=document.createElement('span');
   box.type='checkbox';box.checked=picked.has(id);box.disabled=!ok||!!this.busy;
   name.textContent=title;
   if(tab===7&&!listed.has(id)){const note=document.createElement('small');note.textContent='Brak w aktualnej ramówce';name.append(note)}
   box.setAttribute('aria-label',days[wd]+' '+fmt(a)+'–'+fmt(b)+' '+name.textContent);
   if(tab===7){
    const t=document.createElement('time');t.textContent=fmt(a)+'–'+fmt(b);
    const tag=document.createElement('b');tag.textContent=days[wd]+(k.length>1?' '+k.slice(5).split('-').reverse().join('.'):'');
    t.append(tag);label.append(t);
   }else{
    const t=document.createElement('time');t.textContent=fmt(a)+'–'+fmt(b);label.append(t);
    if(tab===day&&hm>=a&&hm<b){active=label;const mark=document.createElement('b');mark.textContent='NA ANTENIE';name.append(mark)}
   }
   label.append(name,box);list.append(label);
   box.onchange=async()=>{
    this.busy=true;
    for(const input of list.querySelectorAll('input'))input.disabled=true;
    let err=false;
    try{await this.h.callService('trojka_radio','select_broadcast',{broadcast:[wd,a,b,title],enabled:box.checked})}catch{err=true}
    this.busy=false;this.index=null;this.guide();
    if(err)el('warn').textContent='Nie udało się zapisać wyboru. Spróbuj ponownie.';
   };
  }
  list.scrollTop=this.jump?(active?active.getBoundingClientRect().top-list.getBoundingClientRect().top+list.scrollTop:0):top;
  this.jump=false;
 }
 set hass(h){this.h=h;this.guide();if(this.cfg&&(this.state!==h.states[this.cfg.entity]||this.broadcast!==h.states[this.cfg.calendar_entity || "calendar.trojka_ramowka"]))this.render()}
 render(){
  const el=this.el;
  this.state=this.h?.states[this.cfg.entity];
  const {state='unavailable',attributes:a={}}=this.state||{};
  const offline=['unavailable','unknown'].includes(state);
  this.playing=['playing','buffering'].includes(state);
  this.active=this.playing||state==='paused';
  this.muted=!!a.is_volume_muted;
  const url=String(a.media_content_id||'').toLowerCase();
  this.current=this.cfg.stations.find(s=>url.includes(s.match)||a.media_title===s.name);
  const s=this.current;
  el('status').textContent=offline?'Offline':state==='playing'?'Now playing':state==='paused'?'Paused':state==='buffering'?'Connecting':'Ready';
  el('title').textContent=offline?'Speaker unavailable':this.active?s?.name||a.media_title||a.app_name||'Radio speaker':'Choose a station';
  el('sub').textContent=offline?'Check the living room speaker':this.active?[a.media_artist,s&&a.media_title!==s.name?a.media_title:null].filter(Boolean).join(' · ')||s?.genre||a.media_album_name||'Speaker audio':'Play '+(s||this.cfg.stations[0]).name+' or select below';
  this.broadcast=this.h?.states[this.cfg.calendar_entity || 'calendar.trojka_ramowka'];
  if(this.active&&s?.name==='Trójka'&&this.broadcast?.state==='on'&&this.broadcast.attributes.message)el('sub').textContent=this.broadcast.attributes.message;
  for(const [id,icon,label] of [['toggle',this.playing?'pause':'play',this.playing?'Pause':this.active?'Resume':'Play '+(s||this.cfg.stations[0]).name],['mute',this.muted?'volume-off':'volume-high',this.muted?'Unmute':'Mute']]){
   el(id).title=label;el(id).setAttribute('aria-label',label);
   el(id==='toggle'?'play':'sound').icon='mdi:'+icon;
  }
  el('stop').disabled=!this.active;
  el('toggle').disabled=offline;
  el('mute').disabled=offline||a.is_volume_muted==null;
  el('level').disabled=offline||a.volume_level==null;
  if(!this.drag){el('level').value=Math.round((a.volume_level||0)*100);el('pct').value=el('level').disabled?'—':el('level').value+'%'}
  this.buttons.forEach((b,i)=>{
   const selected=this.active&&s===this.cfg.stations[i];
   b.disabled=offline;b.setAttribute('aria-pressed',String(selected));
   b.querySelector('.end').icon=selected?(this.playing?'mdi:equalizer':'mdi:pause'):'mdi:play';
  });
 }
});
