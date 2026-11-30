/* Dedicated disposable QA rooms only. Never modifies an existing classroom room.
 * Run from src/: node test/classroom_live.mjs fast|official
 * Real wall clock: no forced advance and no SQL clock manipulation.
 */
import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),C=require('../app/calc.js'),{FLApi}=require('../app/api.js');
const cfg=/window.FL_CONFIG = \{ url: "([^"]+)", key: "([^"]+)"/.exec(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
const api=FLApi.SupabaseApi({url:cfg[1],key:cfg[2]});
const mode=process.argv[2]||'fast',official=mode==='official',dur=official?{practice_secs:30,trial_secs:30,secs:60}:{practice_secs:1,trial_secs:1,secs:1};
const key='qa-'+crypto.randomUUID(),started=Date.now(),names=C.defaultRoster(14);let s,seq=Date.now()*1000,steps=[],identities=[],code,expectedRejections=[];
const record=(phase,start,extra={})=>{const item={phase,seconds:Math.round((Date.now()-start)/100)/10,...extra};steps.push(item);console.log(JSON.stringify(item));};
const snap=async()=>{s=await api.snapshot(code);assert.equal(s.session.code,code);return s;};
const patch=async p=>{await api.hostSet(code,key,{...p,_epoch:s.session.flow_epoch});await snap();};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rejected=async(p,re)=>{await assert.rejects(p,re);const result={test:'expected rejection',expected:re.source,actual:'rejected as required',status:'PASS'};expectedRejections.push(result);console.log(JSON.stringify(result));};
async function shift(L){await patch({shift:{phase:s.session.phase,id:crypto.randomUUID(),L,secs:C.shiftSeconds(s.session.params,s.session.phase)},...(s.session.phase==='trial'?{params:{timing_locked:true}}:{})});
 // Wait the actual server duration plus preparation countdown, using clock offset.
 while(s.now<s.session.shift.ends_at){await sleep(Math.min(1000,s.session.shift.ends_at-s.now+80));await snap();}
 assert.equal(s.session.shift.secs,C.shiftSeconds(s.session.params,s.session.phase));
}
async function reports(kind,L){const sh=s.session.shift,epoch=s.session.flow_epoch;await Promise.all(identities.map(async(b,i)=>{const tm=s.teams.find(t=>t.id===b.team_id),d=kind==='trial'?null:C.decisionOf(s.decisions,tm.id,+kind[1]),workers=kind==='trial'?L:d&&d.renew?d.L:0;if(!workers||workers>tm.present)return;const q=(kind==='trial'?[0,3,5,6,7]:[0,6,10,12,13])[workers];const n=++seq;await api.reportSelf(b.team_id,b.token,kind,workers,q,sh.id,epoch,n);}));await snap();assert.equal(C.pendingV2(s).length,0);}
try{
 let at=Date.now();code=await api.create(key);await snap();await api.hostSet(code,key,{params:{classroom_v2:true,extended_rounds:true,roster:{names},p:2,w:6,F:12,...dur,qa_tag:'classroom-v2-'+mode}});await snap();identities=await Promise.all(names.map((name,i)=>api.joinV2(code,i+1,i%2?3:4,crypto.randomUUID()+crypto.randomUUID())));await snap();assert.equal(s.teams.length,14);record('lobby',at);
 // Saved identity and private data endpoints are re-read like a refreshed phone.
 assert.equal((await api.joinV2(code,1,4,identities[0].token)).token,identities[0].token);
 at=Date.now();await patch({phase:'practice',shift:{}});await shift();record('practice',at);
 at=Date.now();await patch({phase:'trial',shift:{}});
 for(const L of [1,2,3,4]){const trialStart=Date.now();await shift(L);await reports('trial',L);console.log(JSON.stringify({trial:L,seconds:Math.round((Date.now()-trialStart)/100)/10}));}record('trials',at);
 assert.equal(s.runs.filter(r=>r.kind==='trial').length,49); // 7*4 + 7*3
 const b=identities[0],sh=s.session.shift,ep=s.session.flow_epoch;
 await rejected(api.reportSelf(identities[1].team_id,identities[1].token,'trial',4,0,sh.id,ep,++seq),/bad_L/);
 await api.reportSelf(b.team_id,b.token,'trial',4,0,sh.id,ep,++seq);await api.reportSelf(b.team_id,b.token,'trial',4,7,sh.id,ep,++seq);await api.reportSelf(b.team_id,b.token,'trial',4,1,sh.id,ep,seq-1);await snap();assert.equal(s.runs.find(r=>r.team_id===b.team_id&&r.kind==='trial'&&r.L===4).q,7);assert.equal(s.runs.filter(r=>r.kind==='trial').length,49);
 at=Date.now();await patch({phase:'market',shift:{}});await patch({phase:'decide0',shift:{},params:{market_published:true}});record('market',at);
 for(const per of [0,1,2]){
  at=Date.now();if(per>0)await patch({phase:'decide'+per,shift:{}});
  const ep=s.session.flow_epoch;
  await rejected(api.hostSet(code,key,{phase:'run'+per,reveal:per,shift:{},_epoch:ep}),/teams_pending/);
  if(per===2){await api.decideV2(b.team_id,b.token,per,true,null,ep,++seq);await snap();assert.ok(!s.locked.some(d=>d.team_id===b.team_id&&d.period===per));}
  await Promise.all(identities.map((b,i)=>api.decideV2(b.team_id,b.token,per,per<2||i%3!==1,Math.min(i%5,i%2?3:4),ep,++seq)));await snap();
  assert.equal(s.locked.filter(d=>d.period===per).length,14);assert.ok(!s.decisions.some(d=>d.period===per));
  const originalSeq=++seq;await api.decideV2(b.team_id,b.token,per,true,1,ep,originalSeq);await api.decideV2(b.team_id,b.token,per,true,2,ep,originalSeq+2);await api.decideV2(b.team_id,b.token,per,true,3,ep,originalSeq+1);seq+=2;
  assert.equal((await api.myDecisions(b.team_id,b.token)).find(d=>d.period===per).L,2);
  await snap();await patch({phase:'run'+per,reveal:per,shift:{}});await rejected(api.decideV2(b.team_id,b.token,per,true,1,ep,++seq),/stale_phase/);
  await shift();await reports('p'+per);
  // TA correction and correction back, then compare all three views/CSV source data.
  await api.hostRunV2(code,key,b.team_id,'p'+per,2,11,s.session.flow_epoch);await snap();assert.equal(C.ledger(s.teams.find(t=>t.id===b.team_id),s).periods[per].profit,-2);
  await api.hostRunV2(code,key,b.team_id,'p'+per,2,10,s.session.flow_epoch);await snap();await patch({phase:'ledger'+per,shift:{},reveal:per});
  for(const tm of s.teams){const p=C.ledger(tm,s).periods[per];assert.ok(p.complete);assert.equal(p.profit,per===2&&!p.renew?0:[-12,-6,-4,-6,-10][p.L]);}
  record('round'+(per+1),at);
 }
 at=Date.now();await patch({phase:'debrief',shift:{},reveal:2});
 for(const tm of s.teams){const l=C.ledger(tm,s);assert.equal(l.total,[0,1,2].reduce((sum,k)=>sum+l.periods[k].profit,0));}
 record('final_validation_export',at);
 const final={status:'PASS',expected_rejections:expectedRejections,mode,kind:'14 simulated API clients, real wall clock; not a human rehearsal',code,started_at:new Date(started).toISOString(),completed_at:new Date().toISOString(),durations:dur,steps,total_seconds:Math.round((Date.now()-started)/100)/10,snapshot:s};
 // Capability secrets stay in gitignored fixture only, never in report artifacts.
 fs.writeFileSync(new URL('.classroom_'+mode+'.json',import.meta.url),JSON.stringify({code,key,identities,snapshot:s},null,2));
 fs.mkdirSync(new URL('../../docs/qa/',import.meta.url),{recursive:true});fs.writeFileSync(new URL('../../docs/qa/'+mode+'_timing.json',import.meta.url),JSON.stringify(final,null,2));
 console.log('PASS live classroom v2 '+mode+' room '+code+' total '+final.total_seconds+'s');
}catch(err){console.error(err);process.exitCode=1;}
