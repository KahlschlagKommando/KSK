'use strict';
const roomChannels={
 lounge:['Kommando-Lounge','Allgemeiner Austausch','KSK-Raum'],
 org:['Organisation','Planungen und Entscheidungen','Workouts'],
 planning:['Trainingsverabredungen','Trainingspartner und Termine','Training'],
 tips:['Trainingswissen','Übungen und Trainingspläne','Übungen'],
 food:['Ernährung & Supplements','Rezepte und Erfahrungen','add'],
 records:['Rekordhalle','Persönliche Bestleistungen','Abzeichen'],
 gallery:['KSK-Galerie','Links zu Bildern und Videos','Konto'],
 pub:['Stammtisch','Memes und Unterhaltung','sound'],
 smoke:['Shisha-Lounge','Gemeinsame Shisha-Runden','Home'],
 ideas:['Ideenschmiede','Vorschläge für das KSK','edit'],
};
const freshRoom=()=>({channel:'lounge',entries:[],people:[],loaded:false,loading:false,error:''});
let room=freshRoom();
function roomLeader(){
 return admin||memberOfficeNames(ownMember).some(n=>['Präsident','Vice President'].includes(n));
}
function roomAllowed(key){
 if(!Object.hasOwn(roomChannels,key))return false;
 if(key==='org')return admin||['Prospect','Full Member','First Three'].includes(ownMember?.rank);

 return true;
}
function roomTime(value){
 const d=new Date(value);
 return Number.isNaN(+d)?'':d.toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'});
}
function roomPeople(){
 if(!room.people.length)return '';
 return '<details class="room-people"><summary>'+room.people.length+(room.people.length===1?' Mitglied':' Mitglieder')+' · '+room.people.filter(m=>m.online).length+' online</summary>'+
 room.people.map(m=>'<div>'+badgeImage(m.rank,'Rang')+'<span>'+esc(m.name)+(m.online?' ●':'')+'<small>'+[m.rank,...memberOfficeNames(m)].map(esc).join(' · ')+'</small></span>'+memberOfficeNames(m).map(n=>badgeImage(n,'Amt')).join('')+'</div>').join('')+'</details>';
}
function roomNotice(){
 if(room.error||!room.loaded)return '';
 const n=room.entries.find(e=>e.channel==='notice');
 return '<div class="room-notice"><b>Kommando-Mitteilung</b>'+(n?'<p>'+esc(n.body)+'</p><small>'+esc(n.author)+' · '+roomTime(n.created_at)+'</small>'+roomDelete(n):'<small>Keine aktuelle Mitteilung</small>')+
 (roomLeader()?'<details><summary>Mitteilung verfassen</summary>'+form('roomNotice','<textarea aria-label="Mitteilung" name="body" maxlength="2000" required></textarea>','Veröffentlichen')+'</details>':'')+'</div>';
}
function roomDelete(e){
 return admin||e.user_id===session.user.id?btn('Löschen','roomdelete:'+e.id):'';
}
function roomChats(){
 const links=Object.entries(roomChannels).filter(([id])=>roomAllowed(id)).map(([id,[label,hint,icon]])=>
 '<button type="button" class="channel" '+(room.error&&id!=='lounge'?'disabled':'')+' data-action="channel:'+id+'" aria-pressed="'+(room.channel===id)+'">'+buttonIcon(icon)+'<span>'+label+'<small>'+hint+'</small></span></button>').join('');
 return '<div class="room-layout"><div class="channel-list"><h3>Kommunikation</h3>'+links+'</div><div class="room-chat" id="room-chat"><h2>'+roomChannels[room.channel][0]+'</h2>'+
 '<div id="chat-log" class="chat-log" role="log" aria-live="polite">'+chatItems()+'</div>'+
 form('chat','<label>Nachricht<textarea name="body" maxlength="2000" rows="2" required placeholder="Nachricht schreiben …"></textarea></label>','Senden')+btn('Aktualisieren','chatrefresh')+'</div></div>';
}
function roomView(){
 if(!roomAllowed(room.channel)){room.channel='lounge';chat=[]}
 return '<section class="room"><h1>KSK-Raum</h1>'+roomPeople()+
 '<p role="status" id="room-error">'+esc(room.error)+'</p><p id="chat-status" role="status">'+esc(chatError)+'</p>'+
 roomNotice()+roomChats()+
 btn('KSK-Raum aktualisieren','roomrefresh')+'</section>';
}

function roomMessage(text){
 return String(text).split(/(https:\/\/[^\s<>"]+)/g).map((part,i)=>i%2?'<a href="'+esc(part)+'" target="_blank" rel="noopener noreferrer">'+esc(part)+'</a>':esc(part)).join('');
}
function chatSource(){
 return room.channel==='lounge'?'/rest/v1/ksk_chat':'/rest/v1/ksk_room';
}
async function loadRoom(){
 const state=room;
 if(!session||!member||!profile||state.loading)return;
 state.loading=true;
 const previousChannel=state.channel;
 try{
  const [people,entries]=await Promise.all([
   api('/rest/v1/rpc/ksk_room_roster','POST',{}),
   api('/rest/v1/ksk_room?channel=eq.notice&order=created_at.desc&limit=1')
  ]);
  if(state!==room||!member)return;
  state.entries=entries;
  state.people=people;
  state.error='';
 }catch(e){
  state.error='Kanäle und Mitgliederliste sind derzeit nicht verfügbar. Die Lounge bleibt erreichbar.';
  state.people=[];state.entries=[];
  if(state===room&&state.channel!=='lounge'){state.channel='lounge';chat=[]}
 }finally{
  state.loaded=true;state.loading=false;
 }
 if(tab==='KSK-Raum'&&state===room){
  const draft=state.error&&previousChannel!=='lounge'?null:$('[data-form=chat] textarea')?.value;
  render();
  if(draft&&$('[data-form=chat] textarea'))$('[data-form=chat] textarea').value=draft;
 }
}
async function roomAction(a,id){
 if(!member||!profile)throw Error('Freischaltung erforderlich.');
 if(a==='roomrefresh'){await refresh();if(!member||!profile){room=freshRoom();chat=[];render();return}await loadRoom();return}
 if(a==='channel'){
  if(!roomAllowed(id))return;
  if(room.error&&id!=='lounge')throw Error(room.error);
  if(room.channel!==id){chat=[];chatError='';chatBusy=false}
  room.channel=id;render();
  $('#room-chat')?.scrollIntoView?.({block:'start'});
  return;
 }
 if(a==='roomdelete'){
  if(!confirm('Eintrag und zugehörige Antworten löschen?'))return;
  await api('/rest/v1/ksk_room?id=eq.'+encodeURIComponent(id),'DELETE');
 }
 await loadRoom();
}
async function submitNotice(v,f){
 if(!member||!profile)throw Error('Freischaltung erforderlich.');
 const entry={author:profile.display_name,body:String(v.body||'').trim(),channel:'notice'};
 if(!entry.body)throw Error('Bitte Text eingeben.');
 await api('/rest/v1/ksk_room','POST',entry);
 f.reset();await loadRoom();
}
setInterval(async()=>{
 if(tab!=='KSK-Raum'||!member||!profile||document.hidden||room.error||!room.loaded)return;
 const state=room;
 try{
  const people=await api('/rest/v1/rpc/ksk_room_roster','POST',{});
  if(state!==room||tab!=='KSK-Raum')return;
  room.people=people;
  const list=$('.room-people');
  if(list&&!list.open)list.outerHTML=roomPeople();
 }catch{ /* The manual refresh retries the complete room. */ }
},45000);
