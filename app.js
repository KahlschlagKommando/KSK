'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), uid=()=>crypto.randomUUID(), today=()=>new Date().toISOString().slice(0,10);
const groups={Brust:'Bankdrücken|Schrägbankdrücken|Butterfly|Liegestütze|Kabel Flys',Rücken:'Kreuzheben|Latzug|Rudern Kabel|Rudern Langhantel|Klimmzüge',Beine:'Kniebeugen|Beinpresse|Beinstrecker|Beinbeuger|Ausfallschritte',Schulter:'Schulterdrücken|Seitheben|Frontheben|Reverse Flys',Bizeps:'Bizepscurls|Hammercurls|Scottcurls',Trizeps:'Trizepsdrücken|French Press|Dips',Bauch:'Crunches|Plank|Beinheben',Gesäß:'Hip Thrust|Glute Bridge|Kickbacks',Waden:'Wadenheben',Unterarme:'Unterarmcurls',Cardio:'Ruderergometer'};
const library=Object.entries(groups).flatMap(([muscle,names])=>names.split('|').map(name=>({name,muscle,equipment:muscle==='Cardio'?'Cardiogerät':/Kabel|Latzug|Trizepsdrücken/.test(name)?'Kabelzug':/Beinpresse|Butterfly|Beinstrecker|Beinbeuger/.test(name)?'Maschine':/Plank|Liegestütze|Klimmzüge|Crunches|Glute Bridge|Beinheben|Dips/.test(name)?'Eigengewicht':'Freihantel'})));
let session=null, tab='Home', filter='Alle', query='', equipment='Alle', draft=[], editId=null, timerEnd=0, audio=null, cloud=[], admin=false, member=false, profile=null, ownMember=null, ranks=[], offices=[], directory=[], assignments=[], authMode='login', chat=[], chatBusy=false, chatError='', authNotice='';
const defaults=()=>({plans:[],history:[],body:[],custom:[],settings:{color:'#d4af37',volume:70,light:false,pause:90},active:null});
function key(){return 'ksk-v1-'+(session?.user?.id||'local')};function load(){try{return {...defaults(),...JSON.parse(localStorage.getItem(key())||'{}')}}catch{return defaults()}}let data=load();function save(){localStorage.setItem(key(),JSON.stringify(data))}function settings(){if(data.settings.color==='#e34b4b'){data.settings.color='#d4af37';save()}document.documentElement.style.setProperty('--accent',data.settings.color);document.body.classList.toggle('light',data.settings.light)}
const btn=(label,action,cls='')=>`<button type="button" class="${cls}" data-action="${esc(action)}">${buttonIcon(action)}${esc(label)}</button>`, field=(name,label,type='text',value='',extra='')=>`<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`, form=(id,body,label='Speichern')=>`<form data-form="${id}">${body}<button class="primary">${buttonIcon("save")}${label}</button></form>`, opts=(arr,v)=>arr.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('');
const iconPaths={
 Home:'M3 11l9-8 9 8M5 10v11h5v-7h4v7h5V10',
 Training:'M2 12h20M5 6v12M8 4v16M16 4v16M19 6v12',
 Workouts:'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 12h8M8 16h6',
 Übungen:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 Abzeichen:'M5 3h14v5a7 7 0 0 1-14 0zM5 5H2q0 7 5 7M19 5h3q0 7-5 7M12 15v6M7 21h10',
 Statistik:'M3 3v18h18M8 16v-4m5 4V8m5 8V4',
 'KSK-Raum':'M3 4h18v13H9l-6 4zM7 9h10M7 13h6',
 KSK:'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM8 12l4-4 4 4M8 16l4-4 4 4',
 Konto:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0z',
 Setup:'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z',
 save:'M4 12l5 5L20 6',
 add:'M4 12h16M12 4v16',
 delete:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
 start:'M6 3l15 9-15 9z',
 cancel:'M5 5l14 14M19 5L5 19',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14'
};
function buttonIcon(action){
 const [type,target]=action.split(':');
 const path=iconPaths[type==='tab'?target:type];
 return path?'<svg class="button-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>':'';
}
function allExercises(){return [...library,...extraExercises,...data.custom]};function last(name){return data.history.flatMap(h=>h.exercises).filter(e=>e.name===name).at(-1)}function suggestion(e){let l=last(e.name);if(!l)return e.weight||0;let sets=l.sets.filter(s=>s.done);return sets.length?Math.max(...sets.map(s=>s.weight))+(sets.length===l.sets.length&&sets.every(s=>s.reps>=e.reps)?2.5:0):e.weight||0}

