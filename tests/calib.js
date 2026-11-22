const {mkEnv,sleep}=require('./harness.js');
const fmt=process.argv[3]||'odi',N=+process.argv[4]||200;
(async()=>{
 const E=mkEnv('c');E.click('localGame');E.click('fmt',fmt);
 while(E.S.mg.length>1)E.click('rmlocal',0);E.click('cpufill','1');E.click('pool');E.click('startAuction');
 let n=0;while(E.S.phase==='auction'&&n++<900){E.click('bid',0,E.S.au.cur.lead<0?5:E.S.au.cur.bid+1);E.click('hammer')}
 const d=E.d,S=d.S();
 console.log(fmt,'phase',S.phase,'teams',S.teams.length,'squad sizes',S.teams.map(t=>t.players.length).join(','),'imp',S.teams.map(t=>t.imp).join(','));
 const st={n:0,i1:[],i1w:[],inn:[],innw:[],innov:[],draw:0,tie:0,win:0,decl:0,fo:0,impUsed:0,impBat:0,res:{},days:[]};
 const t0=Date.now();
 for(let k=0;k<N;k++){
  const h=Math.floor(Math.random()*6);let a;do{a=Math.floor(Math.random()*6)}while(a===h);
  const f={home:h,away:a,venue:d.GK[k%13]};f.wx=d.pickWx(f.venue);
  const R=d.sim(f,Math.random()<.5?0:1);
  if(!R.inns.length)continue;st.n++;
  R.inns.forEach((i,ix)=>{st.inn.push(i.runs);st.innw.push(i.w);st.innov.push(i.balls/6);if(ix===0){st.i1.push(i.runs);(st.i1o=st.i1o||[]).push(i.balls/6);(st.i1w=st.i1w||[]).push(i.w)}if(i.dec)st.decl++});
  if(R.inns.length===3&&fmt==='test')st.fo++;
  if(R.res.draw)st.draw++;else if(R.res.tie)st.tie++;else st.win++;
  if(R.imp&&R.imp.length){st.impUsed+=R.imp.length;st.impBat+=R.imp.filter(x=>x.bat).length}
  const key=R.res.txt.replace(/^.*? (won by )/,'$1').replace(/\d+/g,'N');st.res[key]=(st.res[key]||0)+1;
 }
 var av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
 console.log('1st inns overs',av(st.i1o||[0]),'wkts',av(st.i1w||[0]),'rpo',(st.i1.reduce((a,b)=>a+b,0)/((st.i1o||[1]).reduce((a,b)=>a+b,0))).toFixed(2));console.log('matches',st.n,'in',Date.now()-t0,'ms');
 console.log('avg innings runs',av(st.inn),'avg 1st inns',av(st.i1),'avg wkts',av(st.innw),'avg overs',av(st.innov));
 console.log('chase wins (wickets):',(st.res['won by N wickets']||0)+(st.res['won by N wicket']||0)+(st.res['won by N wickets (N balls left)']||0),'win',st.win,'draw',st.draw,'tie',st.tie,'declared',st.decl,'3-inn matches',st.fo,'impact subs',st.impUsed,'(bat',st.impBat+')');
 console.log(Object.entries(st.res).sort((a,b)=>b[1]-a[1]).slice(0,8));
 process.exit(0)
})().catch(e=>{console.error('CRASH',e);process.exit(2)});
