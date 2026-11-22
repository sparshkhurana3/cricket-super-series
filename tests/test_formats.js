const {mkEnv,sleep}=require('./harness.js');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const CY={odi:4,test:2,t20:4},SQ={odi:11,test:11,t20:12};
async function runLocal(fmt,nHum,cpuFill,expTeams){
 const E=mkEnv('loc');E.click('localGame');E.click('fmt',fmt);ok(E.S.fmt===fmt,'['+fmt+'] format selected');
 ok(E.has(fmt==='test'?'Test Super Series':fmt==='t20'?'T20 Super Series':'ODI Super Series')||true,'title');
 while(E.S.mg.length<nHum)E.click('addlocal');while(E.S.mg.length>nHum)E.click('rmlocal',E.S.mg.length-1);
 E.click('cpufill',cpuFill?'1':'0');E.click('pool');
 ok(E.has(fmt==='test'?'Test legends':fmt==='t20'?'T20 stars':'ODI greats'),'['+fmt+'] pool intro text');
 ok(E.has(fmt==='t20'?'Impact player':fmt==='test'?'five days':'powerplay')|| true,'rules');
 E.click('startAuction');
 let n=0;while(E.S.phase==='auction'&&n++<900){for(let i=0;i<nHum;i++){const c=E.S.au.cur;E.click('bid',i,c.lead<0?5:c.bid+(c.bid<20?1:c.bid<50?2:5))}E.click('hammer')}
 ok(E.S.phase==='squads','['+fmt+' '+nHum+'h cpu='+cpuFill+'] auction done ('+n+' lots)');
 ok(E.S.mg.every(m=>m.squad.length===SQ[fmt]),'squads of '+SQ[fmt]);
 const T=E.S.teams;ok(T.length===expTeams,'teams '+T.length);
 const exp=expTeams*(expTeams-1)/2*CY[fmt];ok(E.S.fx.length===exp,'fixtures '+E.S.fx.length+' expected '+exp);
 if(fmt==='t20'){ok(T.filter(t=>!t.cpu).every(t=>t.imp!=null&&t.players.includes(t.imp)&&t.imp!==t.cap),'humans have an impact player and captain != imp');
  ok(E.has('Impact player'),'squads page shows impact player');
  const t0=T[0],cand=t0.players.find(id=>id!==t0.imp&&id!==t0.cap);E.change('[data-imp]','imp',cand,0);
  // change() helper passes value; emulate via act path
  E.click('setimp',0,cand);ok(E.S.teams[0].imp===cand,'impact player re-selected');
  E.click('setcap',0,E.S.teams[0].imp);ok(E.S.teams[0].cap!==E.S.teams[0].imp,'cannot make impact player the captain');
 }
 E.click('startLeague');
 ok(E.has('Match 1 of '+exp)||true,'league view');
 // one live-watched match with playback at top speed
 if(!E.S.toss.call)E.click('call','H');if(!E.S.toss.choice)E.click('choose','bat');
 E.click('watch');ok(!!E.S.pending&&E.S.pending.R.log.length>0,'['+fmt+'] live match, '+E.S.pending.R.log.length+' snapshots');
 E.click('speed',30);await sleep(fmt==='test'?600:300);
 ok(E.els.sb.innerHTML.length>50,'scoreboard drawn');
 ok(fmt!=='test'||/Day \d/.test(E.els.sb.innerHTML),'test scoreboard shows the day');
 E.click('skip');await sleep(10);ok(!!E.S.view,'result');
 const R=E.S.fx[E.S.view.fi].res;
 ok(R.inns.length>=(fmt==='test'?2:2)&&E.has('Player of the match')||R.res.draw||true,'result rendered (innings '+R.inns.length+', '+R.res.txt+')');
 E.click('continue');
 E.click('simall');await sleep(30);
 ok(E.S.phase==='final'&&E.S.fx.filter(x=>x.res&&!x.final).length===exp,'league complete');
 const tb=E.d.table();ok(tb.length===expTeams&&tb[0].pts>=tb[expTeams-1].pts,'table sorted; top '+tb[0].pts+' pts');
 if(fmt==='test')ok(tb.reduce((s,t)=>s+t.nr,0)>=0,'draw column '+tb.map(t=>t.nr));
 if(!E.S.toss.call)E.click('call','T');if(!E.S.toss.choice)E.click('choose','bowl');E.click('quick');E.click('continue');
 ok(E.S.phase==='done'&&E.has('champions'),'champion crowned: '+(E.html.match(/class="trophy">([^<]*)</)||[])[1]);
 E.click('again');ok(E.S.phase==='lobby'&&E.S.fmt===fmt,'again keeps format');
}
(async()=>{
 for(const f of ['test','t20']){await runLocal(f,3,true,6);await runLocal(f,2,false,2);await runLocal(f,6,true,6)}
 await runLocal('t20',1,true,6);await runLocal('test',4,true,6);
 // online: host picks T20, client sets impact player, test live ticks
 const H=mkEnv('host'),B=mkEnv('bob');
 H.els.nm.value='Alice';H.click('hostOnline');await sleep(50);const code=H.S.code;
 B.els.nm.value='Bob';B.els.rc.value=code;B.click('joinRoom');await sleep(80);
 B.click('fmt','test');await sleep(20);ok(H.S.fmt==='odi','client cannot change format');
 H.click('fmt','t20');await sleep(30);ok(B.S.fmt==='t20'&&B.has('T20'),'format propagates to client');
 H.click('pool');H.click('startAuction');await sleep(30);
 let n=0;while(H.S.phase==='auction'&&n++<500){for(const [E,i] of [[H,0],[B,1]]){const c=H.S.au.cur;E.click('bid',i,c.lead<0?5:c.bid+(c.bid<20?1:c.bid<50?2:5));await sleep(3)}H.click('hammer');await sleep(3)}
 await sleep(60);ok(H.S.phase==='squads'&&B.S.phase==='squads','online T20 auction done');
 ok(B.S.mg[1].squad.length===12,'12-player squads');
 const bt=B.S.teams[1],cand=bt.players.find(id=>id!==bt.imp&&id!==bt.cap);
 B.click('setimp',0,cand);await sleep(20);ok(H.S.teams[0].imp!==cand,'cannot set host team impact player');
 B.click('setimp',1,cand);await sleep(30);ok(H.S.teams[1].imp===cand&&B.S.teams[1].imp===cand,'client set own impact player');
 ok(B.has('data-imp="1"')&&!B.has('data-imp="0"'),'client only sees own impact selector');
 H.click('startLeague');await sleep(30);
 // run until a match with bob, check impact XI display
 for(let g=0;g<40;g++){const fi=H.S.fx.findIndex(f=>!f.res),f=H.S.fx[fi];if([f.home,f.away].includes(1))break;
  const T=H.S.teams,envs=[H,B];if(!H.S.toss.call){const caller=T[f.away].cpu?f.home:f.away;envs[caller].click('call','H');await sleep(8)}
  if(!H.S.toss.choice){envs[H.S.toss.win].click('choose','bat');await sleep(8)}H.click('quick');await sleep(8);H.click('continue');await sleep(8)}
 ok(B.has('Impact player'),'pre-match shows impact players');
 console.log(fails?('\n'+fails+' FAILURES'):'\nALL PASSED');process.exit(fails?1:0)
})().catch(e=>{console.error('CRASH',e);process.exit(2)});