function mergeOfficeCatalog(saved){
 const byName=new Map(saved.map(o=>[o.name,o]));
 for(const badge of window.KSK_BADGES||[]){
  if(badge.type==='Amt' && badge.duties && !byName.has(badge.name)){
   byName.set(badge.name,{name:badge.name,duties:badge.duties,localOnly:true});
  }
 }
 return [...byName.values()].sort((a,b)=>a.name.localeCompare(b.name,'de'));
}
async function ensureAssignedOffices(chosen){
 const missing=offices.filter(o=>o.localOnly && chosen.includes(o.name)).map(({name,duties})=>({name,duties}));
 if(missing.length)await api('/rest/v1/ksk_offices','POST',missing,'resolution=ignore-duplicates');
}
function badgeImage(name,type){const b=(window.KSK_BADGES||[]).find(x=>x.name===name&&x.type===type);return b?'<img loading="lazy" class="ksk-badge" src="'+esc(b.path)+'" alt="'+esc(b.name)+'" width="100" height="100">':''}
function badgeAccount(name,type){return '<div class="badge-account">'+badgeImage(name,type)+'<b>'+esc(name||(type==='Rang'?'Noch nicht zugewiesen':'Kein Amt'))+'</b></div>'}
function badgeLibraryPanel(){
 return ['Rang','Amt'].map(type=>'<section><h2>'+(type==='Rang'?'Ränge':'Ämter')+'</h2><div class="badge-grid">'+
  (window.KSK_BADGES||[]).filter(b=>b.type===type).map(b=>'<article class="badge-card">'+badgeImage(b.name,b.type)+'<b>'+esc(b.name)+'</b>'+(b.duties?'<small>'+esc(b.duties)+'</small>':'')+'</article>').join('')+
  '</div></section>').join('');
}
function memberRankNames(m){
 const names=new Set([m?.rank,...(m?.additional_ranks||[])].filter(Boolean));
 if(names.has('Full Member'))names.add('Prospect');
 if(names.has('Prospect'))names.add('Hangaround');
 const order=(m?.rank_badge_order||[]).filter(name=>names.has(name));
 return [...new Set([...order,...names])];
}
function badgeOrderRows(names,type){
 const fieldName=type==='Rang'?'badgeOrder':'officeOrder';
 if(!names.length)return '<li class="muted">Noch kein Amt ausgewählt.</li>';
 return names.map((name,i)=>'<li><input type="hidden" name="'+fieldName+'" value="'+esc(name)+'">'+
  badgeImage(name,type)+'<span>'+esc(name)+'</span>'+
  '<button type="button" data-action="badgemove:up" aria-label="'+esc(name)+' nach oben" '+(i===0?'disabled':'')+'>↑</button>'+
  '<button type="button" data-action="badgemove:down" aria-label="'+esc(name)+' nach unten" '+(i===names.length-1?'disabled':'')+'>↓</button></li>').join('');
}
function moveBadge(button,direction){
 const row=button.closest('li'),list=row.parentElement;
 const up=direction==='up';
 const other=up?row.previousElementSibling:row.nextElementSibling;
 if(!other)return;
 if(up)other.before(row);else other.after(row);
 for(const item of list.children){
  item.querySelector('[data-action="badgemove:up"]').disabled=item===list.firstElementChild;
  item.querySelector('[data-action="badgemove:down"]').disabled=item===list.lastElementChild;
 }
 (button.disabled?row.querySelector('button:not(:disabled)'):button).focus();
}
function rankAssignment(primary,values){
 const additional_ranks=selectedRanks(primary,values.getAll('extraRanks'));
 const rank_badge_order=memberRankNames({rank:primary,additional_ranks,rank_badge_order:values.getAll('badgeOrder')});
 return {rank:primary,additional_ranks,rank_badge_order};
}
function profileRanks(m){
 const names=memberRankNames(m);
 if(!names.length)return badgeAccount(null,'Rang');
 return '<div class="badge-grid">'+names.map(name=>'<div>'+badgeAccount(name,'Rang')+
  '<p class="muted">'+esc(ranks.find(r=>r.name===name)?.duties||'')+'</p></div>').join('')+'</div>';
}
function rankChoices(primary,extra){
 const visible=memberRankNames({rank:primary,additional_ranks:extra});
 return ranks.map(({name})=>{
  const automatic=name===primary||visible.includes(name)&&!extra.includes(name);
  const note=name===primary?' (Hauptrang)':automatic?' (automatisch)':'';
  return '<label><input type="checkbox" name="extraRanks" value="'+esc(name)+'" '+
   (visible.includes(name)?'checked ':'')+(automatic?'disabled':'')+'> '+esc(name)+note+'</label>';
 }).join('');
}
function selectedRanks(primary,values){
 return [...new Set(values.filter(name=>name!==primary&&ranks.some(r=>r.name===name)))];
}
function updateBadgeChoices(input){
 const f=input.form;
 if(f?.dataset.form!=='assign')return;
 if(input.name==='offices'){
  const selection=officeAssignment(new FormData(f));
  f.querySelector('.office-order').innerHTML=badgeOrderRows(selection.office_badge_order,'Amt');
  return;
 }
 if(!['rank','extraRanks'].includes(input.name))return;
 const primary=f.elements.rank.value;
 const selection=rankAssignment(primary,new FormData(f));
 f.querySelector('.rank-options').innerHTML=rankChoices(primary,selection.additional_ranks);
 f.querySelector('.rank-order').innerHTML=badgeOrderRows(selection.rank_badge_order,'Rang');
}
function memberOfficeNames(m){
 const names=new Set([m?.office,...(Array.isArray(m?.additional_offices)?m.additional_offices:[])].filter(Boolean));
 const order=(m?.office_badge_order||[]).filter(name=>names.has(name));
 return [...new Set([...order,...names])];
}
function officeAssignment(values,previous){
 const chosen=new Set(values.getAll('offices').filter(x=>x&&offices.some(o=>o.name===x)));
 const office=chosen.has(previous?.office)?previous.office:chosen.values().next().value||'';
 chosen.delete(office);
 const additional_offices=[...chosen];
 const office_badge_order=memberOfficeNames({office,additional_offices,office_badge_order:values.getAll('officeOrder')});
 return {office,additional_offices,office_badge_order};
}
function accountPanel(){if(session){
 const name=ownMember?.name||profile?.display_name||'Mitglied', roles=memberOfficeNames(ownMember);
 const initials=name.trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
 return '<h1>Mein Profil</h1><section class="profile-hero"><div class="profile-avatar">'+esc(initials)+'</div><div><h2>'+esc(name)+'</h2><p class="muted">'+esc(session.user.email)+'</p><span class="status-tag '+(member?'approved':'')+'">'+(member?'KSK-Mitglied':'Freischaltung ausstehend')+(admin?' · Administrator':'')+'</span></div></section><section><h2>Meine Ränge</h2>'+profileRanks(ownMember)+'</section><section><h2>Meine Ämter</h2>'+(roles.length?'<div class="badge-grid">'+roles.map(x=>'<div>'+badgeAccount(x,'Amt')+'<p class="muted">'+esc(offices.find(o=>o.name===x)?.duties||'')+'</p></div>').join('')+'</div>':'<p class="muted">Noch kein Amt zugewiesen.</p>')+'</section><section><h2>Mein Training</h2><div class="profile-stats"><div><strong>'+data.history.length+'</strong><small>Workouts</small></div><div><strong>'+data.plans.length+'</strong><small>Trainingspläne</small></div></div><div class="row">'+btn('Profil aktualisieren','refresh')+btn('Abmelden','logout')+'</div></section>';
}
return '<h1>Mitgliederbereich</h1><section><h2>'+(authMode==='register'?'Konto erstellen':'Anmelden')+'</h2><div class="row">'+btn('Anmelden','authmode:login',authMode==='login'?'active':'')+btn('Registrieren','authmode:register',authMode==='register'?'active':'')+'</div>'+(authNotice?'<p role="status">'+esc(authNotice)+'</p>':'')+form('auth',(authMode==='register'?field('display_name','Anzeigename','text','','required maxlength="80" autocomplete="nickname"'):'')+field('email','E-Mail','email','','required autocomplete="email"')+field('password','Passwort','password','','required '+(authMode==='register'?'minlength="8" autocomplete="new-password"':'autocomplete="current-password"')),authMode==='register'?'Konto erstellen':'Anmelden')+'</section>'}
function catalogOptions(items,selected,emptyLabel){return items.map(x=>'<option value="'+esc(x.name)+'" '+(x.name===selected?'selected':'')+'>'+esc(x.name||emptyLabel||'Kein Amt')+'</option>').join('')}
function catalogPanel(){return '<section><h2>Ränge & Rangprüfungen</h2>'+ranks.map(r=>'<p class="badge-catalog-line">'+badgeImage(r.name,'Rang')+'<span><b>'+esc(r.name)+'</b> · '+esc(r.duties||'Keine Aufgabe hinterlegt')+'</span></p>').join('')+'<h2>Ämter & Aufgaben</h2>'+offices.filter(o=>o.name).map(o=>'<p class="badge-catalog-line">'+badgeImage(o.name,'Amt')+'<span><b>'+esc(o.name)+'</b> · '+esc(o.duties||'Keine Aufgabe hinterlegt')+'</span></p>').join('')+'</section>'}
function registrationCard(p){
 const m=assignments.find(x=>x.user_id===p.user_id);
 const roles=memberOfficeNames(m);
 const status=m?(m.admin?'Administrator':'Freigeschaltet'):'Freischaltung offen';
 const date=p.created_at?new Date(p.created_at).toLocaleDateString('de-DE'):'';
 const summary='<summary><strong>'+esc(p.display_name)+'</strong> · '+status+
  '<small>Registriert '+(date?'am '+date+' · ':'')+(p.confirmed?'E-Mail bestätigt':'E-Mail unbestätigt')+'</small>'+
  (m?'<small>'+[...memberRankNames(m),...roles].map(esc).join(' · ')+'</small>':'')+'</summary>';
 const choices=offices.filter(o=>o.name).map(o=>'<label><input type="checkbox" name="offices" value="'+esc(o.name)+'" '+(roles.includes(o.name)?'checked':'')+'> '+esc(o.name)+'</label>').join('');
 return '<details class="registration" '+(!m?'open':'')+'>'+summary+
  form('assign','<input type="hidden" name="id" value="'+esc(p.user_id)+'">'+
   '<label>Hauptrang für Zugriffsrechte<select name="rank" required>'+catalogOptions(ranks,m?.rank||'Hangaround')+'</select></label>'+
   '<fieldset class="office-options"><legend>Ränge im Profil</legend><div class="rank-options">'+rankChoices(m?.rank||'Hangaround',m?.additional_ranks||[])+'</div><small>Zusätzliche Abzeichen ändern keine Zugriffsrechte.</small></fieldset>'+
   '<fieldset class="office-options"><legend>Reihenfolge der Rangabzeichen</legend><small>Das oberste Abzeichen erscheint zuerst im Profil.</small><ol class="rank-order">'+badgeOrderRows(memberRankNames(m||{rank:'Hangaround'}),'Rang')+'</ol></fieldset>'+
   '<fieldset class="office-options"><legend>Ämter (Mehrfachauswahl)</legend><div class="office-list">'+choices+'</div></fieldset>'+
   '<fieldset class="office-options"><legend>Reihenfolge der Amtsabzeichen</legend><small>Das oberste Abzeichen erscheint zuerst im Profil.</small><ol class="rank-order office-order">'+badgeOrderRows(roles,'Amt')+'</ol></fieldset>',
   m?'Zuweisung speichern':'Freischalten und speichern')+'</details>';
}
function adminPanel(){
 if(!session||!admin)return '';
 const known=new Set(assignments.map(m=>m.user_id));
 const pending=directory.filter(p=>!known.has(p.user_id));
 const approved=directory.filter(p=>known.has(p.user_id));
 return '<h1>Adminbereich</h1><section><h2>Registrierungen ('+directory.length+')</h2>'+
  btn('Liste aktualisieren','refresh')+'<h3>Offen ('+pending.length+')</h3>'+
  (pending.map(registrationCard).join('')||'<p class="muted">Keine offenen Freischaltungen.</p>')+
  '<h3>Freigeschaltet ('+approved.length+')</h3>'+approved.map(registrationCard).join('')+'</section>'+
  '<details><summary>Ränge und Ämter verwalten</summary>'+'<section><h2>Rang hinzufügen oder Aufgabe ändern</h2>'+form('rankcatalog',field('name','Rangname','text','','required maxlength="80"')+'<label>Rangprüfung / Aufgabe<textarea name="duties" maxlength="1000" required></textarea></label>','Rang speichern')+'</section><section><h2>Amt hinzufügen oder Aufgabe ändern</h2>'+form('officecatalog',field('name','Amtsname','text','','required maxlength="80"')+'<label>Aufgaben<textarea name="duties" maxlength="1000" required></textarea></label>','Amt speichern')+'</section></details>'}
