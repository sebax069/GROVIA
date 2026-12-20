/* Local static catalog. Public source files are compressed; never query an external service. */
importScripts('world-meta.js');
let active=null;
const stop=new Set('the and with for from of in a an by on to de des du la le les au aux et en un une con e di da del della al alle ai il lo un una das der die mit und von im zu el los las y para por sin'.split(' '));
const norm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const translate={latte:'milk',pane:'bread',pollo:'chicken',tonno:'tuna',cioccolato:'chocolate',biscotti:'cookies',patatine:'chips',pasta:'pasta',formaggio:'cheese',yogurt:'yogurt',cornetto:'croissant',mela:'apple',riso:'rice',salmone:'salmon',burro:'butter',prosciutto:'ham',gelato:'ice cream',arancia:'orange',fagioli:'beans',uova:'eggs'};
function bucketFor(w){const c=w[0];return /^[a-z]$/.test(c)?c:/^\d$/.test(c)?'n'+c:'other'}
async function scan(path,signal,onLine){
 const r=await fetch(path,{signal});if(!r.ok)throw Error('Blocco non disponibile: '+path);
 const reader=r.body.pipeThrough(new DecompressionStream('gzip')).pipeThrough(new TextDecoderStream()).getReader();
 let remaining='';
 try{
  for(;;){if(signal.aborted)throw new DOMException('Aborted','AbortError');const {value,done}=await reader.read();if(done)break;const all=remaining+value;let start=0,end;
   while((end=all.indexOf('\n',start))>=0){onLine(all.slice(start,end));start=end+1}
   remaining=all.slice(start);
  }
  if(remaining)onLine(remaining)
 }finally{reader.releaseLock()}
}
self.onmessage=async e=>{
 const {id,query,limit=35}=e.data||{};
 if(active)active.abort();const ctl=new AbortController();active=ctl;
 let q=norm(query);if(q.length<2){self.postMessage({id,rows:[]});return}
 const digits=/^\d{7,18}$/.test(q),words=q.split(' ').filter(x=>!stop.has(x));if(!words.length)words.push(q);
 const variants=words.map(w=>[w,translate[w]].filter(Boolean));
 const buckets=digits?[bucketFor(q),bucketFor(q.replace(/^0+/,'')||q)]:[...new Set(variants[0].map(bucketFor))];
 let paths=[...new Set(buckets.flatMap(k=>WORLD_META.buckets[k]||[]))],best=[],seen=new Set(),failed=0;
 const canonical=x=>String(x||'').replace(/^0+/,'');
 const line=l=>{
  if(!l)return;
  // Filter raw lines first; actual matching uses the original title and brand.
  const key=norm(l);
  if(digits){if(!key.includes(q)&&!key.includes(canonical(q)))return}else if(!variants.every(list=>list.some(v=>key.includes(v))))return;
  let row;try{row=JSON.parse(l)}catch{return}if(seen.has(row[0]))return;
  const name=norm(row[1]),brand=norm(row[2]),all=name+' '+brand;
  let score;
  if(digits){if(canonical(row[3])!==canonical(q))return;score=500}
  else{
   if(!variants.every(list=>list.some(v=>all.includes(v))))return;
   score=(name===q||brand===q?100:name.startsWith(q)||brand.startsWith(q)?65:25)+(all.includes(q)?15:0)+Math.max(0,20-name.length/4);
  }
  seen.add(row[0]);best.push({row,score});if(best.length>Math.max(100,limit*3)){best.sort((a,b)=>b.score-a.score);best.length=limit}
 };
 try{
  for(const path of paths){if(ctl.signal.aborted)return;try{await scan(path,ctl.signal,line)}catch(err){if(ctl.signal.aborted)return;failed++}}
  if(!ctl.signal.aborted)self.postMessage({id,rows:best.sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.row),failed,blocks:paths.length})
 }catch(err){if(!ctl.signal.aborted)self.postMessage({id,rows:[],error:'Ricerca non disponibile'})}
};
