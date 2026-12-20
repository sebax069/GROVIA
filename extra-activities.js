/* Attività fuori dal lavoro: valori di riferimento 2024 Adult Compendium, vedi FONTI_LAVORI.txt.
   Ogni variante è una voce di attività, non un moltiplicatore arbitrario. */
const EXTRA_TYPES=[
 ['Camminata / passeggiata',[['Lenta',2.3,'17151'],['Moderata',3.8,'21045'],['Veloce',4.8,'21050']]],
 ['Palestra / pesi',[['Serie multiple con recupero',3.5,'02054'],['Squat / stacco',5,'02052'],['Intensa',6,'02050']]],
 ['Corsa / jogging',[['Lenta (4–6 km/h)',3.3,'12026'],['Jogging a ritmo libero',7.5,'12020'],['Veloce (circa 11 km/h)',11,'12070']]],
 ['Bicicletta',[['Leggera',4.3,'01015'],['Moderata',7,'01016'],['Intensa',9,'01017']]],
 ['Cyclette / spinning',[['Leggera',4,'01214'],['Moderata',6.8,'01224'],['Intensa',9,'01270']]],
 ['Corpo libero / calisthenics',[['Leggera',2.8,'02024'],['Moderata',3.8,'02022'],['Intensa',7.5,'02020']]],
 ['Circuit training',[['Leggera',3.5,'02034'],['Moderata',5,'02035'],['Intensa',7.5,'02040']]],
 ['Ellittica',[['Moderata',5,'02048'],['Intensa',9,'02049']]],
 ['Vogatore',[['Moderata',5,'02071'],['Intensa',7.5,'02072'],['Molto intensa',11,'02073']]],
 ['Aerobica',[['Basso impatto',4.8,'02005'],['Generale',7.3,'02000'],['Alto impatto',8,'02006']]],
 ['Yoga',[['Hatha / generale',2.3,'02175'],['Power yoga',4,'02160'],['Intensa',8,'02153']]],
 ['Pilates',[['Mat tradizionale',1.8,'02103'],['Generale',2.8,'02105']]],
 ['Stretching',[['Leggero',2.3,'02101']]],
 ['Allenamento HIIT',[['Moderato',7,'02210'],['Intenso',11,'02214']]],
 ['Zumba',[['Video a casa',5.5,'02315'],['Lezione di gruppo',6.5,'02310']]],
 ['Escursionismo',[['Lento',3.8,'17081'],['Normale',5.3,'17082'],['Cross-country',6,'17080']]],
 ['Scale',[['Lente',4.5,'17133'],['Normali',6.8,'17131'],['Veloci',9.3,'17134']]],
 ['Cammino in salita',[['Pendenza 1–5%',5.3,'17034'],['Pendenza 6–10%',7,'17035'],['Pendenza 11–20%',8.8,'17036']]],
 ['Calcetto / futsal',[['Partita',7.8,'15195']]],
 ['Basket',[['Tiri a canestro',5,'15070'],['Allenamento generale',6,'15050'],['Partita',8,'15040']]],
 ['Boxe',[['Sacco',5.8,'15110'],['Sparring',7.8,'15120'],['Intensa',9.3,'15125']]],
 ['Arti marziali',[['Pratica lenta',5.3,'15425'],['Moderata',10.3,'15430']]],
 ['Badminton',[['Ricreativo',5.5,'15030'],['Competitivo',7,'15020'],['Partita intensa',9,'15025']]],
 ['Equitazione',[['Passo',3.8,'15400'],['Generale',5.5,'15370'],['Galoppo',7.3,'15395']]],
 ['Nuoto',[['Stile libero lento',5.8,'18240'],['Crawl medio',8,'18290'],['Stile libero veloce',9.8,'18230']]],
 ['Attività in acqua',[['Cammino in acqua',4.8,'18368'],['Acquagym',5.5,'18355'],['Jogging in acqua',9.8,'18366']]],
 ['Pulizie domestiche',[['Leggere',2.5,'05040'],['Moderate',3.3,'05030'],['Intense',4.3,'05027']]],
 ['Aspirapolvere',[['Moderata',3,'05043']]],
 ['Lavare pavimenti',[['Leggera',2.5,'05023'],['Moderata',3.5,'05021']]],
 ['Cucinare',[['Leggera',2,'05050'],['Moderata',3.5,'05049']]],
 ['Spesa e commissioni',[['Shopping',2.3,'05065'],['Spesa alimentare',3.3,'05060'],['Trasportare borse su scale',5.3,'05056']]],
 ['Bucato',[['Leggero',2.3,'05090'],['Moderato',4,'05092']]],
 ['Spostare scatole / mobili',[['Carichi leggeri',5,'05121'],['Mobili e scatole',5.8,'05120']]],
 ['Personalizzata',[['Leggera',2,null],['Moderata',3.5,null],['Intensa',6,null],['Molto intensa',8,null]]]
];
function activityRows(idx){return (state.extraActivities||{})[idx]||[];}
function estimateActivity(a,weight=Number(state.profile.weight),rest=restTDEE()){
 const m=Number(a.minutes),met=Number(a.met);
 if(!Number.isFinite(m)||m<=0||m>1440)return null;
 if(a.mode==='manual'){
  const kcal=Number(a.kcal);if(!Number.isFinite(kcal)||kcal<0||kcal>20000)return null;
  if(a.kind==='extra')return {gross:null,extra:Math.round(kcal)};
  if(rest===null)return {gross:Math.round(kcal),extra:null};
  return {gross:Math.round(kcal),extra:Math.max(0,Math.round(kcal-rest*m/1440))};
 }
 if(rest===null||!Number.isFinite(weight)||weight<=0||!Number.isFinite(met)||met<=0)return null;
 const gross=met*weight*m/60;
 return {gross:Math.round(gross),extra:Math.max(0,Math.round(gross-rest*m/1440))};
}
function dayActivityExtra(idx=dayIndex()){
 return activityRows(idx).reduce((sum,a)=>sum+(estimateActivity(a)?.extra||0),0);
}
function totalActivityMinutes(idx){return activityRows(idx).reduce((sum,a)=>sum+(Number(a.minutes)||0),0);}
function workMinutes(idx){return isWorkDay(idx)?(Number((state.workShifts||{})[idx]?.hours)||0)*60:0;}
function activityTotalHoursValid(idx,added=0,shiftOverride=null){return totalActivityMinutes(idx)+added+(shiftOverride===null?workMinutes(idx):shiftOverride*60)<=1440;}
let editingActivity=null;
function setupActivityOptions(){
 const type=document.getElementById('extraType');type.replaceChildren(...EXTRA_TYPES.map((a,i)=>new Option(a[0],String(i))));
 document.getElementById('extraDay').replaceChildren(...DAY_NAMES.map((n,i)=>new Option(n,String(i))));
 document.getElementById('extraDay').value=String(dayIndex());resetExtraForm();renderExtraList();
}
function resetExtraForm(){
 editingActivity=null;document.getElementById('extraType').value='0';document.getElementById('extraCustom').value='';
 document.getElementById('extraMinutes').value='30';document.getElementById('extraMode').value='auto';
 document.getElementById('extraManualKcal').value='';document.getElementById('extraKind').value='gross';
 document.getElementById('extraSave').textContent='Aggiungi attività';document.getElementById('extraCancel').hidden=true;
 updateExtraType();
}
function updateExtraType(selected=null){
 const type=EXTRA_TYPES[Number(document.getElementById('extraType').value)]||EXTRA_TYPES[0];
 const intensity=document.getElementById('extraIntensity');intensity.replaceChildren(...type[1].map((v,i)=>new Option(v[0]+(v[2]?' ('+v[1].toLocaleString('it-IT')+' MET)':''),String(i))));
 intensity.value=selected===null?String(Math.min(1,type[1].length-1)):String(selected);
 document.getElementById('extraCustomRow').hidden=type[0]!=='Personalizzata';updateExtraPreview();
}
function readExtra(){
 const ti=Number(document.getElementById('extraType').value),ii=Number(document.getElementById('extraIntensity').value);
 const type=EXTRA_TYPES[ti]||EXTRA_TYPES[0],v=type[1][ii]||type[1][0];
 const mode=document.getElementById('extraMode').value,field=document.getElementById('extraManualKcal').value;
 const name=type[0]==='Personalizzata'?document.getElementById('extraCustom').value.trim().slice(0,100):type[0];
 return {type:ti,intensity:ii,name,label:v[0],met:v[1],code:v[2],minutes:Number(document.getElementById('extraMinutes').value),mode,kind:document.getElementById('extraKind').value,kcal:field===''?null:Number(field)};
}
function updateExtraPreview(){
 const a=readExtra(),manual=a.mode==='manual';
 document.getElementById('extraManualFields').hidden=!manual;
 const est=manual&&a.kcal===null?null:estimateActivity(a);
 document.getElementById('extraPreview').textContent=est===null?'Inserisci durata e, se scegli il metodo manuale, le calorie.':(est.gross===null?'': 'Calorie totali ≈ '+est.gross+' kcal · ')+(est.extra===null?'Extra non calcolabile senza profilo valido':'Extra rispetto al riposo ≈ '+est.extra+' kcal');
}
function renderExtraList(){
 const i=+document.getElementById('extraDay').value,list=document.getElementById('extraList');list.replaceChildren();
 const rows=activityRows(i);
 for(const [j,a] of rows.entries()){
  const el=document.createElement('div');el.className='work-week-row';el.style.gridTemplateColumns='minmax(0,1fr) auto auto';
  const d=document.createElement('div'),b=document.createElement('strong'),sm=document.createElement('small');b.textContent=a.name;const est=estimateActivity(a);sm.textContent=a.minutes+' min · '+a.label+' · '+(a.mode==='manual'?'manuale':'stimata')+' · '+(est?.extra==null?'extra n.d.':est.extra+' kcal extra');d.append(b,sm);el.append(d);
  const edit=document.createElement('button');edit.className='btn btn-ghost btn-sm';edit.textContent='Modifica';edit.onclick=()=>editExtra(i,j);el.append(edit);
  const del=document.createElement('button');del.className='btn btn-ghost btn-sm';del.textContent='✕';del.setAttribute('aria-label','Rimuovi '+a.name);del.onclick=()=>{state.extraActivities[i].splice(j,1);save();resetExtraForm();renderExtraList();renderRequirement();toast('Attività rimossa');};el.append(del);list.append(el);
 }
 if(!rows.length){let d=document.createElement('small');d.textContent='Nessuna attività registrata per questo giorno.';list.append(d);}
 document.getElementById('extraDaySummary').textContent='Totale: '+totalActivityMinutes(i)+' min · '+dayActivityExtra(i)+' kcal extra';
}
function editExtra(i,j){
 const a=activityRows(i)[j];if(!a)return;editingActivity=j;
 document.getElementById('extraType').value=String(a.type);document.getElementById('extraCustom').value=a.name;
 document.getElementById('extraMinutes').value=a.minutes;document.getElementById('extraMode').value=a.mode;
 document.getElementById('extraManualKcal').value=a.kcal??'';document.getElementById('extraKind').value=a.kind;updateExtraType(a.intensity);
 document.getElementById('extraSave').textContent='Salva modifica';document.getElementById('extraCancel').hidden=false;
}
function saveExtraActivity(){
 const i=+document.getElementById('extraDay').value,a=readExtra();
 if(!a.name)return toast('Inserisci il nome dell’attività');
 if(!Number.isFinite(a.minutes)||a.minutes<=0||a.minutes>1440)return toast('Inserisci una durata valida');
 if(a.mode==='manual'&&(a.kcal===null||!Number.isFinite(a.kcal)||a.kcal<0||a.kcal>20000))return toast('Inserisci le calorie manuali');
 const prior=editingActivity===null?0:Number(activityRows(i)[editingActivity]?.minutes)||0;
 if(!activityTotalHoursValid(i,a.minutes-prior))return toast('Lavoro e attività non possono superare 24 ore');
 state.extraActivities=state.extraActivities||{};state.extraActivities[i]=state.extraActivities[i]||[];
 if(editingActivity===null)state.extraActivities[i].push(a);else state.extraActivities[i][editingActivity]=a;
 save();resetExtraForm();renderExtraList();renderRequirement();toast('Attività salvata');
}
