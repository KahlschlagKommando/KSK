/* KSK Trainingsstudio – eigenständige Oberfläche, ohne zusätzliche Bibliotheken.
   Diese Datei enthält nur Darstellung und Berechnungen; app.js speichert die Daten. */
'use strict';

const equipmentOptions = ['Freihantel','Maschine','Kabelzug','Eigengewicht','Cardiogerät'];
const muscleLabels = {Brust:'Brust',Rücken:'Rücken',Schulter:'Schulter',Bizeps:'Bizeps',Trizeps:'Trizeps',Unterarme:'Unterarme',Bauch:'Bauch',Beine:'Oberschenkel',Gesäß:'Gesäß',Waden:'Waden',Cardio:'Cardio'};
const secondaryMuscles = {
  'Bankdrücken':['Trizeps','Schulter'],'Schrägbankdrücken':['Trizeps','Schulter'],
  'Brustpresse':['Trizeps','Schulter'],'Schrägbank-Brustpresse':['Trizeps','Schulter'],
  'Liegestütze':['Trizeps','Schulter'],'Dips':['Brust','Schulter'],
  'Kreuzheben':['Beine','Gesäß','Unterarme'],'Klimmzüge':['Bizeps','Unterarme'],
  'Latzug':['Bizeps'],'Rudern Kabel':['Bizeps'],'Rudern Langhantel':['Bizeps'],
  'Rudermaschine':['Bizeps'],'Kniebeugen':['Gesäß','Bauch'],'Beinpresse':['Gesäß'],
  'Ausfallschritte':['Gesäß'],'Bulgarian Split Squat':['Gesäß'],'Schulterdrücken':['Trizeps'],
  'Schulterpresse':['Trizeps'],'Face Pulls':['Rücken'],'Hip Thrust':['Beine']
};
const extraExercises = [
  ['Brustpresse','Brust','Maschine'],['Schrägbank-Brustpresse','Brust','Maschine'],
  ['Kurzhantel-Bankdrücken','Brust','Freihantel'],['Kabelziehen von unten','Brust','Kabelzug'],
  ['Rudermaschine','Rücken','Maschine'],['Einarmiges Rudern','Rücken','Freihantel'],
  ['Überzüge am Kabel','Rücken','Kabelzug'],['Rückenstrecker','Rücken','Eigengewicht'],
  ['Hackenschmidt-Kniebeuge','Beine','Maschine'],['Bulgarian Split Squat','Beine','Freihantel'],
  ['Rumänisches Kreuzheben','Beine','Freihantel'],['Beinbeuger sitzend','Beine','Maschine'],
  ['Schulterpresse','Schulter','Maschine'],['Face Pulls','Schulter','Kabelzug'],
  ['Seitheben am Kabel','Schulter','Kabelzug'],['Reverse Butterfly','Schulter','Maschine'],
  ['Kabelcurls','Bizeps','Kabelzug'],['Bizepsmaschine','Bizeps','Maschine'],
  ['Trizepsdrücken (Seil)','Trizeps','Kabelzug'],['Trizepsdrücken (V-Griff)','Trizeps','Kabelzug'],
  ['Trizepsstrecken über Kopf','Trizeps','Kabelzug'],['Einarmiges Trizepsdrücken','Trizeps','Kabelzug'],
  ['Trizepsmaschine','Trizeps','Maschine'],['Kabel-Crunches','Bauch','Kabelzug'],
  ['Bauchmaschine','Bauch','Maschine'],['Abduktorenmaschine','Gesäß','Maschine'],
  ['Wadenheben sitzend','Waden','Maschine'],['Wadenheben stehend','Waden','Maschine'],
  ['Handgelenkcurls','Unterarme','Freihantel'],['Reverse Handgelenkcurls','Unterarme','Freihantel'],
  ['Farmers Walk','Unterarme','Freihantel'],['Laufband','Cardio','Cardiogerät'],
  ['Ergometer','Cardio','Cardiogerät'],['Crosstrainer','Cardio','Cardiogerät']
].map(([name,muscle,equipment])=>({name,muscle,equipment}));

