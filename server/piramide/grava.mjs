// Grava os quadros da pirâmide para quem não tem placa de vídeo.
//   node server/piramide/grava.mjs 0-239 [segundos] [passadas] [falta] [largura]
import{spawn}from'child_process';import fs from'fs';import http from'http';import os from'os';import path from'path';
const D=import.meta.dirname,Q=D+'/q',T=240,[,,fx,seg='50',pas='6',falta='',lar='1280']=process.argv;fs.mkdirSync(Q,{recursive:true});
let L=fx.includes('-')?(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i))(fx.split('-').map(Number)):fx.split(',').map(Number);
const nm=n=>Q+'/'+String(n).padStart(3,'0')+'.webp';if(falta==='falta')L=L.filter(n=>!fs.existsSync(nm(n)));if(!L.length){console.log('nada falta');process.exit()}
const t0=Date.now(),F=[],PS=2;let feitos=0,log=[];
const fim=()=>{F.forEach(c=>{try{spawn('taskkill',['/pid',c.pid,'/t','/f'])}catch{}});console.log('feitos',feitos,'de',L.length,((Date.now()-t0)/1000).toFixed(1)+'s');console.log(log.slice(0,8).join('\n').slice(0,2500));setTimeout(()=>process.exit(),900)};
const sv=http.createServer((q,r)=>{if(q.method==='POST'){const b=[];q.on('data',x=>b.push(x)).on('end',()=>{const m=/^\/q\/(\d{3})$/.exec(q.url);if(m){fs.writeFileSync(nm(+m[1]),Buffer.concat(b));if(++feitos>=L.length)setTimeout(fim,400)}r.end()});return}
const js=q.url.startsWith('/motor.js');r.setHeader('content-type',js?'text/javascript':'text/html');r.end(fs.readFileSync(js?D+'/../../assets/piramide.js':D+'/cap.html'))}).listen(0,'127.0.0.1',()=>{const P=sv.address().port;
for(let i=0;i<PS;i++){const l=L.filter((_,k)=>k%PS===i);if(!l.length)continue;const c=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-logging=stderr','--no-first-run','--window-size=400,300','--disable-gpu-watchdog','--user-data-dir='+path.join(os.tmpdir(),'vpxcap'+P+i),`http://127.0.0.1:${P}/cap.html?l=${l.join(',')}&n=${pas}&t=${T}&w=${lar}&z=.9`]);
c.stderr.on('data',d=>String(d).split('\n').forEach(t=>{const m=/CONSOLE[^"]*"(.*)", source/.exec(t)||(/CONSOLE/.test(t)&&[0,t]);if(m&&!/GL Driver|GPU stall/.test(m[1])){log.push(m[1]);if(/SEM MOTOR/.test(m[1]))fim()}}));F.push(c)}});
setTimeout(fim,+seg*1000);
