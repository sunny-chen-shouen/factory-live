import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {PGlite} from '@electric-sql/pglite';
const C=createRequire(import.meta.url)('../app/calc.js');
const db=new PGlite();await db.exec('create role anon nologin;create role authenticated nologin;');
for(const f of ['001_factory_live','002_search_path','003_extended_rounds','004_classroom_v2','005_factory_claims','006_reset_trial_scope'])await db.exec(fs.readFileSync('sql/'+f+'.sql','utf8'));
let checks=0;function ok(v,m){assert.ok(v,m);checks++;}
const q=async(s,p=[])=> (await db.query(s,p)).rows;
const reject=async(f,re)=>{await assert.rejects(f,re);checks++;};
const snap=async(code)=>(await q('select fl_snapshot($1) s',[code]))[0].s;
async function run(n){
 const key='classroom-test',code=(await q('select fl_create($1) c',[key]))[0].c;
 let s=await snap(code);const names=C.defaultRoster(14);
 await q('select fl_host_set($1,$2,$3)',[code,key,JSON.stringify({params:{classroom_v2:true,extended_rounds:true,roster:{names},practice_secs:30,trial_secs:30,secs:60}})]);
 let teams=[];for(let i=0;i<n;i++)teams.push((await q('select fl_join_v2($1,$2,$3,$4) j',[code,i+1,i%2?3:4,crypto.randomUUID()+crypto.randomUUID()]))[0].j);
 s=await snap(code);ok(s.teams.length===n,'mixed factories joined');
 await reject(()=>q('select fl_join_v2($1,1,2,$2)',[code,crypto.randomUUID()]),/bad_present/);
 await reject(()=>q('select fl_join_v2($1,15,4,$2)',[code,crypto.randomUUID()]),/bad_name/);
 const a=teams[0],b=teams[1];
 ok((await q('select fl_join_v2($1,1,4,$2) j',[code,a.token]))[0].j.token===a.token,'only the original claim restores identity');
 await reject(()=>q('select fl_join_v2($1,1,4,$2)',[code,crypto.randomUUID()]),/table_taken/);
 await reject(()=>q('select fl_join($1,$2,1,4)',[code,names[0]]),/refresh_required/);
 await reject(()=>q('select fl_host_rejoin_v2($1,$2,$3,$4)',[code,'wrong',a.team_id,s.session.flow_epoch]),/bad_host_key/);
 ok((await q('select fl_host_rejoin_v2($1,$2,$3,$4) j',[code,key,a.team_id,s.session.flow_epoch]))[0].j.token===a.token,'teacher can restore a phone without deleting scores');
 const patch=async(p)=>{s=await snap(code);await q('select fl_host_set($1,$2,$3)',[code,key,JSON.stringify({...p,_epoch:s.session.flow_epoch})]);s=await snap(code);};
 const finish=async()=>{await q("update fl_sessions set shift=jsonb_set(shift,'{ends_at}',to_jsonb(fl_now()-1)) where code=$1",[code]);s=await snap(code);};
 const start=async(L)=>{s=await snap(code);await patch({shift:{id:'test-'+s.session.flow_epoch,phase:s.session.phase,L,secs:C.shiftSeconds(s.session.params,s.session.phase)},...(s.session.phase==='trial'?{params:{timing_locked:true}}:{})});};
 await patch({phase:'practice',shift:{}});await start();
 await reject(()=>patch({phase:'trial',shift:{}}),/shift_not_finished/);
 await finish();await patch({phase:'trial',shift:{}});
 let firstEpoch;
 for(const L of [1,2,3,4]){
  await start(L);if(L===1)firstEpoch=s.session.flow_epoch;
  const ep=s.session.flow_epoch,id=s.session.shift.id;
  await reject(()=>q('select fl_report_self_v2($1,$2,$3,$4,0,$5,$6,1)',[a.team_id,a.token,'trial',L,id,ep]),/shift_not_finished/);
  await finish();
  await reject(()=>q('select fl_report_self_v2($1,$2,$3,$4,-1,$5,$6,1)',[a.team_id,a.token,'trial',L,id,ep]),/bad_q/);
  if(L===4)await reject(()=>q("select fl_report_self_v2($1,$2,'trial',4,0,$3,$4,1)",[b.team_id,b.token,id,ep]),/bad_L/);
  for(let i=0;i<n;i++){if(s.teams.find(t=>t.id===teams[i].team_id).present<L)continue;await q('select fl_report_self_v2($1,$2,$3,$4,$5,$6,$7,10)',[teams[i].team_id,teams[i].token,'trial',L,i===0?0:3*L,id,ep]);}
  s=await snap(code);ok(C.pendingV2(s).length===0,'all eligible trial reports complete');
  await q('select fl_report_self_v2($1,$2,$3,$4,0,$5,$6,10)',[a.team_id,a.token,'trial',L,id,ep]);
  await q('select fl_report_self_v2($1,$2,$3,$4,8,$5,$6,12)',[a.team_id,a.token,'trial',L,id,ep]);
  await q('select fl_report_self_v2($1,$2,$3,$4,1,$5,$6,11)',[a.team_id,a.token,'trial',L,id,ep]);
  s=await snap(code);ok(s.runs.find(r=>r.team_id===a.team_id&&r.kind==='trial'&&r.L===L).q===8,'latest report wins; retry and older request do not duplicate/revert');
 }
 ok(s.runs.filter(r=>r.team_id===b.team_id&&r.L===4).length===0,'3-person L4 remains missing/N/A not zero');
 await reject(()=>q('select fl_report_self_v2($1,$2,$3,1,1,$4,$5,99)',[a.team_id,a.token,'trial',s.session.shift.id,firstEpoch]),/stale_phase/);
 await reject(()=>q('select fl_report($1,$2,$3,$4,1,8)',[a.team_id,a.token,b.team_id,'trial']),/refresh_required/);
 await reject(()=>q('select fl_confirm($1,$2,$3,1,true)',[a.team_id,a.token,'trial']),/refresh_required/);
 await patch({phase:'market',shift:{}});await patch({phase:'decide0',shift:{},params:{market_published:true}});
 for(const per of [0,1,2]){
  s=await snap(code);const ep=s.session.flow_epoch;
  await reject(()=>q('select fl_decide_v2($1,$2,$3,true,2,$4,1)',[a.team_id,'wrong',per,ep]),/bad_team_token/);
  await reject(()=>q('select fl_decide_v2($1,$2,$3,true,2,$4,1)',[a.team_id,a.token,per,ep-1]),/stale_phase/);
  await reject(()=>patch({phase:'run'+per,shift:{},reveal:per}),/teams_pending/);
  if(per===2){
   await q('select fl_decide_v2($1,$2,2,false,0,$3,2)',[a.team_id,a.token,ep]);
   await q('select fl_decide_v2($1,$2,2,true,null,$3,3)',[a.team_id,a.token,ep]);
   await q('select fl_decide_v2($1,$2,2,false,0,$3,2)',[a.team_id,a.token,ep]);
   s=await snap(code);ok(!s.locked.some(d=>d.team_id===a.team_id&&d.period===2),'renew without workers stays incomplete even after delayed exit');
   const mine=(await q('select fl_my_decisions($1,$2) d',[a.team_id,a.token]))[0].d.find(d=>d.period===2);ok(mine.L===null&&!mine.complete,'private incomplete decision restores null');
  }
  for(let i=0;i<n;i++){let L=i%5;L=Math.min(L,s.teams.find(t=>t.id===teams[i].team_id).present);let renew=per<2||i%3!==1;await q('select fl_decide_v2($1,$2,$3,$4,$5,$6,10)',[teams[i].team_id,teams[i].token,per,renew,L,ep]);}
  await q('select fl_decide_v2($1,$2,$3,true,2,$4,12)',[a.team_id,a.token,per,ep]);
  await q('select fl_decide_v2($1,$2,$3,true,1,$4,11)',[a.team_id,a.token,per,ep]);
  s=await snap(code);ok(!s.decisions.some(d=>d.period===per),'choices private before production');
  const mine=(await q('select fl_my_decisions($1,$2) d',[a.team_id,a.token]))[0].d.find(d=>d.period===per);ok(mine.L===2,'latest decision wins');
  if(per===0){await q('select fl_host_decide_v2($1,$2,$3,0,true,1,$4)',[code,key,a.team_id,ep]);await q('select fl_host_decide_v2($1,$2,$3,0,true,2,$4)',[code,key,a.team_id,ep]);ok((await q('select fl_my_decisions($1,$2) d',[a.team_id,a.token]))[0].d.find(d=>d.period===0).L===2,'TA can enter and correct hiring decision');}
  await reject(()=>patch({params:{p:3}}),/market_locked/);
  await patch({phase:'run'+per,reveal:per,shift:{}});
  await reject(()=>q('select fl_decide_v2($1,$2,$3,true,1,$4,14)',[a.team_id,a.token,per,ep]),/stale_phase/);
  await start();if(per===0){const shiftId=s.session.shift.id;await q("select fl_host_reset_v2($1,$2,'trial',$3)",[code,key,s.session.flow_epoch]);s=await snap(code);ok(s.session.shift.id===shiftId&&s.session.params.market_published,'clearing trials preserves the current scored clock and market');}await finish();
  for(const tm of s.teams){const d=C.decisionOf(s.decisions,tm.id,per);if(!d.renew||d.L===0){await reject(()=>q('select fl_report_self_v2($1,$2,$3,$4,0,$5,$6,1)',[tm.id,teams.find(t=>t.team_id===tm.id).token,'p'+per,d.L,s.session.shift.id,s.session.flow_epoch]),/not_producing/);continue;}const b=teams.find(t=>t.team_id===tm.id);await q('select fl_report_self_v2($1,$2,$3,$4,$5,$6,$7,10)',[tm.id,b.token,'p'+per,d.L,[0,6,10,12,13][d.L],s.session.shift.id,s.session.flow_epoch]);}
  s=await snap(code);ok(C.pendingV2(s).length===0,'stops/exits require no report');
  await q('select fl_host_run_v2($1,$2,$3,$4,2,11,$5)',[code,key,a.team_id,'p'+per,s.session.flow_epoch]);
  s=await snap(code);ok(C.ledger(s.teams.find(t=>t.id===a.team_id),s).periods[per].profit===-2,'TA correction updates calculations');
  await patch({phase:'ledger'+per,shift:{},reveal:per});
  if(per<2)await patch({phase:'decide'+(per+1),shift:{},reveal:per});
 }
 await patch({phase:'debrief',shift:{},reveal:2});s=await snap(code);
 for(const tm of s.teams){const l=C.ledger(tm,s);ok(l.total===[0,1,2].reduce((sum,k)=>sum+l.periods[k].profit,0),'total is exactly sum; no extra prepaid rent');}
 const other=(await q('select fl_create($1) c',[key]))[0].c;
 await reject(()=>q("select fl_host_run_v2($1,$2,$3,'trial',1,5,0)",[other,key,a.team_id]),/wrong_session/);
 await reject(()=>q("select fl_host_decide_v2($1,$2,$3,0,true,1,0)",[other,key,a.team_id]),/not_deciding|wrong_session/);
 await db.exec('set role anon');
 for(const table of ['fl_decisions','fl_secrets','fl_team_secrets'])await reject(()=>q('select * from '+table),/permission denied/);
 await reject(()=>q("select fl_pending_v2($1,false)",[code]),/permission denied/);
 await reject(()=>q("select fl_legacy_host_set($1,$2,'{}')",[code,key]),/permission denied/);
 await reject(()=>q('update fl_runs set q=9'),/permission denied/);
 await db.exec('reset role');
 const old=s.session.flow_epoch;await reject(()=>q('select fl_host_reset($1,$2,$3)',[code,key,'runs']),/refresh_required/);await q('select fl_host_reset_v2($1,$2,$3,$4)',[code,key,'runs',old]);s=await snap(code);ok(s.teams.length===n&&s.runs.length===0&&s.decisions.length===0&&s.session.flow_epoch>old,'reset preserves identities, clears scores, fences old work');
 await reject(()=>q('select fl_decide_v2($1,$2,0,true,1,$3,99)',[a.team_id,a.token,old]),/stale_phase/);
 await reject(()=>q("select fl_host_reset_v2($1,$2,'all',$3)",[code,key,old]),/stale_phase/);
 await reject(()=>q("select fl_host_team_v2($1,$2,$3,'{}',true,$4)",[code,key,a.team_id,old]),/stale_phase/);
}
await run(14);await run(13);
// Model acceptance independent of production estimates.
assert.deepEqual([0,1,2,3,4].map((L)=>C.profit(2,6,12,L,[0,6,10,12,13][L])),[-12,-6,-4,-6,-10]);checks++;
const old=(await q("select fl_create('legacy-check') c"))[0].c;
const oldA=(await q("select fl_join($1,'Legacy A',1,4) j",[old]))[0].j,oldB=(await q("select fl_join($1,'Legacy B',2,3) j",[old]))[0].j;
await q("select fl_host_set($1,'legacy-check','{\"phase\":\"decide1\"}')",[old]);await q('select fl_submit($1,$2,1,true,2,null)',[oldA.team_id,oldA.token]);
await q("select fl_host_set($1,'legacy-check','{\"phase\":\"run1\",\"reveal\":1}')",[old]);await q("select fl_report($1,$2,$3,'p1',2,10)",[oldB.team_id,oldB.token,oldA.team_id]);await q("select fl_confirm($1,$2,'p1',2,true)",[oldA.team_id,oldA.token]);
ok((await snap(old)).runs[0].q===10,'old-room API contract works after both migrations');
const countBefore=(await q('select count(*)::int n from fl_runs'))[0].n;
await db.exec(fs.readFileSync('sql/rollback_classroom_v2.sql','utf8'));
ok((await q('select count(*)::int n from fl_runs'))[0].n===countBefore,'rollback retains all data');ok((await snap(old)).runs[0].q===10,'rollback restores original snapshot contract');
await db.close();console.log('PASS classroom v2 SQL/local model:',checks,'assertions (14 and 13 factories)');
