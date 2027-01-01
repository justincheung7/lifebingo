const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync('worker.mjs','utf8');
const handler=new Function(source.replace('export{Re as default};','return xe;'))();
let account='host';
let registry={accounts:{host:'a',member:'b'},boards:{a:{members:['host']},b:{members:['member']}},groups:{legacy:{name:'Legacy',code:'ABCDEFGH'}},memberships:{host:['legacy'],member:[]},pending:{}};
const store={
  async get(key){
    const data=key==='one-board/registry'?registry:key.startsWith('__auth/sessions/')?{me:account,expires:Date.now()+60000}:null;
    return data && {etag:'sample',json:async()=>structuredClone(data)};
  },
  async put(key,value){assert.equal(key,'one-board/registry');registry=JSON.parse(value);return true}
};
async function call(action,body){
 const req=new Request('https://example.org/api/board/'+action,{method:body?'POST':'GET',headers:{cookie:'__Host-lb-session='+crypto.randomUUID()},body:JSON.stringify(body)});
 const r=await handler(req,{BUCKET:store},action);
 assert.equal(r.status,200);return r.json();
}
(async()=>{
 const {id}=await call('create-group',{name:'Supper club'});
 const {code,creator}=registry.groups[id];
 assert.equal(creator,'host');
 await assert.rejects(call('rename-group',{id:'legacy',name:'Oops'}),{status:403});
 await call('rename-group',{id,name:'Sunday club'});
 assert.equal(registry.groups[id].name,'Sunday club');
 account='member';
 for(const key of [code,'SUPPER-SECONDS-'+code,'SUNDAY-SNOOZE-'+code]){
   assert.equal((await call('group-preview',{code:key})).id,id);
 }
 await call('join-group',{target:id,code});
 await assert.rejects(call('rename-group',{id,name:'Oops'}),{status:403});
 assert.equal(registry.groups[id].name,'Sunday club');
 console.log('Village creation, invites and creator permissions passed');
})().catch(e=>{console.error(e.message);process.exitCode=1});
