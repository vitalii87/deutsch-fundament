/* Loaded before app.js; functions run after the existing app state has been initialised. */
const gcvPos={noun:'Іменник',verb:'Дієслово',adjective:'Прикметник',adverb:'Прислівник',pronoun:'Займенник',determiner:'Детермінатив',connector:'Сполучник',preposition:'Прийменник',number:'Числівник'};
const gcvStorageKey='fundament-gcv-v1';
const gcvDownloadUrl='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(GCV_DATA,null,2));
let gcvSaved={};
try {const value=JSON.parse(localStorage.getItem(gcvStorageKey)||'{}');if(value&&typeof value==='object'&&!Array.isArray(value))gcvSaved=value;}catch{}
const gcvLimits=GCV_DATA.tiers.map(t=>t.cumulative_count);
const gcvState={...gcvSaved,limit:gcvLimits.includes(gcvSaved.limit)?gcvSaved.limit:gcvLimits[0],pos:'all',category:'all',status:'all',view:'cards',page:0,onlySelected:false,mode:'de-uk',index:0,revealed:false,
 range:gcvSaved.range==='new'?'new':'all',pageSize:gcvSaved.printLayoutVersion===1&&[30,60,90].includes(gcvSaved.pageSize)?gcvSaved.pageSize:'sheet',printLayoutVersion:1,printPreview:false,printScope:gcvSaved.printScope==='filtered'?'filtered':'page',
 selected:new Set(Array.isArray(gcvSaved.selected)?gcvSaved.selected.filter(x=>typeof x==='string'):[]),
 progress:gcvSaved.progress&&typeof gcvSaved.progress==='object'&&!Array.isArray(gcvSaved.progress)?gcvSaved.progress:{},
 drafts:gcvSaved.drafts&&typeof gcvSaved.drafts==='object'&&!Array.isArray(gcvSaved.drafts)?gcvSaved.drafts:{}};
