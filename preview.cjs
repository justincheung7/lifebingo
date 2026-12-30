const fs=require('fs'),vm=require('vm'),http=require('http');
const s=fs.readFileSync(__dirname+'/worker.mjs','utf8');
const assets=vm.runInNewContext('('+s.slice(s.indexOf('var z=')+6,s.indexOf(',q=720*60*60'))+')');
new vm.Script(assets['/app.js'][1]);
http.createServer((req,res)=>{
const u=new URL(req.url,'http://localhost');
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
