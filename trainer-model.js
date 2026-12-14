/* Browser-local study state, deliberately separate from vocabulary and DTZ progress. */
const trainerKey='fundament-sentences-v1',trainerDay=86400000;
const trainerTask=id=>TRAINER_DATA.tasks.find(t=>t.id===id);
const trainerObject=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
let trainerSaved={},trainerStorageOK=true;
try{trainerSaved=trainerObject(JSON.parse(localStorage.getItem(trainerKey)||'{}'));}catch{trainerStorageOK=false;}
const trainerState={topic:TRAINER_DATA.topics.some(t=>t.id===trainerSaved.topic)?trainerSaved.topic:'all',stage:[1,2,3,4].includes(trainerSaved.stage)?trainerSaved.stage:1,history:{},session:null};
for(const [id,p] of Object.entries(trainerObject(trainerSaved.history)))if(trainerTask(id)){const v=trainerObject(p);trainerState.history[id]={attempts:Math.max(0,Number(v.attempts)||0),right:Math.max(0,Number(v.right)||0),streak:Math.min(4,Math.max(0,Number(v.streak)||0)),last:Math.max(0,Number(v.last)||0),lastCredit:Math.max(0,Number(v.lastCredit)||0),due:Math.max(0,Number(v.due)||0),selfReviewed:!!v.selfReviewed};}
const ts=trainerObject(trainerSaved.session);
if(Array.isArray(ts.ids)&&ts.ids.length&&ts.ids.length<=10&&ts.ids.every(id=>trainerTask(id))&&new Set(ts.ids).size===ts.ids.length){
 const session={ids:ts.ids,index:Math.max(0,Math.min(ts.ids.length,Math.floor(Number(ts.index)||0))),results:{},drafts:{},picks:{},orders:{},revealed:{},checks:{}};
 for(const id of ts.ids){const t=trainerTask(id),r=trainerObject(ts.results?.[id]);if(['correct','review','self'].includes(r.kind))session.results[id]={kind:r.kind,answer:String(r.answer||'').slice(0,4000),assisted:!!r.assisted};session.drafts[id]=typeof ts.drafts?.[id]==='string'?ts.drafts[id].slice(0,4000):'';session.revealed[id]=!!ts.revealed?.[id];session.checks[id]=Array.from({length:3},(_,i)=>!!ts.checks?.[id]?.[i]);if(t.type==='o'){const valid=n=>Number.isInteger(n)&&n>=0&&n<t.prompt.length;session.picks[id]=Array.isArray(ts.picks?.[id])?[...new Set(ts.picks[id].filter(valid))]:[];const order=ts.orders?.[id];session.orders[id]=Array.isArray(order)&&order.length===t.prompt.length&&new Set(order).size===order.length&&order.every(valid)?order:t.prompt.map((_,i)=>i).reverse();}}
 trainerState.session=session;
}
function saveTrainer(){try{localStorage.setItem(trainerKey,JSON.stringify({version:1,...trainerState}));trainerStorageOK=true;}catch{trainerStorageOK=false;}}
function trainerNormalize(text){return String(text).normalize('NFC').toLocaleLowerCase('de').replace(/ß/g,'ss').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/[.,!?;:]/g,'').trim().replace(/\s+/g,' ');}
function trainerGrade(task,answer){return task.type!=='t'&&task.answers.some(a=>trainerNormalize(a)===trainerNormalize(answer));}
function trainerMastered(id){return (trainerState.history[id]?.streak||0)>=2;}
function trainerRecommendation(){const all=TRAINER_DATA.tasks.filter(t=>t.type!=='t'&&(trainerState.topic==='all'||t.topic===trainerState.topic));for(const stage of [1,2,3]){const tasks=all.filter(t=>t.stage===stage);if(tasks.filter(t=>trainerMastered(t.id)).length<Math.ceil(tasks.length*.8))return stage;}return 4;}
function trainerShuffle(items,rng=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function trainerStart(now=Date.now(),rng=Math.random){
 const allowed=TRAINER_DATA.tasks.filter(t=>(trainerState.topic==='all'||t.topic===trainerState.topic)&&(trainerState.stage===4?t.stage===4:t.stage<=trainerState.stage));
 const due=trainerShuffle(allowed.filter(t=>trainerState.history[t.id]&&trainerState.history[t.id].due<=now),rng).sort((a,b)=>trainerState.history[a.id].due-trainerState.history[b.id].due);
 const current=trainerShuffle(allowed.filter(t=>t.stage===trainerState.stage&&!due.includes(t)),rng).sort((a,b)=>(trainerState.history[a.id]?.attempts||0)-(trainerState.history[b.id]?.attempts||0));
 const pool=[...due,...current,...trainerShuffle(allowed.filter(t=>!due.includes(t)&&!current.includes(t)),rng)];
 // Round-robin topics keeps a mixed session from becoming a block of one theme.
 const selected=[];while(pool.length&&selected.length<10){const last=selected.at(-1)?.topic;const i=Math.max(0,pool.findIndex(t=>t.topic!==last));selected.push(pool.splice(i,1)[0]);}
 const session={ids:selected.map(t=>t.id),index:0,results:{},drafts:{},picks:{},orders:{},revealed:{},checks:{}};
 for(const t of selected)if(t.type==='o'){const order=trainerShuffle(t.prompt.map((_,i)=>i),rng);if(order.every((n,i)=>n===i))order.push(order.shift());session.orders[t.id]=order;}
 trainerState.session=session;saveTrainer();return session;
}
function trainerCurrent(){const s=trainerState.session;return s&&trainerTask(s.ids[s.index]);}
function trainerAnswer(task){const s=trainerState.session;return task.type==='o'?(s.picks[task.id]||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<task.prompt.length).map(i=>task.prompt[i]).join(' '):String(s.drafts[task.id]||'');}
function trainerRecord(task,correct,assisted,now=Date.now()){
 const p=trainerState.history[task.id]||{attempts:0,right:0,streak:0,last:0,lastCredit:0,due:0};p.attempts++;p.last=now;
 if(task.type==='t'){p.selfReviewed=true;p.due=now+trainerDay;}
 else if(correct&&!assisted){p.right++;if(!p.lastCredit||now-p.lastCredit>=trainerDay){p.streak=Math.min(4,p.streak+1);p.lastCredit=now;}p.due=now+trainerDay*[1,1,3,7,14][p.streak];}
 else{p.streak=0;p.lastCredit=0;p.due=now;}
 trainerState.history[task.id]=p;return p;
}
function trainerSubmit(now=Date.now()){
 const s=trainerState.session,t=trainerCurrent();if(!s||!t||s.results[t.id])return false;
 const answer=trainerAnswer(t);if(!answer.trim()||t.type==='o'&&(s.picks[t.id]||[]).length!==t.prompt.length)return false;
 const assisted=!!s.revealed[t.id];if(t.type==='t'){
  if(!(s.checks[t.id]||[]).every(Boolean)||(s.checks[t.id]||[]).length!==3)return false;
  s.results[t.id]={kind:'self',answer};trainerRecord(t,false,true,now);
 }else{const correct=trainerGrade(t,answer);s.results[t.id]={kind:correct&&!assisted?'correct':'review',answer,assisted};trainerRecord(t,correct,assisted,now);}
 saveTrainer();return true;
}
