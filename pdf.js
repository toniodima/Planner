(function(g){
const W=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const EXT={'€':128,'‘':145,'’':146,'“':147,'”':148,'–':150,'—':151,'…':133};
const enc=t=>Array.from(String(t).normalize('NFC'),c=>{const n=EXT[c]||c.charCodeAt(0);return (n>=32&&n<=255&&c.length===1)||EXT[c]?String.fromCharCode(n):'?'}).join('');
const larg=(t,s,b)=>Array.from(t.normalize('NFD').replace(/[\u0300-\u036f]/g,'')).reduce((a,c)=>a+(W[c.charCodeAt(0)-32]||700),0)*s/1000*(b?1.08:1);
function righe(t,s,max){const out=[];for(const par of String(t).split('\n')){let r='';for(let p of par.split(' ')){
 if(larg((r?r+' ':'')+p,s)<=max){r=r?r+' '+p:p;continue}
 if(r)out.push(r);r='';while(larg(p,s)>max){let n=p.length-1;while(n>1&&larg(p.slice(0,n),s)>max)n--;out.push(p.slice(0,n));p=p.slice(n)}r=p}out.push(r)}return out}
const COL=['0.95 0.95 0.96','1 0.90 0.45','1 0.54 0.50'],STATI=['Libero','Provvisorio','Acconto'];
function creaPDF(anno,mese,titolo,pren,pacchetti){
 const pagine=[];let s='';
 const testo=(x,yy,t,size,b)=>{s+=`0 0 0 rg BT /${b?'B':'R'} ${size} Tf ${x.toFixed(1)} ${yy.toFixed(1)} Td (${enc(t).replace(/[\\()]/g,'\\$&')}) Tj ET\n`};
 const giorni=new Date(anno,mese+1,0).getDate(),k=anno+'-'+String(mese+1).padStart(2,'0')+'-';
 let tot=0;for(let d=1;d<=giorni;d++)for(let i=0;i<6;i++)if(pren[k+String(d).padStart(2,'0')+'-'+i])tot++;
 const taglia=(t,max)=>{t=String(t).replace(/\s+/g,' ').trim();if(larg(t,5.5)<=max)return t;while(t&&larg(t+'…',5.5)>max)t=t.slice(0,-1);return t+'…'};
 for(let d=1;d<=giorni;d++){
  const n=(d-1)%16;
  if(!n){if(s)pagine.push(s);s='';testo(24,815,'PLANNER – '+titolo,13,true);testo(440,815,`N. prenotazioni: ${tot} / ${giorni*6}`,9)}
  const X=24+Math.floor(n/8)*276,Y=806-(n%8)*97;
  const nome=new Date(anno,mese,d).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'});
  s+=`0.2 0.2 0.22 RG 1.6 w ${X-3} ${Y-96} 272 96 re S\n`;
  testo(X,Y-8,nome[0].toUpperCase()+nome.slice(1),8,true);
  const box=(i,etichetta,x,top,w,alto)=>{
   const p=pren[k+String(d).padStart(2,'0')+'-'+i],st=p?Math.min(p.stato,2):0;
   s+=`${COL[st]} rg ${x} ${top-alto} ${w} ${alto} re f\n`;
   const info=p?[p.nome||'(senza nome)',pacchetti[p.pacchetto]+' – '+STATI[st],p.note||'']:['Libero'];
   if(alto>20){testo(x+3,top-6,etichetta,5.5,true);info.forEach((t,j)=>t&&testo(x+3,top-12-6*j,taglia(t,w-6),5.5))}
   else{testo(x+3,top-6,etichetta,5.5,true);testo(x+48,top-6,taglia(info.slice(0,2).join(' – '),w-51),5.5);if(info[2])testo(x+48,top-12.5,taglia(info[2],w-51),5.5)}};
  let top=Y-11;
  for(const [sala,m,po,se] of [['Sopra',2,3,4],['Sotto',0,1,5]]){
   box(m,sala+' · Mattina',X,top,132,26);box(po,sala+' · Pomeriggio',X+134,top,132,26);top-=27;
   box(se,'Sera '+sala.toLowerCase(),X,top,266,14.5);top-=15.5;
  }
 }
 pagine.push(s);
 const font=n=>`<</Type/Font/Subtype/Type1/BaseFont/${n}/Encoding/WinAnsiEncoding>>`;
 const obj=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${pagine.length}/Kids[${pagine.map((_,i)=>5+i*2+' 0 R').join(' ')}]>>`,font('Helvetica'),font('Helvetica-Bold')];
 pagine.forEach((p,i)=>{const t=p+`0 0 0 rg BT /R 8 Tf 500 16 Td (${i+1} / ${pagine.length}) Tj ET\n`;
  obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</R 3 0 R/B 4 0 R>>>>/Contents ${6+i*2} 0 R>>`,`<</Length ${t.length}>>stream\n${t}endstream`)});
 let out='%PDF-1.4\n';const off=obj.map((o,i)=>{const a=out.length;out+=`${i+1} 0 obj\n${o}\nendobj\n`;return a});
 const x=out.length;out+=`xref\n0 ${obj.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${obj.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
 return Uint8Array.from(out,c=>c.charCodeAt(0));
}
g.creaPDF=creaPDF;
})(globalThis);
