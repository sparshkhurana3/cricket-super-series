const {mkEnv,sleep}=require('./harness.js');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{
 const H=mkEnv('host'),B=mkEnv('bob'),C=mkEnv('cy'),X=mkEnv('late');
 // host a room
 H.els.nm.value='Alice';H.sb.document.getElementById('nm').value='Alice';
 H.click('hostOnline');await sleep(60);
 const code=H.S.code;ok(/^[A-Z2-9]{5}$/.test(code),'room code '+code);ok(H.S.phase==='lobby'&&H.has(code),'host sees lobby + code');
 // wrong code
 X.els.nm.value='Zed';X.els.rc.value='ZZZZZ';X.click('joinRoom');await sleep(80);
 ok(X.S.phase==='menu'&&X.has('not found'),'bad code rejected with message');
 // join B and C
 for(const [E,n] of [[B,'Bob'],[C,'Cy']]){E.els.nm.value=n;E.els.rc.value=code.toLowerCase();E.click('joinRoom');}
 await sleep(120);
 ok(H.S.mg.length===3,'host has 3 managers: '+H.S.mg.map(m=>m.n));
 ok(B.S.phase==='lobby'&&B.S.mg.length===3&&B.S.mg[1].mine===true&&B.S.mg[0].mine===false,'bob sees lobby, own seat flagged');
 ok(B.has('Waiting for the host')&&!B.has('data-a="pool"'),'client has no start button');
 ok(H.has('Kick')&&!B.has('Kick'),'only host sees kick');
 // rename via change
 B.change('[data-nm]','nm','Bobby',1);await sleep(30);
 ok(H.S.mg[1].n==='Bobby','client rename applied on host');
 // XSS name
 C.change('[data-nm]','nm','<img onerror=x>',2);await sleep(30);
 ok(!H.S.mg[2].n.includes('<'),'name sanitised: '+H.S.mg[2].n);
 // bob cannot rename cy's seat
 B.change('[data-nm]','nm','Hack',2);await sleep(30);
 ok(H.S.mg[2].n!=='Hack','cannot rename someone else');
 // CPU summary: 3 humans + 3 cpu
 ok(H.has('6 teams')&&H.has('60 league matches'),'summary 6 teams / 60 matches');
 H.click('cpufill','0');await sleep(20);ok(B.has('chose no CPU teams')&&B.has('3 teams'),'no-CPU option propagates (3 teams)');
 H.click('cpufill','1');await sleep(20);
 // client cannot start
 B.click('pool');await sleep(20);ok(H.S.phase==='lobby','client cannot open pool');
 H.click('pool');await sleep(30);ok(B.S.phase==='pool','pool opens for clients');
 // late joiner rejected after lobby
 X.els.nm.value='Zed';X.els.rc.value=code;X.click('joinRoom');await sleep(100);
 ok(X.S.phase==='menu'&&X.has('already started'),'late joiner rejected');
 B.click('startAuction');await sleep(20);ok(H.S.phase==='pool','client cannot start auction');
 H.click('startAuction');await sleep(30);ok(C.S.phase==='auction','auction starts everywhere');
 // bid buttons: each client sees only own
 ok(B.has('data-a="bid" data-v="1"')&&!B.has('data-a="bid" data-v="2"')&&!B.has('data-a="hammer"'),'bob sees only his bid button, no hammer');
 ok(H.has('data-a="bid" data-v="0"')&&!H.has('data-a="bid" data-v="1"')&&H.has('data-a="hammer"'),'host sees own bid + hammer');
 // stale-price bid
 H.click('bid',0,5);await sleep(20);ok(B.S.au.cur.lead===0&&B.S.au.cur.bid===5,'host bid propagates');
 B.click('bid',1,5);await sleep(20);ok(H.S.au.cur.lead===0,'stale-price bid rejected');
 B.click('bid',1,6);await sleep(20);ok(H.S.au.cur.lead===1&&H.S.au.cur.bid===6,'fresh bid accepted');
 C.click('bid',1,8);await sleep(20);ok(H.S.au.cur.lead===1,'cannot bid for another seat');
 // run the whole auction
 let n=0;
 while(H.S.phase==='auction'&&n++<400){
  const nb=H.d.S().au.cur.lead<0?5:null;
  for(const [E,i] of [[H,0],[B,1],[C,2]]){const c=H.S.au.cur;const price=c.lead<0?5:c.bid+(c.bid<20?1:c.bid<50?2:5);E.click('bid',i,price);await sleep(4)}
  H.click('hammer');await sleep(4)}
 await sleep(60);
 ok(H.S.phase==='squads'&&B.S.phase==='squads','auction finished -> squads after '+n+' lots');
 ok(H.S.teams.length===6&&H.S.teams.filter(t=>t.cpu).length===3,'6 teams (3 CPU)');
 ok(H.S.fx.length===60,'60 league fixtures');
 ok(H.S.mg.every(m=>m.squad.length===11),'all squads 11');
 // captain permission
 const bt=B.S.teams[1];B.click('startLeague');await sleep(20);ok(H.S.phase==='squads','client cannot start league');
 const cap=bt.players[3];B.change('[data-cap]','cap',cap,1);
 // change() stub passes value in element; fake setcap by act path
 await sleep(30);
 H.click('startLeague');await sleep(40);ok(C.S.phase==='league','league starts');
 // first fixture flow
 const fi=H.S.fx.findIndex(f=>!f.res),f0=H.S.fx[fi];
 ok(f0.wx&&H.S.toss&&H.S.toss.fi===fi,'weather + toss prepared on host');
 ok(B.S.fx[fi].wx===f0.wx,'clients share the same weather');
 // play matches until we find one involving bob, quick-simming the rest with the correct players doing the toss
 const envs=[H,B,C];
 const tossAll=async()=>{const fi=H.S.fx.findIndex(f=>!f.res),f=H.S.fx[fi],T=H.S.teams;
  if(!H.S.toss.call){const caller=T[f.away].cpu?f.home:f.away;envs[caller].click('call','H');await sleep(12)}
  if(!H.S.toss.choice){const w=H.S.toss.win;envs[w].click('choose','bat');await sleep(12)}};
 let driven=false;
 for(let g=0;g<60&&!driven;g++){
  const fi=H.S.fx.findIndex(f=>!f.res);const f=H.S.fx[fi];const T=H.S.teams;
  const humans=[f.home,f.away].filter(t=>!T[t].cpu);
  if(humans.includes(1)){
   const caller=T[f.away].cpu?f.home:f.away;
   const other=envs[caller===1?0:1];
   other.click('call','H');await sleep(15);ok(!H.S.toss.call,'non-caller cannot call toss');
   envs[caller].click('call','H');await sleep(20);ok(!!H.S.toss.call&&!!B.S.toss.call,'caller calls toss');
   if(!H.S.toss.choice){const w=H.S.toss.win;const WE=envs[w];const NW=envs[w===1?0:1];NW.click('choose','bat');await sleep(15);ok(!H.S.toss.choice,'only the toss winner can choose');WE.click('choose','bat');await sleep(20)}
   ok(!!H.S.toss.choice,'toss choice made');
   B.click('watch');await sleep(60);
   ok(!!H.S.pending&&!!B.S.pending&&!!B.S.pending.R.log,'live match visible on client (bob started it: '+humans.includes(1)+')');
   H.click('speed',10);await sleep(1200);
   ok(B.els.sb.innerHTML.includes('Innings'),'client scoreboard driven by host ticks');
   ok(B.els.feed.innerHTML.length>0,'client feed populated');
   ok(!B.has('data-a="skip"')&&H.has('data-a="skip"'),'only host has playback controls');
   B.d.NET.conn.close();await sleep(80);ok(H.S.mg[1].on===false,'host marks bob offline');
   await sleep(3200);ok(H.S.mg[1].on===true,'bob auto-reconnected');ok(!!B.S.pending||!!B.S.view,'bob state restored after reconnect');
   H.click('skip');await sleep(80);
   ok(!!H.S.view&&!!B.S.view&&B.has('Player of the match'),'result shown to all');
   B.click('continue');await sleep(20);ok(!!H.S.view,'client cannot continue');
   H.click('continue');await sleep(30);ok(!H.S.view&&!B.S.view,'host continues');
   driven=true}
  else{await tossAll();H.click('quick');await sleep(15);H.click('continue');await sleep(15)}
 }
 ok(driven,'found and drove a match involving bob');
 H.click('simall');await sleep(500);
 ok(['final','league'].includes(H.S.phase),'league auto-play reached: '+H.S.phase);
 console.log('phase',H.S.phase,'results',H.S.fx.filter(f=>f.res).length,'/',H.S.fx.length);
 if(H.S.phase==='final'){
  ok(H.S.fx.some(f=>f.final),'final fixture created');
  const fx=H.S.fx.find(f=>f.final);const ft=H.S.fx.findIndex(f=>f.final);
  // lite results for clients
  ok(!B.S.fx[0].res.inns[0].bc,'client gets lite results for old matches');
  const T=H.S.teams;
  if(!(H.S.toss&&H.S.toss.call)){const caller=T[fx.away].cpu?fx.home:fx.away;[H,B,C][caller].click('call','T');await sleep(20)}
  if(!H.S.toss.choice){const w=H.S.toss.win;[H,B,C][w].click('choose','bowl');await sleep(20)}
  H.click('quick');await sleep(60);
  H.click('continue');await sleep(40);
  ok(H.S.phase==='done'&&B.S.phase==='done'&&B.has('champions'),'series complete, champions shown to client');
  ok(B.has('Waiting')||B.has('host can start'),'client waits for host');
  H.click('again');await sleep(40);
  ok(H.S.phase==='lobby'&&B.S.phase==='lobby'&&B.S.mg.length===3,'new series returns everyone to the lobby');
 }
 // leaving in lobby removes seat, kick works
 C.click('reset');C.click('reset');await sleep(60);
 ok(C.S.phase==='menu','client leaves');
 await sleep(60);
 ok(H.S.mg.length===2,'leaving in the lobby frees the seat, len='+H.S.mg.length);
 console.log(fails?('\n'+fails+' FAILURES'):'\nALL PASSED');process.exit(fails?1:0)
})().catch(e=>{console.error('CRASH',e);process.exit(2)});
