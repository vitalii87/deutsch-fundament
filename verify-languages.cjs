/* Run with Node.js. No browser, network or dependencies required. */
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const c={URL,location:{href:'https://example.com/?lang=en'},localStorage:{getItem:()=>null,setItem:()=>{}},history:{replaceState:()=>{}}};
c.window=c;
vm.createContext(c);
for(const name of ['data.js','vocabulary.js','grammar.js','sheets.js','more-sheets.js','extra-sheets.js','locales.js','russian.js','gcv-data.js','gcv-model.js','gcv-translations.js','gcv-practice-translations.js','gcv-locales.js','dtz-sheets.js','dtz.js','dtz-practice.js','trainer-data.js','trainer-model.js','gender-sheet.js','languages.js','gcv-ui.js','dtz-ui.js','trainer-ui.js','word-search.js','library.js'])vm.runInContext(read(name),c);
const app=read('app.js');vm.runInContext(app.slice(0,app.indexOf('const renderers=')),c);
const check=(code)=>vm.runInContext(code,c);
assert(check("tagged('{die Wohnung|f}')").includes('class="f"'));
assert(!check("tagged('{die Wohnung|f}')").includes('data-case'),'Gender clues must not invent a grammatical case');
assert(check("tagged('{die Wohnung|Nom|f}')").includes('data-case="Nominativ"'),'Existing case markup must still work');
for(const lang of ['en','de']){
  c.I18N.setLanguage(lang);
  for(const [source,values] of Object.entries(c.FUNDAMENT_LOCALES)){
    assert(values.every(v=>typeof v==='string'&&v.trim()),source);
    assert(!/[А-Яа-яІіЇїЄєҐґ]/.test(c.I18N.t(source)),source);
  }
  assert.equal(check("I18N.t(D.words.find(w=>w[0]==='Mutter')[3])"),lang==='en'?'mother':'Mutter');
  assert.equal(c.I18N.t('мати'),lang==='en'?'to have':'haben');
  check("state.levelFilter='all';state.query='';state.wordKind='Усе';state.filter='Усе'");
  assert.equal(check('visibleWords().length'),240);
  assert(!/[А-Яа-яІіЇїЄєҐґ]/.test(c.I18N.t(check('renderDictionary()').replace(/<[^>]*>/g,' '))));
  check("state.query="+JSON.stringify(lang==='en'?'responsibility':'Verantwortung'));
  assert(check("visibleWords().some(w=>w[0]==='Verantwortung')"));
  for(const sheet of c.SHEET_LIBRARY.sheets){
    check('state.sheetId='+JSON.stringify(sheet.id));
    assert(!/[А-Яа-яІіЇїЄєҐґ]/.test(c.I18N.t(check('renderReadySheet()').replace(/<[^>]*>/g,' '))),sheet.id+' '+lang);
  }
}
// All levels is the default even when legacy settings contained a lower level.
check("state.query='';state.filter='Усе'");
for(const level of ['all',...c.SHEET_LIBRARY.levels]){
 check('state.levelFilter='+JSON.stringify(level));
 assert.equal(check('availableSheets().length'),level==='all'?c.SHEET_LIBRARY.sheets.length:c.SHEET_LIBRARY.sheets.filter(s=>s.level===level).length);
 assert.equal(check('visibleWords().length'),level==='all'?240:c.FUNDAMENT.words.filter(w=>w[7]===level).length);
 assert(check("availableSheets().every(s=>state.levelFilter==='all'||s.level===state.levelFilter)"));
}
// Russian is a complete parallel catalogue; German examples stay German.
c.I18N.setLanguage('ru');
for(const source of Object.keys(c.FUNDAMENT_LOCALES)){
 assert(Object.hasOwn(c.FUNDAMENT_RUSSIAN,source),'Missing Russian: '+source);
 assert(c.FUNDAMENT_RUSSIAN[source].trim(),'Empty Russian: '+source);
 assert(!/[іІїЇєЄґҐ]/.test(c.I18N.t(source)),'Ukrainian residue: '+source);
}
assert.equal(c.I18N.t('Мій рівень'),'Мой уровень');
assert.equal(c.I18N.t('мати'),'иметь');
assert.equal(check("I18N.t(D.words.find(w=>w[0]==='Mutter')[3])"),'мама; мать');
check("state.levelFilter='all';state.filter='Усе';state.wordKind='Усе';state.query='ответственность'");
assert(check("visibleWords().some(w=>w[0]==='Verantwortung')"),'Russian vocabulary search');
check("state.query=''");
for(const sheet of c.SHEET_LIBRARY.sheets){
 check('state.sheetId='+JSON.stringify(sheet.id));
 assert(!/[іІїЇєЄґҐ]/.test(c.I18N.t(check('renderReadySheet()').replace(/<[^>]*>/g,' '))),sheet.id+' RU');
}
assert.equal(c.I18N.t('der gute Mann'),'der gute Mann');
c.I18N.setLanguage('uk');assert.equal(c.I18N.t('Мій рівень'),'Мій рівень');
// Language changes must be reversible, including static text and accessibility labels.
const element={attrs:{'aria-label':'Закрити пояснення'},closest:()=>null,hasAttribute(k){return k in this.attrs},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v}};
const node={textContent:' Мій рівень ',parentElement:element};
const root={querySelectorAll:selector=>selector==='.translation'?[]:[element]};
c.NodeFilter={SHOW_TEXT:4};c.document={body:root,documentElement:{},querySelector:()=>null,createTreeWalker:()=>{let done=false;return{nextNode:()=>done?null:(done=true,node)}}};
for(const [lang,label,title] of [['en',' My level ','Close explanation'],['de',' Mein Niveau ','Erklärung schließen'],['ru',' Мой уровень ','Закрыть объяснение'],['uk',' Мій рівень ','Закрити пояснення']]){
  c.I18N.setLanguage(lang);c.I18N.apply();assert.equal(node.textContent,label);assert.equal(element.attrs['aria-label'],title);assert.equal(c.document.documentElement.lang,lang);
}
// Direct language links still work if localStorage is blocked.
const blocked={URL,location:{href:'https://example.com/?lang=de'},localStorage:{getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}},FUNDAMENT_LOCALES:c.FUNDAMENT_LOCALES};blocked.window=blocked;vm.createContext(blocked);vm.runInContext(read('languages.js'),blocked);assert.equal(blocked.I18N.lang,'de');
const ids=new Set();for(const s of c.SHEET_LIBRARY.sheets){assert(!ids.has(s.id),'Duplicate '+s.id);ids.add(s.id);assert.equal(s.parts.length,2,s.id+' parts');for(const p of s.parts){assert(p.head.length>0&&p.rows.length>0,s.id);for(const row of p.rows)assert.equal(row.length,p.head.length,s.id+' columns');}}for(const s of c.SHEET_LIBRARY.sheets)if(s.requires)assert(ids.has(s.requires),s.id+' missing prerequisite '+s.requires);
console.log('Passed: 4 languages; '+c.SHEET_LIBRARY.sheets.length+' sheets with English, German and Russian coverage; 240 words; valid links and tables; translated search; reversible UI and accessibility text; blocked storage.');
