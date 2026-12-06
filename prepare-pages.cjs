/* Publish only browser assets; keep reports, generators and Git metadata private to the repository. */
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script defer src="([a-z-]+\.js)"><\/script>/g)].map(m=>m[1]);
if(!scripts.includes('gcv-ui.js'))throw Error('Missing runtime scripts');
const output=path.join(__dirname,'_site');
fs.mkdirSync(output,{recursive:true});
for(const name of ['index.html','styles.css','favicon.svg','gcv-source.json',...scripts])fs.copyFileSync(path.join(__dirname,name),path.join(output,name));
fs.writeFileSync(path.join(output,'.nojekyll'),'');
console.log('Prepared '+(scripts.length+5)+' static assets in _site');
