/* Regenerate browser data without changing external IDs or the supplied source. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const write=(f,s)=>fs.writeFileSync(path.join(__dirname,f),s);
const dataset=JSON.parse(read('gcv-source.json'));
assert.equal(dataset.entries.length,dataset.entry_count);
assert.equal(new Set(dataset.entries.map(e=>e.id)).size,dataset.entry_count);
assert.equal(new Set(dataset.entries.map(e=>e.lemma.normalize('NFC').trim().toLowerCase()+'|'+e.pos)).size,dataset.entry_count);
const rows=read('gcv-glosses.txt').trim().split(/\r?\n/);assert.equal(rows.length,dataset.entry_count);
const translations={};
dataset.entries.forEach((e,i)=>{const a=rows[i].split('|');assert.equal(a.length,2,e.id);assert(a.every(s=>s.trim()),e.id);translations[e.id]={en:a[0],ru:a[1]};});
write('gcv-data.js','/* Supplied GCV seed, schema '+dataset.schema_version+'. Generated from gcv-source.json. */\nwindow.GCV_DATA = '+JSON.stringify(dataset,null,2)+';\n');
write('gcv-translations.js','/* Entry translations are keyed by stable external IDs, not ambiguous gloss strings. */\nwindow.GCV_TRANSLATIONS = '+JSON.stringify(translations,null,2)+';\n');
console.log('Generated '+dataset.entry_count+' stable GCV records and translations.');
