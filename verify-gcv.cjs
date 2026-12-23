/* Data, migration and renderer regression checks, without network dependencies. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const seed=JSON.parse(read('gcv-source.json'));
const legacySaved={level:'B2',levelOnly:true,selected:['Haus','gehen'],paper:'A5',highlightCases:false,highlightEndings:false,translations:false,unknownFutureSetting:{keep:true}};
const storage=new Map([['fundament-v1',JSON.stringify(legacySaved)],['fundament-language','en']]);
const c={URL,Date,location:{href:'https://example.com/?lang=en',hash:'#grundwortschatz'},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},history:{replaceState(){}}};c.window=c;vm.createContext(c);
const files=['data.js','vocabulary.js','grammar.js','sheets.js','more-sheets.js','extra-sheets.js','locales.js','russian.js','gcv-data.js','gcv-model.js','gcv-translations.js','gcv-practice-translations.js','gcv-locales.js','dtz-sheets.js','dtz.js','dtz-practice.js','trainer-data.js','trainer-model.js','gender-sheet.js','languages.js','gcv-ui.js','dtz-ui.js','trainer-ui.js','word-search.js','library.js'];
for(const f of files)vm.runInContext(read(f),c,{filename:f});
const app=read('app.js'),run=s=>vm.runInContext(s,c);vm.runInContext(app.slice(0,app.indexOf('const renderers=')),c);
assert.deepEqual(JSON.parse(JSON.stringify(c.GCV_DATA.entries.slice(0,500))),seed.entries,'Original entries must remain byte-equivalent after parsing');
assert.equal(c.GCV_DATA.entries.length,1000);assert.equal(new Set(c.GCV_DATA.entries.map(e=>c.GCV.key(e.lemma,e.pos))).size,1000);
assert.equal(new Set(c.GCV_DATA.entries.map(e=>e.id)).size,1000);assert.equal(c.GCV.visible({limit:1000}).length,1000);
const b1=c.GCV_DATA.entries.slice(500);assert.equal(new Set(b1.map(e=>e.category_uk)).size,10);
for(const e of b1){assert.equal(e.cefr_status,'editorial_estimate');if(e.pos==='noun')assert(['der','die','das'].includes(e.article));for(const lang of ['en','ru'])assert(c.GCV_TRANSLATIONS[e.id][lang].trim());}
const fullImport=c.GCV.build(c.FUNDAMENT.words,[c.GCV_DATA]);const repeatedFull=c.GCV.build(c.FUNDAMENT.words,[c.GCV_DATA,c.GCV_DATA]);assert.equal(fullImport.records.length,repeatedFull.records.length);assert.equal(fullImport.byExternalId.size,1000);
assert.equal(seed.entries.length,500);assert.equal(new Set(seed.entries.map(e=>c.GCV.key(e.lemma,e.pos))).size,500);assert.equal(new Set(seed.entries.map(e=>e.id)).size,500);
for(const e of seed.entries){assert(e.translation_uk&&e.lemma&&e.pos&&e.learning_order>0);if(e.pos==='noun')assert(['der','die','das'].includes(e.article));for(const lang of ['en','ru'])assert(c.GCV_TRANSLATIONS[e.id][lang].trim());}
assert.equal(seed.patterns.length,20);assert.equal(seed.examples.length,10);assert(seed.examples.every(e=>e.closed_vocabulary_verified===false));
for(const e of [...seed.patterns,...seed.examples])for(const lang of ['en','ru'])assert(c.GCV_TRANSLATIONS[e.id][lang]);
for(const n of [100,300,500])assert.equal(c.GCV.visible({limit:n}).length,n);
const first=c.GCV.visible({limit:100}).map(x=>x.entry.id);const middle=new Set(c.GCV.visible({limit:300}).map(x=>x.entry.id));assert(first.every(id=>middle.has(id)));
const legacyJSON=JSON.stringify(c.FUNDAMENT.words),fresh=c.GCV.build(c.FUNDAMENT.words,[seed]),again=c.GCV.build(c.FUNDAMENT.words,[seed,seed]);
assert.equal(fresh.records.length,again.records.length);assert.equal(again.byExternalId.size,500);assert.equal(JSON.stringify(c.FUNDAMENT.words),legacyJSON,'No legacy rows were changed');
assert.equal(c.FUNDAMENT.words.length,240);assert.equal(fresh.report.legacyDuplicates.length,0);
for(const match of fresh.report.merged){const r=fresh.byExternalId.get(match.id);assert(r.legacy.length);const e=seed.entries.find(e=>e.id===match.id);for(const w of r.legacy){assert(r.translations.uk.includes(w[3]));if(e.pos==='noun')assert.equal(e.article,w[1]);}assert(r.translations.uk.includes(e.translation_uk));}
assert.notEqual(fresh.byExternalId.get('gcv-0022'),fresh.byExternalId.get('gcv-0103'),'sein verb and determiner stay separate');
assert.notEqual(fresh.byExternalId.get('gcv-0146'),fresh.byExternalId.get('gcv-0335'),'essen verb and Essen noun stay separate');
const pluralRows=run("gcvWordRows(GCV.visible({limit:500}).filter(x=>x.entry.number==='plural_only_in_this_entry'))");
assert.equal((pluralRows.match(/<strong class="p"/g)||[]).length,2,'Eltern and Leute use the plural colour');
const future={entries:[{id:'gcv-0501',lemma:'Erweiterung',display_de:'die Erweiterung',pos:'noun',article:'die',translation_uk:'розширення',learning_order:501,tier:4}]};
const expanded=c.GCV.build(c.FUNDAMENT.words,[seed,future]);assert.equal(expanded.byExternalId.size,501);assert.equal(expanded.byExternalId.get('gcv-0027').id,fresh.byExternalId.get('gcv-0027').id);
assert.throws(()=>c.GCV.build(c.FUNDAMENT.words,[seed,{entries:[{...seed.entries[0],lemma:'different'}]}]),/Conflicting external ID/);
for(const q of ['groß','gross','GROß','gro\u0308ß'])assert(c.GCV.visible({limit:500,query:q}).some(x=>x.entry.lemma==='groß'),q);
for(const [q,lemma] of [['вода','Wasser'],['water','Wasser'],['вода','Wasser'],['лёгкий','leicht']])assert(c.GCV.visible({limit:500,query:q}).some(x=>x.entry.lemma===lemma),q);
assert(c.GCV.visible({limit:500,pos:'noun'}).every(x=>x.entry.pos==='noun'));
const category=seed.entries[0].category_uk;assert(c.GCV.visible({limit:500,category}).every(x=>x.entry.category_uk===category));
run("persist();gcvState.limit=500;gcvState.selected.add('gcv-0027');gcvUpdateStatus('gcv-0027','known');gcvState.drafts['de-uk:uk:gcv-0027']='іти';saveGCV();");
assert.equal(run('state.levelFilter'),'all','Legacy level settings must not hide higher levels by default');
const after=JSON.parse(storage.get('fundament-v1'));for(const [k,v] of Object.entries(legacySaved))assert.deepEqual(after[k],v,'Lost legacy field '+k);
const savedGCV=JSON.parse(storage.get('fundament-gcv-v1'));assert(savedGCV.selected.includes('gcv-0027'));assert.equal(savedGCV.progress['gcv-0027'].status,'known');assert.equal(savedGCV.drafts['de-uk:uk:gcv-0027'],'іти');
run("gcvOpenBlock('501-1000')");assert.equal(run('gcvWords().length'),500);assert.equal(run('gcvWords()[0].entry.id'),'gcv-0501');assert.equal(run('gcvWords().at(-1).entry.id'),'gcv-1000');assert.equal(run("gcvState.progress['gcv-0027'].status"),'known');
assert(run('renderGCV()').includes('href="#grundwortschatz/501-1000"'),'Manual block link must exist independently of progress');
run("gcvUpdateStatus('gcv-0501','known');gcvOpenBlock('1-500')");assert.equal(run("gcvState.progress['gcv-0501'].status"),'known');assert.equal(run('gcvWords().length'),500);
run("state.query='';gcvState.limit=300;gcvState.range='new'");
assert.equal(run('gcvWords().length'),200);assert.equal(run('gcvWords()[0].entry.learning_order'),101);assert.equal(run('gcvWords().at(-1).entry.learning_order'),300);
run('gcvState.limit=500');assert.equal(run('gcvWords().length'),200);assert.equal(run('gcvWords()[0].entry.learning_order'),301);
run('gcvState.limit=100');assert.equal(run('gcvWords().length'),100);assert.equal(run('gcvStart()'),1);
run("state.query='';gcvState.limit=500;gcvState.range='all';gcvState.view='cards'");
const strip=s=>s.replace(/<[^>]*>/g,' ').replace(/&[^;]+;/g,' ');
for(const lang of ['uk','en','de','ru']){
 c.I18N.setLanguage(lang);
 run("gcvOpenBlock('501-1000');gcvState.pageSize=90");
 for(let page=0;page<6;page++){run('gcvState.page='+page);const html=run('renderGCV()');if(['en','de'].includes(lang))assert(!/[А-Яа-яІіЇїЄєҐґ]/.test(strip(html)),'B1 translation '+lang);if(lang==='ru')assert(!/[іІїЇєЄґҐ]/.test(strip(html)),'B1 Russian');assert.equal((html.match(/data-gcv-id=/g)||[]).length,Math.min(90,500-page*90));}
 run("gcvOpenBlock('1-500')");
 for(const paper of ['A4','A5']){
  run('state.paper='+JSON.stringify(paper));
  for(const size of [30,60,90])for(let page=0;page<Math.ceil(500/size);page++){
   run('gcvState.pageSize='+size+';gcvState.page='+page);const html=run('renderGCV()');const count=Math.min(size,500-page*size);assert.equal((html.match(/data-gcv-id=/g)||[]).length,count);
   assert.equal((html.match(/data-gcv-print-id=/g)||[]).length,count,'Default print scope must match current page');
   if(['en','de'].includes(lang))assert(!/[А-Яа-яІіЇїЄєҐґ]/.test(strip(html)),'Untranslated '+lang+' '+page);
   if(lang==='ru')assert(!/[іІїЇєЄґҐ]/.test(strip(html)),'Ukrainian in Russian '+page);
  }
 }
 run("gcvState.view='reference';gcvState.page=0");for(let page=0;page<10;page++){run('gcvState.page='+page);const html=run('renderGCV()');if(['en','de'].includes(lang))assert(!/[А-Яа-яІіЇїЄєҐґ]/.test(strip(html)),'Reference '+lang);}
 run("gcvState.view='practice';gcvState.index=0;gcvState.revealed=true");
 for(const mode of ['de-uk','uk-de','sentence','explain']){run('gcvState.mode='+JSON.stringify(mode));const html=run('renderGCV()');assert(html.includes('gcv-answer')&&html.includes('gcv-answer\"'),'Exercise '+mode);}
 run("gcvState.view='cards'");
}
run("gcvState.range='new';gcvState.limit=500;gcvState.pageSize=60;gcvState.page=0;gcvState.printScope='filtered'");
assert.equal((run('renderGCV()').match(/data-gcv-print-id=/g)||[]).length,200);
run("gcvState.onlySelected=true;gcvState.selected.add('gcv-0330')");assert.equal((run('renderGCV()').match(/data-gcv-print-id=/g)||[]).length,1);
const printOnly=run('gcvPrintList(gcvWords())');assert(!/<(?:button|select|input|h[1-6])\b|word-meta|gcv-legacy|gcv-example/.test(printOnly),'Printed list contains only words and meanings');assert(printOnly.includes('das Haus'));
// Print packing fills each physical column without dropping, duplicating or clipping rows.
const packed=run('gcvPack([1,2,3,4,5,6],[12,18,16,14,20,10],{columns:2,height:10})');
assert.deepEqual(JSON.parse(JSON.stringify(packed.flat(2))),[1,2,3,4,5,6]);
for(const sheet of packed)for(const column of sheet)assert(column.reduce((n,id)=>n+[12,18,16,14,20,10][id-1],0)<=10*96/25.4-1);
assert.throws(()=>run('gcvPack([1],[2000])'),/Invalid print row height/);
assert.equal(run('gcvPack([],[]).length'),0);
run("gcvState.pageSize='sheet';gcvState.range='all';gcvState.limit=500;gcvState.page=0;gcvState.onlySelected=false;gcvState.printScope='page'");
const autoPages=run('gcvScreenPages(gcvWords())');assert.equal(autoPages.flat().length,500);assert.equal(new Set(autoPages.flat().map(x=>x.entry.id)).size,500);
for(let i=0;i<autoPages.length;i++){run('gcvState.page='+i);const html=run('renderGCV()');assert.equal((html.match(/data-gcv-id=/g)||[]).length,autoPages[i].length);assert.equal((html.match(/data-print-page=/g)||[]).length,1);}
run("gcvState.pageSize=60;gcvState.range='new'");
run("gcvState.onlySelected=false;saveGCV()");
// Rehydration, corrupted/blocked storage, and storage writes never alter legacy progress.
for(const value of [storage.get('fundament-gcv-v1'),'null','[]','broken']){
 const fixture={GCV_DATA:c.GCV_DATA,localStorage:{getItem:()=>value,setItem(){}}};fixture.window=fixture;vm.createContext(fixture);vm.runInContext(read('gcv-ui.js'),fixture);assert(vm.runInContext('gcvState.selected instanceof Set',fixture));if(value===storage.get('fundament-gcv-v1')){assert.equal(vm.runInContext("gcvState.progress['gcv-0027'].status",fixture),'known');assert.equal(vm.runInContext('gcvState.pageSize',fixture),60);assert.equal(vm.runInContext('gcvState.range',fixture),'new');}else assert.equal(vm.runInContext('gcvState.pageSize',fixture),'sheet');
}
const blocked={GCV_DATA:c.GCV_DATA,localStorage:{getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}}};blocked.window=blocked;vm.createContext(blocked);vm.runInContext(read('gcv-ui.js'),blocked);vm.runInContext('saveGCV()',blocked);
// Existing routes plus the new route resolve without changing the old selected words.
run("render=()=>{};window.scrollTo=()=>{};document={querySelector:()=>({value:'',setAttribute(){},removeAttribute(){}})}");
vm.runInContext(app.slice(app.indexOf('function route(){'),app.indexOf("$('#search').addEventListener")),c);
for(const id of [...c.FUNDAMENT.modules.map(m=>m.id),...c.SHEET_LIBRARY.sheets.map(s=>'sheet/'+s.id)]){c.location.hash='#'+id;run('route()');assert.equal(run('state.module'),id.startsWith('sheet/')?'ready':id);}
for(const [route,first] of [['501-1000',501],['1-500',1]]){c.location.hash='#grundwortschatz/'+route;run('route()');assert.equal(run('state.module'),'grundwortschatz');assert.equal(run('gcvWords()[0].entry.learning_order'),first);}
// Fresh storage and a direct URL can open the next block without completing or marking the base.
run("gcvState.progress={};gcvOpenBlock('501-1000')");assert.equal(run('Object.keys(gcvState.progress).length'),0);assert.equal(run('gcvWords().length'),500);
const near=seed.entries.flatMap(e=>c.FUNDAMENT.words.filter(w=>c.GCV.normalise(w[0])===c.GCV.normalise(e.lemma)&&!fresh.byExternalId.get(e.id).legacy.includes(w)).map(w=>({id:e.id,lemma:e.lemma,pos:e.pos,legacyWord:w[0],legacyPos:w[8],reason:'Different part of speech; retained separately'})));
if(process.argv.includes('--report')){
 fs.writeFileSync(path.join(__dirname,'gcv-import-report.json'),JSON.stringify({seedEntries:500,legacyEntries:240,canonicalEntries:fresh.records.length,merged:fresh.report.merged,newIds:fresh.report.added,ambiguous:fresh.report.ambiguous,legacyDuplicates:fresh.report.legacyDuplicates,nearMatchesKeptSeparate:near},null,2)+'\n');
 fs.writeFileSync(path.join(__dirname,'gcv-extension-report.json'),JSON.stringify({totalGcvEntries:1000,extensionEntries:500,legacyEntries:240,canonicalEntries:fullImport.records.length,merged:fullImport.report.merged.filter(m=>Number(m.id.slice(4))>500),newIds:fullImport.report.added.filter(id=>Number(id.slice(4))>500),ambiguous:fullImport.report.ambiguous,aliases:b1.filter(e=>e.legacy_aliases).map(e=>({id:e.id,lemma:e.lemma,aliases:e.legacy_aliases}))},null,2)+'\n');
}
console.log(`Passed GCV: 1000 unique entries; original 500 preserved; two manually accessible blocks; 4 languages and practice modes; print layouts, translated search, direct routes, empty-history access and progress preservation.`);
