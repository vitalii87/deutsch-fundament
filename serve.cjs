const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const allowed = new Set(['index.html','favicon.svg','styles.css','data.js','vocabulary.js','grammar.js','sheets.js','more-sheets.js','extra-sheets.js','library.js','locales.js','russian.js','languages.js','gcv-source.json','gcv-data.js','gcv-model.js','gcv-translations.js','gcv-practice-translations.js','gcv-locales.js','gcv-ui.js','dtz-sheets.js','dtz.js','dtz-practice.js','dtz-ui.js','gender-sheet.js','word-search.js','trainer-data.js','trainer-model.js','trainer-ui.js','app.js']);
const types={'.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  if(!allowed.has(name)){res.writeHead(404);res.end('Not found');return;}
  fs.readFile(path.join(__dirname,name),(err,data)=>{if(err){res.writeHead(500);res.end('Read failed');return;}res.writeHead(200,{'Content-Type':types[path.extname(name)],'Cache-Control':'no-store'});res.end(data);});
}).listen(4173,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4173'));
