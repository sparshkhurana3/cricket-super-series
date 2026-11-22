const {mkEnv,sleep}=require('./harness.js');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
async function runLocal(nHum,cpuFill,expTeams,expMatches){
 const E=mkEnv('loc');E.click('localGame');
 while(E.S.mg.length<nHum)E.click('addlocal');
 while(E.S.mg.length>nHum)E.click('rmlocal',E.S.mg.length-1);
 E.click('cpufill',cpuFill?'1':'0');
 if(expTeams<2){E.click('pool');ok(E.S.phase==='lobby','['+nHum+'/'+cpuFill+'] needs >=2 teams: blocked');return}
 E.click('pool');E.click('startAuction');
 let n=0;while(E.S.phase==='auction'&&n++<600){for(let i=0;i<nHum;i++){const c=E.S.au.cur;E.click('bid',i,c.lead<0?5:c.bid+(c.bid<20?1:c.bid<50?2:5))}E.click('hammer')}
 ok(E.S.phase==='squads','['+nHum+' human, cpuFill='+cpuFill+'] auction done in '+n);
 ok(E.S.teams.length===expTeams,'teams='+E.S.teams.length+' expect '+expTeams);
 ok(E.S.fx.length===expMatches,'fixtures='+E.S.fx.length+' expect '+expMatches);
 ok(new Set(E.S.teams.map(t=>t.short)).size===expTeams,'unique short codes '+E.S.teams.map(t=>t.short));
 const pairs={};E.S.fx.forEach(f=>{const k=[f.home,f.away].sort()+'';pairs[k]=(pairs[k]||0)+1});
 ok(Object.values(pairs).every(v=>v===4)&&Object.keys(pairs).length===expTeams*(expTeams-1)/2,'every pair meets exactly 4 times');
 const hc={};E.S.fx.forEach(f=>{hc[f.home+'@'+f.venue]=1});
 ok(E.S.teams.every((t,i)=>Object.keys(hc).filter(k=>k.startsWith(i+'@')).length===2),'each team uses 2 home grounds');
 ok(E.S.teams.every(t=>t.players.length>=11||!t.cpu===true),'CPU squads >=11');
 E.click('startLeague');
 // one match through the full local UI (all seats controllable)
 const f=E.S.fx[0];if(!E.S.toss.call){E.click('call','H')}if(!E.S.toss.choice)E.click('choose','bat');
 E.click('watch');ok(!!E.S.pending,'live match starts');E.click('skip');await sleep(10);ok(!!E.S.view,'result');E.click('continue');
 E.click('simall');await sleep(20);
 ok(E.S.phase==='final'&&E.S.fx.filter(x=>x.res&&!x.final).length===expMatches,'league complete -> final');
 const ff=E.S.fx.find(x=>x.final);ok(ff&&ff.round===Math.max(...E.S.fx.filter(x=>!x.final).map(x=>x.round))+1,'final round number');
 if(!E.S.toss.call)E.click('call','T');if(!E.S.toss.choice)E.click('choose','bowl');E.click('quick');E.click('continue');
 ok(E.S.phase==='done'&&E.has('champions'),'champion crowned');
 E.click('again');ok(E.S.phase==='lobby'&&E.S.mg.length===nHum,'again -> lobby keeps managers')}
(async()=>{
 await runLocal(3,true,6,60);
 await runLocal(2,false,2,4);
 await runLocal(6,true,6,60);
 await runLocal(1,true,6,60);
 await runLocal(4,true,6,60);
 await runLocal(3,false,3,12);
 await runLocal(1,false,1,0);
 // host reload resumes room and keeps seats for rejoin
 const store={};
 const H=mkEnv('host',store),B=mkEnv('bob');
 H.els.nm.value='Alice';H.click('hostOnline');await sleep(40);const code=H.S.code;
 B.els.nm.value='Bob';B.els.rc.value=code;B.click('joinRoom');await sleep(80);
 H.click('pool');H.click('startAuction');await sleep(30);
 H.d.NET.peer.destroy();   // page unload
 const H2=mkEnv('host2',store);await sleep(10);
 ok(H2.S.phase==='auction'&&H2.d.NET.role==='host'&&H2.S.code===code,'host reload resumes online room state');
 await sleep(200);
 ok(H2.d.NET.peer&&H2.d.NET.peer.open,'room reopened under same code');
 await sleep(3500);
 ok(H2.S.mg[1].on===true&&B.S.phase==='auction','client rejoined reloaded host automatically');
 console.log(fails?('\n'+fails+' FAILURES'):'\nALL PASSED');process.exit(fails?1:0)
})().catch(e=>{console.error('CRASH',e);process.exit(2)});
