/* Factory LIVE classroom v2. New rooms use this task-focused presentation;
   existing two/three-round rooms retain their original contracts and data. */
(function(){
  'use strict';
  var FL=window.FL,C=window.FLCalc,t=FL.t,e=FL.esc,sg=FL.sg;
  function a(k,zh,en){FL.dict['v_'+k]={zh:zh,en:en};}
  a('checkin_progress','已報到 {0} / {1}','Checked in {0} / {1}');
  a('host_ready','確認各桌狀態後，再開始下一步。','Check the factories, then start the next step.');
  a('recover_phone','恢復工廠手機','Restore a factory phone');
  a('cmp_title','和上一輪比較','Compared with the last round');
  a('cmp_change','變化','Change');
  a('cmp_r','第 {0} 輪','R{0}');
  a('cmp_more','多雇人','Hired more');
  a('cmp_same','人數不變','Same workers');
  a('cmp_fewer','少雇人','Hired fewer');
  a('cmp_up','利潤上升 {0} 家','profit up in {0}');
  a('cmp_renewed','續租','Renewed');
  a('cmp_exited','退出','Exited');
  a('cmp_avg','平均利潤 {0}','average profit {0}');
  a('cmp_zero','利潤 0','profit 0');
  a('cmp_legend','淺色＝上一輪，深色＝這一輪','Light = last round, dark = this round');
  a('leave_room','離開這個房間（開新房間用）','Leave this room (to create a new one)');
  a('leave_room_note','只會讓這台裝置登出教師台，房間和資料都留在伺服器上，可用 Resume a session 輸入房號和密碼回來。再按一次確認。','Signs this device out of the console only. The room and its data stay on the server; use Resume a session with the room code and password to come back. Press again to confirm.');
  a('recover_only','只將這個私人連結或 QR 提供給該工廠；不可投影。','Share this private link or QR only with this factory. Do not project it.');
  a('claimed','這桌已報到。請使用原手機，或請 TA 提供私人恢復連結。','This table is already checked in. Use its original phone or ask a TA for a private recovery link.');
  a('wait','等待主持者','Wait for the host');
  a('one_phone','每家工廠用一支手機報到。','One phone per factory.');
  a('choose_table','選擇你們的桌號','Choose your table');
  a('attendance','修改出席人數','Update attendance');
  a('joined','已加入，不需再次報到。','You are checked in. No need to join again.');
  a('available','實際出席人數','Students present');
  a('rules','生產規則','Production rules');
  a('rule_chain','每班只有一條鏈。第一條橡皮筋就是起始環，新的橡皮筋都要直接接在這條鏈上；不可另做小段再接上。','One chain per shift. Your first band is the starting ring. Add every new band to the same chain. Do not make separate pieces and join them later.');
  a('rule_workers','只有被雇用的工人可以碰橡皮筋、遞送或加工；其他人不可協助。','Only hired workers may touch, pass or link rubber bands. Others must not help.');
  a('rule_bell','鈴響立即放手。數仍完整連在鏈上的橡皮筋：產量＝鏈上的橡皮筋數 − 1（第一條不計）。','Hands off at the bell. Count the bands still fully linked: output (rings) = bands in the chain − 1. The first band does not count.');
  a('rule_invalid','斷裂、鬆脫、未完成或沒有接在鏈上的橡皮筋不計分。','Broken, loose, unfinished or unlinked bands do not count.');
  a('rule_count','本組自行計數，在巡場 TA 監督下送出產量；TA 有最終裁定權。','Count your own output and submit it under TA supervision. The TA makes the final ruling.');
  a('rule_clear','每班結束收走成品，下一班從一條新的橡皮筋重新開始。','Clear finished chains after each shift. Start the next shift with a fresh band.');
  a('rule_money','每輪利潤＝營收 − 當輪工資 − 當輪租金。','Profit each round = revenue − wages − rent.');
  a('produce','一條鏈。只有受雇工人可以操作。','One chain. Hired workers only.');
  a('practice','暖身不計分，不需回報產量。','Practice is unscored. No output report.');
  a('practice_workers','全組練習串接與計數','Everyone may practise linking and counting');
  a('count','本班產量','This shift’s output');
  a('output','本組合格產量','Your valid output');
  a('submit','送出','Submit');
  a('submitted','已送出 {0}。等待主持人進行下一步；如需更正，請找 TA。','Submitted: {0}. Waiting for the host. If it is wrong, ask your TA.');
  a('saving','儲存中…','Saving…');
  a('saved','已儲存','Saved');
  a('failed','尚未儲存，請重試。','Not saved. Please retry.');
  a('retry','重試儲存','Retry save');
  a('select','請先選擇。','Make a choice.');
  a('renew_incomplete','請選擇續租後的雇用人數，決策才會完成。','Choose workers to complete your renewal decision.');
  a('editable','點選即儲存，主持者進入生產前可修改。','Tap to save. Change your choice until production begins.');
  a('workers','雇用人數','Workers to hire');
  a('stop','停工 · 0','Stop · 0');
  a('stop_l','停工','Stop');
  a('renew','續租','Renew lease');
  a('exit','退出','Exit');
  a('lease12','前兩輪租金已預付，共 {0}，每輪分攤 {1}；工資每輪另計。','Rent for rounds 1–2 is prepaid: {0} total, allocated at {1} per round. Wages are charged each round.');
  a('lease3','第三輪續租另付 {0}；退出不付租金，該輪利潤為 0。','Renewing for round 3 costs {0}. Exit pays no rent and earns 0 this round.');
  a('rent_round','每輪租金','Rent / round');
  a('trial_data','試產資料與估計','Trial data & estimates');
  a('raw','實際試產產量 ({0}s)','Actual trial output ({0}s)');
  a('estimate','正式產量估計 ({0}s)','Estimated production output ({0}s)');
  a('estimate_note','估計＝實際試產 × {0}，並非正式生產結果。','Estimate = actual trial × {0}. It is not actual scored output.');
  a('missing','未完成','Missing');
  a('na','不適用','N/A');
  a('skip','這班需 {0} 人，你們有 {1} 人：自動跳過，不需回報。','This trial needs {0}; you have {1}. Automatically skipped. No report needed.');
  a('stopped','本輪停工，不需生產或回報。','Your factory is stopped. No production or report needed.');
  a('exited','本輪已退出，不需生產或回報。','Your factory has exited. No production or report needed.');
  a('no_decision','缺少有效決策，請找 TA 協助。','No complete decision. Ask a TA for help.');
  a('round','第 {0} 輪','Round {0}');
  a('results','實際結果','Actual results');
  a('final','保留這個畫面供 GT 使用','Save this screen for GT');
  a('screenshot','請截圖保存試產及三輪紀錄。','Take a screenshot of your trials and all three rounds.');
  a('actual','實際產量','Actual output');
  a('total','累計利潤','Total profit');
  a('renewal','第三輪租約','Round 3 lease');
  a('connection','連線與報到協助','Connection & check-in help');
  a('refresh','重新連線','Reconnect');
  a('change_room','更換房間／工廠','Change room / factory');
  a('change_note','再次按下將清除這支手機的報到身分，伺服器資料會保留。','Press again to clear this phone’s check-in. Server data stays saved.');
  a('lookup','讀取場次','Find session');
  a('bad_output','請輸入有效的非負整數，0 也需要明確送出。','Enter a non-negative whole number. Submit 0 explicitly when output is zero.');
  a('progress','已完成 {0} / {1}','Complete {0} / {1}');
  a('all_done','全部完成','All done');
  a('no_input','本階段不需提交資料','No submission in this stage');
  a('start','開始班次 · {0}s','Start shift · {0}s');
  a('start_trial_single','開始試產 · 1 人 · {0}s','Start trial · 1 worker · {0}s');
  a('start_trial','開始試產 · {0} 人 · {1}s','Start trial · {0} workers · {1}s');
  a('publish','公布市場並進入第一輪','Publish market & start decisions');
  a('next','下一步 · {0}','Next · {0}');
  a('running','班次進行中','Shift in progress');
  a('waiting_count','等待本組計數及回報','Count and submit your output');
  a('paused','暫停中','Paused');
  a('pause','暫停班次','Pause shift');
  a('resume','繼續班次','Resume shift');
  a('advanced','例外處理與進階操作','Exceptions & advanced controls');
  a('force','強制進入下一階段','Force next stage');
  a('force_note','尚有未完成資料或班次未結束。強制推進後學生無法再提交；資料將保持缺失。','Some data or shifts are unfinished. After forcing the next stage, students cannot submit; missing entries stay missing.');
  a('restart','重跑目前班次','Restart current shift');
  a('clear','清除目前班次','Clear current shift');
  a('restart_note','再按一次：這會清除目前班次的產量。','Press again: this clears output for the current shift.');
  a('team_data','工廠與資料','Factories & data');
  a('control','主持控制','Control');
  a('tools','工具','Tools');
  a('market','市場參數','Market parameters');
  a('timing','班次秒數','Shift durations');
  a('times','暖身 {0}s · 試產 {1}s · 生產 {2}s','Practice {0}s · trials {1}s · production {2}s');
  a('decision_cue','用手機選擇，點選即儲存。','Choose on your phone. Each tap saves.');
  a('report_cue','鈴響後數一數，在 TA 監督下送出；送出後由 TA 更正。','Count after the bell and submit under TA supervision. After submitting, only the TA can correct it.');
  a('wait_cue','放下橡皮筋，等待主持者開始。','Hands off the bands and wait for the host.');
  a('final_cue','手機截圖保存資料，接著進入 IT／GT。','Save your results on your phone, then continue to IT / GT.');
  a('stats','教師結果統計','Teacher results');
  a('loss','第 {0} 輪：虧損但仍生產 {1} 家','Round {0}: {1} factories produced at a loss');
  a('counts','第三輪：續租 {0} · 退出 {1} · 未完成 {2}','Round 3: renew {0} · exit {1} · missing {2}');
  a('incomplete','三輪資料未完整：{0} 家','Incomplete three-round records: {0}');
  a('rank','排名','Rank');
  a('ready','已儲存','Saved');
  a('skip_short','自動跳過','Skipped');
  a('intro','經營一家工廠：先試產，再做三輪決策。','Run a factory: test production, then make decisions over three rounds.');
  a('home_steps','報到 → 暖身 → 試產 → 三輪經營 → 保存結果','Check in → practise → trial runs → three rounds → save results');
  // Neutral instructions shared across roles. Legacy presentation remains readable for old rooms.
  FL.dict.extended_f_name={zh:'每輪租金 F',en:'Rent per round F'};
  FL.dict.home_question={zh:'你們會怎麼經營這家工廠？',en:'How will you run your factory?'};
  FL.dict.home_intro=FL.dict.v_intro;FL.dict.home_steps=FL.dict.v_home_steps;
  FL.dict.tagline=FL.dict.v_intro;
  FL.dict.cd_done_l={zh:'數整條鏈 − 1，再送出',en:'Count the chain − 1, then submit.'};
  var errors={stale_phase:['階段已更新，請重新整理後操作。','The stage changed. Refresh and try again.'],teams_pending:['還有工廠未完成。','Some factories are not finished.'],shift_not_finished:['請等待班次結束；若暫停中請先繼續。','Wait for the shift to finish; resume it if paused.'],market_locked:['決策開始後市場參數已鎖定。','Market parameters are fixed once decisions begin.'],refresh_required:['請重新整理以使用新版流程。','Refresh to use the new classroom flow.'],unsafe_restart:['重新開始會清除資料，請使用進階操作並確認。','Restarting clears output. Use advanced controls and confirm.'],unsafe_navigation:['請依序推進，或使用進階強制操作。','Advance in order, or use the advanced override.'],bad_sequence:['請重新整理後重試。','Refresh and try again.'],bad_decision:['請完成決策。','Complete your decision.']};
  Object.keys(errors).forEach(function(k){FL.dict['err_'+k]={zh:errors[k][0],en:errors[k][1]};});

  function v2(s){return !!(s&&s.session.params.classroom_v2);}
  function epoch(s){return s.session.flow_epoch||0;}
  function my(s){return FL.me&&FL.team(s,FL.me.team_id);}
  function lang(){return '<button class="btn sm ghost" data-act="lang">'+(FL.lang==='zh'?'EN':'ZH')+'</button>';}
  function bar(s,tm,host){return '<div class="topbar"><div class="brand"><i></i>'+t('app_title')+'</div><div class="grow"></div>'+(s?'<span class="pill solid">'+e(s.session.code)+'</span>':'')+lang()+'</div>'+(FL.store.online?'':'<div class="banner warn" role="alert">'+t('offline')+'</div>')+(tm?'<header class="v-identity"><div><h1>'+e(tm.name)+'</h1><div class="muted small">'+t('table_n',tm.table_no)+' · '+t('k_people',tm.present)+'</div></div>'+FL.factory('idle',0,{label:tm.name})+'</header>':'');}
  function rules(){return '<details class="v-rules"><summary>'+t('v_rules')+'</summary><ol>'+['chain','workers','bell','invalid','count','clear','money'].map(function(k){return '<li>'+t('v_rule_'+k)+'</li>';}).join('')+'</ol></details>';}
  function params(s){var p=s.session.params;return '<div class="v-market"><span>'+t('p_s')+' <b>'+p.p+'</b></span><span>'+t('w_s')+' <b>'+p.w+'</b></span><span>'+t('v_rent_round')+' <b>'+p.F+'</b></span></div>';}
  function lease(s,per){var p=s.session.params;return '<p class="small muted v-lease">'+(per<2?t('v_lease12',p.F*2,p.F):t('v_lease3',p.F))+'</p>';}
  function trialTable(s,tm,est){var p=s.session.params,secs=C.shiftSeconds(p,'trial'),prod=C.shiftSeconds(p,'run1'),pts=C.trialPoints(s.runs,tm.id);return '<table class="t v-trials"><thead><tr><th>'+t('c_workers')+'</th><th>'+t('v_raw',secs)+'</th>'+(est?'<th>'+t('v_estimate',prod)+'</th>':'')+'</tr></thead><tbody>'+[1,2,3,4].map(function(L){var q=pts[L],val=L>tm.present?t('v_na'):q==null?t('v_missing'):q;return '<tr><td>'+L+'</td><td>'+val+'</td>'+(est?'<td>'+(L>tm.present?t('v_na'):q==null?t('v_missing'):FL.n2(q*prod/secs))+'</td>':'')+'</tr>';}).join('')+'</tbody></table>'+(est?'<p class="tiny muted">'+t('v_estimate_note',FL.n2(prod/secs))+'</p>':'');}
  function history(s,tm,upto){var l=C.ledger(tm,s);return '<table class="t v-history"><thead><tr><th>'+t('round')+'</th><th>'+t('c_workers')+'</th><th>'+t('v_actual')+'</th><th>'+t('l_profit')+'</th></tr></thead><tbody>'+[0,1,2].filter(function(k){return upto==null||k<=upto;}).map(function(k){var p=l.periods[k];return '<tr><td>'+t('v_round',k+1)+'</td><td>'+(!p.decided?t('v_missing'):!p.renew?t('v_exit'):p.L)+'</td><td>'+(!p.decided?t('v_missing'):!p.renew?t('v_na'):p.q==null?t('v_missing'):p.q)+'</td><td>'+(p.complete?sg(p.profit):t('v_missing'))+'</td></tr>';}).join('')+'</tbody></table>';}
  function receipt(s,tm,per){var p=C.ledger(tm,s).periods[per];if(!p.complete)return '<div class="card"><h2>'+t('v_round',per+1)+'</h2><p>'+t('v_missing')+'</p></div>';return '<div class="receipt v-receipt"><div class="receipt-head"><b>'+e(tm.name)+'</b><span>'+t('v_round',per+1)+' · '+t('v_results')+'</span></div><table class="t"><tr><td>'+t('c_workers')+'</td><td>'+p.L+'</td></tr><tr><td>'+t('v_actual')+'</td><td>'+(p.renew?p.q:t('v_na'))+'</td></tr><tr><td>'+t('c_rev')+'</td><td>'+FL.n2(p.rev)+'</td></tr><tr><td>'+t('c_wage')+'</td><td>'+FL.n2(p.wage)+'</td></tr><tr><td>'+t('l_rent')+'</td><td>'+FL.n2(p.rent)+'</td></tr></table><div class="receipt-total"><span>'+t('l_profit')+'</span><b class="profit-value num">'+sg(p.profit)+'</b></div><div class="receipt-stamp"><span class="stamp sm" data-sk="vreceipt:'+s.session.code+':'+per+':'+p.profit+'">'+t('v_results')+'</span></div></div>';}
  function cmpCell(p,key){if(!p||!p.complete)return t('v_missing');if(p.period===2&&!p.renew){if(key==='L')return t('v_exit');if(key==='q')return t('v_na');}var v=p[key];return key==='L'||key==='q'?String(v):key==='profit'?sg(v):FL.n2(v);}
  function cmpDelta(a,b,key){if(!a||!b||!a.complete||!b.complete)return '';var va,vb;if(key==='L'){va=a.period===2&&!a.renew?0:a.L;vb=b.period===2&&!b.renew?0:b.L;}else if(key==='q'){va=a.q||0;vb=b.q||0;}else{va=a[key]||0;vb=b[key]||0;}var d=vb-va;return d===0?'0':sg(d);}
  function compareReceipt(s,tm,per){var l=C.ledger(tm,s),a=l.periods[per-1],b=l.periods[per];if(!b||!b.complete)return receipt(s,tm,per);var rows=[['L',t('c_workers')],['q',t('v_actual')],['rev',t('c_rev')],['wage',t('c_wage')],['rent',t('l_rent')],['profit',t('l_profit')]];return receipt(s,tm,per)+'<section class="card v-compare"><h2>'+t('v_cmp_title')+'</h2><table class="t v-compare-t"><thead><tr><th></th><th>'+t('v_cmp_r',per)+'</th><th>'+t('v_cmp_r',per+1)+'</th><th>'+t('v_cmp_change')+'</th></tr></thead><tbody>'+rows.map(function(r){return '<tr'+(r[0]==='profit'?' class="v-compare-total"':'')+'><td>'+r[1]+'</td><td>'+cmpCell(a,r[0])+'</td><td>'+cmpCell(b,r[0])+'</td><td>'+cmpDelta(a,b,r[0])+'</td></tr>';}).join('')+'</tbody></table></section>';}
  function final(s,tm){var l=C.ledger(tm,s),d=l.periods[2];return '<section class="card v-final"><h2>'+t('v_final')+'</h2><p class="small">'+t('v_screenshot')+'</p><h3>'+t('v_trial_data')+'</h3>'+trialTable(s,tm,true)+'<h3>'+t('round_history')+'</h3>'+history(s,tm)+'<p class="small">'+t('v_renewal')+': '+(!d.decided?t('v_missing'):t(d.renew?'v_renew':'v_exit'))+'</p><div class="v-total"><span>'+t('v_total')+'</span><b>'+sg(l.total)+'</b></div>'+params(s)+'</section>';}

  // One queue per phase/epoch. Requests are serialized, latest unsent choice replaces
  // older unsent intent; the server also fences sequence and epoch independently.
  var seq=0,save=null;
  function nextSeq(){var known=(FL.myDec||[]).reduce(function(m,d){return Math.max(m,d.client_seq||0);},0);seq=Math.max(seq+1,Math.floor(FL.store.serverNow())*1000,known+1);return seq;}
  function context(s){return s.session.code+':'+(FL.me?FL.me.team_id:'')+':'+s.session.phase+':'+epoch(s);}
  // A reset returns to check-in. Clear private cached decisions before a new run.
  FL.store.on(function(s){if(v2(s)&&s.session.phase==='lobby'){FL.myDec=[];save=null;}});
  function currentSave(s){var key=context(s);if(!save||save.key!==key){var per=C.phasePeriod(s.session.phase),d=(FL.myDec||[]).find(function(d){return d.period===per;});save={key:key,per:per,renew:d?d.renew:null,L:d?d.L:null,status:d?'saved':'empty',busy:false,next:null,error:null};}var d2=(FL.myDec||[]).find(function(d){return d.period===save.per;});if(save.status==='empty'&&d2){save.renew=d2.renew;save.L=d2.L;save.status='saved';}return save;}
  function saveStatus(x){return '<div class="v-save '+(x.status==='error'?'failed':'')+'" role="status" aria-live="polite">'+t(x.status==='saving'?'v_saving':x.status==='saved'?'v_saved':x.status==='error'?'v_failed':'v_select')+(x.status==='error'?' <button class="btn sm" data-act="vretry">'+t('v_retry')+'</button>':'')+'</div>';}
  function pump(x){if(x.busy||!x.next)return;var s=FL.snap();if(!s||context(s)!==x.key)return;var job=x.next;x.next=null;x.busy=true;x.status='saving';FL.render(true);
    FL.api.decideV2(job.team,job.token,x.per,job.renew,job.L,job.epoch,job.seq).then(function(res){
      if(save!==x||!FL.snap()||context(FL.snap())!==x.key)return;
      x.busy=false;
      if(x.next){pump(x);return;}
      if(!res||res.seq!==job.seq){x.status='error';x.error=job;FL.refreshMine();FL.render(true);return;}
      x.status='saved';x.error=null;FL.api.myDecisions(job.team,job.token).then(function(ds){if(save===x&&context(FL.snap())===x.key){FL.myDec=ds;FL.render(true);}}).catch(function(){});FL.store.refresh();FL.render(true);
    }).catch(function(err){if(save!==x||!FL.snap()||context(FL.snap())!==x.key)return;x.busy=false;if(x.next){pump(x);return;}x.status='error';x.error=job;FL.render(true);});
  }
  function enqueue(x){var s=FL.snap();x.next={team:FL.me.team_id,token:FL.me.token,renew:x.renew,L:x.L,epoch:epoch(s),seq:nextSeq()};x.error=null;pump(x);}
  FL.acts.vhire=function(el){var x=currentSave(FL.snap());x.L=+el.dataset.lv;if(x.per<2)x.renew=true;enqueue(x);FL.render(true);};
  FL.acts.vrenew=function(el){var x=currentSave(FL.snap()),renew=el.dataset.v==='1';if(x.renew!==renew){x.renew=renew;x.L=renew?null:0;}enqueue(x);FL.render(true);};
  FL.acts.vretry=function(){var x=currentSave(FL.snap());if(x.status!=='error')return;x.next=x.error;x.error=null;pump(x);};
  function decision(s,tm,per){var x=currentSave(s),btns='';for(var L=0;L<=tm.present;L++)btns+='<button class="btn '+(x.L===L?'on acc':'')+'" data-act="vhire" data-lv="'+L+'" aria-pressed="'+(x.L===L)+'">'+(L===0?'<span class="v-stop-n">0</span><span class="v-stop-l">'+t('v_stop_l')+'</span>':L)+'</button>';
    return '<section class="card stack v-decision"><h2>'+t('v_round',per+1)+' · '+(per===2?t('d2_q'):t('v_workers'))+'</h2>'+params(s)+lease(s,per)+(per===2?'<div class="seg c2"><button class="btn '+(x.renew===true?'on acc':'')+'" data-act="vrenew" data-v="1">'+t('v_renew')+'</button><button class="btn '+(x.renew===false?'on acc':'')+'" data-act="vrenew" data-v="0">'+t('v_exit')+'</button></div>':'')+(per<2||x.renew===true?'<div class="v-hire seg" style="grid-template-columns:repeat('+Math.min(5,tm.present+1)+',1fr)">'+btns+'</div>':'')+saveStatus(x)+(per===2&&x.renew===true&&x.L==null?'<p class="small">'+t('v_renew_incomplete')+'</p>':'')+'<p class="tiny muted">'+t('v_editable')+'</p></section><section class="card"><h3>'+t('v_trial_data')+'</h3>'+trialTable(s,tm,true)+(per>0?history(s,tm,per-1):'')+'</section>';
  }
  // Draft counts survive renders and refreshes, but are scoped to this exact shift.
  var reportDraft={},reportBusy={},reportError={};
  function reportKey(s,tm,kind,L){return 'fl_output_'+s.session.code+'_'+tm.id+'_'+kind+'_'+L+'_'+String(s.session.shift.id);}
  function output(s,tm,kind,L){var sh=FL.shiftOf(s),st=FL.shiftState(sh);if(st.st!=='done')return '';
    var r=s.runs.find(function(r){return r.team_id===tm.id&&r.kind===kind&&r.L===L&&String(r.shift_id)===String(sh.id);}),key=reportKey(s,tm,kind,L);
    if(reportDraft[key]==null){var raw=FL.ls.get(key);reportDraft[key]=raw==null?(r?String(r.q):''):raw;}
    if(r){delete reportDraft[key];FL.ls.del&&FL.ls.del(key);return '<section class="card stack v-output v-output-done"><h2>'+t('v_count')+'</h2><div class="v-submitted" role="status">'+t('v_submitted',r.q)+'</div></section>';}
    var draft=reportDraft[key];return '<section class="card stack v-output"><h2>'+t('v_count')+'</h2><label class="field"><span>'+t('v_output')+'</span><input id="v_output" type="number" min="0" max="2147483647" step="1" inputmode="numeric" autocomplete="off" value="'+e(draft)+'" data-report-key="'+e(key)+'"></label>'+(reportError[key]?'<div class="v-save failed" role="alert">'+e(reportError[key])+'</div>':'')+'<button class="btn primary block" data-act="vreport" data-kind="'+kind+'" data-lv="'+L+'"'+(reportBusy[key]?' disabled':'')+'>'+(reportBusy[key]?t('v_saving'):t('v_submit'))+'</button><p class="tiny muted">'+t('v_report_cue')+'</p></section>';
  }
  FL.acts.vreport=function(el){var s=FL.snap(),tm=my(s),sh=FL.shiftOf(s),kind=el.dataset.kind,L=+el.dataset.lv,input=FL.$('#v_output'),text=input?input.value:'',key=reportKey(s,tm,kind,L);reportDraft[key]=text;FL.ls.set(key,text);
    if(!/^\d+$/.test(text)||!Number.isSafeInteger(+text)||+text>2147483647){reportError[key]=t('v_bad_output');FL.render(true);return;}
    var ctx=context(s);reportBusy[key]=true;reportError[key]=null;FL.render(true);
    return FL.api.reportSelf(FL.me.team_id,FL.me.token,kind,L,+text,sh.id,epoch(s),nextSeq()).then(function(res){if(context(FL.snap())!==ctx)return;if(!res||res.q!==+text)throw new Error('stale_phase');if(FL.fx)FL.fx.buzz(30);return FL.store.refresh();}).catch(function(err){if(FL.snap()&&context(FL.snap())===ctx)reportError[key]=FL.errText(err);}).finally(function(){reportBusy[key]=false;FL.render(true);});
  };
  document.addEventListener('input',function(ev){var el=ev.target;if(el&&el.dataset.reportKey){reportDraft[el.dataset.reportKey]=el.value;FL.ls.set(el.dataset.reportKey,el.value);}});
  function shiftTeam(s,tm){var ph=s.session.phase,sh=FL.shiftOf(s),per=C.phasePeriod(ph),d=/^run/.test(ph)?C.decisionOf(s.decisions,tm.id,per):null,L=ph==='trial'?(sh?sh.L:null):d?d.L:0;
    if(/^run/.test(ph)&&!d)return '<div class="card">'+t('v_no_decision')+'</div>';
    if(d&&(!d.renew||d.L===0))return '<div class="card stack"><h2>'+t(d.renew?'v_stopped':'v_exited')+'</h2>'+FL.factory(d.renew?'stop':'exit',0)+'</div>';
    if(ph==='trial'&&L>tm.present)return '<section class="card stack"><h2>'+t('v_na')+'</h2><p>'+t('v_skip',L,tm.present)+'</p></section>';
    return '<section class="v-shift"><div class="v-eyebrow">'+t('ph_'+ph)+'</div><h2>'+(ph==='practice'?t('v_practice_workers'):L!=null?t('you_work',L):t('v_wait'))+'</h2>'+FL.cdHTML(s)+'<p class="small">'+t(ph==='practice'?'v_practice':'v_produce')+'</p></section>'+(ph==='practice'?'':output(s,tm,ph==='trial'?'trial':'p'+per,L));
  }
  function recovery(){return '<details class="v-recovery"><summary>'+t('v_connection')+'</summary><div class="row wrap"><button class="btn sm" data-act="vreconnect">'+t('v_refresh')+'</button><button class="btn sm ghost" data-act="vchange">'+t('v_change_room')+'</button></div></details>';}
  FL.acts.vattendance=function(el){return FL.run(FL.api.updateTeam(FL.me.team_id,FL.me.token,+el.dataset.n),t('toast_saved'));};
  FL.acts.vreconnect=function(){return FL.store.refresh().then(function(){FL.refreshMine();FL.render(true);});};
  FL.acts.vchange=function(el){if(!FL.hostParts.twice(el,t('v_change_note')))return;var s=FL.snap(),tm=s&&my(s);if(tm&&FL.me)FL.ls.set(claimKey(s.session.code,tm.table_no),FL.me.token);save=null;FL.acts.leave();};
  var joinSnap=null,joinBusy=false,joinCode='',joinPresent=4,joinTable=1;
  function lookup(code){code=String(code||'').trim().toUpperCase();if(code.length!==4||joinBusy||code===joinCode&&joinSnap)return;joinBusy=true;joinCode=code;return FL.api.snapshot(code).then(function(s){if(joinCode===code)joinSnap=s;}).catch(function(err){FL.showError(err);}).finally(function(){joinBusy=false;FL.render(true);});}
  FL.changes.vcode=function(el){joinSnap=null;return lookup(el.value);};
  FL.acts.vlookup=function(){joinSnap=null;return lookup(FL.$('#v_code').value);};
  FL.changes.vtable=function(el){joinTable=+el.value;};
  FL.acts.vpresent=function(el){var selected=FL.$('#v_table');if(selected)joinTable=+selected.value;joinPresent=+el.dataset.n;FL.render(true);};
  FL.acts.vjoin=function(){var s=joinSnap,table=+FL.$('#v_table').value;return claimedJoin(s,table,joinPresent).then(function(me){FL.me=me;FL.ls.set('fl_me',JSON.stringify(me));FL.ls.set('fl_lastcode',me.code);FL.go('#/team/'+me.code);FL.boot();}).catch(FL.showError);};
  function join(r){var code=r.code||joinCode||FL.ls.get('fl_lastcode')||'';if(code.length===4&&!joinBusy&&joinCode!==code)setTimeout(function(){lookup(code);},0);var s=joinSnap&&joinSnap.session.code===code?joinSnap:null;
    return '<div class="app v-team">'+bar(null)+'<section class="card stack"><h1>'+t('join_title')+'</h1><p class="small muted">'+t('v_one_phone')+'</p><label class="field"><span>'+t('room_code')+'</span><input id="v_code" type="text" maxlength="4" autocapitalize="characters" value="'+e(code)+'" data-change="vcode"></label>'+(s&&v2(s)?'<label class="field"><span>'+t('v_choose_table')+'</span><select id="v_table" data-change="vtable">'+s.session.params.roster.names.map(function(n,i){return '<option value="'+(i+1)+'"'+(joinTable===i+1?' selected':'')+'>'+t('table_n',i+1)+' · '+e(n)+'</option>';}).join('')+'</select></label><div><b>'+t('v_available')+'</b><div class="seg c2 v-present">'+[3,4].map(function(n){return '<button class="btn '+(joinPresent===n?'on acc':'')+'" data-act="vpresent" data-n="'+n+'">'+n+'</button>';}).join('')+'</div></div><button class="btn primary block" data-act="vjoin">'+t('join_btn')+'</button>':'<button class="btn primary block" data-act="vlookup">'+(joinBusy?t('loading'):t('v_lookup'))+'</button>'+(s?'<p>'+t('err_no_session')+'</p>':''))+'</section></div>';
  }
  var oldTeam=FL.views.team;
  FL.views.team=function(r){var s=FL.snap();if(!FL.me){if(joinSnap&&!v2(joinSnap))return oldTeam(r);return join(r);}if(!s)return '<div class="app">'+bar(null)+'<div class="card">'+t('loading')+'</div>'+recovery()+'</div>';if(!v2(s))return oldTeam(r);var tm=my(s);if(!tm)return '<div class="app">'+bar(s)+'<div class="card">'+t('team_gone')+'</div>'+recovery()+'</div>';
    var ph=s.session.phase,per=C.phasePeriod(ph),body='';
    if(ph==='lobby')body='<section class="card accent stack"><h2>'+t('lobby_h')+'</h2><p>'+t('v_joined')+'</p><p>'+t('v_wait')+'</p><div class="row"><span class="small">'+t('v_attendance')+'</span>'+[3,4].map(function(n){return '<button class="btn sm '+(tm.present===n?'primary':'')+'" data-act="vattendance" data-n="'+n+'">'+n+'</button>';}).join('')+'</div></section>';
    else if(ph==='practice'||ph==='trial'||/^run/.test(ph))body=shiftTeam(s,tm)+(ph==='trial'?'<details class="v-rules"><summary>'+t('my_trial')+'</summary>'+trialTable(s,tm,false)+'</details>':'');
    else if(ph==='market')body='<section class="card stack"><h2>'+t('market_h')+'</h2>'+params(s)+lease(s,0)+'</section><section class="card">'+trialTable(s,tm,true)+'</section>';
    else if(/^decide/.test(ph))body=decision(s,tm,per);
    else if(/^ledger/.test(ph))body=(per>0?compareReceipt(s,tm,per):receipt(s,tm,per))+'<p class="small center muted">'+t('v_wait')+'</p>';
    else body=final(s,tm);
    return '<div class="app v-team">'+bar(s,tm)+'<main class="stack">'+body+'</main>'+rules()+recovery()+'</div>';
  };
  FL.views.team.after=function(r){if(!v2(FL.snap())){if(oldTeam.after)oldTeam.after(r);} };
  FL.views.team.update=function(){var s=FL.snap();if(!v2(s))return;var tm=my(s),ph=s.session.phase;if(!tm)return;var status=FL.$('.v-submitted');if(status&&/^run|trial/.test(ph)){var per=C.phasePeriod(ph),L=ph==='trial'?s.session.shift.L:(C.decisionOf(s.decisions,tm.id,per)||{}).L,r=s.runs.find(function(r){return r.team_id===tm.id&&r.kind===(ph==='trial'?'trial':'p'+per)&&r.L===L;});if(r)status.textContent=t('v_submitted',r.q);}};

  // Host API adapters add the epoch at invocation time, never when a delayed
  // request eventually runs. Old clients cannot write into v2 through legacy RPCs.
  function claimKey(code,table){return 'fl_claim_'+code+'_'+table;}
  function claimedJoin(s,table,present){var k=claimKey(s.session.code,table),claim=FL.ls.get(k),tm=s.teams.find(function(tm){return tm.table_no===table;});if(!claim&&tm&&FL.me&&FL.me.team_id===tm.id)claim=FL.me.token;if(!claim&&tm&&FL.bots){var bot=FL.bots.list().find(function(b){return b.team_id===tm.id;});if(bot)claim=bot.token;}if(!claim){var bytes=new Uint8Array(32);window.crypto.getRandomValues(bytes);claim=Array.from(bytes,function(b){return b.toString(16).padStart(2,'0');}).join('');}FL.ls.set(k,claim);return FL.api.joinV2(s.session.code,table,present,claim);}
  FL.tryRecovery=function(r){var bits=location.hash.split('/');if(r.role!=='team'||bits.length<5)return false;var href=location.hash;if(FL._recovering===href)return true;FL._recovering=href;FL.store.stop();FL.$('#app').innerHTML='<div class="app"><div class="card">'+t('loading')+'</div></div>';var id,token;try{id=decodeURIComponent(bits[3]);token=decodeURIComponent(bits[4]);}catch(err){FL._recovering=null;FL.showError(err);FL.go('#/team/'+r.code);return true;}Promise.all([FL.api.snapshot(r.code),FL.api.myDecisions(id,token)]).then(function(results){var s=results[0],tm=s&&FL.team(s,id);if(!tm)throw new Error('wrong_session');FL.me={team_id:id,token:token,code:r.code};FL.myDec=results[1];FL.ls.set('fl_me',JSON.stringify(FL.me));FL.ls.set(claimKey(r.code,tm.table_no),token);FL.go('#/team/'+r.code);}).catch(function(err){FL.showError(err);FL.go('#/team/'+r.code);}).finally(function(){FL._recovering=null;});return true;};
  var api=FL.api,oldSet=api.hostSet,oldRun=api.hostRun,oldDec=api.hostDecide,oldReset=api.hostReset,oldTeamEdit=api.hostTeam,oldJoinAPI=api.join;
  api.join=function(code,name,table,present){var s=FL.snap();return v2(s)&&s.session.code===code?claimedJoin(s,table,present):oldJoinAPI(code,name,table,present);};
  FL.dict.err_table_taken=FL.dict.v_claimed;
  api.hostSet=function(code,key,p){var s=FL.snap();if(v2(s)&&s.session.code===code&&Object.keys(p).length)p=Object.assign({},p,{_epoch:epoch(s)});return oldSet(code,key,p);};
  api.hostRun=function(code,key,team,kind,L,q){var s=FL.snap();return v2(s)&&s.session.code===code?api.hostRunV2(code,key,team,kind,L,q,epoch(s)):oldRun(code,key,team,kind,L,q);};
  api.hostDecide=function(code,key,team,per,renew,L,predict){var s=FL.snap();return v2(s)&&s.session.code===code?api.hostDecideV2(code,key,team,per,renew,L,epoch(s)):oldDec(code,key,team,per,renew,L,predict);};
  api.hostReset=function(code,key,scope){var s=FL.snap();return v2(s)&&s.session.code===code?api.hostResetV2(code,key,scope,epoch(s)):oldReset(code,key,scope);};
  api.hostTeam=function(code,key,team,p,del){var s=FL.snap();return v2(s)&&s.session.code===code?api.hostTeamV2(code,key,team,p,del,epoch(s)):oldTeamEdit(code,key,team,p,del);};
  function patch(p){return FL.run(api.hostSet(FL.host.code,FL.host.key,p));}
  function eligible(s){var sh=s.session.shift||{},ph=s.session.phase,per=C.phasePeriod(ph);if(ph==='trial')return FL.active(s).filter(function(tm){return sh.L&&tm.present>=sh.L;});if(/^run/.test(ph))return FL.active(s).filter(function(tm){var d=C.decisionOf(s.decisions,tm.id,per);return !d||d.renew&&d.L>0;});return /^decide/.test(ph)?FL.active(s):[];}
  function progress(s){if(s.session.phase==='lobby')return t('v_checkin_progress',FL.active(s).length,(C.rosterOf(s.session.params)||[]).length);var n=eligible(s).length,p=C.pendingV2(s).length;return n?t('v_progress',Math.max(0,n-p),n):t('v_no_input');}
  function canNext(s){var ph=s.session.phase,st=FL.shiftState(FL.shiftOf(s));return C.pendingV2(s,ph==='trial').length===0&&(!(['practice','trial'].includes(ph)||/^run/.test(ph))||st.st==='done');}
  function nxtPhase(s){var ps=C.phasesFor(s.session.params);return ps[ps.indexOf(s.session.phase)+1];}
  function advance(force){var s=FL.snap(),nxt=nxtPhase(s);if(!nxt)return;var p={phase:nxt,reveal:C.revealFor(nxt),shift:{},_force:!!force};if(s.session.phase==='market')p.params={market_published:true};return patch(p);}
  FL.acts.vnext=function(){return advance(false);};
  FL.acts.vforce=function(el){if(!FL.hostParts.twice(el,t('sure')))return;return advance(true);};
  function start(L,force){var s=FL.snap(),now=FL.store.serverNow(),secs=C.shiftSeconds(s.session.params,s.session.phase),sh={id:String(Math.floor(now))+'-'+Math.random().toString(36).slice(2,8),phase:s.session.phase,starts_at:now+4000,ends_at:now+4000+secs*1000,secs:secs};if(s.session.phase==='trial')sh.L=L||1;var p={shift:sh,_force:!!force};if(s.session.phase==='trial')p.params={timing_locked:true};return patch(p);}
  FL.acts.vstart=function(el){return start(+el.dataset.lv,false);};
  FL.acts.vrestart=function(el){if(!FL.hostParts.twice(el,t('v_restart_note')))return;var sh=FL.shiftOf(FL.snap());return start(sh&&sh.L||FL.snap().session.shift.L||1,true);};
  FL.acts.vclear=function(el){if(!FL.hostParts.twice(el,t('v_restart_note')))return;var s=FL.snap();return patch({shift:{phase:s.session.phase,L:s.session.shift.L||null},_force:true});};
  FL.acts.vpause=function(){var s=FL.snap(),sh=FL.shiftOf(s),now=Math.round(FL.store.serverNow());if(!sh||FL.shiftState(sh).st==='done')return;sh=Object.assign({},sh);if(sh.paused_at!=null){sh.starts_at=now+(sh.pre_left||0);sh.starts_at=Math.round(sh.starts_at);sh.ends_at=Math.round(sh.starts_at+sh.run_left);delete sh.paused_at;delete sh.pre_left;delete sh.run_left;}else{sh.starts_at=Math.round(sh.starts_at);sh.ends_at=Math.round(sh.ends_at);sh.paused_at=now;sh.pre_left=Math.max(0,sh.starts_at-now);sh.pre_left=Math.round(sh.pre_left);sh.run_left=Math.round(Math.max(0,sh.ends_at-Math.max(now,sh.starts_at)));}return patch({shift:sh});};
  function command(s){var ph=s.session.phase,sh=FL.shiftOf(s),st=FL.shiftState(sh),p=C.pendingV2(s),next=nxtPhase(s),cursor=s.session.shift.L||1,isShift=['practice','trial'].includes(ph)||/^run/.test(ph),btn='';
    if(isShift&&!sh)btn='<button class="btn primary" data-act="vstart" data-lv="'+cursor+'">'+(ph==='trial'?(cursor===1?t('v_start_trial_single',C.shiftSeconds(s.session.params,ph)):t('v_start_trial',cursor,C.shiftSeconds(s.session.params,ph))):t('v_start',C.shiftSeconds(s.session.params,ph)))+'</button>';
    else if(ph==='trial'&&sh.L<4)btn='<button class="btn primary" data-act="vstart" data-lv="'+(sh.L+1)+'"'+(st.st==='done'&&!p.length?'':' disabled')+'>'+t('v_start_trial',sh.L+1,C.shiftSeconds(s.session.params,ph))+'</button>';
    else if(next)btn='<button class="btn primary" data-act="vnext"'+(canNext(s)?'':' disabled')+'>'+(ph==='market'?t('v_publish'):t('v_next',t('ph_'+next)))+'</button>';
    return '<section class="v-command card"><div class="v-command-label"><span class="v-eyebrow">'+t('h_console')+' · '+t('ph_'+ph)+'</span><h2>'+progress(s)+'</h2><div class="small muted" data-v-pending>'+ (p.length?t('waiting_for')+' '+p.map(function(tm){return e(tm.name);}).join(', '):isShift&&st.st==='run'?t('v_running'):p.length===0&&eligible(s).length?t('v_all_done'):t('v_host_ready'))+'</div></div><div class="v-command-actions">'+(isShift&&sh&&st.st!=='done'?'<button class="btn'+(st.st==='paused'?' primary':'')+'" data-act="vpause">'+t(st.st==='paused'?'v_resume':'v_pause')+'</button>':'')+btn+(ph==='debrief'?'<button class="btn primary" data-act="hexport">'+t('export_csv')+'</button>':'')+'</div></section>';
  }
  function stats(s){var act=FL.active(s),rs=act.map(function(tm){return {tm:tm,l:C.ledger(tm,s)};}),renew=rs.filter(function(r){return r.l.periods[2].decided&&r.l.periods[2].renew;}).length,exit=rs.filter(function(r){return r.l.periods[2].decided&&!r.l.periods[2].renew;}).length;
    return '<section class="card v-stats"><h2>'+t('v_stats')+'</h2>'+[0,1].map(function(k){return '<p class="small">'+t('v_loss',k+1,rs.filter(function(r){var p=r.l.periods[k];return p.complete&&p.L>0&&p.profit<0;}).length)+'</p>';}).join('')+'<p class="small">'+t('v_counts',renew,exit,act.length-renew-exit)+'</p><p class="small">'+t('v_incomplete',rs.filter(function(r){return r.l.total==null;}).length)+'</p>'+params(s)+ranking(s,true)+'</section>';
  }
  function ranking(s,teacher){
    var rs=FL.active(s).map(function(tm){return {tm:tm,l:C.ledger(tm,s)};}).sort(function(a,b){return (a.l.total==null)-(b.l.total==null)||(b.l.total||0)-(a.l.total||0)||a.tm.table_no-b.tm.table_no;}),rank=0,last=null;
    var rows=rs.map(function(r,i){var total=r.l.total;if(total!==null&&total!==last){rank=i+1;last=total;}return '<tr><td>'+(total==null?'—':rank)+'</td><td>'+r.tm.table_no+' · '+e(r.tm.name)+'</td>'+[0,1,2].map(function(k){var p=r.l.periods[k];return '<td>'+(p.complete?sg(p.profit):'—')+'</td>';}).join('')+'<td class="sign">'+sg(total)+'</td></tr>';});
    function table(items){return '<table class="t v-ranking"><thead><tr><th>'+t('v_rank')+'</th><th>'+t('team_name')+'</th><th>R1</th><th>R2</th><th>R3</th><th>'+t('v_total')+'</th></tr></thead><tbody>'+items.join('')+'</tbody></table>';}
    return !teacher&&rows.length>8?'<div class="v-ranking-split">'+table(rows.slice(0,Math.ceil(rows.length/2)))+table(rows.slice(Math.ceil(rows.length/2)))+'</div>':table(rows);
  }
  function exceptions(s){var ph=s.session.phase,sh=FL.shiftOf(s),st=FL.shiftState(sh),out='';if(['practice','trial'].includes(ph)||/^run/.test(ph))out+='<button class="btn sm" data-act="vrestart">'+t('v_restart')+'</button><button class="btn sm" data-act="vclear">'+t('v_clear')+'</button>';if(nxtPhase(s))out+='<button class="btn sm ghost" data-act="vforce">'+t('v_force')+'</button>';return '<details class="card v-exceptions"><summary>'+t('v_advanced')+'</summary><p class="small">'+t('v_force_note')+'</p><div class="row wrap">'+out+'</div></details>';}
  function overrides(s){var ph=s.session.phase,per=C.phasePeriod(ph),sh=FL.shiftOf(s);if(!/^decide|^run|^trial/.test(ph))return '';return '<details class="card v-overrides"><summary>'+t('v_team_data')+' · TA</summary>'+FL.active(s).map(function(tm){var d=C.decisionOf(s.decisions,tm.id,per),L=ph==='trial'?sh&&sh.L:d&&d.L,kind=ph==='trial'?'trial':'p'+per,r=s.runs.find(function(r){return r.team_id===tm.id&&r.kind===kind&&r.L===L;});var dec=/^decide/.test(ph)||/^run/.test(ph)&&!d;
      return '<div class="v-override row wrap"><b class="grow">'+tm.table_no+' · '+e(tm.name)+'</b>'+(dec?'<select class="inl" id="hd_L_'+tm.id+'">'+Array.from({length:tm.present+1},function(_,l){return '<option value="'+l+'"'+(d&&d.L===l?' selected':'')+'>'+l+'</option>';}).join('')+'</select>'+(per===2?'<select class="inl" id="hd_R_'+tm.id+'"><option value="1">'+t('v_renew')+'</option><option value="0">'+t('v_exit')+'</option></select>':'')+'<button class="btn sm" data-act="hdecide" data-team="'+tm.id+'" data-per="'+per+'">'+t('enter_for')+'</button>':L>0&&L<=tm.present?'<input class="inl" id="hq_'+tm.id+'" type="number" min="0" step="1" placeholder="q" value="'+(r?r.q:'')+'"><button class="btn sm" data-act="hq" data-team="'+tm.id+'" data-kind="'+kind+'" data-lv="'+L+'">'+t('enter_for')+'</button>':'<span class="small muted">'+t(ph==='trial'?'v_na':'v_no_input')+'</span>')+'</div>';}).join('')+'</details>';}
  function leaveRoom(){return '<details class="card stack v-leave-room"><summary>'+t('v_leave_room')+'</summary><p class="small">'+t('v_leave_room_note')+'</p><button class="btn sm" data-act="vleaveroom">'+t('v_leave_room')+'</button></details>';}
  FL.acts.vleaveroom=function(el){if(!FL.hostParts.twice(el,t('sure')))return;FL.H.tab='control';FL.H.csv='';return FL.acts.hlogout();};
  function recoveryTools(s){if(FL.H.recoveryCode!==s.session.code)FL.H.recoveryHTML='';return '<details class="card stack"><summary>'+t('v_recover_phone')+'</summary><select id="v_recover_team">'+s.teams.map(function(tm){return '<option value="'+tm.id+'">'+tm.table_no+' · '+e(tm.name)+'</option>';}).join('')+'</select><button class="btn sm" data-act="vrestore"'+(s.teams.length?'':' disabled')+'>'+t('v_recover_phone')+'</button><p class="small">'+t('v_recover_only')+'</p>'+(FL.H.recoveryHTML||'')+'</details>';}
  FL.acts.vrestore=function(){var s=FL.snap(),id=FL.$('#v_recover_team').value;return FL.run(api.hostRejoinV2(FL.host.code,FL.host.key,id,epoch(s))).then(function(res){if(!res.ok)return;var me=res.value,url=FL.baseURL()+'#/team/'+me.code+'/'+encodeURIComponent(me.team_id)+'/'+encodeURIComponent(me.token);FL.H.recoveryCode=me.code;FL.H.recoveryHTML='<div class="v-private-qr">'+FL.qrSVG(url)+'</div><a class="btn sm" href="'+e(url)+'" target="_blank" rel="noopener">'+t('v_recover_phone')+'</a><button class="btn sm" data-act="copy" data-text="'+e(url)+'">'+t('copy_join')+'</button>';FL.render(true);});};
  var oldHost=FL.views.host;
  FL.views.host=function(r){var s=FL.snap();if(!v2(s)||!FL.host||!FL.guardHostRoute(r))return oldHost(r);var H=FL.H,ph=s.session.phase,p=s.session.params,screen=FL.baseURL()+'#/screen/'+s.session.code,body='';
    if(H.tab==='teams')body=FL.hostParts.teams(s);
    else if(H.tab==='tools')body=leaveRoom()+recoveryTools(s)+'<details class="card"><summary>'+t('v_market')+' / '+t('v_timing')+'</summary>'+FL.hostParts.params(s)+'</details>'+FL.hostParts.tools(s);
    else if(ph==='lobby')body=FL.hostParts.roster(s)+'<p>'+t('stats_teams',FL.active(s).length,FL.active(s).reduce(function(n,tm){return n+tm.present;},0))+'</p>'+rules();
    else if(['practice','trial'].includes(ph)||/^run/.test(ph))body='<section class="v-host-stage">'+FL.cdHTML(s)+'<div><h2>'+t(ph==='practice'?'v_practice':ph==='trial'?'trial_shift':'run_h',ph==='trial'?(s.session.shift.L||1):C.roundNumber(C.phasePeriod(ph),p))+'</h2><p>'+t(ph==='practice'?'v_practice_workers':'v_produce')+'</p><p class="small muted">'+t(ph==='practice'?'v_practice':FL.shiftState(FL.shiftOf(s)).st==='done'?'v_report_cue':FL.shiftState(FL.shiftOf(s)).st==='run'?'v_produce':FL.shiftState(FL.shiftOf(s)).st==='paused'?'v_paused':'v_wait_cue')+'</p></div></section>'+overrides(s);
    else if(ph==='market')body='<section class="card"><h2>'+t('market_h')+'</h2>'+params(s)+lease(s,0)+'<p class="small muted">'+t('v_times',p.practice_secs,p.trial_secs,p.secs)+'</p></section>';
    else if(/^decide/.test(ph))body='<section class="card"><h2>'+t('v_decision_cue')+'</h2>'+params(s)+lease(s,C.phasePeriod(ph))+'</section>'+overrides(s);
    else body=stats(s);
    return '<div class="app wide v-host">'+bar(s,null,true)+'<div class="v-host-links"><a class="btn sm" href="'+e(screen)+'" target="_blank" rel="noopener">'+t('open_screen')+'</a><button class="btn sm ghost" data-act="copy" data-text="'+e(FL.baseURL()+'#/team/'+s.session.code)+'">'+t('copy_join')+'</button><span class="small muted">'+t('v_times',p.practice_secs,p.trial_secs,p.secs)+'</span></div>'+command(s)+'<nav class="tabs">'+['control','teams','tools'].map(function(k){return '<button class="btn '+(H.tab===k?'on':'')+'" data-act="htab" data-tab="'+k+'">'+t('v_'+(k==='teams'?'team_data':k))+'</button>';}).join('')+'</nav><main class="stack">'+body+exceptions(s)+'</main></div>';
  };
  FL.views.host.update=function(r){if(!v2(FL.snap())){if(oldHost.update)oldHost.update(r);return;}var box=FL.$('.v-command');if(box){var d=document.createElement('div');d.innerHTML=command(FL.snap());box.replaceWith(d.firstChild);}};

  ['hnum','hq','hq2'].forEach(function(name){var old=FL.acts[name];FL.acts[name]=function(el){if(v2(FL.snap())){var input=name==='hnum'?el:FL.$('#hq_'+el.dataset.team+(name==='hq2'?'_'+el.dataset.kind:''));var value=input&&input.value;if(!/^\d+$/.test(value||'')||+value>2147483647){FL.toast(t('v_bad_output'));FL.render(true);return;}}return old(el);};if(name==='hnum')FL.changes.hnum=FL.acts.hnum;});
  var oldBotsClear=FL.acts.hbotsclear;FL.acts.hbotsclear=function(el){if(v2(FL.snap())&&!FL.hostParts.twice(el,t('sure')))return;return oldBotsClear(el);};
  FL.dict.roster_screen_tip={zh:'找到你們的桌號，在手機選擇同一間工廠。',en:'Find your table, then choose the matching factory on your phone.'};
  FL.dict.roster_note={zh:'學生依桌號選取工廠名稱，再填實到人數。已報到的名稱會保留。',en:'Students choose their table and factory, then enter attendance. Checked-in names stay fixed.'};
  FL.dict.bots_p={zh:'加入會自行決策及回報的模擬工廠，僅供彩排。',en:'Add simulated factories that decide and report their own output, for rehearsal only.'};
  FL.dict.teams_note={zh:'離開欄位後儲存，請確認已儲存提示。試產欄是原始產量；不適用顯示 N/A。',en:'Edits save on blur; check the saved message. Trial columns are raw outputs; unavailable trials show N/A.'};
  // CSV is intentionally about observed data. A missing cell is explicit; N/A
  // means inapplicable and 0 remains a measured/selected zero.
  function csvV2(s){var p=s.session.params,head=['table','factory','present','trial_seconds','production_seconds','p','w','F','prepaid_rent'];[1,2,3,4].forEach(function(L){head.push('trial_'+L+'_actual','trial_'+L+'_estimate');});[1,2,3].forEach(function(k){head.push('round_'+k+'_workers','round_'+k+'_actual_output','round_'+k+'_revenue','round_'+k+'_wages','round_'+k+'_rent','round_'+k+'_profit');});head.push('round_3_lease','total_profit');var rows=s.teams.map(function(tm){var pts=C.trialPoints(s.runs,tm.id),l=C.ledger(tm,s),row=[tm.table_no,tm.name,tm.present,C.shiftSeconds(p,'trial'),C.shiftSeconds(p,'run1'),p.p,p.w,p.F,p.F*2];[1,2,3,4].forEach(function(L){var q=pts[L];row.push(L>tm.present?'N/A':q==null?'MISSING':q,L>tm.present?'N/A':q==null?'MISSING':q*C.shiftSeconds(p,'run1')/C.shiftSeconds(p,'trial'));});[0,1,2].forEach(function(k){var r=l.periods[k];row.push(r.decided?r.L:'MISSING',!r.decided?'MISSING':!r.renew?'N/A':r.q==null?'MISSING':r.q,r.complete?r.rev:'MISSING',r.complete?r.wage:'MISSING',r.decided?r.rent:'MISSING',r.complete?r.profit:'MISSING');});row.push(!l.periods[2].decided?'MISSING':l.periods[2].renew?'renew':'exit',l.total==null?'MISSING':l.total);return row;});function line(row){return row.map(function(x){return '"'+String(x).replace(/"/g,'""')+'"';}).join(',');}return '\ufeff'+[head].concat(rows).map(line).join('\n');}
  FL.classroom={isV2:v2,trialTable:trialTable,csv:csvV2,canNext:canNext,progress:progress,currentSave:currentSave,stats:stats};
  var oldExport=FL.acts.hexport;FL.acts.hexport=function(){var s=FL.snap();if(!v2(s))return oldExport();FL.H.csv=csvV2(s);try{var url=URL.createObjectURL(new Blob([FL.H.csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='factory-live-'+s.session.code+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1000);}catch(err){}FL.H.tab='tools';FL.render(true);};

  // Projector: private choices are represented only by completion until reveal.
  function tiles(s){var ph=s.session.phase,sh=FL.shiftOf(s),per=C.phasePeriod(ph);return '<div class="v-tiles">'+FL.active(s).map(function(tm){var state='idle',L=0,tag='',done=false,d=C.decisionOf(s.decisions,tm.id,per);if(/^decide/.test(ph)){state='unk';done=s.locked.some(function(x){return x.team_id===tm.id&&x.period===per;});tag=t(done?'v_ready':'thinking');}else if(ph==='trial'&&sh){L=sh.L;if(L>tm.present){state='stop';L=0;tag=t('v_skip_short');}else{state=FL.shiftState(sh).st==='run'?'open':'idle';done=s.runs.some(function(r){return r.team_id===tm.id&&r.kind==='trial'&&r.L===sh.L;});tag=done?t('v_ready'):'';}}else if(/^run|^ledger/.test(ph)){if(d){L=d.L;state=!d.renew?'exit':L>0?'open':'stop';tag=!d.renew?t('v_exit'):L===0?t('v_stop'):t('hire_n',L);if(/^ledger/.test(ph)){var p=C.ledger(tm,s).periods[per];tag=p.complete?sg(p.profit):t('v_missing');}}else tag=t('v_missing');}return '<article class="tile '+state+'"><div class="in">'+(done?'<div class="badge">✓</div>':'')+FL.factory(state,L,{label:tm.name})+'<div class="nm">'+tm.table_no+' · '+e(tm.name)+'</div>'+(tag?'<div class="sub">'+tag+'</div>':'')+'</div></article>';}).join('')+'</div>';}
  function profitPlot(s,per){var rows=FL.active(s).map(function(tm){var l=C.ledger(tm,s);return {tm:tm,p:l.periods[per],o:per>0?l.periods[per-1]:null};}),vals=[1];rows.forEach(function(r){if(r.p.complete)vals.push(Math.abs(r.p.profit));if(r.o&&r.o.complete)vals.push(Math.abs(r.o.profit));});var max=Math.max.apply(null,vals);function bar(q,cls){return q==null?'':'<i class="'+cls+'" style="left:'+Math.min(50,50+q/max*48)+'%;width:'+Math.max(0.5,Math.abs(q)/max*48)+'%;'+(cls?'':'background:'+(q<0?'var(--muted)':'var(--accent)'))+'"></i>';}function wk(p){return !p||!p.decided?'?':p.period===2&&!p.renew?t('v_exit'):p.L;}return (per>0?cmpSummary(rows,per):'')+'<div class="v-profit-plot'+(per>0?' v-profit-cmp':'')+'" role="img" aria-label="'+t('v_results')+'">'+rows.map(function(r){var q=r.p.complete?r.p.profit:null,o=r.o&&r.o.complete?r.o.profit:null;return '<div class="v-profit-row"><b>'+r.tm.table_no+' · '+e(r.tm.name)+(per>0?'<small>'+wk(r.o)+' → '+wk(r.p)+'</small>':'')+'</b><div class="v-profit-track"><span></span>'+(per>0?bar(o,'ghost'):'')+bar(q,'')+'</div><strong>'+(per>0?'<small>'+sg(o)+' → </small>':'')+sg(q)+'</strong></div>';}).join('')+'</div>'+(per>0?'<p class="small center muted">'+t('v_cmp_legend')+'</p>':'');}
  function cmpSummary(rows,per){var ok=rows.filter(function(r){return r.p.complete&&r.o&&r.o.complete;});if(per===2){var ren=ok.filter(function(r){return r.p.renew;}),ex=ok.filter(function(r){return !r.p.renew;}),avg=ren.length?Math.round(ren.reduce(function(a,r){return a+r.p.profit;},0)/ren.length*10)/10:null;return '<div class="v-cmp-sum"><span><b>'+t('v_cmp_renewed')+' '+ren.length+'</b>'+(avg==null?'':' · '+t('v_cmp_avg',sg(avg)))+'</span><span><b>'+t('v_cmp_exited')+' '+ex.length+'</b> · '+t('v_cmp_zero')+'</span></div>';}var g={more:[],same:[],fewer:[]};ok.forEach(function(r){var d=r.p.L-r.o.L;g[d>0?'more':d<0?'fewer':'same'].push(r);});return '<div class="v-cmp-sum">'+['more','same','fewer'].map(function(k){var up=g[k].filter(function(r){return r.p.profit>r.o.profit;}).length;return '<span><b>'+t('v_cmp_'+k)+' '+g[k].length+'</b>'+(g[k].length?' · '+t('v_cmp_up',up):'')+'</span>';}).join('')+'</div>';}
  var oldScreen=FL.views.screen;
  FL.views.screen=function(r){var s=FL.snap();if(!v2(s))return oldScreen(r);var ph=s.session.phase,per=C.phasePeriod(ph),sh=FL.shiftOf(s),st=FL.shiftState(sh),body='';
    if(ph==='lobby')body=FL.screenParts.lobby(s);
    else if(ph==='market')body='<section class="v-screen-market"><div><h1>'+t('market_h')+'</h1>'+params(s)+lease(s,0)+'</div><div class="chartbox">'+FL.screenParts.chart(s).svg+'</div></section>';
    else if(/^ledger/.test(ph))body='<section class="v-screen-results"><h1>'+t('v_round',per+1)+' · '+t('v_results')+'</h1>'+params(s)+profitPlot(s,per)+'</section>';
    else if(ph==='debrief'){var choices=FL.active(s).map(function(tm){return C.ledger(tm,s).periods[2];}),renewCount=choices.filter(function(p){return p.decided&&p.renew;}).length,exitCount=choices.filter(function(p){return p.decided&&!p.renew;}).length;body='<section class="v-screen-results"><h1>'+t('v_final_cue')+'</h1>'+params(s)+'<p class="v-final-counts">'+t('v_counts',renewCount,exitCount,choices.length-renewCount-exitCount)+'</p>'+ranking(s,false)+'</section>';}
    else body='<section class="v-screen-stage"><div><h1>'+t('ph_'+ph)+'</h1><p>'+(ph==='practice'?t('v_practice'):ph==='trial'&&sh?t('trial_shift',sh.L):/^decide/.test(ph)?t('v_decision_cue'):t('v_produce'))+'</p>'+(/^decide/.test(ph)?params(s)+lease(s,per):'<div class="small">'+t(ph==='practice'?'v_practice':st.st==='done'?'v_report_cue':st.st==='run'?'v_produce':st.st==='paused'?'v_paused':'v_wait_cue')+'</div>')+'<div class="v-screen-progress">'+progress(s)+'</div></div>'+(['practice','trial'].includes(ph)||/^run/.test(ph)?FL.cdHTML(s):'')+'</section>'+tiles(s);
    return '<div class="screenwrap v-screen">'+FL.screenParts.head(s)+'<main class="screenbody phase-'+ph+'">'+body+'</main></div>';
  };
  FL.views.screen.after=function(r){if(!v2(FL.snap())&&oldScreen.after)oldScreen.after(r);};
  FL.classroomBots=function(s,bots,later,qEst,hash){var ph=s.session.phase,sh=FL.shiftOf(s),st=FL.shiftState(sh),p=s.session.params;bots.forEach(function(b){var tm=FL.team(s,b.team_id);if(!tm||tm.present<1)return;if(/^decide/.test(ph)){var per=C.phasePeriod(ph);if(s.locked.some(function(x){return x.team_id===tm.id&&x.period===per;}))return;later('vdec:'+epoch(s)+':'+tm.id,function(){var h=hash(tm.id+ph),L=h%(tm.present+1),renew=per<2||h%3!==0;return api.decideV2(b.team_id,b.token,per,renew,renew?L:0,epoch(s),nextSeq()).then(FL.store.refresh);});}
      if(sh&&st.st==='done'&&(ph==='trial'||/^run/.test(ph))){var kind=ph==='trial'?'trial':'p'+C.phasePeriod(ph),d=ph==='trial'?null:C.decisionOf(s.decisions,tm.id,C.phasePeriod(ph)),L=ph==='trial'?sh.L:d&&d.renew?d.L:0;if(!L||L>tm.present)return;if(s.runs.some(function(r){return r.team_id===tm.id&&r.kind===kind&&r.L===L&&String(r.shift_id)===String(sh.id);}))return;later('vrep:'+epoch(s)+':'+tm.id,function(){return api.reportSelf(b.team_id,b.token,kind,L,Math.round(qEst(tm.id,L)*C.shiftSeconds(p,ph)/C.shiftSeconds(p,'trial')),sh.id,epoch(s),nextSeq()).then(FL.store.refresh);});}
    });};
})();
