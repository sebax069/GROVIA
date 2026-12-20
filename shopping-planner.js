/* GROVIA — modello locale del costo dei prodotti economici. Non è un listino in tempo reale. */
const SHOP_STORES=[
 ['eurospin','Eurospin',100],['ins',"IN’s",102],['lidl','Lidl',102],['aldi','ALDI',103],['md','MD',105],['penny','PENNY',108],['todis','Todis',117],['ipercoop','Ipercoop',117],['esselunga','Esselunga',122],['coop','Coop',124],['carrefour','Carrefour',125],['pam','Pam',125],['famila','Famila',128],['conad','Conad',130],['tigre','Tigre',133]
];
// [peso edibile per confezione (g), prezzo-base ipotetico in euro, etichetta confezione].
// Gli importi sono stime di lavoro, calibrate sul carrello di primo prezzo, non quotazioni delle insegne.
const SHOP_PACK={
 pasta:[500,.89,'500 g'],riso:[1000,2.39,'1 kg'],avena:[500,1.39,'500 g'],pane:[400,1.49,'400 g'],patate:[1000,1.49,'1 kg'],cereali:[500,1.99,'500 g'],crackers:[500,1.89,'500 g'],
 pollo:[500,4.49,'500 g'],tacchino:[400,3.99,'400 g'],uova:[330,1.79,'6 uova (≈330 g edibili)'],tonno:[240,3.49,'3 × 80 g sgocciolati'],tonno_naturale:[240,3.49,'3 × 80 g sgocciolati'],merluzzo:[400,3.99,'400 g'],salmone:[250,4.99,'250 g'],tofu:[200,1.69,'200 g'],ceci:[240,.79,'1 lattina (≈240 g sgocciolati)'],lenticchie:[240,.79,'1 lattina (≈240 g sgocciolati)'],fagiolo:[240,.79,'1 lattina (≈240 g sgocciolati)'],
 yogurt:[500,1.99,'500 g'],latte:[1030,1.25,'1 L'],ricotta:[250,1.39,'250 g'],quark:[250,1.39,'250 g'],feta:[200,1.79,'200 g'],
 banana:[650,1.49,'1 kg con buccia (≈650 g edibili)'],mela:[900,1.79,'1 kg (≈900 g edibili)'],pera:[900,1.99,'1 kg (≈900 g edibili)'],kiwi:[800,2.59,'1 kg (≈800 g edibili)'],fragole:[450,2.49,'500 g (≈450 g edibili)'],
 carote:[900,1.39,'1 kg (≈900 g edibili)'],pomodori:[500,1.49,'500 g'],insalata:[200,1.19,'200 g'],broccoli:[400,1.29,'400 g'],spinaci:[450,1.39,'450 g'],zucchina:[500,1.25,'500 g'],olio:[455,4.49,'500 ml (≈455 g)'],mandorle:[200,2.49,'200 g'],gherigli:[200,2.49,'200 g'],arachidi:[350,2.49,'350 g'],miele:[500,3.29,'500 g']
};
const SHOP_TOOLS=[['stove','🍳 Fornelli'],['oven','♨️ Forno'],['air','🍟 Friggitrice ad aria'],['micro','▣ Microonde'],['none','🥗 Senza cottura']];
const shopEuro=n=>Number(n).toLocaleString('it-IT',{style:'currency',currency:'EUR'});
const shopGrams=n=>Math.round(n).toLocaleString('it-IT')+' g';
const shopStore=id=>SHOP_STORES.find(s=>s[0]===id)||SHOP_STORES[0];
function shopSettings(){return {store:'eurospin',tools:['stove'],preferred:'',avoid:'',...(state.shopSettings||{})};}
function shopPack(id){
 const f=foodById(id);if(!f)return null;
 if(SHOP_PACK[id])return SHOP_PACK[id];
 // Unknown items retain the app's generic estimate, never a quote.
 const size=f.unit==='pz'?(Number(f.portion)||80):f.unit==='l'?1000:500;
 const base=Number(f.price);
 if(!Number.isFinite(base)||base<=0)return null;
 return [size,f.unit==='pz'?base:base*size/1000,shopGrams(size)];
}
function shopQuote(id,grams,store){
 const pack=shopPack(id);if(!pack)return null;
 const n=Math.max(0,Math.ceil((grams-1e-8)/pack[0]));
 const unitCents=Math.max(1,Math.round(pack[1]*shopStore(store)[2]));
 return {n,packGrams:pack[0],packLabel:pack[2],price:unitCents/100,cost:n*unitCents/100,buyGrams:n*pack[0]};
}
function shopTotals(menu){
 const needed={};let kcal=0,p=0,c=0,f=0;
 Object.values(menu).forEach(meals=>meals.forEach(m=>m.foods.forEach(fd=>{needed[fd.foodId]=(needed[fd.foodId]||0)+fd.grams;kcal+=fd.kcal;p+=fd.p;c+=fd.c;f+=fd.f;})));
 return {needed,kcal,p,c,f};
}
function shopBasket(menu,store,pantry=state.pantry){
 const totals=shopTotals(menu);let unknown=0;
 const list=Object.entries(totals.needed).map(([id,needed])=>{
  const food=foodById(id);const have=Math.max(0,Number(pantry[id]?.qty)||0);
  const deficit=Math.max(0,needed-have),q=shopQuote(id,deficit,store);if(!q&&deficit)unknown++;
  return {foodId:id,name:food?.name||id,needed,have,toBuy:q?.buyGrams||0,displayQty:q?.n||0,unit:'conf.',packLabel:q?.packLabel||'',packPrice:q?.price||0,cost:q?.cost||0,unknown:!q&&deficit>0,checked:false,kcal:macrosOf(id,needed).kcal,planned:true};
 }).sort((a,b)=>b.cost-a.cost);
 return {list,total:list.reduce((s,i)=>s+Math.round(i.cost*100),0)/100,unknown,...totals};
}
function shopPools(settings){
 const t=settings.tools||[],hot=t.some(x=>x!=='none'),pot=t.includes('stove')||t.includes('micro'),meat=t.some(x=>['stove','oven','air'].includes(x));
 const avoid=normFood(settings.avoid).split(' ').filter(w=>w.length>2&&!['con','senza','non','del','della','delle','dei','gli','alla','alle','allo','una','uno'].includes(w));
 const filter=ids=>menuRestrictionCandidates(ids).filter(id=>{const f=foodById(id);return f&&Number(f.kcal)>0&&!avoid.some(w=>normFood(f.name+' '+id).includes(w));});
 return {
  breakfast:filter(['avena','pane','cereali','crackers']),
  dairy:filter(['yogurt','latte','ricotta','quark','tofu']),
  fruit:filter(['banana','mela','pera','kiwi','fragole']),
  starch:filter([...(pot?['pasta','riso']:[]),...(hot?['patate']:[]),'pane','crackers']),
  protein:filter(['ceci','lenticchie','fagiolo','tonno_naturale','tofu','ricotta','quark',...(meat?['pollo','tacchino','merluzzo','salmone']:[]),...(hot&& !t.every(x=>x==='micro'||x==='none')?['uova']:[])]),
  veg:filter(['carote','pomodori','insalata',...(hot?['broccoli','spinaci','zucchina']:[])]),
  fat:filter(['olio','mandorle','gherigli','arachidi']),
  breakfastFat:filter(['mandorle','gherigli','arachidi','olio'])
 };
}
function shopRng(seed){let s=seed>>>0;return ()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296;};}
function shopMakeMenu(settings,targets,seed,cheapness){
 const pool=shopPools(settings),random=shopRng(seed),pref=normFood(settings.preferred).split(' ').filter(Boolean);
 if(Object.values(pool).some(x=>!x.length)||pool.protein.length<2||pool.veg.length<2||pool.fruit.length<2)return null;
 const chosen={};const rank=(id)=>{const f=foodById(id),pack=shopPack(id),cost=pack[1]/pack[0];return cost/(f.kcal/100+.3);};
 for(const [key,ids] of Object.entries(pool)){
  // Select a small rotating set to use full packs efficiently, not a random purchase of every ingredient.
  const sorted=ids.map(id=>({id,s:random()*(1-cheapness)*2+cheapness*Math.log(1+rank(id)*1000)-(pref.some(w=>normFood(foodById(id).name).includes(w))?.5:0)})).sort((a,b)=>a.s-b.s).map(x=>x.id);
  const count=key==='protein'?Math.min(3+(seed%2),ids.length):key==='starch'||key==='veg'||key==='fruit'?Math.min(3,ids.length):key==='breakfastFat'||key==='fat'?1:Math.min(2,ids.length);
  chosen[key]=sorted.slice(0,count);
 }
 // Main meal protein rotation includes legumes when compatible; avoid overreliance on canned fish.
 const legumes=pool.protein.filter(id=>['ceci','lenticchie','fagiolo','tofu'].includes(id));
 if(legumes.length&&!chosen.protein.some(id=>legumes.includes(id)))chosen.protein[0]=legumes[seed%legumes.length];
 if(chosen.protein.every(id=>id==='tonno_naturale'))return null;
 const pick=(key,i)=>chosen[key][(i+seed)%chosen[key].length];
 const entry=(id,g)=>({foodId:id,grams:Math.max(1,Math.round(g)),...macrosOf(id,Math.max(1,Math.round(g)))});
 const byEnergy=(id,k)=>entry(id,k*100/foodById(id).kcal);
 const meal=(name,foods)=>({name,foods,totalKcal:foods.reduce((s,x)=>s+x.kcal,0),totalP:+foods.reduce((s,x)=>s+x.p,0).toFixed(1),totalC:+foods.reduce((s,x)=>s+x.c,0).toFixed(1),totalF:+foods.reduce((s,x)=>s+x.f,0).toFixed(1)});
 function buildMain(d,m,k){
  let pr=pick('protein',d*2+m);
  if(pr==='tonno_naturale'&&(d%3!==0||m!==0))pr=chosen.protein.find(id=>id!=='tonno_naturale')||pr;
  const st=pick('starch',d+m),ve=pick('veg',d*2+m),fat=pick('fat',0);
  const pFood=foodById(pr),factor=Math.max(.85,Math.min(1.7,k/750));
  const pg=pr==='uova'?110:pr==='tonno_naturale'?80:pFood.p>=15?Math.round(155*factor):Math.round(210*factor);
  const base=[entry(pr,pg),entry(ve,Math.round(180*factor)),entry(fat,Math.round((fat==='olio'?13:20)*factor))];
  const remain=k-base.reduce((s,x)=>s+x.kcal,0);
  if(remain<60)return null;
  base.unshift(byEnergy(st,remain));
  return base;
 }
 const menu={};
 for(let d=0;d<7;d++){
  const k=targets[d],five=state.mealCount!==3;
  const bk=k*(five?.25:.30),main=k*(five?.31:.35);
  const fruit=entry(pick('fruit',d),150),dairy=entry(pick('dairy',d),pick('dairy',d)==='latte'?230:150),bf=entry(pick('breakfastFat',0),pick('breakfastFat',0)==='olio'?8:20);
  let remain=bk-fruit.kcal-dairy.kcal-bf.kcal;if(remain<45)return null;
  const breakfast=meal('Colazione',[byEnergy(pick('breakfast',d),remain),fruit,dairy,bf]);
  const lunch=buildMain(d,0,main),dinner=buildMain(d,1,main);if(!lunch||!dinner)return null;
  const meals=[breakfast];
  if(five){const snackK=k*.065;const fr=pick('fruit',d+1),ff=entry(fr,135),rem=snackK-ff.kcal;if(rem<10)return null;meals.push(meal('Spuntino mattutino',[ff,byEnergy(pick('breakfastFat',0),rem)]));}
  meals.push(meal('Pranzo',lunch));
  if(five){const snackK=k*.065,di=pick('dairy',d+1),df=entry(di,100),rem=snackK-df.kcal;if(rem>15)meals.push(meal('Merenda',[df,byEnergy(pick('breakfast',d+1),rem)]));else meals.push(meal('Merenda',[byEnergy(di,snackK)]));}
  meals.push(meal('Cena',dinner));
  menu[d]=meals;
 }
 return menu;
}
function shopFindPlan(settings,budget,targets){
 let best=null, cheapest=null;const limit=Math.round(budget*100),spent=Math.round((settings.newWeek?0:Number(state.spent)||0)*100);
 for(let i=0;i<180;i++){
  const cheapness=i<60?.25:i<120?.65:.96;
  const menu=shopMakeMenu(settings,targets,17+i*73,cheapness);if(!menu)continue;
  const b=shopBasket(menu,settings.store,settings.usePantry===false?{}:state.pantry);if(b.unknown)continue;
  const cents=Math.round(b.total*100)+spent;
  const variety=Object.keys(b.needed).length;
  // Prefer varied menus with an estimated 5% price buffer when possible.
  const score=variety*3-Math.max(0,cents-limit*.95)/100- (cents/100)*.06;
  const plan={menu,basket:b,cents,score};
  if(!cheapest||cents<cheapest.cents)cheapest=plan;
  if(cents<=limit&&(!best||score>best.score))best=plan;
 }
 return {best,cheapest};
}
function shopOpen(){
 const s=shopSettings();
 document.getElementById('shopWizard').hidden=false;
 document.getElementById('shopBudgetInput').value=state.budget;
 document.getElementById('shopStoreInput').innerHTML=SHOP_STORES.map(([id,n])=>'<option value="'+id+'">'+htmlSafe(n)+'</option>').join('');
 document.getElementById('shopStoreInput').value=s.store;
 document.getElementById('shopToolOptions').innerHTML=SHOP_TOOLS.map(([id,n])=>'<label class="shop-tool"><input type="checkbox" value="'+id+'" '+(s.tools.includes(id)?'checked':'')+' onchange="shopToolChanged(this)">'+htmlSafe(n)+'</label>').join('');
 document.getElementById('shopNewWeek').checked=!!state.shopPlan&&new Date(state.shopPlan.generated).getTime()<new Date(new Date().setHours(0,0,0,0)).getTime()-dayIndex()*86400000;
 document.getElementById('shopUsePantry').checked=s.usePantry!==false;
 document.getElementById('shopPreferred').value=s.preferred;document.getElementById('shopAvoid').value=s.avoid;
 document.getElementById('shopPlanStatus').textContent='';
 document.getElementById('shopWizard').scrollIntoView({block:'start',behavior:'smooth'});
}
function shopToolChanged(el){
 const options=[...document.querySelectorAll('#shopToolOptions input')];
 if(el.checked)options.filter(x=>el.value==='none'?x.value!=='none':x.value==='none').forEach(x=>x.checked=false);
}
function shopGenerate(){
 const status=document.getElementById('shopPlanStatus');const budget=Number(document.getElementById('shopBudgetInput').value);
 const s={store:document.getElementById('shopStoreInput').value,tools:[...document.querySelectorAll('#shopToolOptions input:checked')].map(e=>e.value),newWeek:document.getElementById('shopNewWeek').checked,usePantry:document.getElementById('shopUsePantry').checked,preferred:document.getElementById('shopPreferred').value.trim().slice(0,180),avoid:document.getElementById('shopAvoid').value.trim().slice(0,180)};
 const targets=Array.from({length:7},(_,i)=>dayTargetKcal(i));
 if(!Number.isFinite(budget)||budget<=0||budget>100000){status.textContent='Inserisci un budget valido.';return;}
 if(!s.tools.length){status.textContent='Seleziona come cucini, oppure senza cottura.';return;}
 if(menuRestrictionBlock()){status.textContent='Le restrizioni impostate richiedono una verifica professionale prima di creare il menu automatico.';return;}
 if(!validProfile()||targets.some(k=>!Number.isFinite(k)||k<Math.max(1500,calcBMR())||k>5000)){status.textContent='Verifica il profilo adulto e il fabbisogno/obiettivo nelle impostazioni: non genero un menu con questi valori.';return;}
 status.textContent='Calcolo delle combinazioni e delle confezioni…';
 setTimeout(()=>{
  const result=shopFindPlan(s,budget,targets);
  if(!result.best){status.textContent=result.cheapest?'Non ho trovato una spesa completa entro '+shopEuro(budget)+'. La combinazione più economica provata costa circa '+shopEuro(result.cheapest.cents/100)+' (incluso quanto già speso). Il budget non è stato forzato riducendo i pasti. Prova un altro supermercato, usa la dispensa o modifica il budget.':'Non ho trovato abbastanza alternative compatibili con le tue preferenze, strumenti e restrizioni. Il menu precedente non è stato modificato.';return;}
  if(Object.keys(state.menu||{}).length&&!window.confirm('Sostituire il menu programmato dei sette giorni? Il diario dei pasti resta intatto.')){status.textContent='Operazione annullata: menu precedente invariato.';return;}
  if(s.newWeek)state.spent=0;
  state.budget=budget;state.shopSettings={...s,newWeek:false};state.shopPlan={ignoredPantry:s.usePantry===false?Object.fromEntries(Object.entries(state.pantry).map(([id,x])=>[id,Number(x.qty)||0])):{},version:1,generated:new Date().toISOString(),store:s.store,targets,menu:JSON.parse(JSON.stringify(result.best.menu))};state.menu=result.best.menu;
  state.shopping=result.best.basket.list;save();document.getElementById('shopWizard').hidden=true;renderSpesa();renderHome();toast('Spesa e menu dei 7 giorni creati');
 },20);
}
function shopEffectivePantry(){const ignore=state.shopPlan?.ignoredPantry||{};return Object.fromEntries(Object.entries(state.pantry).map(([id,x])=>[id,{qty:Math.max(0,(Number(x.qty)||0)-(Number(ignore[id])||0))}]));}
function shopRebuild(){
 const s=shopSettings();state.shopPlan.menu=JSON.parse(JSON.stringify(state.menu));state.shopping=shopBasket(state.shopPlan.menu,s.store,shopEffectivePantry()).list;save();
}
function shopRender(){
 const summary=document.getElementById('shopSummary'),comparison=document.getElementById('shopComparison');
 if(!state.shopPlan){summary.innerHTML='';comparison.innerHTML='';return;}
 const s=shopSettings(),menu=state.shopPlan.menu||state.menu,pantry=shopEffectivePantry(),b=shopBasket(menu,s.store,pantry),spent=Number(state.spent)||0,remaining=state.shopping.reduce((a,i)=>a+(i.checked?0:i.cost),0),total=spent+remaining;
 const left=state.budget-total,unknown=state.shopping.some(i=>i.unknown);
 const days=Array.from({length:7},(_,i)=>({name:DAY_NAMES[i],k:(menu[i]||[]).reduce((a,m)=>a+m.totalKcal,0)}));
 summary.innerHTML='<div class="card shop-highlight"><div class="row"><strong>'+htmlSafe(shopStore(s.store)[1])+' · 7 giorni</strong><span class="pill">'+(unknown?'Prezzi incompleti':left>=-.001?'Entro budget stimato':'Oltre budget stimato')+'</span></div><div class="shop-total">'+shopEuro(total)+'</div><div class="stat-label">Stimato totale (già speso '+shopEuro(spent)+') · '+(left>=0?'Margine '+shopEuro(left):'Superamento '+shopEuro(-left))+'</div><div class="grid3 shop-nutrition"><div><b>'+Math.round(b.kcal).toLocaleString('it-IT')+'</b><small>kcal / 7 gg</small></div><div><b>'+Math.round(b.p)+' g</b><small>proteine</small></div><div><b>'+shopGrams(Object.values(b.needed).reduce((a,x)=>a+x,0))+'</b><small>peso edibile</small></div></div><div class="stat-label">Carboidrati '+Math.round(b.c)+' g · grassi '+Math.round(b.f)+' g</div><details><summary>Riepilogo dei 7 giorni</summary>'+days.map(x=>'<div class="row shop-day"><span>'+x.name+'</span><b>'+x.k.toLocaleString('it-IT')+' kcal</b></div>').join('')+'</details><button class="btn btn-secondary btn-sm" onclick="showScreen(\'menu\')" style="width:100%;margin-top:10px">Visualizza i pasti e le grammature</button></div>';
 const totals=SHOP_STORES.map(([id,n])=>({id,n,cost:shopBasket(menu,id,pantry).total+spent})).sort((a,b)=>a.cost-b.cost);
 comparison.innerHTML='<details class="card"><summary><strong>Confronta 15 supermercati</strong></summary><p class="stat-label" style="margin:10px 0">Stesso carrello residuo, prezzi stimati automaticamente. Gli importi non sono offerte locali.</p>'+totals.map(x=>'<div class="row shop-day"><span>'+htmlSafe(x.n)+(x.id===s.store?' · selezionato':'')+'</span><b>'+shopEuro(x.cost)+'</b></div>').join('')+'<p class="stat-label" style="margin-top:10px">Modello GROVIA: prezzi-base indicativi e indice primo prezzo Altroconsumo, settembre 2026. Non sono listini aggiornati in tempo reale. <a href="https://www.altroconsumo.it/alimentazione/fare-la-spesa/news/indagine-supermercati-convenienti-2026" target="_blank" rel="noopener" style="color:var(--turquoise)">Fonte e metodo</a>.</p></details>';
}
