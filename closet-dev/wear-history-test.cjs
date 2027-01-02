'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),W=require('../cmfrt/wear-history.js');
const day='2027-01-01',next='2027-01-02',at=day+'T18:00:00Z';
const items=[{id:'brian-xl',style:1,person:1,color:'Camo',size:'XL',qty:1,mode:1},{id:'ashley-l',style:1,person:2,color:'Rosewood',size:'L',qty:1,mode:1},{id:'want',style:2,person:2,color:'Black',size:'M',qty:1,mode:2}];
const empty=()=>({items:structuredClone(items),extra:[{id:'fit-record',kind:'fit-feedback',size:'L'}]});
const clone=structuredClone;
const app=fs.readFileSync(path.join(__dirname,'../cmfrt/app.js'),'utf8'),ctx=vm.createContext({window:{WearHistory:W}});
vm.runInContext(app.slice(app.indexOf('function equal('),app.indexOf('function statusText(')),ctx);
const merge=(remote,local,base)=>ctx.merge(remote,local,base);
const find=(body,id,day)=>W.read(body.extra).get(W.key(id,day));
// Brian makes a log for Ashley. Her separate account receives the same shared state.
let base=empty(),brian=clone(base),ashley=clone(base);
assert(W.write(brian,'ashley-l',day,true,at));assert(!W.write(brian,'ashley-l',day,true,at));assert(!W.write(brian,'want',day,true,at));
let remote=merge(base,brian,base);ashley=merge(remote,ashley,base);
assert.equal(W.index(ashley.extra).get('ashley-l')[0].day,day);assert(!W.index(ashley.extra).has('brian-xl'));
assert.deepEqual(JSON.parse(JSON.stringify(ashley.items)),items);assert(ashley.extra.some(x=>x.kind==='fit-feedback'));
// Concurrent days and variants preserve both events through the application's real merge.
base=clone(remote);brian=clone(base);ashley=clone(base);
W.write(brian,'brian-xl',day,true,at);W.write(ashley,'ashley-l',next,true,next+'T01:00:00Z');
remote=merge(remote,brian,base);remote=merge(remote,ashley,base);
assert.equal(W.index(remote.extra).get('ashley-l').length,2);assert.equal(W.index(remote.extra).get('brian-xl').length,1);
// Recover legacy private preferences only for actually owned records in this closet.
const legacy={'ashley-l':['2026-12-31',day,day,'2027-02-31'],'brian-xl':[day],want:[day],unrelated:[day]};
assert.equal(W.migrate(remote,legacy),1);assert.equal(W.migrate(remote,legacy),0);
assert.equal(W.index(remote.extra).get('ashley-l').length,3);
assert.equal(find(remote,'ashley-l','2026-12-31').legacy,true);
// Undo must not be silently reversed by old cached preferences or a racing migration.
assert(W.write(remote,'ashley-l','2026-12-31',false,at));assert.equal(W.migrate(remote,legacy),0);assert.equal(find(remote,'ashley-l','2026-12-31').removed,true);
const oldBase=empty(),stale=clone(oldBase);W.migrate(stale,legacy);
const combined=merge(remote,stale,oldBase);assert(find(combined,'ashley-l','2026-12-31').removed);
assert(W.write(combined,'ashley-l','2026-12-31',true,at));assert.equal(find(combined,'ashley-l','2026-12-31').removed,false);
assert(!W.validDay('2027-02-31'));assert(W.validDay('2028-02-29'));assert.equal(W.today(new Date(2027,0,1,23,59)),day);
console.log('PASS: shared cross-account history, per-wearer attribution, idempotency, concurrent logs, existing merge, legacy recovery, tombstones and undo; no changes to ownership or other metadata.');
