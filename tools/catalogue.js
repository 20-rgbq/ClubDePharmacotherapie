// Usage: node catalogue.js <repo>  — rebuilds data/catalogue.js from each MSP page
const fs=require('fs'),path=require('path');const repo=process.argv[2];
const MSP=JSON.parse(fs.readFileSync(path.join(repo,'data/msp.json'),'utf8'));
const out=[];
for(const m of MSP.publies){
  const h=fs.readFileSync(path.join(repo,m.dossier,'index.html'),'utf8');
  const a=h.indexOf('const D = {'), b=h.indexOf('\n};',a);
  const D=new Function(h.slice(a,b+3)+';return D;')();
  let nq=0;
  const fiches=Object.entries(D).map(([id,d])=>{nq+=d.q.length;return {id,n:d.n,k:d.k,s:d.s}});
  out.push({...m,fiches,nFiches:fiches.length,nQuestions:nq});
}
fs.writeFileSync(path.join(repo,'data/catalogue.js'),'/* Fichier généré automatiquement à partir des pages MSP. */\nwindow.CATALOGUE='+JSON.stringify({publies:out,bientot:MSP.bientot},null,1)+';\n');
console.log(out.map(m=>`${m.num}: ${m.nFiches} fiches, ${m.nQuestions} questions`).join('\n'));
