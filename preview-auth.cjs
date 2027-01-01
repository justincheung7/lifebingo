const {randomBytes,createHash}=require('node:crypto');
const {OAuth2Client}=require('google-auth-library');
const clientId='797411556735-82lev9ihogc7teckn50psi00fcjm047h.apps.googleusercontent.com';
const google=new OAuth2Client(clientId);
const random=()=>randomBytes(32).toString('hex');
let codeHash=process.env.LIFE_BINGO_PREVIEW_HASH;
const expiresAt=Date.now()+3600000;
const sessions=new Map();
const challenges=new Map();
const owner='justincheung7@gmail.com';
function authorized(claims,nonce){
  return claims?.email_verified===true && claims.email?.toLowerCase()===owner && claims.nonce===nonce;
}
async function gate(req,res,landing){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Frame-Options','SAMEORIGIN');
  const deny=()=>{res.writeHead(403);res.end('This preview is private. Sign in with the developer account.');return false};
  if(req.headers.host!=='localhost:4173')return deny();
  const now=Date.now();
  for(const map of [sessions,challenges])for(const [key,expires] of map)if(expires<=now)map.delete(key);
  const cookie=name=>(req.headers.cookie||'').split('; ').find(c=>c.startsWith(name+'='))?.slice(name.length+1);
  const setCookie=(name,value,seconds)=>res.setHeader('Set-Cookie',name+'='+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+seconds);
  function grant(){
    const session=random();
    sessions.set(session,Date.now()+8*3600000);
    setCookie('lb_session',session,28800);
  }
  if(req.url==='/unlock'){
    if(sessions.has(cookie('lb_session'))){res.writeHead(303,{Location:'/?preview=in-village&village=supper-club'});res.end();return false}
    if(!codeHash||now>=expiresAt)return deny();
    if(req.method==='GET'){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"});
      res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Life Bingo</title><style>body{font:16px Helvetica,Arial;background:#fbf8f1;color:#19346d;text-align:center;margin:16vh auto}input,button{padding:12px;border:1px solid #b8cbed;border-radius:9px;font:inherit}button{background:#20499c;color:white}</style><h1>Life Bingo</h1><form method="post"><label>One-time preview code<br><br><input name="code" type="password" required autocomplete="one-time-code"></label> <button>Open Activity</button></form>`);
      return false;
    }
    if(req.method!=='POST'||req.headers.origin!=='http://localhost:4173')return deny();
    let data='';
    for await(const chunk of req){data+=chunk;if(data.length>512)return deny()}
    const code=new URLSearchParams(data).get('code')?.trim()||'';
    if(!codeHash||Date.now()>=expiresAt||createHash('sha256').update(code).digest('hex')!==codeHash)return deny();
    codeHash=null;
    grant();
    res.writeHead(303,{Location:'/?preview=in-village&village=supper-club'});res.end();return false;
  }
  if(sessions.has(cookie('lb_session')))return true;

  if(req.method==='POST' && req.url==='/verify'){
    const nonce=cookie('lb_nonce');
    if(req.headers.origin!=='http://localhost:4173'||!challenges.delete(nonce))return deny();
    try{
      let idToken='';
      for await(const chunk of req){idToken+=chunk;if(idToken.length>12000)return deny()}
      const ticket=await google.verifyIdToken({idToken,audience:clientId});
      if(!authorized(ticket.getPayload(),nonce))return deny();
      grant();
      res.writeHead(204);res.end();
    }catch{return deny()}
    return false;
  }
  if(req.method!=='GET'||!landing)return deny();
  const nonce=random();
  challenges.set(nonce,now+300000);
  setCookie('lb_nonce',nonce,300);
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
  res.end(landing.replace('<head>', '<head><meta name="local-nonce" content="'+nonce+'"><meta name="local-client" content="'+clientId+'">'));
  return false;
}
module.exports={gate,authorized};
