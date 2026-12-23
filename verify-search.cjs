/* Predictive search, cross-block navigation and preservation of study state. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),storage=new Map();
const input={value:'',setAttribute(){},removeAttribute(){}};
const c={URL,Date,location:{href:'https://example.com/?lang=uk#grundwortschatz/1-500'},history:{replaceState(a,b,url){c.location.href=String(url);}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},document:{querySelector:s=>s==='#search'?input:null}};c.window=c;vm.createContext(c);
for(const f of ['data.js','vocabulary.js','grammar.js','sheets.js','more-sheets.js','extra-sheets.js','locales.js','russian.js','gcv-data.js','gcv-model.js','gcv-translations.js','gcv-practice-translations.js','gcv-locales.js','dtz-sheets.js','dtz.js','dtz-practice.js','trainer-data.js','trainer-model.js','gender-sheet.js','languages.js','gcv-ui.js','dtz-ui.js','trainer-ui.js','word-search.js','library.js'])vm.runInContext(read(f),c,{filename:f});
const app=read('app.js'),run=s=>vm.runInContext(s,c);run(app.slice(0,app.indexOf('const renderers=')));run('function render(){};function scrollWordList(){}');
for(const [a,b] of [['groß','gross'],['schön','schoen'],['für','fuer'],['Äpfel','Aepfel']])assert.equal(run('wordSearchFold('+JSON.stringify(a)+')'),run('wordSearchFold('+JSON.stringify(b)+')'));
for(const module of ['dictionary','grundwortschatz'])for(const q of ['Wasser','water','вода'])assert(run(`wordSearchSuggest('${module}',${JSON.stringify(q)}).items.some(w=>w.lemma==='Wasser')`));
for(const lang of ['uk','en','de','ru']){c.I18N.setLanguage(lang);assert(run("wordSearchSuggest('grundwortschatz','water').items.some(w=>w.lemma==='Wasser'&&w.gloss)"));}
assert(run("wordSearchSuggest('dictionary','waser').approximate"));assert(run("wordSearchSuggest('dictionary','waser').items.some(w=>w.lemma==='Wasser')"));
assert.equal(run("wordSearchDistance('gehne','gehen')"),1);
assert.equal(run("wordSearchSuggest('grundwortschatz','zzzzzzzzzzzzzzzz').items.length"),0);
assert(run("wordSearchSuggest('grundwortschatz','a').items.length<=5"));
run("state.module='grundwortschatz';gcvOpenBlock('1-500');gcvState.selected.add('gcv-0027');gcvUpdateStatus('gcv-0027','known');gcvState.drafts.note='preserved';saveGCV()");
const before=run('JSON.stringify({progress:gcvState.progress,selected:[...gcvState.selected],drafts:gcvState.drafts})');
run("gcvState.pos='verb';gcvState.status='new';gcvState.onlySelected=true;pickWordSuggestion('gcv-0501')");
assert.equal(run('gcvState.limit'),1000);assert.equal(run('gcvWords().length'),1);assert.equal(run('gcvWords()[0].entry.id'),'gcv-0501');assert(c.location.href.endsWith('#grundwortschatz/501-1000'));
assert.equal(run('JSON.stringify({progress:gcvState.progress,selected:[...gcvState.selected],drafts:gcvState.drafts})'),before);
run("state.module='dictionary';state.levelFilter='C1';state.onlySelected=true;pickWordSuggestion('legacy-22')");assert.equal(run('visibleWords().length'),1);assert.equal(run('visibleWords()[0][0]'),'Wasser');
assert.equal(run('JSON.stringify({progress:gcvState.progress,selected:[...gcvState.selected],drafts:gcvState.drafts})'),before);
console.log('Passed predictive search: four languages, translations, umlaut aliases, typo suggestions, cross-block selection and unchanged progress/selected words/drafts.');

