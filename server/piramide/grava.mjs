// node grava.mjs <lista|a-b> [segundos]
import{spawn}from'child_process';import fs from'fs';import http from'http';import os from'os';import path from'path';
const D=import.meta.dirname,Q=D+'/q';fs.mkdirSync(Q,{recursive:true});
let L=process.argv[2].includes('-')?(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i))(process.argv[2].split('-').map(Number)):process.argv[2].split(',').map(Number);
const nm=n=>Q+'/'+String(n).padStart(3,'0')+'.webp';if(process.argv[4]==='falta')L=L.filter(n=>!fs.existsSync(nm(n)));
const T=Date.now(),lim=+(process.argv[3]||50)*1000;let feitos=0,log='';
const sv=http.createServer((q,r)=>{if(q.method==='POST'){const b=[];q.on('data',x=>b.push(x)).on('end',()=>{const m=/^\/q\/(\d{3})$/.exec(q.url);if(m){fs.writeFileSync(nm(+m[1]),Buffer.concat(b));feitos++;if(feitos>=L.length)fim()}r.end()})}else{r.setHeader('content-type','text/html');r.end(fs.readFileSync(D+'/cap.html'))}}).listen(0,'127.0.0.1',()=>{const P=sv.address().port;
for(let i=0;i<2;i++){const l=L.filter((_,k)=>k%2===i);if(!l.length)continue;const c=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-logging=stderr','--no-first-run','--user-data-dir='+path.join(os.tmpdir(),'vpxcap'+P+i),'http://127.0.0.1:'+P+'/cap.html?l='+l.join(',')]);c.stderr.on('data',d=>{const t=String(d);if(/CONSOLE/.test(t))log+=t});F.push(c)}});
const F=[];const fim=()=>{F.forEach(c=>{try{spawn('taskkill',['/pid',c.pid,'/t','/f'])}catch{}});console.log('feitos',feitos,'de',L.length,((Date.now()-T)/1000).toFixed(1)+'s',log.slice(0,900));setTimeout(()=>process.exit(),900)};
setTimeout(fim,lim);
