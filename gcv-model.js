/* Canonical vocabulary catalogue. Legacy rows remain untouched: saved selections use their labels. */
window.GCV = (() => {
  const normalise = value => String(value).normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('de');
  const searchKey = value => normalise(value).replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u');
  const kinds = {'Іменник':'noun','Дієслово':'verb','Прикметник':'adjective','Прислівник':'adverb'};
  const key = (lemma,pos) => normalise(lemma)+'|'+pos;
  function build(legacy, datasets) {
    const records=[], byKey=new Map(), byExternalId=new Map(), byLegacy=new Map();
    const report={merged:[],added:[],ambiguous:[],legacyDuplicates:[]};
    for (const w of legacy) {
      const pos=kinds[w[8]], k=key(w[0],pos);
      const record={id:'legacy:'+k,lemma:w[0],pos,article:w[1]||null,legacy:[w],memberships:[],translations:{uk:[w[3]]}};
      // Same spelling with a different article is not the same meaning.
      const previous=(byKey.get(k)||[]).find(r=>r.article===record.article);
      if(previous){previous.legacy.push(w);byLegacy.set(w,previous);report.legacyDuplicates.push(k);continue;}
      records.push(record);byKey.set(k,[...(byKey.get(k)||[]),record]);byLegacy.set(w,record);
    }
    for(const dataset of datasets) for(const entry of dataset.entries) {
      if(byExternalId.has(entry.id)) {
        const old=byExternalId.get(entry.id).memberships.find(m=>m.id===entry.id);
        if(JSON.stringify(old)!==JSON.stringify(entry))throw Error('Conflicting external ID: '+entry.id);
        continue;
      }
      const k=key(entry.lemma,entry.pos), candidates=[...new Set([...(byKey.get(k)||[]),...(entry.legacy_aliases||[]).flatMap(alias=>byKey.get(key(alias,entry.pos))||[])])];
      const compatible=candidates.filter(r=>entry.pos!=='noun'||r.article===entry.article);
      let record;
      if(compatible.length===1){record=compatible[0];report.merged.push({id:entry.id,lemma:entry.display_de,legacy:record.legacy.map(w=>w[0]),oldTranslations:[...record.translations.uk],translation:entry.translation_uk});}
      else {
        record={id:entry.id,lemma:entry.lemma,pos:entry.pos,article:entry.article||null,legacy:[],memberships:[],translations:{uk:[]}};
        records.push(record);byKey.set(k,[...candidates,record]);report.added.push(entry.id);
        if(candidates.length)report.ambiguous.push({id:entry.id,reason:'article or multiple meanings',candidates:candidates.map(r=>r.id)});
      }
      record.memberships.push(entry);
      if(!record.translations.uk.includes(entry.translation_uk))record.translations.uk.push(entry.translation_uk);
      byExternalId.set(entry.id,record);
    }
    return {records,byExternalId,byLegacy,report};
  }
  const catalogue=build(window.FUNDAMENT.words,[window.GCV_DATA]);
  function visible({limit=100,pos='all',category='all',query='' }={}) {
    const q=searchKey(query);
    return [...catalogue.byExternalId.values()].filter((r,i,a)=>a.indexOf(r)===i).map(r=>({record:r,entry:r.memberships.slice().sort((a,b)=>a.learning_order-b.learning_order)[0]}))
      .filter(({record:r,entry:e})=>e.learning_order<=limit&&(pos==='all'||e.pos===pos)&&(category==='all'||e.category_uk===category)&&(!q||searchKey([e.display_de,...r.translations.uk,e.variants_de||[],...Object.values(window.GCV_TRANSLATIONS?.[e.id]||{}),...r.legacy.flat()].join(' ')).includes(q)))
      .sort((a,b)=>a.entry.learning_order-b.entry.learning_order);
  }
  return {...catalogue,build,key,normalise,searchKey,visible};
})();