function saveGCV(){try{localStorage.setItem(gcvStorageKey,JSON.stringify({...gcvState,selected:[...gcvState.selected]}));}catch{}}
function gcvText(key){return esc(I18N.t(key));}
function gcvUK(value,cls='translation'){return `<span class="${cls}" lang="uk" data-i18n-skip>${esc(value)}</span>`;}
function gcvTarget(){return ['uk','en','ru'].includes(gcvState.translationLanguage)?gcvState.translationLanguage:['en','ru'].includes(I18N.lang)?I18N.lang:'uk';}
function gcvGloss(entry,language=I18N.lang){return language==='uk'?(entry.translation_uk||entry.uk):language==='de'?(entry.display_de||entry.de||entry.definition_de):GCV_TRANSLATIONS[entry.id][language];}
function gcvTranslated(entry){return `<span class="translation" lang="${I18N.lang}">${esc(gcvGloss(entry))}</span>`;}
function gcvOptions(items,current){return items.map(([value,label])=>`<option value="${esc(value)}" ${String(current)===String(value)?'selected':''}>${gcvText(label)}</option>`).join('');}
function gcvBlock(){return GCV_DATA.blocks.find(b=>gcvState.limit>=b.start&&gcvState.limit<=b.end)||GCV_DATA.blocks[0];}
function gcvOpenBlock(route){const block=GCV_DATA.blocks.find(b=>b.route===route);if(!block)return false;Object.assign(gcvState,{limit:block.end,range:'all',pos:'all',category:'all',status:'all',view:'cards',onlySelected:false,page:0,index:0,revealed:false,printPreview:false});saveGCV();return true;}
function gcvStart(){return Math.max(gcvBlock().start,gcvState.range==='new'?(gcvLimits.filter(n=>n<gcvState.limit).at(-1)||0)+1:1);}
function gcvWords(){return GCV.visible({...gcvState,query:state.query}).filter(({entry:e})=>e.learning_order>=gcvStart()&&(!gcvState.onlySelected||gcvState.selected.has(e.id))&&(gcvState.status==='all'||(gcvState.progress[e.id]?.status||'new')===gcvState.status));}
function gcvPage(words=gcvWords()){const pages=gcvScreenPages(words);gcvState.page=Math.max(0,Math.min(gcvState.page,pages.length-1));return pages[gcvState.page];}
function gcvPrintItem({record:r,entry:e}){const values=I18N.lang==='uk'?r.translations.uk:[gcvGloss(e),...(['en','ru'].includes(I18N.lang)?r.legacy.map(w=>I18N.t(w[3])):[])];const meaning=[...new Set(values)].filter(s=>s!==e.display_de).join('; ');return `<li data-gcv-print-id="${e.id}"><span class="${e.number==='plural_only_in_this_entry'?'p':genders[e.article]||''}" lang="de">${esc(e.display_de)}</span>${meaning?`<span class="translation gcv-print-gloss" lang="${I18N.lang}"> — ${esc(meaning)}</span>`:''}</li>`;}
function gcvPrintList(words){return `<ul class="gcv-print-list">${words.map(gcvPrintItem).join('')}</ul>`;}
function gcvPrintMetrics(paper=state.paper){return paper==='A5'?{columns:1,width:130,height:190,gap:0}:{columns:2,width:186,height:270,gap:8};}
// Pack measured rows, never cut a word or assume a fixed number fits every language.
function gcvPack(words,heights,metrics=gcvPrintMetrics()){
  if(words.length!==heights.length)throw Error('Missing print measurements');
  const capacity=metrics.height*96/25.4-1,sheets=[];
  let columns=Array.from({length:metrics.columns},()=>[]),column=0,used=0;
  words.forEach((word,index)=>{const height=heights[index];if(!Number.isFinite(height)||height<=0||height>capacity)throw Error('Invalid print row height');if(used+height>capacity&&columns[column].length){column++;used=0;if(column===metrics.columns){sheets.push(columns);columns=Array.from({length:metrics.columns},()=>[]);column=0;}}columns[column].push(word);used+=height;});
  if(columns.some(c=>c.length))sheets.push(columns);
  return sheets;
}
const gcvMeasurementCache=new Map();
function gcvPrintLayout(words){
  if(!words.length)return [];
  const metrics=gcvPrintMetrics(),html=gcvPrintList(words),key=JSON.stringify([state.paper,state.translations,I18N.lang,html]);
  if(gcvMeasurementCache.has(key))return gcvMeasurementCache.get(key);
  let heights;
  if(typeof document!=='undefined'&&document.createElement&&document.body){
    const probe=document.createElement('div');probe.className='gcv-print-layout gcv-print-measure'+(!state.translations?' gcv-hide-translations':'');probe.style.width=((metrics.width-metrics.gap*(metrics.columns-1))/metrics.columns)+'mm';probe.setAttribute('aria-hidden','true');probe.innerHTML=html;document.body.append(probe);
    try{heights=[...probe.querySelectorAll('li')].map(el=>el.getBoundingClientRect().height);}finally{probe.remove();}
  }else{
    // Non-DOM renderer checks use conservative estimates; browser QA checks real geometry.
    heights=words.map(w=>Math.max(1,Math.ceil((w.entry.display_de.length+(state.translations?gcvGloss(w.entry).length+3:0))/(metrics.columns===2?43:62)))*17.1+4.54);
  }
  const layout=gcvPack(words,heights,metrics);if(gcvMeasurementCache.size>=20)gcvMeasurementCache.delete(gcvMeasurementCache.keys().next().value);gcvMeasurementCache.set(key,layout);return layout;
}
function gcvScreenPages(words){if(gcvState.pageSize==='sheet')return gcvPrintLayout(words).map(columns=>columns.flat()).concat(words.length?[]:[[]]);const pages=[];for(let i=0;i<words.length;i+=gcvState.pageSize)pages.push(words.slice(i,i+gcvState.pageSize));return pages.length?pages:[[]];}
function gcvPrintDocument(layout){const m=gcvPrintMetrics();return `<div class="gcv-print-layout${!state.translations?' gcv-hide-translations':''}" style="--gcv-print-width:${m.width}mm;--gcv-print-height:${m.height}mm;--gcv-print-columns:${m.columns};--gcv-print-gap:${m.gap}mm">${layout.map((columns,i)=>`<article class="gcv-print-page" data-print-page="${i+1}" aria-label="${state.paper} · ${i+1} / ${layout.length}">${columns.map(column=>`<div class="gcv-print-column">${gcvPrintList(column)}</div>`).join('')}</article>`).join('')}</div>`;}
function gcvStatus(id){return gcvState.progress[id]?.status||'new';}
function gcvPager(page,pages){return `<div class="word-pagination no-print"><button class="button" data-gcv-page="-1" ${page===0?'disabled':''}>${gcvText('Назад')}</button><span role="status">${page+1} / ${pages}</span><button class="button" data-gcv-page="1" ${page>=pages-1?'disabled':''}>${gcvText('Далі')}</button></div>`;}
function gcvMeanings(record,entry){
  let html=gcvTranslated(entry);
  const other=record.translations.uk.filter(s=>s!==entry.translation_uk);
  if(other.length&&I18N.lang==='uk')html+=`<small class="gcv-uk-label">${gcvText('Інші значення UK')}</small>${gcvUK(other.join('; '))}`;
  if(['en','ru'].includes(I18N.lang)&&record.legacy.length){const value=I18N.t(record.legacy[0][3]);if(value!==gcvGloss(entry))html+=`<span class="translation" lang="${I18N.lang}">${esc(value)}</span>`;}
  return html;
}
function gcvWordRows(words){return words.map(({record:r,entry:e})=>{
  const w=r.legacy[0],forms=w?(e.pos==='noun'?(w[2]==='—'?'—':'die '+w[2]):w[9]||'—'):'—',usage=w?.[5]||e.usage_de;
  const status=gcvStatus(e.id);
  return `<tr data-gcv-id="${e.id}" class="word-row ${gcvState.selected.has(e.id)?'is-selected':''}"><td class="selection-column"><input type="checkbox" data-gcv-select="${e.id}" aria-label="${gcvText('Обрати')} ${esc(e.display_de)}" ${gcvState.selected.has(e.id)?'checked':''}></td><td><strong class="${e.number==='plural_only_in_this_entry'?'p':genders[e.article]||''}" lang="de">${esc(e.display_de)}</strong>${gcvMeanings(r,e)}<span class="word-meta">${e.id} · ${gcvText(gcvPos[e.pos])}${e.cefr?' · '+gcvText('B1 · орієнтовно'):''}${e.number==='plural_only_in_this_entry'?' · '+gcvText('Лише множина'):''}</span>${e.variants_de?`<span class="word-meta" lang="de">${esc(e.variants_de.join(' · '))}</span>`:''}${w?`<span class="gcv-legacy">${gcvText('Наявний словник')}${w[0]!==e.lemma?' · '+esc(w[0]):''}</span>`:''}</td><td class="${forms==='—'&&!usage?'gcv-no-forms':''}"><span class="${e.pos==='noun'&&forms!=='—'?'p':''}" lang="de">${esc(forms)}</span>${usage?`<span class="optional-examples gcv-example" lang="de">${esc(usage)}</span>`:''}</td><td class="no-print"><select data-gcv-status="${e.id}" aria-label="${gcvText('Стан навчання')} · ${esc(e.display_de)}">${gcvOptions([['new','Не почато'],['learning','Ще вчу'],['known','Вивчено']],status)}</select><button class="button gcv-train" data-gcv-train="${e.id}">${gcvText('Тренувати слово')}</button></td></tr>`;
}).join('');}
function gcvExercise(words){
  const mode=gcvState.mode, list=mode==='sentence'?GCV_DATA.patterns:mode==='explain'?GCV_DATA.examples:words;
  if(!list.length)return `<p>${gcvText('Для цієї вправи немає слів за фільтрами.')}</p>`;
  gcvState.index=Math.max(0,Math.min(gcvState.index,list.length-1));
  const item=list[gcvState.index], e=item.entry;
  const id=e?.id||item.id, draftKey=mode+':'+gcvTarget()+':'+id;
  const target=gcvTarget();
  const prompt=mode==='de-uk'?e.display_de:mode==='uk-de'?gcvGloss(e,target):mode==='sentence'?gcvGloss(item,target):item.target_de;
  const answer=mode==='de-uk'?(target==='uk'?item.record.translations.uk.join('; '):gcvGloss(e,target)):mode==='uk-de'?e.display_de:mode==='sentence'?item.example_de:item.definition_de;
  const instruction=mode==='sentence'?'Віднови речення з опорних слів.':mode==='explain'?'Опиши предмет або поняття простими німецькими словами.':'Запиши переклад. Перевір себе за зразком.';
  const bank=mode==='sentence'?`<p class="gcv-bank" lang="de">${esc(item.example_de.split(/\s+/).reverse().join(' · '))}</p>`:'';
  return `<section class="gcv-exercise"><div class="gcv-exercise-heading"><strong>${mode==='sentence'?gcvText('Шаблон'):mode==='explain'?gcvText('Демонстраційне визначення'):esc(id)}</strong><span>${gcvState.index+1} / ${list.length}</span></div><p>${gcvText(instruction)}</p><p class="gcv-prompt" lang="${mode==='uk-de'||mode==='sentence'?target:'de'}">${esc(prompt)}</p>${bank}<label for="gcv-answer">${gcvText('Твоя відповідь')}</label><textarea id="gcv-answer" data-draft-key="${draftKey}" rows="3" lang="${mode==='de-uk'?target:'de'}">${esc(gcvState.drafts[draftKey]||'')}</textarea><button class="button primary no-print" id="gcv-reveal">${gcvText('Показати зразок')}</button>${gcvState.revealed?`<div class="gcv-answer"><p lang="${mode==='de-uk'?target:'de'}">${esc(answer)}</p>${mode==='explain'?gcvTranslated(item):''}<p>${gcvText('Порівняй самостійно: можливі інші правильні відповіді.')}</p>${e?`<button class="button" data-gcv-rate="learning" data-id="${id}">${gcvText('Повторити')}</button> <button class="button" data-gcv-rate="known" data-id="${id}">${gcvText('Знаю')}</button>`:''}</div>`:''}<div class="word-pagination no-print"><button class="button" data-gcv-next="-1" ${gcvState.index===0?'disabled':''}>${gcvText('Назад')}</button><button class="button" data-gcv-next="1" ${gcvState.index>=list.length-1?'disabled':''}>${gcvText('Далі')}</button></div><p class="note">${gcvText('Оцінка запам’ятовування — власна; програма не перевіряє вільний текст автоматично.')}</p></section>`;
}
function gcvReference(){
  const items=[...GCV_DATA.patterns.map(p=>({...p,uk:p.uk,example:p.example_de})),...GCV_DATA.examples.map(p=>({...p,de:p.target_de,uk:p.translation_uk,example:p.definition_de}))].filter(p=>!state.query||GCV.searchKey([p.de,p.uk,p.example,gcvGloss(p)].join(' ')).includes(GCV.searchKey(state.query)));
  const size=state.paper==='A5'?3:5,pages=Math.max(1,Math.ceil(items.length/size));gcvState.page=Math.min(gcvState.page,pages-1);
  return `<p class="note">${gcvText('20 шаблонів і 10 демонстраційних визначень. Це спрощені приклади; замкненість словника не перевірена.')}</p>${gcvPager(gcvState.page,pages)}<div class="gcv-reference">${items.slice(gcvState.page*size,(gcvState.page+1)*size).map(p=>`<section><h3 lang="de">${esc(p.de)}</h3>${gcvTranslated(p)}<p lang="de">${esc(p.example)}</p><small>${p.id}</small></section>`).join('')}</div>`;
}
function renderGCV(){
  const t=gcvText,words=gcvWords(),screenPages=gcvScreenPages(words),pages=screenPages.length;
  gcvState.page=Math.max(0,Math.min(gcvState.page,pages-1));
  const page=screenPages[gcvState.page],printWords=gcvState.printScope==='filtered'?words:gcvState.view==='cards'?page:screenPages[0],printLayout=gcvPrintLayout(printWords);
  const block=gcvBlock(),core=GCV.visible({limit:gcvState.limit}).filter(x=>x.entry.learning_order>=block.start),known=core.filter(x=>gcvStatus(x.entry.id)==='known').length;
  const categories=[...new Set(GCV_DATA.entries.filter(e=>e.learning_order>=gcvStart()&&e.learning_order<=gcvState.limit).map(e=>e.category_uk))];
  const stages=`<div class="gcv-stages no-print" aria-label="${t('Навчальні блоки')}"><a class="button ${block.id==='base'?'primary':''}" href="#grundwortschatz/1-500" data-gcv-block="1-500" ${block.id==='base'?'aria-current="step"':''}>${t('База: 1–500')}</a><a class="button ${block.id==='b1'?'primary':''}" href="#grundwortschatz/501-1000" data-gcv-block="501-1000" ${block.id==='b1'?'aria-current="step"':''}>${t('Далі: 501–1000 · B1')}</a><p>${t('До наступного блоку можна перейти будь-коли, навіть без збереженої історії.')}</p>${block.cefr?`<p>${t('B1 — орієнтир складності авторської добірки, а не підтвердження рівня чи повний екзаменаційний словник.')}</p>`:''}</div>`;
  const control=(label,id,options)=>`<label>${t(label)}<select id="${id}">${options}</select></label>`;
  const toolbar='<div class="gcv-controls no-print">'+
    control('Ядро словника','gcv-limit',gcvLimits.map(n=>`<option value="${n}" ${n===gcvState.limit?'selected':''}>GCV-${n}</option>`).join(''))+
    control('Обсяг перегляду','gcv-range',gcvOptions([['all',block.id==='b1'?'Увесь блок':'Усе ядро'],['new','Лише нові слова']],gcvState.range))+
    control('Слів на сторінці','gcv-page-size',gcvOptions([['sheet','Аркуш — авто'],...[30,60,90].map(n=>[n,String(n)])],gcvState.pageSize))+
    control('Частина мови','gcv-pos',gcvOptions([['all','Усі частини мови'],...Object.entries(gcvPos)],gcvState.pos))+
    control('Тема','gcv-category',gcvOptions([['all','Усі теми'],...categories.map(c=>[c,c])],gcvState.category))+
    control('Стан навчання','gcv-status',gcvOptions([['all','Усі стани'],['new','Не почато'],['learning','Ще вчу'],['known','Вивчено']],gcvState.status))+'</div>';
  const printScope=control('Друкувати слова','gcv-print-scope',gcvOptions([['page','Поточна сторінка'],['filtered','Усі за фільтрами']],gcvState.printScope));
  const tabs=`<div class="filters no-print" role="group" aria-label="GCV"><button class="chip ${gcvState.view==='cards'?'active':''}" data-gcv-view="cards" aria-pressed="${gcvState.view==='cards'}">${t('Картки')}</button><button class="chip ${gcvState.view==='practice'?'active':''}" data-gcv-view="practice" aria-pressed="${gcvState.view==='practice'}">${t('Практика')}</button><button class="chip ${gcvState.view==='reference'?'active':''}" data-gcv-view="reference" aria-pressed="${gcvState.view==='reference'}">${t('Шаблони й пояснення')}</button></div>`;
  let body;
  if(gcvState.view==='practice')body=`<div class="gcv-mode no-print"><label for="gcv-translation-language">${t('Мова перекладу')}</label><select id="gcv-translation-language">${gcvOptions([['auto','Автоматично'],['uk','Українська'],['en','English'],['ru','Русский']],gcvState.translationLanguage||'auto')}</select><label for="gcv-mode">${t('Режим вправи')}</label><select id="gcv-mode">${gcvOptions([['de-uk','DE → '+gcvTarget().toUpperCase()],['uk-de',gcvTarget().toUpperCase()+' → DE'],['sentence','Відтворення речення'],['explain','Поясни слово']],gcvState.mode)}</select></div>`+gcvExercise(words);
  else if(gcvState.view==='reference')body=gcvReference();
  else body=`${gcvPager(gcvState.page,pages)}<p class="gcv-page-label">GCV-${gcvState.limit} · ${t('Поточний аркуш')} ${gcvState.page+1} / ${pages} · ${words.length}</p>${words.length?`<div class="table-wrap"><table class="gcv-table"><thead><tr><th class="selection-column"></th><th>${t('Слово')}</th><th>${t('Множина / форми')}</th><th class="no-print">${t('Стан навчання')}</th></tr></thead><tbody>${gcvWordRows(page)}</tbody></table></div>`:`<h3>${t('Без збігів')}</h3><p>${t('Зміни фільтри або пошуковий запит.')}</p>`}<p class="note">${t('Дані форм — з наявного словника; відсутні форми не доповнювалися.')}</p>`;
  return `<div class="gcv-root${gcvState.printPreview?' gcv-preview':''}" data-i18n-skip>${stages}${tabs}<details id="gcv-filter-options" class="responsive-disclosure gcv-filter-options no-print" open><summary>${t('Фільтри')}<span>${words.length} · ${t('Слів')}</span></summary>${toolbar}<p class="gcv-range-note no-print">${t('Діапазон слів')}: ${gcvStart()}–${gcvState.limit}. ${t('Це порядок навчання, не рівень CEFR.')}</p></details>${gcvState.printPreview&&gcvState.printScope==='page'&&gcvState.view==='cards'?gcvPager(gcvState.page,pages):''}<details id="gcv-print-options" class="responsive-disclosure gcv-print-options no-print" open><summary>${t('Друк і вибір слів')}</summary>${printScope}<div class="dictionary-tools no-print"><button class="button" id="gcv-select-page">${t('Обрати аркуш')}</button><button class="button" id="gcv-clear-selection">${t('Прибрати вибір GCV')}</button><label class="check"><input type="checkbox" id="gcv-only-selected" ${gcvState.onlySelected?'checked':''}>${t('Лише обрані GCV')}</label><span>${t('Обрані для друку')}: ${gcvState.selected.size}</span></div><div class="gcv-print-tools no-print"><button class="button" id="gcv-print-preview" aria-pressed="${gcvState.printPreview}">${t('Перегляд друку')}</button><span>${t('Аркушів для друку')}: ${printLayout.length} · ${t('Слів')}: ${printWords.length}</span><p>${t('Авто підбирає кількість слів за розміром паперу й довжиною перекладів. Друкуй у масштабі 100% без колонтитулів.')}</p></div></details><div class="gcv-progress no-print" role="status" aria-label="${t('Статистика ядра')}"><span>${t('Вивчено')}: ${known} / ${core.length}</span><progress value="${known}" max="${core.length}"></progress><small>${t('Прогрес зберігається в цьому браузері.')}</small></div><section class="sheet gcv-sheet">${body}</section><details class="reference-details no-print"><summary>GCV-${GCV_DATA.entry_count}</summary><p>${t('Авторська добірка, не частотний рейтинг. GCV не є рівнем CEFR. Число означає обсяг ядра, номер — порядок навчання.')}</p><p>${t('Значення GCV перекладені українською, англійською та російською. Німецькі приклади збережено.')}</p><a href="${gcvDownloadUrl}" download="deutsch-fundament-gcv.json">GCV JSON</a></details><p class="note no-print">${t('Для друку: лише слова й переклади без оформлення. Колонтитули браузера вимкни у вікні друку.')}</p><div class="gcv-print">${gcvPrintDocument(printLayout)}</div></div>`;
}
function gcvUpdateStatus(id,status){if(!GCV.byExternalId.has(id)||!['new','learning','known'].includes(status))return;gcvState.progress[id]={...gcvState.progress[id],status,updatedAt:new Date().toISOString()};saveGCV();}
function bindGCV(){
  document.addEventListener('input',e=>{if(e.target.id==='gcv-answer'){gcvState.drafts[e.target.dataset.draftKey]=e.target.value;saveGCV();}});
  document.addEventListener('change',e=>{
    const el=e.target;if(el.dataset.gcvSelect){el.checked?gcvState.selected.add(el.dataset.gcvSelect):gcvState.selected.delete(el.dataset.gcvSelect);saveGCV();render();return;}
    if(el.dataset.gcvStatus){gcvUpdateStatus(el.dataset.gcvStatus,el.value);render();return;}
    const fields={'gcv-limit':'limit','gcv-pos':'pos','gcv-category':'category','gcv-status':'status','gcv-mode':'mode','gcv-only-selected':'onlySelected','gcv-translation-language':'translationLanguage','gcv-range':'range','gcv-page-size':'pageSize','gcv-print-scope':'printScope'};
    if(fields[el.id]){gcvState[fields[el.id]]=el.id==='gcv-limit'||el.id==='gcv-page-size'&&el.value!=='sheet'?Number(el.value):el.id==='gcv-only-selected'?el.checked:el.value;if(el.id==='gcv-limit')gcvState.category='all';if(el.id!=='gcv-print-scope'){gcvState.page=0;gcvState.index=0;gcvState.revealed=false;}saveGCV();render();}
  });
  document.addEventListener('click',e=>{
    const stage=e.target.closest('[data-gcv-block]');if(stage){e.preventDefault();gcvOpenBlock(stage.dataset.gcvBlock);state.query='';document.querySelector('#search').value='';location.hash='grundwortschatz/'+stage.dataset.gcvBlock;render();return;}
    const el=e.target.closest('[data-gcv-view],[data-gcv-page],[data-gcv-next],[data-gcv-rate],[data-gcv-train],#gcv-reveal,#gcv-select-page,#gcv-clear-selection,#gcv-print-preview');if(!el)return;
    if(el.id==='gcv-print-preview')gcvState.printPreview=!gcvState.printPreview;
    if(el.dataset.gcvView){gcvState.view=el.dataset.gcvView;gcvState.page=0;gcvState.printPreview=false;}
    if(el.dataset.gcvPage)gcvState.page+=Number(el.dataset.gcvPage);
    if(el.dataset.gcvNext){gcvState.index+=Number(el.dataset.gcvNext);gcvState.revealed=false;}
    if(el.dataset.gcvRate)gcvUpdateStatus(el.dataset.id,el.dataset.gcvRate);
    if(el.dataset.gcvTrain){gcvState.view='practice';gcvState.mode='de-uk';gcvState.index=gcvWords().findIndex(x=>x.entry.id===el.dataset.gcvTrain);gcvState.revealed=false;}
    if(el.id==='gcv-reveal')gcvState.revealed=true;
    if(el.id==='gcv-select-page')gcvPage().forEach(x=>gcvState.selected.add(x.entry.id));
    if(el.id==='gcv-clear-selection')gcvState.selected.clear();
    saveGCV();render();if(el.dataset.gcvPage)scrollWordList();
  });
  document.querySelector('#search').addEventListener('input',()=>{if(state.module==='grundwortschatz'){gcvState.page=0;gcvState.index=0;gcvState.revealed=false;render();}});
}
