/* Audit only deployable assets, never personal browser storage or developer credentials. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const directory=process.argv[2]?path.resolve(process.argv[2]):__dirname;
const read=f=>fs.readFileSync(path.join(directory,f),'utf8');
const html=read('index.html');
const scripts=[...html.matchAll(/<script defer src="([a-z-]+\.js)"><\/script>/g)].map(m=>m[1]);
assert(scripts.length>0&&scripts.includes('gcv-ui.js'));
assert(!/<script[^>]+src=["']https?:/i.test(html),'Unexpected remote script');
assert(/<meta name="description"/.test(html),'Missing public description');
for(const name of ['index.html','styles.css','favicon.svg','gcv-source.json',...scripts]){
 const text=read(name);
 assert(!/vitalii|gyliaiev|vitalii87|C:\\Users\\|mailto:/i.test(text),'Personal identifier in '+name);
 assert(!/https?:\/\/(?:www\.)?github\.com\//i.test(text),'Repository link in '+name);
 assert(!/https?:\/\/(?:chatgpt\.com|chat\.openai\.com)\//i.test(text),'Editor link in '+name);
 assert(!/(?:sk-proj-|github_pat_|ghp_)[A-Za-z0-9_]{15,}/.test(text),'Credential-like value in '+name);
}
if(process.argv[2])assert(!fs.readdirSync(directory).some(f=>/\.(?:md|cjs|tar|gz)$/.test(f)||f==='.git'),'Development files inside static output');
console.log('Passed release audit: local runtime assets, no owner identifiers, GitHub/editor links or credential-like values; public description present. Hosting URL remains account-scoped.');
