/* KSK 1.4 – kleine, browserunabhängige Regressionstests.
   Aus dem Projektordner ausführen: node --test tests/studio.test.cjs */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
function fixture(){
  const nodes=new Map(), listeners={}, dataStore=new Map(), alerts=[];
  const node=key=>{
    if(!nodes.has(key))nodes.set(key,{innerHTML:'',value:'',textContent:'',hidden:true,options:[],classList:{toggle(){}},style:{setProperty(){}},setAttribute(){}});
    return nodes.get(key);
  };
  const doc={querySelector:node,querySelectorAll:()=>[],documentElement:node('root'),body:node('body'),addEventListener:(event,fn)=>{(listeners[event]||=[]).push(fn)}};
  const context=vm.createContext({document:doc,window:{KSK_CONFIG:{url:'',anonKey:''}},navigator:{},localStorage:{getItem:k=>dataStore.get(k),setItem:(k,v)=>dataStore.set(k,v)},sessionStorage:{getItem:()=>null},crypto,structuredClone,setInterval:()=>0,setTimeout:()=>0,console,alert:m=>alerts.push(m),confirm:()=>true,FormData:class{constructor(form){this.fields=form.fields||{}}get(k){return this.fields[k]??null}*[Symbol.iterator](){yield* Object.entries(this.fields)}}});
  for(const name of ['fitness-ui.js','room.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',name),'utf8'),context,{filename:name});
  const run=code=>vm.runInContext(code,context);
  const click=async action=>listeners.click[0]({preventDefault(){},target:{closest:()=>({dataset:{action}})}});
  const submit=async (form,fields)=>listeners.submit[0]({preventDefault(){},target:{dataset:{form},fields}});
  return {run,node,click,submit,alerts};
}
test('Katalog, kombinierte Filter und Nebenmuskeln',()=>{
  const {run}=fixture();
  assert.ok(run('allExercises().length')>55);
  assert.equal(run("matchingExercises('Trizeps','Kabelzug','Seil').length"),1);
  assert.equal(run("matchingExercises('Trizeps','Freihantel','Bankdrücken').some(e=>e.name==='Bankdrücken')"),true);
  assert.equal(run("matchingExercises('Waden','Alle','Wadenheben').length"),3);
});
test('Planansicht und Körperkarte liefern interaktive Elemente',async()=>{
  const {run,click,node,alerts}=fixture();
  await click('tab:Übungen');
  assert.match(node('#main').innerHTML,/data-action="musclemap:Brust"/);
  await click('musclemap:Brust');
  assert.equal(run('filter'),'Brust');
  assert.match(node('#results').innerHTML,/Brustpresse/);
  assert.deepEqual(alerts,[]);
});
test('Bearbeitete Pläne behalten Reihenfolge; Training und Statistik bleiben kompatibel',async()=>{
  const {run,click,submit,node,alerts}=fixture();
  run("data.plans=[{id:'p1',name:'Brust',exercises:[{name:'Bankdrücken',sets:2,reps:8,weight:60,pause:90}]},{id:'p2',name:'Beine',exercises:[{name:'Beinpresse',sets:1,reps:10,weight:100,pause:60}]}]");
  await click('tab:Workouts');
  await click('edit:p1');
  node('[data-form=plan]').fields={sets0:'2',reps0:'8',weight0:'60',pause0:'90'};
  await submit('plan',{name:'Brust / Trizeps'});
  assert.equal(run('data.plans[0].name'),'Brust / Trizeps');
  await click('start:p1');
  assert.equal(run('data.active.planId'),'p1');
  assert.equal(run('data.active.exercises[0].sets.length'),2);
  run('data.active.exercises[0].sets[0].done=true;data.active.startedAt=Date.now()-60000');
  await click('finish');
  assert.equal(run('data.active'),null);
  assert.equal(run('workoutVolume(data.history[0])'),480);
  assert.ok(run('data.history[0].durationMs')>=60000);
  assert.match(node('#main').innerHTML,/Persönliche Bestleistungen/);
  assert.match(node('#main').innerHTML,/60 kg × 8/);
  assert.match(node('#main').innerHTML,/studio-calendar-day trained/);
  assert.deepEqual(alerts,[]);
});
test('Alte Daten ohne Dauer bleiben lesbar und werden nicht geschätzt',()=>{
  const {run}=fixture();
  run("data.history=[{date:localDate(),name:'Alt',exercises:[{name:'Bankdrücken',sets:[{weight:50,reps:8,done:true},{weight:90,reps:8,done:false}]}]}]");
  assert.equal(run('workoutDuration(data.history[0])'),null);
  assert.equal(run('workoutVolume(data.history[0])'),400);
  assert.match(run('progressOverview()'),/Bei älteren Workouts wurde die Dauer noch nicht gespeichert/);
  assert.match(run('progressOverview()'),/50 kg × 8/);
  assert.doesNotMatch(run('progressOverview()'),/90 kg × 8/);
});