function chatItems(){return chat.length?chat.map(m=>'<article class="chat-message '+(m.user_id===session?.user?.id?'mine':'')+'"><div class="chat-meta"><b>'+esc(m.author)+'</b><small>'+esc(new Date(m.created_at).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}))+'</small></div><p>'+roomMessage(m.body)+'</p>'+((admin||m.user_id===session?.user?.id)?btn('Löschen','chatdelete:'+m.id):'')+'</article>').join(''):'<p class="muted">Noch keine Nachrichten. Schreibe die erste!</p>'}
function chatPanel(){if(!session)return '<section><h2>KSK-Raum</h2><p>Der Chat ist ausschließlich für freigeschaltete KSK-Mitglieder.</p>'+btn('Anmelden oder registrieren','tab:Konto','primary')+'</section>';if(!member)return '<section><h2>Freischaltung erforderlich</h2><p>Der KSK-Administrator muss deine Mitgliedschaft freigeben.</p>'+btn('Status aktualisieren','refresh')+'</section>';if(!profile)return '<section><p>Dein Profil ist noch nicht verfügbar. Bestätige deine E-Mail und melde dich erneut an.</p>'+btn('Aktualisieren','refresh')+'</section>';return roomView()}
async function loadChat(){if(!session||!member||!profile||chatBusy)return;const user=session.user.id,channel=room.channel;chatBusy=true;try{const rows=await api(chatSource()+'?'+(channel==='lounge'?'':'channel=eq.'+channel+'&')+'select=id,user_id,author,body,created_at&order=created_at.desc,id.desc&limit=100');if(session?.user?.id!==user||channel!==room.channel)return;const next=rows.reverse(),changed=JSON.stringify(next)!==JSON.stringify(chat);chat=next;chatError='';const box=$('#chat-log');if(tab==='KSK-Raum'&&box&&changed){const near=box.scrollHeight-box.scrollTop-box.clientHeight<80;box.innerHTML=chatItems();if(near)box.scrollTop=box.scrollHeight}if($('#chat-status'))$('#chat-status').textContent=''}catch(e){if(session?.user?.id===user){chatError='Chat: '+e.message;if($('#chat-status'))$('#chat-status').textContent=chatError}}finally{chatBusy=false}}
function clearAccount(){room=freshRoom();session=null;profile=ownMember=null;member=admin=false;cloud=[];ranks=[];offices=[];directory=[];assignments=[];chat=[];chatError='';editId=null;draft=[];resetPicker();timerEnd=0;$('#timer').hidden=true;try{sessionStorage.removeItem('ksk-session-v2')}catch{}data=load()}
function rememberSession(){try{sessionStorage.setItem('ksk-session-v2',JSON.stringify(session))}catch{}}
function quickPanel(){
 const names=[...new Set(allExercises().map(e=>e.name))];
 return '<section><h2>Schnellerfassung</h2><p class="muted">Eine Übung ohne Trainingsplan protokollieren.</p>'+form('quick',field('date','Datum','date',localDate(),'required')+'<label>Übung<select name="exercise" required>'+opts(names,names[0])+'</select></label><div class="studio-two">'+field('weight','Gewicht (kg)','number','','min="0" max="2000" step="0.25" required')+field('reps','Wiederholungen','number','','min="1" max="500" step="1" required')+field('sets','Sätze','number','3','min="1" max="50" step="1" required')+'</div><label>Notizen<textarea name="notes" maxlength="1000"></textarea></label>','Übung protokollieren')+'</section>';
}
function achievementPanel(){
 const history=data.history;
 const best=name=>Math.max(0,...history.flatMap(h=>h.exercises.filter(e=>e.name===name).flatMap(e=>e.sets.filter(s=>s.done).map(s=>Number(s.weight)||0))));
 const items=[['Erstes Training',history.length,1,'Workouts','bronze'],['Eisenkrieger',history.length,10,'Workouts','silver'],['Eisenveteran',history.length,50,'Workouts','gold'],['Unaufhaltsam',history.length,100,'Workouts','gold'],['Bankdrücker',best('Bankdrücken'),100,'kg','gold'],['Beinkraft',best('Beinpresse'),200,'kg','silver']];
 return '<section><h2>Meine Trainingserfolge</h2><p class="muted">'+items.filter(a=>a[1]>=a[2]).length+' von '+items.length+' erreicht</p><div class="badge-grid">'+items.map(([name,value,target,unit,color])=>'<article class="badge-card achievement '+color+(value>=target?' earned':' locked')+'"><div class="achievement-medal" aria-hidden="true">★</div><b>'+esc(name)+'</b><small>'+esc(numberDe(value))+' / '+target+' '+unit+'</small><progress value="'+Math.min(value,target)+'" max="'+target+'"></progress><small>'+(value>=target?'Erreicht':'Noch offen')+'</small></article>').join('')+'</div></section>';
}
function homePanel(){
 const tiles=[['KSK-Raum','KSK-Raum'],['Training starten','Training'],['Trainingspläne','Workouts'],['Übungsbibliothek','Übungen'],['Statistik','Statistik'],['Mein Profil','Konto'],['Abzeichen','Abzeichen']];
 if(session&&admin)tiles.push(['Adminbereich','KSK']);
 const login='<hr class="dashboard-divider">'+btn('Anmelden / Registrieren','tab:Konto','dashboard-tile dashboard-login');
 return (data.active?'<section>'+btn('Aktives Training fortsetzen','tab:Training','primary')+'</section>':'')+'<div class="dashboard-grid">'+tiles.map(([label,target])=>'<button class="dashboard-tile" data-action="tab:'+esc(target)+'">'+buttonIcon("tab:"+target)+'<b>'+esc(label)+'</b></button>').join('')+login+'</div>';
}
function renderNav(){const tabs=[['Home','Start'],['Training','Training'],['KSK-Raum','KSK-Raum'],['Setup','Einstellungen']];$('#nav').innerHTML=tabs.map(([id,label])=>'<button type="button" class="'+(tab===id?'active':'')+'" data-action="tab:'+id+'" '+(tab===id?'aria-current="page"':'')+'>'+buttonIcon('tab:'+id)+label+'</button>').join('')}
function render(){settings();renderNav();let html='';if(tab==='Home'){html=homePanel()}
if(tab==='Workouts'){html=`<div class="studio-heading"><div><small>MEIN TRAININGSSTUDIO</small><h1>Trainingstage</h1></div>${btn('＋ Neuer Tag','new','primary')}</div>`+(editId!==null?planEditor():'')+`<div class="studio-plan-list">${planList()}</div>`}
if(tab==='Übungen'){html=`<h1>Übungsbibliothek</h1>${muscleMap()}<section class="studio-search"><input type="search" id="search" placeholder="Übung suchen …" aria-label="Übung suchen" value="${esc(query)}"><div class="studio-two"><label>Muskelgruppe<select id="muscle">${opts(['Alle',...Object.keys(muscleLabels)],filter)}</select></label><label>Gerät<select id="equipment">${opts(['Alle',...equipmentOptions],equipment)}</select></label></div></section><div id="results"></div><section>${form('custom',field('name','Eigene Übung','text','','required')+`<label>Muskel<select name="muscle">${opts(Object.keys(muscleLabels),'')}</select></label><label>Gerät<select name="equipment">${opts(equipmentOptions,'')}</select></label>`)}</section>`}
if(tab==='Training'){let a=data.active;html=`<h1>Aktives Training</h1>${!a?btn('Plan auswählen','tab:Workouts','primary')+quickPanel(): `${activeHeader(a)}<section><p>Trainingspartner: ${esc(a.partner||'Keiner')}</p>${form('partner',field('partner','Partner (Name)','text',a.partner||''),'Partner setzen')}</section>`+a.exercises.map((e,i)=>`<section><h2>${esc(e.name)}</h2><small>Vorschlag: ${suggestion(e)} kg · zuletzt ${last(e.name)?.sets.map(s=>s.weight+'×'+s.reps).join(', ')||'–'}</small>${e.sets.map((s,j)=>`<div class="row"><span>Satz ${j+1}</span>${field('w','kg','number',s.weight,`min="0" step="0.25" data-set="${i}:${j}:weight"`)}${field('r','Wdh.','number',s.reps,`min="0" data-set="${i}:${j}:reps"`)}<label>Fertig <input type="checkbox" data-set="${i}:${j}:done" ${s.done?'checked':''}></label></div>`).join('')}${btn('Satz hinzufügen','extra:'+i)}</section>`).join('')+btn('Training abschließen','finish','primary')+' '+btn('Abbrechen','cancel')}`}
if(tab==='Statistik'){html=progressOverview()+`<section><h2>Körperdaten</h2>${form('body',field('date','Datum','date',today(),'required')+field('weight','Gewicht kg','number','','step="0.1" min="0" required')+['Brust','Taille','Hüfte','Oberarm','Oberschenkel'].map(x=>field(x,x+' cm','number','','step="0.1" min="0"')).join(''))}${data.body.slice().reverse().map(b=>`<p>${esc(b.date)} · ${esc(b.weight)} kg · ${Object.entries(b).filter(([k,v])=>!['date','weight'].includes(k)&&v).map(([k,v])=>esc(k)+': '+esc(v)+' cm').join(' · ')}</p>`).join('')}</section>`}
if(tab==='KSK'){html=adminPanel()||'<p>Kein Zugriff auf den Adminbereich.</p>'}
if(tab==='KSK-Raum'){html=chatPanel()}
if(tab==='Konto'){html=accountPanel()}if(tab==='Abzeichen'){html=achievementPanel()+badgeLibraryPanel()}
if(tab==='Setup'){html=`<h1>Einstellungen</h1><section>${form('settings',field('color','Akzentfarbe','color',data.settings.color)+field('volume','Lautstärke %','range',data.settings.volume,'min="0" max="100"')+field('pause','Standardpause Sekunden','number',data.settings.pause,'min="0" required')+`<label><input name="light" type="checkbox" ${data.settings.light?'checked':''}> Helles Design</label>`)}${btn('Signal testen','sound')}</section><section><h2>Konto</h2>${session?btn('Mein Konto','tab:Konto'):btn('Anmelden / Registrieren','tab:Konto','primary')}</section>`}
$('#main').innerHTML=html;if(tab==='Übungen')results();if(tab==='Workouts'&&editId!==null)refreshPicker();if(tab==='KSK-Raum'){if(!room.loaded)void loadRoom();const box=$('#chat-log');if(box)box.scrollTop=box.scrollHeight;void loadChat()}}
function results(){const target=$('#results');if(target)target.innerHTML=exerciseResults();updateMuscleMap()}
function readDraft(){let f=$('[data-form=plan]');if(!f)return;let v=new FormData(f);draft.forEach((e,i)=>{for(let k of ['sets','reps','weight','pause']){const raw=v.get(k+i);if(raw!==null&&raw!==''&&Number.isFinite(Number(raw)))e[k]=Number(raw)}})}
function signal(){try{audio=audio||new AudioContext();audio.resume();let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);g.gain.value=data.settings.volume/100*.15;o.frequency.value=740;o.start();o.stop(audio.currentTime+.35)}catch{}navigator.vibrate?.(200)}
setInterval(()=>{let t=$('#timer');if(timerEnd){let s=Math.max(0,Math.ceil((timerEnd-Date.now())/1000));t.hidden=false;t.innerHTML=`Pause ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} ${btn('+15 s','plus')} ${btn('Stop','stop')}`;if(!s){timerEnd=0;signal();t.hidden=true}}},1000);

