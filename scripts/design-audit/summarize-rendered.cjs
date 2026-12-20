// usage: node scripts/design-audit/summarize-rendered.cjs out.json [topN]
const d=require(require('path').resolve(process.argv[2]));
const ffShort=f=>f.startsWith('-apple')?'SYS':f.startsWith('Noto')?'NOTO':f.startsWith('Space Mono')?'MONO':f;
const key=x=>`${x.fs}px/${x.lh}/${x.ls}em/${x.fw}/${ffShort(x.ff)}${x.tt?'/UP':''}`;
for (const vp of ['pc','sp']) for (const loc of ['en','jp']) {
  const g={}; for (const x of d.filter(x=>x.vp===vp&&x.loc===loc)) { const k=key(x); g[k]??={n:0,ch:0,pages:new Set(),s:x.sample}; g[k].n++; g[k].ch+=x.chars; g[k].pages.add(x.page); }
  const arr=Object.entries(g).sort((a,b)=>b[1].ch-a[1].ch);
  const sizes=[...new Set(d.filter(x=>x.vp===vp&&x.loc===loc).map(x=>x.fs))].sort((a,b)=>a-b);
  const lhs=new Set(d.filter(x=>x.vp===vp&&x.loc===loc).map(x=>x.lh)); const lss=new Set(d.filter(x=>x.vp===vp&&x.loc===loc).map(x=>x.ls)); const fws=new Set(d.filter(x=>x.vp===vp&&x.loc===loc).map(x=>x.fw+'/'+ffShort(x.ff)));
  console.log(`\n=== ${vp} ${loc}: ${arr.length} distinct styles | ${sizes.length} sizes: ${sizes.join(' ')} | ${lhs.size} line-heights | ${lss.size} trackings | ${fws.size} weight×family`);
  if (process.argv[3]) for (const [k,v] of arr.slice(0,+process.argv[3])) console.log(String(v.ch).padStart(6), String(v.n).padStart(4), String(v.pages.size).padStart(2)+'p', k.padEnd(34), v.s.slice(0,30));
}
// low contrast
const low=d.filter(x=>x.cr<4.5 && x.fs<24 && x.loc==='en'&&x.vp==='pc');
const lg={}; for (const x of low){const k=x.color+' cr'+x.cr; lg[k]??={n:0,p:new Set(),s:x.sample,fs:x.fs}; lg[k].n++; lg[k].p.add(x.page);}
console.log('\n=== contrast <4.5 (text <24px, pc en):', low.length); for (const [k,v] of Object.entries(lg).sort((a,b)=>b[1].n-a[1].n).slice(0,20)) console.log(v.n, k, v.fs+'px', [...v.p].join(','), '|', v.s.slice(0,30));
