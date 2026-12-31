const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map(), handlers={}, storage=new Map();
function node(id){if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',hidden:true,addEventListener:(event,fn)=>{handlers[id+':'+event]=fn},showModal(){},close(){}});return nodes.get(id)}
const ctx={document:{querySelector:node,addEventListener:(event,fn)=>{handlers[event]=fn}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},location:{hash:'',protocol:'http:',hostname:'localhost'},window:{addEventListener(){}},navigator:{},confirm:()=>true,console,Date,Math,JSON,Set};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/../cycle.js','utf8'),ctx);vm.runInContext(fs.readFileSync(__dirname+'/../app.js','utf8'),ctx);
const evalIn=s=>vm.runInContext(s,ctx);
assert(node('#view').innerHTML.includes('Cycle & acne intelligence'));node('#sample').onclick();
assert.equal(evalIn('state.daily.length'),7);assert.equal(evalIn('state.labs.length'),1);
for(const p of ['today','cycle','medical','skin','fitness','sleep','nutrition','research','settings']){ctx.location.hash='#'+p;evalIn('render()');assert(node('#view').innerHTML.length>100,p);}
assert.equal(evalIn("esc('<script>')"),'&lt;script&gt;');
assert.equal(evalIn("valid(blank())"),true);assert.equal(evalIn("valid({...blank(),daily:[{id:'x',date:42}]})"),false);
assert.equal(evalIn("mean([1,'',null,3])"),2);assert.equal(evalIn("mean([])"),null);
handlers.change({target:{dataset:{task:'pm'},checked:true,id:''}});
assert(evalIn("state.checks[today()].includes('pm')"));
assert(storage.has('health-os-demo-v1'));
evalIn("openForm('daily')");assert(node('#fields').innerHTML.includes('name="sleep"'));
console.log('PASS: nine screen renderers, demo generation, persistence, checklist, form generation, escaping, backup schema and summary math (mock DOM).');