const cfg=window.KSK_CONFIG;
let tokenRefresh=null;
async function request(path,method='GET',body,prefer,token){
 if(!cfg.url||!cfg.anonKey)throw Error('Supabase ist noch nicht konfiguriert.');
 const headers={apikey:cfg.anonKey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(prefer?{Prefer:prefer}:{})};
 const r=await fetch(cfg.url.replace(/\/$/,'')+path,{method,headers,...(body!==undefined?{body:JSON.stringify(body)}:{})});
 const t=await r.text();let j=t?JSON.parse(t):null;
 if(!r.ok){const e=Error(j?.msg||j?.message||j?.error_description||j?.error||('HTTP '+r.status));e.status=r.status;throw e}return j;
}
async function ensureToken(){if(!session)return null;if((session.expires_at||0)>Date.now()/1000+60)return session.access_token;if(!tokenRefresh){const old=session;tokenRefresh=request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:old.refresh_token}).then(r=>{if(session!==old)throw Error('Konto gewechselt');session={...r,user:r.user||old.user};session.expires_at=r.expires_at||Math.floor(Date.now()/1000)+(r.expires_in||3600);rememberSession();return r.access_token}).finally(()=>{tokenRefresh=null})}return tokenRefresh}
async function api(path,method='GET',body,prefer){return request(path,method,body,prefer,await ensureToken())}
async function refresh(){if(!session)return;const user=session.user.id;const [m,p,rs,os]=await Promise.all([api('/rest/v1/members?user_id=eq.'+user),api('/rest/v1/ksk_profiles?user_id=eq.'+user),api('/rest/v1/ksk_ranks?order=sort_order.asc,name.asc'),api('/rest/v1/ksk_offices?order=name.asc')]);if(session?.user?.id!==user)return;ownMember=m[0]||null;profile=p[0]||null;member=!!ownMember;admin=false;directory=[];assignments=[];ranks=rs;offices=mergeOfficeCatalog(os);const [posts,people,assigned]=await Promise.all([member?api('/rest/v1/posts?select=*&order=created_at.desc'):[],ownMember?.admin?api('/rest/v1/rpc/ksk_registrations','POST',{}):[],ownMember?.admin?api('/rest/v1/members?select=*'):[]]);if(session?.user?.id!==user)return;cloud=posts;admin=!!ownMember?.admin&&people.some(p=>p.user_id===user&&p.confirmed);directory=admin?people:[];assignments=admin?assigned:[]}
async function signOut(){const old=session;clearAccount();if(old?.access_token)try{await request('/auth/v1/logout?scope=local','POST',undefined,undefined,old.access_token)}catch{}}
async function restoreLogin(){let stored;try{stored=JSON.parse(sessionStorage.getItem('ksk-session-v2')||'null')}catch{}if(!stored?.access_token||!stored?.user?.id)return;session=stored;data=load();try{await refresh()}catch(e){clearAccount();authNotice='Bitte erneut anmelden.'}render()}
setInterval(()=>{if(tab==='KSK-Raum'&&session&&member&&profile)void loadChat()},5000);
async function post(kind,title,payload){if(!member)throw Error('Mitgliedschaft erforderlich');let m=await api('/rest/v1/members?user_id=eq.'+session.user.id);await api('/rest/v1/posts','POST',{user_id:session.user.id,author:m[0].name,kind,title,payload});await refresh()}
document.addEventListener('click',async ev=>{let b=ev.target.closest('[data-action]');if(!b)return;ev.preventDefault();let [a,id]=b.dataset.action.split(':');try{if(a==='badgemove'){if(admin)moveBadge(b,id);return}if(['channel','roomdelete','roomrefresh'].includes(a)){await roomAction(a,id);return}if(a==='tab'){if(id==='KSK-Raum'){room=freshRoom();chat=[];chatError=''}tab=id;editId=null;resetPicker();if(session&&['KSK','Konto','KSK-Raum'].includes(id))await refresh()}if(a==='authmode'){authMode=id;authNotice=''}if(a==='new'){tab='Workouts';editId=uid();draft=[];resetPicker()}if(a==='edit'){editId=id;draft=structuredClone(data.plans.find(p=>p.id===id).exercises);resetPicker()}if(a==='closeplan'){if(!confirm('Planbearbeitung schließen? Nicht gespeicherte Änderungen gehen verloren.'))return;editId=null;draft=[]}if(a==='musclemap'){filter=id;results();return}if(a==='calprev'||a==='calnext'){calendarOffset+=a==='calprev'?-1:1;calendarDay=null;render();return}if(a==='calday'){calendarDay=id;render();return}if(a==='planup'||a==='plandown'){const i=Number(id),j=i+(a==='planup'?-1:1);if(editId!==null)throw Error('Bitte zuerst die Planbearbeitung abschließen.');if(data.plans[j]){[data.plans[i],data.plans[j]]=[data.plans[j],data.plans[i]]}}if(['add','remove','moveup','movedown'].includes(a)){let name=$('[data-form=plan] input[name=name]').value;readDraft();if(a==='add'){if(!$('#pick').value)throw Error('Bitte zuerst eine Übung auswählen.');draft.push({name:$('#pick').value,sets:3,reps:10,weight:0,pause:data.settings.pause})}else if(a==='remove')draft.splice(+id,1);else{const i=Number(id),j=i+(a==='moveup'?-1:1);if(draft[j])[draft[i],draft[j]]=[draft[j],draft[i]]}render();$('[data-form=plan] input[name=name]').value=name;return}if(a==='delete'&&confirm('Plan löschen?'))data.plans=data.plans.filter(p=>p.id!==id);if(a==='start'){if(data.active&&!confirm('Aktives Training ersetzen?'))return;let p=data.plans.find(p=>p.id===id);if(!p)throw Error('Plan nicht gefunden.');timerEnd=0;$('#timer').hidden=true;data.active={id:uid(),planId:p.id,name:p.name,date:localDate(),startedAt:Date.now(),exercises:p.exercises.map(e=>({...e,sets:Array.from({length:e.sets},()=>({weight:suggestion(e),reps:e.reps,done:false}))}))};tab='Training'}if(a==='extra')data.active.exercises[+id].sets.push({weight:0,reps:10,done:false});if(a==='finish'){if(!data.active.exercises.some(e=>e.sets.some(s=>s.done)))throw Error('Mindestens einen Satz abschließen.');if(Number.isFinite(data.active.startedAt)){data.active.finishedAt=Date.now();data.active.durationMs=Math.max(0,data.active.finishedAt-data.active.startedAt)}data.history.push(data.active);data.active=null;timerEnd=0;$('#timer').hidden=true;tab='Statistik'}if(a==='cancel'&&confirm('Training verwerfen?')){data.active=null;timerEnd=0;$('#timer').hidden=true}if(a==='sound')signal();if(a==='plus')timerEnd+=15000;if(a==='stop'){timerEnd=0;$('#timer').hidden=true}if(a==='demo'){b.nextElementSibling.innerHTML='<svg class="demo" viewBox="0 0 160 110"><circle cx="80" cy="25" r="12" fill="currentColor"/><path d="M80 38V75L60 105M80 75L100 105" stroke="currentColor" stroke-width="8" fill="none"/><path class="limb" d="M80 55L110 70L130 50" stroke="var(--accent)" stroke-width="8" fill="none"/></svg><small>Generische Bewegungsskizze, keine übungsspezifische Anleitung.</small>';return}if(a==='logout'){await signOut();tab='Konto'}if(a==='chatrefresh'){await loadChat();return}if(a==='chatdelete'&&confirm('Nachricht löschen?')){await api(chatSource()+'?id=eq.'+encodeURIComponent(id),'DELETE');await loadChat()}if(a==='refresh')await refresh();if(a==='share')await post('Plan',data.plans.find(p=>p.id===id).name,{plan:data.plans.find(p=>p.id===id)});if(a==='import'){let p=structuredClone(cloud.find(c=>c.id===id).payload.plan);p.id=uid();data.plans.push(p);tab='Workouts'}if(a==='postdelete'&&confirm('Beitrag löschen?')){await api('/rest/v1/posts?id=eq.'+id,'DELETE');await refresh()}save();render()}catch(e){alert(e.message)}});
document.addEventListener('input',e=>{let x=e.target;if(x.id==='search'){query=x.value;results()}if(x.id==='picker-search'){pickerQuery=x.value;refreshPicker()}if(x.dataset.set){let [i,j,k]=x.dataset.set.split(':');if(k!=='done'){data.active.exercises[i].sets[j][k]=Math.max(0,Number(x.value));save()}}});document.addEventListener('change',async e=>{let x=e.target;updateBadgeChoices(x);if(x.id==='muscle'){filter=x.value;results()}if(x.id==='equipment'){equipment=x.value;results()}if(x.id==='picker-muscle'){pickerMuscle=x.value;refreshPicker()}if(x.id==='picker-equipment'){pickerEquipment=x.value;refreshPicker()}if(x.dataset.set?.endsWith(':done')){let [i,j]=x.dataset.set.split(':');let ex=data.active.exercises[i];ex.sets[j].done=x.checked;if(x.checked){try{audio=audio||new AudioContext();audio.resume()}catch{}timerEnd=Date.now()+ex.pause*1000}save();updateActiveHeader()}});
document.addEventListener('submit',async e=>{e.preventDefault();let f=e.target,v=Object.fromEntries(new FormData(f)),a=f.dataset.form;try{if(a==='plan'){readDraft();if(!draft.length)throw Error('Übung hinzufügen');let p={id:editId,name:v.name,exercises:draft};const index=data.plans.findIndex(x=>x.id===editId);if(index>=0)data.plans[index]=p;else data.plans.push(p);editId=null;draft=[]}if(a==='custom'){if(allExercises().some(x=>x.name===v.name))throw Error('Übung existiert');data.custom.push(v)}if(a==='quick'){const weight=Number(v.weight),reps=Number(v.reps),sets=Number(v.sets),exercise=allExercises().find(x=>x.name===v.exercise);if(!exercise||!v.date||v.weight===''||!Number.isFinite(weight)||weight<0||weight>2000||!Number.isInteger(reps)||reps<1||reps>500||!Number.isInteger(sets)||sets<1||sets>50)throw Error('Bitte gültige Trainingswerte eingeben.');data.history.push({id:uid(),name:'Schnelltraining · '+exercise.name,date:v.date,notes:String(v.notes||''),exercises:[{...exercise,sets:Array.from({length:sets},()=>({weight,reps,done:true}))}]});tab='Statistik'}if(a==='partner')data.active.partner=v.partner;if(a==='body')data.body.push(v);if(a==='settings')data.settings={color:v.color,volume:+v.volume,pause:+v.pause,light:!!v.light};if(a==='auth'){const registering=authMode==='register';const payload={email:String(v.email||'').trim(),password:v.password};if(registering){const name=String(v.display_name||'').trim();if(!name)throw Error('Bitte Anzeigenamen eingeben.');payload.data={display_name:name}}const redirect=location.origin+location.pathname.replace(/index\.html$/,'');let r=await request('/auth/v1/'+(registering?'signup?redirect_to='+encodeURIComponent(redirect):'token?grant_type=password'),'POST',payload);if(!r.access_token){authMode='login';authNotice='Bitte bestätige deine E-Mail und melde dich anschließend an.';render();return}session=r;session.expires_at=r.expires_at||Math.floor(Date.now()/1000)+(r.expires_in||3600);rememberSession();editId=null;draft=[];resetPicker();data=load();await refresh();authNotice='';tab='Konto'}if(a==='roomNotice'){await submitNotice(v,f);return}if(a==='chat'){const body=String(v.body||'').trim();if(!session||!member||!profile)throw Error('Freigeschaltete Mitgliedschaft erforderlich.');if(!body||body.length>2000)throw Error('Bitte eine Nachricht mit maximal 2000 Zeichen eingeben.');await api(chatSource(),'POST',{...(room.channel==='lounge'?{user_id:session.user.id}:{channel:room.channel}),author:profile.display_name,body});f.reset();await loadChat();return}if(a==='assign'){if(!admin)throw Error('Adminrechte erforderlich');const p=directory.find(x=>x.user_id===v.id);if(!p)throw Error('Mitglied nicht gefunden');const previous=assignments.find(x=>x.user_id===p.user_id);const values=new FormData(f);const roles=officeAssignment(values,previous);await ensureAssignedOffices(roles.office_badge_order);await api('/rest/v1/members','POST',{user_id:p.user_id,name:p.display_name,...rankAssignment(v.rank,values),...roles,admin:!!previous?.admin},'resolution=merge-duplicates');await refresh();alert('Ränge, Reihenfolge und Ämter gespeichert.')}if(a==='rankcatalog'||a==='officecatalog'){if(!admin)throw Error('Adminrechte erforderlich');const name=String(v.name||'').trim(),duties=String(v.duties||'').trim();if(!name||!duties)throw Error('Name und Aufgabe eingeben.');await api('/rest/v1/'+(a==='rankcatalog'?'ksk_ranks':'ksk_offices'),'POST',{name,duties},'resolution=merge-duplicates');await refresh();alert('Katalog gespeichert.')}if(a==='post')await post(v.kind,v.title,{text:v.text,date:v.date});save();render()}catch(e){alert(e.message)}});render();setInterval(updateActiveHeader,1000);void restoreLogin();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(console.error);