let pickerMuscle = 'Alle', pickerEquipment = 'Alle', pickerQuery = '';
let calendarOffset = 0, calendarDay = null;
const localDate = (d=new Date()) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const numberDe = n => Number(n||0).toLocaleString('de-DE',{maximumFractionDigits:2});
const searchKey = s => String(s||'').toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
function exerciseByName(name){return allExercises().find(e=>e.name===name)}
function exerciseRegions(e){return [e?.muscle,...(secondaryMuscles[e?.name]||[])].filter(Boolean)}
function matchingExercises(region,device,term){
  return allExercises().filter(e=>(region==='Alle'||exerciseRegions(e).includes(region))&&(device==='Alle'||device===e.equipment)&&searchKey(e.name).includes(searchKey(term)));
}
function resetPicker(){pickerMuscle='Alle';pickerEquipment='Alle';pickerQuery=''}
function muscleName(value){return muscleLabels[value]||value}
function selectedRegions(plan){
  return [...new Set(plan.exercises.map(e=>exerciseByName(e.name)?.muscle).filter(Boolean))];
}
function planDuration(plan){
  // Schätzung: etwa 3 Sekunden pro Wiederholung und eingestellte Satzpausen.
  return Math.max(1,Math.ceil(plan.exercises.reduce((total,e)=>total+Math.max(1,Number(e.sets)||1)*(Math.max(1,Number(e.reps)||1)*3+Math.max(0,Number(e.pause)||0)),0)/60));
}
function planLast(plan){
  return data.history.filter(h=>h.planId===plan.id||(!h.planId&&h.name===plan.name)).at(-1)?.date;
}
function fmtDate(value){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(value)))return '–';
  return new Date(value+'T12:00:00').toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'});
}
function planList(){
  return data.plans.length?data.plans.map((p,i)=>{
    const regions=selectedRegions(p), lastDay=planLast(p);
    return `<article class="studio-plan"><div class="studio-plan-top"><div class="studio-day-index">${String(i+1).padStart(2,'0')}</div><div class="studio-flex"><small>Trainingstag ${i+1}</small><h2>${esc(p.name)}</h2><div class="studio-tags">${regions.map(r=>`<span>${esc(muscleName(r))}</span>`).join('')}</div></div></div><div class="studio-plan-meta"><span>${p.exercises.length} Übungen</span><span>ca. ${planDuration(p)} Min.</span><span>${lastDay?'Zuletzt '+fmtDate(lastDay):'Noch nicht trainiert'}</span></div><details class="studio-details"><summary>Übungsübersicht</summary><ol>${p.exercises.map(e=>`<li><b>${esc(e.name)}</b><small>${numberDe(e.sets)} Sätze × ${numberDe(e.reps)} Wdh. · ${numberDe(e.weight)} kg</small></li>`).join('')}</ol></details><div class="studio-plan-actions">${btn('Training starten','start:'+p.id,'primary')} ${btn('Bearbeiten','edit:'+p.id)} <details><summary>Mehr</summary><div class="studio-more">${i>0?btn('Tag nach oben','planup:'+i):''}${i<data.plans.length-1?btn('Tag nach unten','plandown:'+i):''}${btn('Teilen','share:'+p.id)}${btn('Löschen','delete:'+p.id)}</div></details></div></article>`;
  }).join(''):'<section class="studio-empty"><h2>Dein erster Trainingsplan</h2><p>Lege einen Trainingstag an und wähle Übungen aus der KSK-Bibliothek.</p></section>';
}
function planEditor(){
  let p=data.plans.find(p=>p.id===editId);
  return `<section class="studio-editor" id="plan-editor"><div class="studio-heading"><div><small>TRAININGSPLAN</small><h2>${p?'Trainingstag bearbeiten':'Neuer Trainingstag'}</h2></div>${btn('Schließen','closeplan')}</div>${form('plan',field('name','Name des Trainingstags','text',p?.name||'','required placeholder="z. B. Brust / Trizeps" maxlength="100"')+
  draft.map((e,i)=>`<article class="studio-edit-exercise"><div class="studio-heading"><b>${i+1}. ${esc(e.name)}</b><div class="studio-order">${i>0?btn('↑','moveup:'+i):''}${i<draft.length-1?btn('↓','movedown:'+i):''}${btn('Entfernen','remove:'+i)}</div></div><div class="studio-set-grid">${field('sets'+i,'Sätze','number',e.sets,'min="1" max="20" required')}${field('reps'+i,'Wdh.','number',e.reps,'min="1" max="999" required')}${field('weight'+i,'kg','number',e.weight,'min="0" step="0.25" required')}${field('pause'+i,'Pause s','number',e.pause,'min="0" max="3600" required')}</div></article>`).join('')+
  `<div class="studio-picker"><h3>Übung hinzufügen</h3><input id="picker-search" type="search" placeholder="Übung suchen" aria-label="Übung suchen" value="${esc(pickerQuery)}"><div class="studio-two"><label>Muskelgruppe<select id="picker-muscle">${opts(['Alle',...Object.keys(muscleLabels)],pickerMuscle)}</select></label><label>Gerät<select id="picker-equipment">${opts(['Alle',...equipmentOptions],pickerEquipment)}</select></label></div><label>Übung<select id="pick">${pickerOptions()}</select></label><div class="studio-heading"><small id="picker-count">${matchingExercises(pickerMuscle,pickerEquipment,pickerQuery).length} Treffer</small>${btn('＋ Hinzufügen','add')}</div></div>`,'Trainingstag speichern')}</section>`;
}
function pickerOptions(){return matchingExercises(pickerMuscle,pickerEquipment,pickerQuery).map(e=>`<option value="${esc(e.name)}">${esc(e.name)} · ${esc(muscleName(e.muscle))}</option>`).join('')}
function refreshPicker(){
  const target=$('#pick');if(!target)return;
  const previous=target.value;target.innerHTML=pickerOptions();
  if([...target.options].some(o=>o.value===previous))target.value=previous;
  $('#picker-count').textContent=target.options.length+' Treffer';
  const add=document.querySelector('[data-action="add"]');if(add)add.disabled=!target.options.length;
}
function bodyParts(back){
  // Anatomische Orientierung in einer bewusst vereinfachten, originären Körperkarte.
  const part=(name,cls)=>`<button type="button" class="muscle-zone ${cls}" data-action="musclemap:${name}" data-muscle="${name}" aria-label="${esc(muscleName(name))}, ${back?'Rückseite':'Vorderseite'}" aria-pressed="${filter===name}" title="${esc(muscleName(name))}"></button>`;
  return `<div class="studio-figure"><div class="body-head"></div><div class="body-neck"></div><div class="body-hands left"></div><div class="body-hands right"></div>${part('Schulter','body-deltoid left')}${part('Schulter','body-deltoid right')}${part(back?'Rücken':'Brust','body-upper left')}${part(back?'Rücken':'Brust','body-upper right')}${part(back?'Trizeps':'Bizeps','body-arm left')}${part(back?'Trizeps':'Bizeps','body-arm right')}${part('Unterarme','body-forearm left')}${part('Unterarme','body-forearm right')}${part(back?'Rücken':'Bauch','body-core')}${part(back?'Gesäß':'Bauch','body-waist left')}${part(back?'Gesäß':'Bauch','body-waist right')}${part('Beine','body-thigh left')}${part('Beine','body-thigh right')}${part('Waden','body-calf left')}${part('Waden','body-calf right')}<div class="body-foot left"></div><div class="body-foot right"></div></div>`;
}
function muscleMap(){
  return `<section class="studio-muscle-map"><div class="studio-heading"><div><h2>Muskelgruppe wählen</h2><small>Auf die Körperkarte oder eine Muskelgruppe tippen.</small></div>${btn('Alle','musclemap:Alle',filter==='Alle'?'active':'')}</div><div class="studio-map-grid"><div class="studio-body-pair"><div><small>Vorne</small>${bodyParts(false)}</div><div><small>Hinten</small>${bodyParts(true)}</div></div><div class="studio-muscle-list">${Object.entries(muscleLabels).map(([m,label])=>`<button type="button" data-action="musclemap:${m}" data-muscle="${m}" aria-pressed="${filter===m}"><span></span>${esc(label)}</button>`).join('')}</div></div></section>`;
}
function updateMuscleMap(){
  document.querySelectorAll('[data-muscle]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.muscle===filter)));
  const all=document.querySelector('[data-action="musclemap:Alle"]');if(all)all.classList.toggle('active',filter==='Alle');
  const select=$('#muscle');if(select)select.value=filter;
}
function exerciseResults(){
  const matches=matchingExercises(filter,equipment,query);
  return `<div class="studio-heading studio-results-heading"><b>${matches.length} ${matches.length===1?'Übung':'Übungen'}</b><small>${filter==='Alle'?'Alle Muskelgruppen':esc(muscleName(filter))}</small></div>`+
  (filter==='Cardio'?'<p class="muted">Cardio-Übungen sind zunächst nur als Satzprotokoll verfügbar.</p>':'')+(matches.map(e=>`<article class="studio-exercise"><div class="studio-exercise-letter" aria-hidden="true">${esc(muscleName(e.muscle).slice(0,2).toUpperCase())}</div><div class="studio-flex"><b>${esc(e.name)}</b><small>${esc(muscleName(e.muscle))} · ${esc(e.equipment)}</small>${exerciseRegions(e).length>1?'<small>Zusätzlich: '+exerciseRegions(e).slice(1).map(m=>esc(muscleName(m))).join(', ')+'</small>':''}<details><summary>Trainingsdaten</summary><p class="muted">Letzter Eintrag: ${last(e.name)?.sets.filter(s=>s.done).map(s=>numberDe(s.weight)+' kg × '+s.reps).join(', ')||'Noch kein abgeschlossener Satz'}</p></details>${btn('Bewegungsskizze','demo:'+e.name)}<div class="demo-slot"></div></div></article>`).join('')||'<section class="studio-empty">Keine passenden Übungen. Ändere einen Filter oder lege eine eigene Übung an.</section>');
}
function workoutVolume(h){return (h.exercises||[]).reduce((sum,e)=>sum+(e.sets||[]).filter(s=>s.done).reduce((n,s)=>n+Math.max(0,Number(s.weight)||0)*Math.max(0,Number(s.reps)||0),0),0)}
function workoutDuration(h){return Number.isFinite(h.durationMs)&&h.durationMs>=0?h.durationMs:null}
function formatDuration(ms){
  const n=Math.floor(ms/60000);return n<1?'< 1 Min.':n<60?n+' Min.':Math.floor(n/60)+' Std. '+(n%60)+' Min.';
}
function activeHeader(a){
  const sets=a.exercises.flatMap(e=>e.sets), done=sets.filter(s=>s.done).length;
  return `<section class="studio-active"><div class="studio-heading"><div><small>AKTIVES WORKOUT</small><h2>${esc(a.name)}</h2></div><div><small>Verstrichene Zeit</small><b id="active-elapsed">${a.startedAt?esc(formatDuration(Math.max(0,Date.now()-a.startedAt))):'–'}</b></div></div><progress max="${Math.max(1,sets.length)}" value="${done}" aria-label="Abgeschlossene Sätze"></progress><p id="active-count">${done} / ${sets.length} Sätze geschafft</p></section>`;
}
function updateActiveHeader(){
  const a=data.active;if(!a)return;
  const stamp=$('#active-elapsed');if(stamp&&a.startedAt)stamp.textContent=formatDuration(Math.max(0,Date.now()-a.startedAt));
  const sets=a.exercises.flatMap(e=>e.sets), done=sets.filter(s=>s.done).length, bar=$('.studio-active progress');
  if(bar){bar.max=Math.max(1,sets.length);bar.value=done;$('#active-count').textContent=done+' / '+sets.length+' Sätze geschafft'}
}
function calendarPanel(){
  const now=new Date(), base=new Date(now.getFullYear(),now.getMonth()+calendarOffset,1,12), year=base.getFullYear(), month=base.getMonth(), first=(base.getDay()+6)%7, count=new Date(year,month+1,0).getDate();
  const dayHistory={};data.history.forEach(h=>{(dayHistory[h.date]||=[]).push(h)});
  const days=[...Array(first).fill('<span></span>'),...Array.from({length:count},(_,i)=>{
    const day=i+1,key=localDate(new Date(year,month,day,12)), sessions=dayHistory[key]||[];
    return `<button type="button" class="studio-calendar-day ${sessions.length?'trained':''} ${key===localDate()?'today':''}" aria-pressed="${calendarDay===key}" aria-label="${fmtDate(key)} · ${sessions.length} Workouts" data-action="calday:${key}">${day}${sessions.length?'<i></i>':''}</button>`;
  })].join('');
  const chosen=calendarDay?(dayHistory[calendarDay]||[]):null;
  return `<section class="studio-calendar"><div class="studio-heading"><h2>Trainingskalender</h2><div class="studio-calendar-controls">${btn('‹','calprev')}<b>${esc(base.toLocaleDateString('de-DE',{month:'long',year:'numeric'}))}</b>${btn('›','calnext')}</div></div><div class="studio-calendar-grid">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<small>${x}</small>`).join('')}${days}</div><small class="studio-legend"><i></i> Training abgeschlossen</small>${chosen?`<div class="studio-calendar-detail"><h3>${fmtDate(calendarDay)}</h3>${chosen.map(h=>`<details><summary>${esc(h.name)} · ${numberDe(workoutVolume(h))} kg</summary><p>${h.exercises.length} Übungen · ${workoutDuration(h)===null?'Dauer nicht erfasst':esc(formatDuration(h.durationMs))}</p><ul>${h.exercises.map(e=>`<li>${esc(e.name)} · ${e.sets.filter(s=>s.done).length} Sätze</li>`).join('')}</ul></details>`).join('')||'<p class="muted">Kein abgeschlossenes Training an diesem Tag.</p>'}</div>`:''}</section>`;
}
function progressOverview(){
  const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const date=localDate(d),h=data.history.filter(x=>x.date===date);return {label:d.toLocaleDateString('de-DE',{weekday:'short'}),date,volume:h.reduce((n,x)=>n+workoutVolume(x),0),h}});
  const week=days.flatMap(d=>d.h), volume=week.reduce((n,h)=>n+workoutVolume(h),0), known=week.filter(h=>workoutDuration(h)!==null), elapsed=known.reduce((n,h)=>n+h.durationMs,0), max=Math.max(1,...days.map(d=>d.volume));
  const records=new Map();data.history.forEach(h=>h.exercises.forEach(e=>e.sets.filter(s=>s.done&&Number(s.reps)>0).forEach(s=>{const weight=Number(s.weight);if(Number.isFinite(weight)&&weight>0&&(!records.has(e.name)||records.get(e.name).weight<weight))records.set(e.name,{weight,reps:s.reps,date:h.date})})));
  return `<h1>Dein Fortschritt</h1><section class="studio-progress"><small>LETZTE 7 TAGE</small><div class="studio-metrics"><article><small>Workouts</small><strong>${week.length}</strong></article><article><small>Trainingsvolumen</small><strong>${numberDe(volume)} <em>kg</em></strong></article><article><small>Erfasste Dauer</small><strong>${known.length?esc(formatDuration(elapsed)):'–'}</strong></article></div>${known.length<week.length?'<small>Bei älteren Workouts wurde die Dauer noch nicht gespeichert.</small>':''}<h3>Trainingsvolumen pro Tag</h3><div class="studio-chart" role="img" aria-label="${esc(days.map(d=>d.date+': '+numberDe(d.volume)+' kg').join(', '))}">${days.map(d=>`<div><small>${d.volume?numberDe(d.volume):'–'}</small><div class="studio-chart-track"><i style="height:${d.volume/max*100}%"></i></div><small>${esc(d.label)}</small></div>`).join('')}</div></section>${calendarPanel()}<section><h2>Persönliche Bestleistungen</h2><small>Höchstes protokolliertes Gewicht je Übung (abgeschlossener Satz).</small><div class="studio-records">${[...records].sort((a,b)=>a[0].localeCompare(b[0],'de')).map(([name,r])=>`<div><b>${esc(name)}</b><small>${fmtDate(r.date)}</small><strong>${numberDe(r.weight)} kg × ${numberDe(r.reps)}</strong></div>`).join('')||'<p class="muted">Noch keine Gewichtsrekorde vorhanden.</p>'}</div></section>`;
}
