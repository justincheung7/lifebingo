const assert = require('node:assert/strict');
process.env.LIFE_BINGO_PREVIEW_HASH=require('node:crypto').createHash('sha256').update('sample').digest('hex');
const {authorized,gate} = require('./preview-auth.cjs');
const claims = {email:'Justincheung7@gmail.com',email_verified:true,nonce:'challenge'};
assert(authorized(claims,'challenge'));
assert(!authorized({...claims,email:'other@example.com'},'challenge'));
assert(!authorized({...claims,email_verified:false},'challenge'));
assert(!authorized(claims,'different'));
async function check() {
  for(const url of ['/?preview=in-village','/activity-empty']) {
    const req={method:'GET',headers:{host:'localhost:4173'},url};
    const res={setHeader(){},writeHead(){},end(body){this.body=body}};
    assert.equal(await gate(req,res,"<head>Life Bingo</head>"),false);
    assert(!res.body.includes('id="dev-panel"'));
    assert(res.body.includes('local-nonce'));
  }
  for(const [code,status] of [['incorrect',403],['sample',303],['sample',403]]){
    const req={method:'POST',url:'/unlock',headers:{host:'localhost:4173',origin:'http://localhost:4173'},
      async *[Symbol.asyncIterator](){yield 'code='+code}};
    const res={setHeader(){},writeHead(value){this.status=value},end(){}};
    await gate(req,res);
    assert.equal(res.status,status);
  }
  console.log('Preview access checks passed');
}
check().catch(error=>{console.error(error);process.exitCode=1});
