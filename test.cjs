const document=globalThis.document={addEventListener(){}},window=document;
const $=()=>({});
const s=require('fs').readFileSync('worker.mjs','utf8'),assert=require('assert');
const app=require('vm').runInNewContext('('+s.slice(s.indexOf('var z=')+6,s.indexOf(',q=720*60*60'))+')')['/app.js'][1]
const source=app.slice(app.indexOf('const axis ='),app.indexOf('let busy ='))+app.slice(app.indexOf('function boardSlot('),app.indexOf('function celebrateWin('));
eval(source+`
for(let w=0;w<25;w++){
 if(w===12)continue;
 state={me:'test',wilds:{test:w}};
 assert.equal(boardSlot(12),12);
 for(const line of lines){
 const ids=line.map(i=>boardSlot(i)).filter(i=>i!==24);
 const final=ids.pop();
 state.squares=ids.map(i=>({owner:'test',i,done:true}));
 const win=showCelebration('test',final);assert.equal(win.fresh.length,1);assert(!win.black);
 }
 state.squares=Array.from({length:23},(_,i)=>({owner:'test',i,done:true}));
 assert(showCelebration('test',23).black);
}
`);
console.log('288 lines and 24 blackouts OK',s.includes('wilds:Object.fromEntries'),s.includes('if(!O.length){const draw'),app.includes('24 complete'));
