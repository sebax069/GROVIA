/* GROVIA: stime orientative, non misurazioni né prescrizioni alimentari. */
const JOB_INTENSITIES=[['auto','Suggerita dalla professione',null],['sitting','Sedentaria · prevalentemente seduto',1.3],['light','Leggera · in piedi, poco movimento',1.8],['moderate','Moderata · cammino, movimentazione leggera',3.3],['high','Intensa · movimentazione frequente',4.5],['very','Molto intensa · sforzo fisico sostenuto',6]];
const jobNorm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const JOB_INDEX=(window.GROVIA_JOBS||[]).map(r=>({name:r[0],code:r[1],canonical:r[2],key:jobNorm(r[0]),all:jobNorm(r[0]+' '+r[2])}));
function jobMET(job){
 const n=jobNorm(job.name+' '+job.canonical), c=String(job.code||'');
 if(/murator|carpentiere|manovale|minatore|boscaiol|facchin/.test(n))return 4.3;
 if(/filettatur|filettator|metalmeccanic|zincatur|saldator|montatore meccanic|meccanico/.test(n))return 3.3;
 if(/autista|conducente|camionista|tassista/.test(n))return 2;
 if(/cuoc|chef|pizzaiol|panettier/.test(n))return 2.5;
 if(/parrucchier|cassier|commess|barbier/.test(n))return 1.8;
 if(/addetto alle pulizie|pulizer|camerier ai piani/.test(n))return 3.3;
 if(/infermier|operatore socio sanitario/.test(n))return 2.8;
 if(/^83/.test(c))return 2;
 if(/^6/.test(c))return 3.5;
 if(/^7|^8/.test(c))return 3.3;
 if(/^9/.test(c))return 3.8;
 if(/^5/.test(c))return 2.5;
 if(/^32/.test(c))return 2.3;
 if(/^1|^2|^3|^4/.test(c))return 1.5;
 return 2.3;
}
function findJobs(q,limit=15){
 const k=jobNorm(q);if(!k)return JOB_INDEX.slice(0,limit);
 const words=k.split(' '), scored=[];
 for(const j of JOB_INDEX){
  if(!words.every(w=>j.all.includes(w)))continue;
  const score=j.key===k?0:j.key.startsWith(k)?1:j.key.includes(k)?2:words.every(w=>j.key.includes(w))?3:4;
  scored.push({j,score});
 }
 scored.sort((a,b)=>a.score-b.score||a.j.name.length-b.j.name.length||a.j.name.localeCompare(b.j.name,'it'));
 return scored.slice(0,limit).map(r=>r.j);
}
function defaultShift(){return {name:'',code:'',canonical:'',hours:8,breakHours:0.5,intensity:'auto'};}
function validProfile(p=state.profile){return Number.isFinite(+p.age)&&+p.age>=18&&+p.age<=100&&+p.height>=100&&+p.height<=250&&+p.weight>=30&&+p.weight<=350&&+p.activity>=1.2&&+p.activity<=1.9;}
function restTDEE(){return validProfile()?Math.round(calcBMR()*Number(state.profile.activity)):null;}
function estimateShift(s,weight=Number(state.profile.weight),rest=restTDEE()){
 if(!s||!s.name||!Number.isFinite(weight)||weight<=0||rest==null)return null;
 const h=Number(s.hours),b=Number(s.breakHours||0);
 if(!Number.isFinite(h)||!Number.isFinite(b)||h<=0||h>24||b<0||b>=h)return null;
 const val=JOB_INTENSITIES.find(i=>i[0]===s.intensity);
 const met=val&&val[2]!=null?val[2]:jobMET(s);
 const active=h-b, gross=(met*active+1.3*b)*weight;
 const extra=Math.max(0,gross-rest*h/24);
 return {met,h,b,gross:Math.round(gross),extra:Math.round(extra)};
}
function dailyWorkEstimate(idx=dayIndex()){
 if(!isWorkDay(idx))return null;
 return estimateShift((state.workShifts||{})[idx]);
}
function dailyRequirement(idx=dayIndex()){
 const base=restTDEE(),w=dailyWorkEstimate(idx);
 if(state.requirementMode==='manual'&&Number(state.manualRequirement)>0)return Math.round(state.manualRequirement);
 if(base===null)return null;
 return base+(isWorkDay(idx)?(w?w.extra:Math.max(0,Number(state.workExtra)||0)):0)+dayActivityExtra(idx);
}
function selectedWorkExtra(idx){
 if(!isWorkDay(idx)||state.requirementMode==='manual')return 0;
 const w=dailyWorkEstimate(idx);
 // The dietary target is independent; adding the estimated extra requires an explicit choice.
 return state.workTargetMode==='add'?(w?w.extra:Math.max(0,Number(state.workExtra)||0)):
  state.workTargetMode==='legacy'&&!w?Math.max(0,Number(state.workExtra)||0):0;
}
function dayTargetKcal(idx=dayIndex()){return Number(state.targets.kcal)+selectedWorkExtra(idx)+(state.requirementMode!=='manual'&&state.workTargetMode==='add'?dayActivityExtra(idx):0);}
let shiftDay=0,shiftDraft=defaultShift();
function showJobMatches(){
 const list=document.getElementById('jobResults'),q=document.getElementById('jobSearch').value;list.replaceChildren();
 const rows=findJobs(q);
 for(const j of rows){
  const btn=document.createElement('button');btn.type='button';btn.className='job-result';
  const strong=document.createElement('strong');strong.textContent=j.name;btn.append(strong);
  const detail=document.createElement('small');detail.textContent=(j.canonical&&j.canonical!==j.name?j.canonical+' · ':'')+'MET orientativo '+jobMET(j).toLocaleString('it-IT');btn.append(detail);
  btn.onclick=()=>chooseJob(j);list.append(btn);
 }
 if(!rows.length){const p=document.createElement('small');p.textContent='Nessun risultato. Puoi usare un nome personalizzato.';list.append(p);}
}
function chooseJob(j){
 shiftDraft={...shiftDraft,name:j.name,code:j.code||'',canonical:j.canonical||''};
 document.getElementById('jobSearch').value=j.name;document.getElementById('jobResults').replaceChildren();document.getElementById('jobChosen').textContent=j.name;
 updateWorkPreview();
}
function chooseCustomJob(){
 const name=document.getElementById('jobSearch').value.trim().slice(0,180);
 if(!name)return toast('Scrivi la professione');
 chooseJob({name,code:'',canonical:''});
}
function setShiftDay(i){
 shiftDay=i;shiftDraft={...defaultShift(),...(state.workShifts||{})[i]};
 document.getElementById('workEditDay').value=String(i);
 document.getElementById('jobSearch').value=shiftDraft.name;document.getElementById('jobChosen').textContent=shiftDraft.name||'Nessuna professione selezionata';
 document.getElementById('jobResults').replaceChildren();
 document.getElementById('workHours').value=shiftDraft.hours;document.getElementById('workBreak').value=shiftDraft.breakHours;document.getElementById('workIntensity').value=shiftDraft.intensity;
 updateWorkPreview();
}
function readShift(){
 return {...shiftDraft,hours:Number(document.getElementById('workHours').value),breakHours:Number(document.getElementById('workBreak').value),intensity:document.getElementById('workIntensity').value};
}
function updateWorkPreview(){
 const w=estimateShift(readShift()),box=document.getElementById('workPreview');
 if(!w){box.textContent=shiftDraft.name?'Verifica peso, età adulta, ore e pause nel profilo.':'Seleziona un lavoro per vedere una stima del turno.';return;}
 box.textContent='MET medio attività: '+w.met.toLocaleString('it-IT')+' · Turno: circa '+w.gross.toLocaleString('it-IT')+' kcal totali · Extra rispetto al riposo: circa '+w.extra.toLocaleString('it-IT')+' kcal.';
}
function drawWorkDays(){
 const grid=document.getElementById('workDaysGrid');grid.replaceChildren();
 for(let i=0;i<7;i++){
  const b=document.createElement('button');b.type='button';b.className='day-chip'+(isWorkDay(i)?' active work':'');b.textContent=DAY_NAMES[i].slice(0,3);b.setAttribute('aria-pressed',String(isWorkDay(i)));
  b.onclick=()=>{if(!isWorkDay(i)&&!activityTotalHoursValid(i,0,Number((state.workShifts||{})[i]?.hours)||0))return toast('Turno e attività extra superano 24 ore');state.workDays=isWorkDay(i)?state.workDays.filter(x=>x!==i):[...state.workDays,i];save();drawWorkDays();renderRequirement();};
  grid.append(b);
 }
 const list=document.getElementById('workWeekSummary');list.replaceChildren();
 for(let i=0;i<7;i++){
  const line=document.createElement('div');line.className='work-week-row';
  const name=document.createElement('span');name.textContent=DAY_NAMES[i];line.append(name);
  const desc=document.createElement('small');const w=dailyWorkEstimate(i),s=(state.workShifts||{})[i];
  desc.textContent=isWorkDay(i)?(s&&s.name?s.name+' · '+s.hours+'h · '+(w?'≈ '+w.extra+' kcal extra':'stima non disponibile'):'Lavoro · extra manuale '+Math.round(Number(state.workExtra)||0)+' kcal'):'Riposo';line.append(desc);
  const edit=document.createElement('button');edit.type='button';edit.className='btn btn-ghost btn-sm';edit.textContent='Modifica';edit.onclick=()=>{setShiftDay(i);document.getElementById('workEditor').scrollIntoView({block:'nearest'});};line.append(edit);list.append(line);
 }
}
function saveShift(all=false){
 const s=readShift();if(!s.name)return toast('Seleziona una professione o inseriscila manualmente');
 if(!Number.isFinite(s.hours)||s.hours<=0||s.hours>24||!Number.isFinite(s.breakHours)||s.breakHours<0||s.breakHours>=s.hours)return toast('Verifica ore e pause');
 const days=all?state.workDays:[shiftDay];if(!days.length)return toast('Seleziona almeno un giorno lavorativo');
 if(days.some(i=>!activityTotalHoursValid(i,0,s.hours)))return toast('Turno e attività extra superano 24 ore');
 state.workShifts=state.workShifts||{};for(const i of days){state.workShifts[i]={...s};if(!isWorkDay(i))state.workDays.push(i);}
 if(state.workTargetMode==='legacy')state.workTargetMode='fixed';
 save();drawWorkDays();renderRequirement();document.getElementById('workTargetMode').value=state.workTargetMode;
 toast(all?'Turno copiato sui giorni selezionati':'Turno salvato');
}
function renderRequirement(){
 const m=state.requirementMode==='manual'?'manual':'auto';
 const result=dailyRequirement(),base=restTDEE(),w=dailyWorkEstimate();
 document.getElementById('requirementResult').textContent=result===null?'Stima non disponibile: verifica il profilo adulto.':(m==='manual'?'Fabbisogno manuale':'Fabbisogno stimato oggi')+': '+result.toLocaleString('it-IT')+' kcal';
 document.getElementById('calcResult').textContent=base===null?'Stima automatica disponibile per adulti con profilo valido.':'Metabolismo basale stimato: '+Math.round(calcBMR())+' kcal · Giornata senza lavoro: '+base+' kcal';
 document.getElementById('manualRequirement').disabled=document.getElementById('requirementMode').value!=='manual';
 const home=document.getElementById('homeRequirement');if(home)home.textContent=result===null?'Fabbisogno non disponibile':(m==='manual'?'Fabbisogno impostato: ':'Fabbisogno stimato: ')+result+' kcal'+(w?' · Turno ≈ '+w.gross+' kcal totali':'')+(dayActivityExtra()?' · Attività ≈ '+dayActivityExtra()+' kcal extra':'');
}
function saveRequirement(){
 const m=document.getElementById('requirementMode').value,v=Number(document.getElementById('manualRequirement').value);
 if(m==='manual'&&(!Number.isFinite(v)||v<=0||v>20000))return toast('Inserisci un fabbisogno manuale valido');
 state.requirementMode=m;if(m==='manual')state.manualRequirement=Math.round(v);
 save();renderRequirement();toast('Fabbisogno salvato');
}
function renderWorkSettings(){
 document.getElementById('requirementMode').value=state.requirementMode==='manual'?'manual':'auto';
 document.getElementById('manualRequirement').value=state.manualRequirement||'';
 document.getElementById('workExtraKcal').value=state.workExtra;
 document.getElementById('workTargetMode').value=state.workTargetMode||'legacy';
 document.getElementById('workEditDay').replaceChildren(...DAY_NAMES.map((n,i)=>new Option(n,String(i))));
 document.getElementById('jobCatalogCount').textContent=JOB_INDEX.length.toLocaleString('it-IT')+' denominazioni, sinonimi e specializzazioni';
 drawWorkDays();setShiftDay(dayIndex());renderRequirement();
}
function saveWorkSettings(){
 const v=Number(document.getElementById('workExtraKcal').value);
 if(!Number.isFinite(v)||v<0||v>10000)return toast('Inserisci un extra manuale valido');
 state.workExtra=Math.round(v);state.workTargetMode=document.getElementById('workTargetMode').value;
 save();drawWorkDays();renderRequirement();toast('Impostazioni lavoro salvate');
}
