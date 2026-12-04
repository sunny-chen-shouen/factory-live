import assert from 'node:assert/strict';import fs from 'node:fs';import {JSDOM} from 'jsdom';
const dom=new JSDOM('<div id="app"></div>',{url:'https://test.invalid/#/',runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;w.scrollTo=()=>{};w.matchMedia=()=>({matches:true});
for(const f of ['qrlib','calc','api','i18n','core','views_team','views_screen','views_host','classroom','fx','juice'])w.eval(fs.readFileSync('app/'+f+'.js','utf8'));
const FL=w.FL,C=w.FLCalc,api=FL.api;FL.boot=()=>{};let now=Date.now();w.Date.now=()=>now;FL.store.serverNow=()=>now;
const code=await api.create('test-key');FL.host={code,key:'test-key'};FL.store.snap=await api.snapshot(code);FL.store.refresh=async()=>{FL.store.snap=await api.snapshot(code);};
await api.hostSet(code,'test-key',{params:{classroom_v2:true,extended_rounds:true,roster:{names:C.defaultRoster(14)},practice_secs:30,trial_secs:30,secs:60}});await FL.store.refresh();
const identities=[];for(let i=0;i<14;i++)identities.push(await api.join(code,C.defaultRoster(14)[i],i+1,i%2?3:4));await FL.store.refresh();
// Changing attendance must preserve the selected table, not silently join table 1.
FL.me=null;w.history.replaceState({},'','#/team/'+code);FL.render(true);await new Promise(r=>setTimeout(r,25));
let joinTable=w.document.querySelector('#v_table');assert.ok(joinTable);joinTable.value='2';joinTable.dispatchEvent(new w.Event('change',{bubbles:true}));FL.acts.vpresent({dataset:{n:'3'}});assert.equal(w.document.querySelector('#v_table').value,'2');await FL.acts.vjoin();await new Promise(r=>setTimeout(r,25));assert.equal(FL.me.team_id,identities[1].team_id,'joins selected three-person factory');FL.store.stop();FL.store.snap=await api.snapshot(code);
FL.me=identities[0];FL.ls.set('fl_me',JSON.stringify(FL.me));
const patch=async(p)=>{await api.hostSet(code,'test-key',p);await FL.store.refresh();};
const start=async(L)=>{await patch({shift:{phase:FL.snap().session.phase,id:'s'+FL.snap().session.flow_epoch,L,secs:C.shiftSeconds(FL.snap().session.params,FL.snap().session.phase)}});now=FL.snap().session.shift.ends_at+1;};
await patch({phase:'practice',shift:{}});await start();await patch({phase:'trial',shift:{}});
for(const L of [1,2,3,4]){await start(L);let s=FL.snap();for(let i=0;i<14;i++){if(s.teams.find(t=>t.id===identities[i].team_id).present<L)continue;await api.reportSelf(identities[i].team_id,identities[i].token,'trial',L,3*L,s.session.shift.id,s.session.flow_epoch,10);}await FL.store.refresh();}
await patch({phase:'market',shift:{}});await patch({phase:'decide0',params:{market_published:true},shift:{}});
function render(role){w.history.replaceState({},'','#/'+role+'/'+code);FL.render(true);return w.document.querySelector('#app');}
render('team');assert.equal(w.document.querySelectorAll('[data-act=vhire]').length,5);
// Autosave failure, retry, and latest intent. No Saved before server acknowledgment.
const original=api.decideV2;let release,fail=true,calls=[];
api.decideV2=(...args)=>{calls.push(args);if(fail){fail=false;return Promise.reject(new Error('network'));}return new Promise(res=>{release=()=>original(...args).then(res);});};
FL.acts.vhire({dataset:{lv:'1'}});await new Promise(r=>setTimeout(r,0));assert.match(render('team').textContent,/Not saved/);FL.acts.vretry();await new Promise(r=>setTimeout(r,0));assert.match(render('team').textContent,/Saving/);FL.acts.vhire({dataset:{lv:'2'}});FL.acts.vhire({dataset:{lv:'3'}});assert.equal(calls.length,2,'latest intent waits behind active request');await release();await new Promise(r=>setTimeout(r,0));assert.equal(calls.length,3);assert.equal(calls[2][4],3);await release();await new Promise(r=>setTimeout(r,0));assert.match(render('team').textContent,/Saved/);assert.equal((await api.myDecisions(FL.me.team_id,FL.me.token))[0].L,3);api.decideV2=original;
for(const per of [0,1,2]){
 if(per>0)await patch({phase:'decide'+per,shift:{}});
 for(let i=0;i<14;i++)await api.decideV2(identities[i].team_id,identities[i].token,per,per<2||i%3!==1,Math.min(i%5,i%2?3:4),FL.snap().session.flow_epoch,now*1000+i+1);
 await FL.store.refresh();await patch({phase:'run'+per,reveal:per,shift:{}});await start();let s=FL.snap();
 // Empty must not submit, but 0 is valid and can be corrected.
 FL.me=identities[2];FL.myDec=await api.myDecisions(FL.me.team_id,FL.me.token);render('team');
 let inp=w.document.querySelector('#v_output');if(inp&&per===0){const real=FL.api.reportSelf;FL.api.reportSelf=()=>Promise.reject(new TypeError('Failed to fetch'));inp.value='4';await FL.acts.vreport({dataset:{kind:'p0',lv:'2'}}).catch(()=>{});const el=render('team');assert.ok(el.querySelector('.v-output [role=alert]'),'failed submit is visible');assert.ok(el.querySelector('[data-act=vreport]')&&el.querySelector('#v_output').value==='4','retry keeps the typed number');assert.doesNotMatch(el.textContent,/Submitted:/);FL.api.reportSelf=real;inp=w.document.querySelector('#v_output');}if(inp){inp.value='';await FL.acts.vreport({dataset:{kind:'p'+per,lv:'2'}});assert.match(render('team').textContent,/whole number from 0 to 200/);inp=w.document.querySelector('#v_output');inp.value='0';await FL.acts.vreport({dataset:{kind:'p'+per,lv:'2'}});assert.match(render('team').textContent,/Submitted: 0/);{const el=render('team');assert.ok(!el.querySelector('#v_output'),'no input after submit');assert.ok(!el.querySelector('[data-act=vreport]'),'no correction button');assert.match(el.textContent,/ask your TA/);}{const rr=FL.snap().runs.find(r=>r.team_id===FL.me.team_id&&r.kind==='p'+per);await api.hostRunV2(code,'test-key',FL.me.team_id,'p'+per,rr.L,10,FL.snap().session.flow_epoch);}await FL.store.refresh();assert.match(render('team').textContent,/Submitted: 10/,'TA correction reaches the phone');}
 s=FL.snap();for(let i=0;i<14;i++){const tm=s.teams.find(t=>t.id===identities[i].team_id),d=C.decisionOf(s.decisions,tm.id,per);if(d.renew&&d.L>0)await api.reportSelf(tm.id,identities[i].token,'p'+per,d.L,[0,6,10,12,13][d.L],s.session.shift.id,s.session.flow_epoch,now*1000+i+10);}
 await FL.store.refresh();await patch({phase:'ledger'+per,shift:{}});
}
await patch({phase:'debrief',shift:{}});FL.me=identities[1];FL.myDec=await api.myDecisions(FL.me.team_id,FL.me.token);
const complete=JSON.parse(JSON.stringify(FL.snap()));let screens=0;
for(const lang of ['en','zh']){FL.lang=lang;for(const phase of C.phasesFor(complete.session.params)){FL.store.snap=JSON.parse(JSON.stringify(complete));FL.store.snap.session.phase=phase;if(/^decide/.test(phase))FL.store.snap.decisions=FL.store.snap.decisions.filter(d=>d.period!==C.phasePeriod(phase));if(['practice','trial'].includes(phase)||/^run/.test(phase))FL.store.snap.session.shift={id:'display',phase,L:4,starts_at:now-40000,ends_at:now-1,secs:30};for(const role of ['team','host','screen']){const el=render(role),txt=el.textContent;assert.ok(!txt.includes('⟦'),phase+' '+role+' missing key');assert.ok(!txt.includes('undefined'),phase+' '+role+' undefined');assert.ok(!/neighbour|neighbor|Lock in|forecast|best headcount|鄰桌|鎖定決策|預測/.test(txt),phase+' '+role+' obsolete/spoiler text');if(lang==='en')assert.ok(!/[\u3400-\u9fff]/.test(txt),phase+' '+role+' Chinese leak');if(role==='team'){assert.equal(el.querySelectorAll('[data-act=leave]').length,0);assert.equal(el.querySelectorAll('[data-act=lock1],[data-act=lock2]').length,0);}if(role==='screen'&&/^decide/.test(phase)){assert.equal(el.querySelectorAll('.v-tiles .fac.open').length,0,'no private hiring leaked by art');assert.equal(el.querySelectorAll('.v-tiles .fac.exit').length,0);}screens++;}}}
FL.store.snap=complete;const csv=FL.classroom.csv(complete);assert.ok(csv.includes('N/A'));assert.ok(!csv.includes('predict'));assert.ok(csv.includes('round_3_lease'));assert.equal(csv.split('\n').length,15);assert.ok(render('team').textContent.includes(FL.t('v_final')));
// Emergency exports may have decisions but no scored output. Keep unknown
// financial cells explicit; never serialize JavaScript's undefined value.
const interrupted=JSON.parse(JSON.stringify(complete));
interrupted.runs=interrupted.runs.filter(r=>r.kind==='trial');
const interruptedCSV=FL.classroom.csv(interrupted);
assert.ok(!interruptedCSV.includes('undefined'),'incomplete export must not contain undefined');
const interruptedRows=interruptedCSV.replace(/^\ufeff/,'').split('\n').map(line=>line.slice(1,-1).split('\",\"'));
for(const row of interruptedRows.slice(1))for(const k of [1,2,3]){
 const L=row[interruptedRows[0].indexOf('round_'+k+'_workers')];
 if(+L>0)assert.equal(row[interruptedRows[0].indexOf('round_'+k+'_wages')],'MISSING');
}
// Practice never requests a scored report; a running projector never says to wait.
FL.lang='en';FL.store.snap=JSON.parse(JSON.stringify(complete));FL.store.snap.session.phase='practice';FL.store.snap.session.shift={id:'practice-cue',phase:'practice',starts_at:now-30000,ends_at:now-1,secs:30};assert.ok(!render('host').textContent.includes(FL.t('v_report_cue')));assert.ok(!render('screen').textContent.includes(FL.t('v_report_cue')));
FL.store.snap.session.phase='trial';FL.store.snap.session.shift={id:'running-cue',phase:'trial',L:2,starts_at:now-1000,ends_at:now+29000,secs:30};assert.ok(!render('screen').textContent.includes(FL.t('v_wait_cue')));
assert.ok(!render('host').textContent.includes(FL.t('v_wait_cue')),'running host must not instruct factories to wait');
FL.store.snap=JSON.parse(JSON.stringify(complete));
// Saving state hydrates after asynchronous private decision fetch (refresh recovery).
FL.store.snap.session.phase='decide2';FL.myDec=[];FL.me=identities[4];render('team');FL.myDec=await api.myDecisions(FL.me.team_id,FL.me.token);render('team');assert.equal(FL.classroom.currentSave(FL.snap()).renew,false);
// An open advanced panel must remain open during same-stage refreshes.
FL.store.snap=JSON.parse(JSON.stringify(complete));FL.H.tab='tools';render('host');const panel=w.document.querySelector('.v-host details');panel.open=true;FL.render(true);assert.equal(w.document.querySelector('.v-host details').open,true);
FL.H.tab='control';
// Pause/Resume lives in the main command bar, and pausing (which bumps flow_epoch)
// must not collapse the TA proxy-entry panel the host had open.
FL.store.snap=JSON.parse(JSON.stringify(complete));FL.store.snap.session.phase='run1';FL.store.snap.session.shift={id:'pause-run',phase:'run1',starts_at:now-5000,ends_at:now+55000,secs:60};
let hostEl=render('host');assert.ok(hostEl.querySelector('.v-command [data-act=vpause]'),'pause is a main command');assert.ok(!hostEl.querySelector('.v-exceptions [data-act=vpause]'),'pause not duplicated in advanced');
const ta=hostEl.querySelector('details.v-overrides');assert.ok(ta);ta.open=true;
FL.store.snap.session.flow_epoch=(FL.store.snap.session.flow_epoch||0)+1;Object.assign(FL.store.snap.session.shift,{paused_at:now,pre_left:0,run_left:55000});FL.render(false);
hostEl=w.document.querySelector('#app');assert.equal(hostEl.querySelector('details.v-overrides').open,true,'TA panel stays open across pause');
const resume=hostEl.querySelector('.v-command [data-act=vpause]');assert.ok(resume&&resume.classList.contains('primary'));assert.equal(resume.textContent,FL.t('v_resume'));
{// Pause/resume must store whole-millisecond times: the server casts them to integers.
const realSet=FL.api.hostSet,realNow=FL.store.serverNow;let sent=[];FL.api.hostSet=function(c,k,p){sent.push(p);return Promise.resolve(1);};FL.store.serverNow=()=>now+0.5;
FL.store.snap.session.shift={id:'pause-run',phase:'run1',starts_at:now-5000.25,ends_at:now+55000.25,secs:60};FL.acts.vpause();
FL.store.snap.session.shift=Object.assign({},sent[0].shift);FL.acts.vpause();
for(const p of sent)for(const k of ['starts_at','ends_at','paused_at','pre_left','run_left'])if(p.shift[k]!=null)assert.ok(Number.isInteger(p.shift[k]),k+' is an integer');
assert.ok(sent.length===2&&sent[1].shift.paused_at==null,'resume clears pause');FL.api.hostSet=realSet;FL.store.serverNow=realNow;}
FL.store.snap.session.shift={id:'pause-run',phase:'run1',starts_at:now-61000,ends_at:now-1000,secs:60};assert.ok(!render('host').querySelector('[data-act=vpause]'),'no pause after the bell');
// A teacher-only recovery link restores the same factory without clearing scores.
FL.store.snap=JSON.parse(JSON.stringify(complete));const recovery=await api.hostRejoinV2(code,'test-key',identities[3].team_id,FL.snap().session.flow_epoch);const beforeRecovery=FL.snap().runs.length;
await assert.rejects(()=>api.joinV2(code,4,3,'x'.repeat(64)),/table_taken/);
w.history.replaceState({},'','#/team/'+code+'/'+recovery.team_id+'/'+recovery.token);assert.equal(FL.tryRecovery({role:'team',code}),true);await new Promise(r=>setTimeout(r,25));assert.equal(FL.me.team_id,recovery.team_id);FL.store.snap=await api.snapshot(code);assert.equal(FL.snap().runs.length,beforeRecovery);
// Reset fences delayed work in the local backend too.
const ep=FL.snap().session.flow_epoch;await api.hostReset(code,'test-key','runs');await FL.store.refresh();FL.store.listeners.forEach(fn=>fn(FL.snap()));assert.equal(FL.myDec.length,0,'reset clears cached private choices');await assert.rejects(()=>api.decideV2(FL.me.team_id,FL.me.token,2,true,1,ep,now*1000+100),/stale_phase/);
// The teacher console can sign out of a room (needed to switch from the rehearsal room to the real one).
FL.store.snap=JSON.parse(JSON.stringify(complete));FL.H.tab='tools';{const hostSaved=FL.host;let hEl=render('host');const lb=hEl.querySelector('.v-leave-room [data-act=vleaveroom]');assert.ok(lb,'leave-room button in Tools');FL.acts.vleaveroom(lb);assert.equal(lb.dataset.armed,'1','first press arms');assert.ok(FL.host,'first press only arms');FL.acts.vleaveroom(lb);assert.equal(FL.host,null,'second press signs out');assert.equal(w.localStorage.getItem('fl_host'),null);FL.host=hostSaved;}
w.close();console.log('PASS classroom UI:',screens,'bilingual role/phase screens; local full flow, autosave failure/retry/coalescing, 0/blank/correction, identity recovery, privacy, CSV and reset');
