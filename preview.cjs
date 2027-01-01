const fs=require('fs'),vm=require('vm'),http=require('http');
const s=fs.readFileSync(__dirname+'/worker.mjs','utf8');
const assets=vm.runInNewContext('('+s.slice(s.indexOf('var z=')+6,s.indexOf(',q=720*60*60'))+')');
const landing=assets['/'][1];
assets['/app.js'][1]=assets['/app.js'][1]
  .replace('async function start() {', `async function start() {
    const localNonce=document.querySelector('meta[name="local-nonce"]');
    if(localNonce) return showWelcome();`)
  .replace('async function request(path, body) {', `async function request(path, body) {
    const localNonce=document.querySelector('meta[name="local-nonce"]');
    if(localNonce && path==='auth/config')return {clientId:document.querySelector('meta[name="local-client"]').content,nonce:localNonce.content};
    if(localNonce && path==='auth/google'){
      const result=await fetch('/verify',{method:'POST',body:body.credential});
      if(!result.ok)throw Error('Access denied. Reload to try again.');
      location.reload();
      return new Promise(()=>{});
    }`);
assets['/'][1]=assets['/'][1].replace('<footer class="club-credit">',`  <details id="dev-panel"><summary>Developer preview</summary>
    <label>Preview state<select id="dev-state"><option value="">Live site</option>
      <option value="out-new">Signed out \xB7 new user</option><option value="out-existing">Signed out \xB7 existing user</option>
      <option value="in-new">Signed in \xB7 new user</option><option value="in-existing">Signed in \xB7 existing user</option>
    <option value="activity-empty">Activity · No completions yet</option><option value="activity-demo">Village activity feed</option><option value="in-village">3 Villages \xB7 10 friends joined</option></select></label></details>
<footer class="club-credit">`);
new vm.Script(assets['/app.js'][1]);
const {gate}=require('./preview-auth.cjs');
http.createServer(async (req,res)=>{

const u=new URL(req.url,'http://localhost');
if((u.pathname==='/'||u.pathname==='/verify'||!Array.isArray(assets[u.pathname])) && !await gate(req,res,landing))return;
if(u.pathname==='/activity-empty')return res.writeHead(302,{location:'/?preview=in-village&village=sunday-club&tab=activity&feed=empty'}).end();
if(u.pathname==='/activity')return res.writeHead(302,{location:'/?preview=in-village&village=sunday-club&tab=activity'}).end();
if(u.pathname==='/mobile'){
 const width=Math.min(700,Math.max(320,Number(u.searchParams.get('width'))||390));
 return res.writeHead(200,{'Content-Type':'text/html'}).end('<meta name="viewport" content="width=device-width,initial-scale=1"><title>Life Bingo | Mobile preview</title><body style="background:#e4eaf5;margin:0"><iframe title="Life Bingo mobile" style="display:block;margin:auto;border:none;max-width:100%;height:100dvh;width:'+width+'px" src="/?preview=in-existing&bingo=1"></iframe>');
}
if(['/welcome-email','/village-digest'].includes(u.pathname)){
const file=u.pathname==='/welcome-email'?'Welcome':'Village Digest';
return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(fs.readFileSync(__dirname+'/'+file+'.html'));
}
if(u.pathname==='/'&&!u.search)return res.writeHead(302,{location:'/?preview=in-existing'}).end();
const a=assets[u.pathname];if(!Array.isArray(a)||u.pathname==='/sw.js')return res.writeHead(404).end();
res.writeHead(200,{'Content-Type':a[0],'Cache-Control':'no-store'});res.end(a[1],/^image\/(png|jpeg)/.test(a[0])?'base64':'utf8')
}).listen(4173,'127.0.0.1');
