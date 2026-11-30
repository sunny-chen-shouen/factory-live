/* Factory LIVE — data layer.
   Two interchangeable back-ends with the same promise API:
   - SupabaseApi: PostgREST RPC over fetch (needs a host that allows network access)
   - LocalApi: same rules in the browser, shared across tabs of ONE browser (rehearsal / offline demo)
   Server-side rules live in sql/001_factory_live.sql; LocalApi mirrors them. */
(function (root) {
  'use strict';

  function SupabaseApi(cfg) {
    var base = cfg.url.replace(/\/$/, '') + '/rest/v1/rpc/';
    function rpc(name, args) {
      var controller=typeof AbortController!=='undefined'?new AbortController():null;
      var timeout=controller?setTimeout(function(){controller.abort();},30000):null;
      return fetch(base + name, {
        method: 'POST', signal: controller?controller.signal:undefined,
        headers: { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key, 'Content-Type': 'application/json' },
        body: JSON.stringify(args || {})
      }).then(function (res) {
        return res.text().then(function (txt) {
          var data = null;
          try { data = txt ? JSON.parse(txt) : null; } catch (e) { /* non-JSON */ }
          if (!res.ok) {
            var msg = (data && (data.message || data.hint)) || ('http_' + res.status);
            var err = new Error(msg); err.status = res.status; throw err;
          }
          return data;
        });
      }).finally(function(){if(timeout!=null)clearTimeout(timeout);});
    }
    return {
      kind: 'supabase',
      joinV2: function(code,table,present,claim){return rpc('fl_join_v2',{p_code:code,p_table:table,p_present:present,p_claim:claim});},
      hostRejoinV2: function(code,key,team,epoch){return rpc('fl_host_rejoin_v2',{p_code:code,p_key:key,p_team:team,p_epoch:epoch});},
      hostResetV2: function(code,key,scope,epoch) { return rpc('fl_host_reset_v2',{p_code:code,p_key:key,p_scope:scope,p_epoch:epoch}); },
      hostTeamV2: function(code,key,team,patch,del,epoch) { return rpc('fl_host_team_v2',{p_code:code,p_key:key,p_team:team,p_patch:patch||{},p_delete:!!del,p_epoch:epoch}); },
      decideV2: function (team,token,period,renew,L,epoch,seq) { return rpc('fl_decide_v2',{p_team:team,p_token:token,p_period:period,p_renew:renew,p_l:L,p_epoch:epoch,p_seq:seq}); },
      reportSelf: function (team,token,kind,L,q,shift,epoch,seq) { return rpc('fl_report_self_v2',{p_team:team,p_token:token,p_kind:kind,p_l:L,p_q:q,p_shift:String(shift),p_epoch:epoch,p_seq:seq}); },
      hostRunV2: function(code,key,team,kind,L,q,epoch) { return rpc('fl_host_run_v2',{p_code:code,p_key:key,p_team:team,p_kind:kind,p_l:L,p_q:q,p_epoch:epoch}); },
      hostDecideV2: function(code,key,team,period,renew,L,epoch) { return rpc('fl_host_decide_v2',{p_code:code,p_key:key,p_team:team,p_period:period,p_renew:renew,p_l:L,p_epoch:epoch}); },
      create: function (key) { return rpc('fl_create', { p_key: key }); },
      join: function (code, name, table, present) { return rpc('fl_join', { p_code: code, p_name: name, p_table: table, p_present: present }); },
      updateTeam: function (team, token, present) { return rpc('fl_update_team', { p_team: team, p_token: token, p_present: present }); },
      snapshot: function (code) { return rpc('fl_snapshot', { p_code: code }); },
      myDecisions: function (team, token) { return rpc('fl_my_decisions', { p_team: team, p_token: token }); },
      submit: function (team, token, period, renew, L, predict) { return rpc('fl_submit', { p_team: team, p_token: token, p_period: period, p_renew: renew, p_l: L, p_predict: predict == null ? null : predict }); },
      report: function (team, token, target, kind, L, q) { return rpc('fl_report', { p_team: team, p_token: token, p_target: target, p_kind: kind, p_l: L, p_q: q }); },
      confirm: function (team, token, kind, L, ok) { return rpc('fl_confirm', { p_team: team, p_token: token, p_kind: kind, p_l: L, p_ok: ok }); },
      hostSet: function (code, key, patch) { return rpc('fl_host_set', { p_code: code, p_key: key, p_patch: patch }); },
      hostRun: function (code, key, team, kind, L, q) { return rpc('fl_host_run', { p_code: code, p_key: key, p_team: team, p_kind: kind, p_l: L, p_q: q == null ? null : q }); },
      hostTeam: function (code, key, team, patch, del) { return rpc('fl_host_team', { p_code: code, p_key: key, p_team: team, p_patch: patch || {}, p_delete: !!del }); },
      hostDecide: function (code, key, team, period, renew, L, predict) { return rpc('fl_host_decide', { p_code: code, p_key: key, p_team: team, p_period: period, p_renew: renew, p_l: L, p_predict: predict == null ? null : predict }); },
      hostReset: function (code, key, scope) { return rpc('fl_host_reset', { p_code: code, p_key: key, p_scope: scope }); }
    };
  }

  function LocalApi() {
    var KEY = 'fl_local_db_v1';
    var mem = null, chan = null;
    try { chan = new BroadcastChannel('fl_local'); } catch (e) { /* ignore */ }
    function load() {
      try { var s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) { if (mem) return mem; }
      return mem || { sessions: {}, secrets: {}, teams: [], tokens: {}, runs: [], decisions: [], seq: 0 };
    }
    function save(db) { mem = db; try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* in-memory only */ } if (chan) chan.postMessage(1); }
    function uuid(db) { db.seq++; return 'id' + db.seq + '-' + Math.random().toString(16).slice(2, 10); }
    function err(m) { return Promise.reject(new Error(m)); }
    function now() { return Date.now(); }
    function sess(db, code) { return db.sessions[String(code || '').toUpperCase().trim()]; }
    function chkHost(db, code, key) { if (!db.secrets[code] || db.secrets[code] !== key) throw new Error('bad_host_key'); }
    function chkTeam(db, id, token) {
      var t = db.teams.filter(function (x) { return x.id === id; })[0];
      if (!t || db.tokens[id] !== token) throw new Error('bad_team_token');
      return t;
    }
    function bump(db, code) { db.sessions[code].rev++; }
    function wrap(fn) { return new Promise(function (res, rej) { try { res(fn()); } catch (e) { rej(e); } }); }
    function upsert(arr, match, row) {
      for (var i = 0; i < arr.length; i++) if (match(arr[i])) { arr[i] = Object.assign(arr[i], row); return arr[i]; }
      arr.push(row); return row;
    }

    var api = {
      kind: 'local',
      create: function (key) {
        return wrap(function () {
          if (!key || key.length < 6) throw new Error('key_too_short');
          var db = load(), A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c;
          do { c = ''; for (var i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)]; } while (db.sessions[c]);
          db.sessions[c] = { code: c, phase: 'lobby', params: { p: 2, w: 6, F: 12, secs: 20, kmax: 4 }, shift: {}, reveal: 0, rev: 0 };
          db.secrets[c] = key; save(db); return c;
        });
      },
      join: function (code, name, table, present) {
        return wrap(function () {
          var db = load(), c = String(code).toUpperCase().trim();
          if (!db.sessions[c]) throw new Error('no_session');
          name = String(name || '').trim();
          if (!name || name.length > 24) throw new Error('bad_name');
          if (present < 0 || present > 4) throw new Error('bad_present');
          var ex = db.teams.filter(function (t) { return t.code === c && t.table_no === table; })[0], id, token;
          if (ex) { if (ex.name !== name) throw new Error('table_taken'); id = ex.id; token = db.tokens[id]; }
          else { id = uuid(db); token = uuid(db) + Math.random().toString(16).slice(2); db.teams.push({ id: id, code: c, name: name, table_no: table, present: present }); db.tokens[id] = token; }
          bump(db, c); save(db); return { team_id: id, token: token, code: c };
        });
      },
      updateTeam: function (team, token, present) {
        return wrap(function () {
          var db = load(), t = chkTeam(db, team, token), s = db.sessions[t.code];
          if (['lobby', 'practice', 'trial', 'market'].indexOf(s.phase) < 0) throw new Error('locked_phase');
          if (present < 0 || present > 4) throw new Error('bad_present');
          t.present = present; bump(db, t.code); save(db);
        });
      },
      snapshot: function (code) {
        return wrap(function () {
          var db = load(), c = String(code).toUpperCase().trim(), s = db.sessions[c];
          if (!s) return null;
          var teams = db.teams.filter(function (t) { return t.code === c; }).sort(function (a, b) { return a.table_no - b.table_no; });
          var ids = teams.map(function (t) { return t.id; });
          return JSON.parse(JSON.stringify({
            now: now(),
            session: { code: c, phase: s.phase, params: s.params, shift: s.shift, reveal: s.reveal, rev: s.rev, flow_epoch: s.flow_epoch || 0 },
            teams: teams.map(function (t) { return { id: t.id, name: t.name, table_no: t.table_no, present: t.present }; }),
            runs: db.runs.filter(function (r) { return ids.indexOf(r.team_id) >= 0; }),
            locked: db.decisions.filter(function (d) { return ids.indexOf(d.team_id) >= 0 && d.complete !== false; }).map(function (d) { return { team_id: d.team_id, period: d.period }; }),
            decisions: db.decisions.filter(function (d) { return ids.indexOf(d.team_id) >= 0 && d.complete !== false && (d.period === 0 ? ['run0','ledger0','decide1','run1','ledger1','decide2','run2','ledger2','debrief'].indexOf(s.phase) >= 0 : d.period <= s.reveal); })
          }));
        });
      },
      myDecisions: function (team, token) {
        return wrap(function () {
          var db = load(); chkTeam(db, team, token);
          return db.decisions.filter(function (d) { return d.team_id === team; });
        });
      },
      submit: function (team, token, period, renew, L, predict) {
        return wrap(function () {
          var db = load(), t = chkTeam(db, team, token), s = db.sessions[t.code];
          if (s.phase !== 'decide' + period) throw new Error('not_deciding');
          if (![0,1,2].includes(period) || (period === 0 && !s.params.extended_rounds)) throw new Error('bad_period');
          if (period < 2) renew = true;
          if (!renew) L = 0;
          if (L < 0 || L > t.present) throw new Error('bad_L');
          if (predict != null && (predict < 0 || predict > 60)) throw new Error('bad_predict');
          upsert(db.decisions, function (d) { return d.team_id === team && d.period === period; },
            { team_id: team, period: period, renew: renew, L: L, predict: period === 2 ? (predict == null ? null : predict) : null });
          bump(db, t.code); save(db);
        });
      },
      report: function (team, token, target, kind, L, q) {
        return wrap(function () {
          var db = load(), me = chkTeam(db, team, token);
          var tg = db.teams.filter(function (x) { return x.id === target; })[0];
          if (!tg || tg.code !== me.code) throw new Error('wrong_session');
          if (target === team) throw new Error('self_report');
          var s = db.sessions[me.code];
          if (q < 0 || q > 300) throw new Error('bad_q');
          if (kind === 'trial') {
            if (s.phase !== 'trial') throw new Error('not_in_phase');
            if (L < 1 || L > tg.present) throw new Error('bad_L');
          } else if (kind === 'p0' || kind === 'p1' || kind === 'p2') {
            var per = Number(kind[1]);
            if (s.phase !== 'run' + per) throw new Error('not_in_phase');
            var d = db.decisions.filter(function (x) { return x.team_id === target && x.period === per; })[0];
            if (!d || d.renew !== true) throw new Error('not_producing');
            L = d.L;
          } else throw new Error('bad_kind');
          upsert(db.runs, function (r) { return r.team_id === target && r.kind === kind && r.L === L; },
            { team_id: target, kind: kind, L: L, q: q, status: 'reported', reporter: team });
          bump(db, me.code); save(db);
        });
      },
      confirm: function (team, token, kind, L, ok) {
        return wrap(function () {
          var db = load(), me = chkTeam(db, team, token);
          db.runs.forEach(function (r) { if (r.team_id === team && r.kind === kind && r.L === L) r.status = ok ? 'confirmed' : 'disputed'; });
          bump(db, me.code); save(db);
        });
      },
      hostSet: function (code, key, patch) {
        return wrap(function () {
          var db = load(); chkHost(db, code, key); var s = db.sessions[code];
          if (s.params.extended_rounds && patch.params) {
            Object.keys(patch.params).forEach(function (k) {
              if (s.params.timing_locked && ['secs','trial_secs','practice_secs','extended_rounds'].indexOf(k) >= 0 && patch.params[k] !== s.params[k]) throw new Error('timing_locked');
              if (/^(secs|trial_secs|practice_secs)$/.test(k) && (!Number.isInteger(patch.params[k]) || patch.params[k] < 1 || patch.params[k] > 120)) throw new Error('bad_duration');
            });
          }
          if (patch.phase != null) s.phase = patch.phase;
          if (patch.params) s.params = Object.assign({}, s.params, patch.params);
          if (patch.shift) s.shift = patch.shift;
          if (patch.reveal != null) s.reveal = patch.reveal;
          s.rev++; save(db); return s.rev;
        });
      },
      hostRun: function (code, key, team, kind, L, q) {
        return wrap(function () {
          var db = load(); chkHost(db, code, key);
          if (q == null) db.runs = db.runs.filter(function (r) { return !(r.team_id === team && r.kind === kind && r.L === L); });
          else upsert(db.runs, function (r) { return r.team_id === team && r.kind === kind && r.L === L; }, { team_id: team, kind: kind, L: L, q: q, status: 'host', reporter: null });
          bump(db, code); save(db);
        });
      },
      hostTeam: function (code, key, team, patch, del) {
        return wrap(function () {
          var db = load(); chkHost(db, code, key);
          if (del) { db.teams = db.teams.filter(function (t) { return t.id !== team; }); db.runs = db.runs.filter(function (r) { return r.team_id !== team; }); db.decisions = db.decisions.filter(function (d) { return d.team_id !== team; }); }
          else db.teams.forEach(function (t) {
            if (t.id === team) { if (patch.present != null) t.present = patch.present; if (patch.name) t.name = patch.name; if (patch.table_no != null) t.table_no = patch.table_no; }
          });
          bump(db, code); save(db);
        });
      },
      hostDecide: function (code, key, team, period, renew, L, predict) {
        return wrap(function () {
          var db = load(); chkHost(db, code, key);
          var t = db.teams.filter(function (x) { return x.id === team; })[0];
          if (!t) throw new Error('wrong_session');
          if (period < 2) renew = true;
          if (!renew) L = 0;
          if (L < 0 || L > t.present) throw new Error('bad_L');
          upsert(db.decisions, function (d) { return d.team_id === team && d.period === period; },
            { team_id: team, period: period, renew: renew, L: L, predict: period === 2 ? (predict == null ? null : predict) : null });
          bump(db, code); save(db);
        });
      },
      hostReset: function (code, key, scope) {
        return wrap(function () {
          var db = load(); chkHost(db, code, key);
          var ids = db.teams.filter(function (t) { return t.code === code; }).map(function (t) { return t.id; });
          if (scope === 'trial') db.runs = db.runs.filter(function (r) { return !(ids.indexOf(r.team_id) >= 0 && r.kind === 'trial'); });
          else if (scope === 'runs' || scope === 'all') {
            db.runs = db.runs.filter(function (r) { return ids.indexOf(r.team_id) < 0; });
            db.decisions = db.decisions.filter(function (d) { return ids.indexOf(d.team_id) < 0; });
            var s = db.sessions[code]; s.phase = 'lobby'; s.reveal = 0; s.shift = {}; delete s.params.timing_locked;
            if (scope === 'all') db.teams = db.teams.filter(function (t) { return t.code !== code; });
          } else throw new Error('bad_scope');
          db.sessions[code].flow_epoch=(db.sessions[code].flow_epoch||0)+1; if(scope!=='trial'||db.sessions[code].phase==='trial')db.sessions[code].shift={}; if(scope!=='trial')delete db.sessions[code].params.market_published;
          bump(db, code); save(db);
        });
      },
      onExternalChange: function (fn) {
        if (chan) chan.onmessage = fn;
        window.addEventListener('storage', function (e) { if (e.key === KEY) fn(); });
      }
    };
    function checkEpoch(s,epoch) { if(epoch !== (s.flow_epoch||0)) throw new Error('stale_phase'); }
    function legacyGuard(fn,teamArg) { var old=api[fn]; api[fn]=function(){ var db=load(),s=teamArg?db.sessions[chkTeam(db,arguments[0],arguments[1]).code]:db.sessions[arguments[0]]; if(s&&s.params.classroom_v2) return err('refresh_required'); return old.apply(api,arguments); }; }
    ['submit','report','confirm'].forEach(function(n){legacyGuard(n,true);});
    ['hostRun','hostDecide'].forEach(function(n){legacyGuard(n,false);});
    api.decideV2=function(team,token,period,renew,L,epoch,seq){return wrap(function(){
      var db=load(),tm=chkTeam(db,team,token),s=db.sessions[tm.code]; checkEpoch(s,epoch);
      if(!s.params.classroom_v2) throw new Error('wrong_version');
      if(![0,1,2].includes(period)||s.phase!=='decide'+period) throw new Error('not_deciding');
      if(typeof renew!=='boolean') throw new Error('bad_decision');
      if(period<2)renew=true; if(!renew)L=0;
      if(tm.present<1 || L!=null&&(!Number.isInteger(L)||L<0||L>tm.present))throw new Error('bad_L');
      if(!Number.isSafeInteger(seq)||seq<1)throw new Error('bad_sequence');
      var d=db.decisions.find(function(d){return d.team_id===team&&d.period===period;});
      if(d&&d.flow_epoch===epoch&&d.client_seq>=seq)return {accepted:false,seq:d.client_seq,complete:d.complete};
      upsert(db.decisions,function(d){return d.team_id===team&&d.period===period;},{team_id:team,period:period,renew:renew,L:L==null?0:L,complete:L!=null,predict:null,client_seq:seq,flow_epoch:epoch});
      bump(db,tm.code);save(db);return {accepted:true,seq:seq,complete:L!=null};
    });};
    api.reportSelf=function(team,token,kind,L,q,shift,epoch,seq){return wrap(function(){
      var db=load(),tm=chkTeam(db,team,token),s=db.sessions[tm.code],sh=s.shift;checkEpoch(s,epoch);
      if(!s.params.classroom_v2)throw new Error('wrong_version');
      if(shift==null||String(sh.id)!==String(shift))throw new Error('stale_phase');
      if(sh.phase!==s.phase||sh.ends_at==null||sh.paused_at!=null||sh.ends_at>now())throw new Error('shift_not_finished');
      if(!Number.isInteger(q)||q<0||q>2147483647)throw new Error('bad_q');
      if(!Number.isSafeInteger(seq)||seq<1)throw new Error('bad_sequence');
      if(kind==='trial'){if(s.phase!=='trial')throw new Error('not_in_phase');if(L!==sh.L||L<1||L>tm.present)throw new Error('bad_L');}
      else if(['p0','p1','p2'].includes(kind)){if(s.phase!=='run'+kind[1])throw new Error('not_in_phase');var d=db.decisions.find(function(d){return d.team_id===team&&d.period===+kind[1];});if(!d||!d.complete||!d.renew||d.L<1)throw new Error('not_producing');if(L!==d.L)throw new Error('bad_L');}else throw new Error('bad_kind');
      var r=db.runs.find(function(r){return r.team_id===team&&r.kind===kind&&r.L===L;});
      if(r&&r.shift_id===String(shift)&&r.client_seq>=seq)return {accepted:false,seq:r.client_seq,q:r.q};
      upsert(db.runs,function(r){return r.team_id===team&&r.kind===kind&&r.L===L;},{team_id:team,kind:kind,L:L,q:q,status:'confirmed',reporter:team,shift_id:String(shift),flow_epoch:epoch,client_seq:seq});bump(db,tm.code);save(db);return {accepted:true,seq:seq,q:q};
    });};
    api.hostRunV2=function(code,key,team,kind,L,q,epoch){return wrap(function(){
      var db=load();chkHost(db,code,key);var s=db.sessions[code];checkEpoch(s,epoch);
      var tm=db.teams.find(function(t){return t.id===team&&t.code===code;});if(!tm)throw new Error('wrong_session');
      if(kind==='trial'){if(!Number.isInteger(L)||L<1||L>tm.present)throw new Error('bad_L');}
      else if(['p0','p1','p2'].includes(kind)){if(!db.decisions.some(function(d){return d.team_id===team&&d.period===+kind[1]&&d.complete&&d.renew&&d.L===L&&L>0;}))throw new Error('not_producing');}else throw new Error('bad_kind');
      if(q!=null&&(!Number.isInteger(q)||q<0||q>2147483647))throw new Error('bad_q');
      if(q==null)db.runs=db.runs.filter(function(r){return !(r.team_id===team&&r.kind===kind&&r.L===L);});
      else upsert(db.runs,function(r){return r.team_id===team&&r.kind===kind&&r.L===L;},{team_id:team,kind:kind,L:L,q:q,status:'host',shift_id:String(s.shift.id||''),client_seq:now()*1000,flow_epoch:epoch});bump(db,code);save(db);
    });};
    api.hostDecideV2=function(code,key,team,period,renew,L,epoch){return wrap(function(){
      var db=load();chkHost(db,code,key);var s=db.sessions[code];checkEpoch(s,epoch);var tm=db.teams.find(function(t){return t.id===team&&t.code===code;});if(!tm)throw new Error('wrong_session');
      if(s.phase!=='decide'+period&&s.phase!=='run'+period)throw new Error('not_deciding');
      if(typeof renew!=='boolean'||L==null)throw new Error('bad_decision');if(period<2)renew=true;if(!renew)L=0;if(!Number.isInteger(L)||L<0||L>tm.present)throw new Error('bad_L');
      upsert(db.decisions,function(d){return d.team_id===team&&d.period===period;},{team_id:team,period:period,renew:renew,L:L,complete:true,predict:null,flow_epoch:epoch,client_seq:now()*1000});
      db.runs=db.runs.filter(function(r){return !(r.team_id===team&&r.kind==='p'+period&&(r.L!==L||!renew));});bump(db,code);save(db);
    });};
    var localReset=api.hostReset,localTeam=api.hostTeam;
    api.hostResetV2=function(code,key,scope,epoch){return wrap(function(){var db=load();chkHost(db,code,key);checkEpoch(db.sessions[code],epoch);return localReset(code,key,scope);});};
    api.hostTeamV2=function(code,key,team,p,del,epoch){return wrap(function(){var db=load();chkHost(db,code,key);var ss=db.sessions[code];checkEpoch(ss,epoch);if(!db.teams.some(function(tm){return tm.id===team&&tm.code===code;}))throw new Error('wrong_session');if(!del&&Object.keys(p||{}).length&&ss.phase!=='lobby')throw new Error('locked_phase');if(p&&p.present!=null&&(!Number.isInteger(p.present)||p.present<0||p.present>4))throw new Error('bad_present');return localTeam(code,key,team,p,del);});};
    ['hostReset','hostTeam'].forEach(function(n){legacyGuard(n,false);});
    var oldJoin=api.join;
    api.join=function(code,name,table,present){var ss=sess(load(),code);if(ss&&ss.params.classroom_v2)return err('refresh_required');return oldJoin(code,name,table,present);};
    api.joinV2=function(code,table,present,claim){return wrap(function(){var db=load(),ss=sess(db,code);if(!ss)throw new Error('no_session');if(!ss.params.classroom_v2)throw new Error('wrong_version');if(typeof claim!=='string'||claim.length<32||claim.length>128)throw new Error('bad_claim');if(!Number.isInteger(table)||table<1||!ss.params.roster.names[table-1])throw new Error('bad_name');if(![3,4].includes(present))throw new Error('bad_present');var tm=db.teams.find(function(t){return t.code===ss.code&&t.table_no===table;});if(tm){if(db.tokens[tm.id]!==claim)throw new Error('table_taken');return {team_id:tm.id,token:claim,code:ss.code};}if(ss.phase!=='lobby')throw new Error('locked_phase');return oldJoin(code,ss.params.roster.names[table-1],table,present).then(function(me){var d=load();d.tokens[me.team_id]=claim;save(d);me.token=claim;return me;});});};
    api.hostRejoinV2=function(code,key,team,epoch){return wrap(function(){var db=load();chkHost(db,code,key);checkEpoch(db.sessions[code],epoch);if(!db.teams.some(function(t){return t.id===team&&t.code===code;}))throw new Error('wrong_session');return {team_id:team,token:db.tokens[team],code:code};});};
    var oldUpdate=api.updateTeam;api.updateTeam=function(team,token,present){var db=load(),tm=chkTeam(db,team,token),s=db.sessions[tm.code];if(s.params.classroom_v2&&(s.phase!=='lobby'||![3,4].includes(present)))return err('locked_phase');return oldUpdate(team,token,present);};
    var oldMine=api.myDecisions;api.myDecisions=function(team,token){return oldMine(team,token).then(function(ds){return ds.map(function(d){return Object.assign({},d,{L:d.complete===false?null:d.L});});});};
    var oldSet=api.hostSet;api.hostSet=function(code,key,p){return wrap(function(){
      var db=load();chkHost(db,code,key);var s=db.sessions[code],v2=s.params.classroom_v2,ph=s.phase,nxt=p.phase||ph,sh=p.shift,epoch=s.flow_epoch||0;
      // Validate every parameter before deleting any local result (SQL is transactional).
      if(p.params){Object.keys(p.params).forEach(function(k){if(s.params.timing_locked&&['secs','trial_secs','practice_secs','extended_rounds'].indexOf(k)>=0&&p.params[k]!==s.params[k])throw new Error('timing_locked');if(/^(secs|trial_secs|practice_secs)$/.test(k)&&(!Number.isInteger(p.params[k])||p.params[k]<1||p.params[k]>120))throw new Error('bad_duration');if(['p','w','F'].includes(k)&&(typeof p.params[k]!=='number'||!Number.isFinite(p.params[k])||p.params[k]<0||p.params[k]>100000))throw new Error('bad_market');});}

      if(v2&&Object.keys(p).length){checkEpoch(s,p._epoch);
        if(p.params&&p.params.classroom_v2===false)throw new Error('wrong_version');
        if(p.params&&['p','w','F'].some(function(k){return p.params[k]!=null&&p.params[k]!==s.params[k];})&&(!['lobby','practice','trial','market'].includes(ph)||db.decisions.some(function(d){return db.teams.some(function(t){return t.id===d.team_id&&t.code===code;});})))throw new Error('market_locked');
        var sn={session:s,teams:db.teams.filter(function(t){return t.code===code;}),runs:db.runs,decisions:db.decisions,locked:db.decisions.filter(function(d){return d.complete!==false;})};
        if(nxt!==ph){var phases=window.FLCalc.phasesFor(s.params);if(!phases.includes(nxt))throw new Error('bad_phase');if(!p._force){if(phases.indexOf(nxt)!==phases.indexOf(ph)+1)throw new Error('unsafe_navigation');if(window.FLCalc.pendingV2(sn,ph==='trial').length)throw new Error('teams_pending');if((['practice','trial'].includes(ph)||/^run/.test(ph))&&(!s.shift.id||s.shift.paused_at!=null||s.shift.ends_at>now()))throw new Error('shift_not_finished');}if(ph==='market'&&!(p.params&&p.params.market_published||s.params.market_published))throw new Error('publish_first');}
        if(sh&&sh.id!=null){if(sh.phase!==nxt)throw new Error('bad_shift');if(String(sh.id)!==String(s.shift.id)){if(s.shift.id!=null&&!p._force&&(s.shift.ends_at>now()||s.shift.paused_at!=null||window.FLCalc.pendingV2(sn).length||ph==='trial'&&sh.L===s.shift.L))throw new Error('unsafe_restart');sh.starts_at=now()+4000;sh.ends_at=sh.starts_at+window.FLCalc.shiftSeconds(s.params,nxt)*1000;
          db.runs=db.runs.filter(function(r){return !(db.teams.some(function(t){return t.id===r.team_id&&t.code===code;})&&(nxt==='trial'?r.kind==='trial'&&r.L===sh.L:r.kind==='p'+nxt.slice(-1)));});save(db);
        }}else if(sh&&!p.phase&&s.shift.id){if(!p._force)throw new Error('unsafe_restart');db.runs=db.runs.filter(function(r){return !(db.teams.some(function(t){return t.id===r.team_id&&t.code===code;})&&(ph==='trial'?r.kind==='trial'&&r.L===s.shift.L:r.kind==='p'+ph.slice(-1)));});save(db);}
      }
      return oldSet(code,key,p).then(function(v){if(p.phase!=null||p.shift){var d=load();d.sessions[code].flow_epoch=epoch+1;save(d);}return v;});
    }).then(function(v){return v;});};
    return api;
  }

  /* ---------------------------------------------------------------- Store: polling + clock offset */
  function Store(api) {
    var self = { api: api, snap: null, code: null, offset: 0, online: true, listeners: [], timer: null, busy: false, interval: 2000, lastRev: -1, errors: 0, generation: 0, request: null };

    self.serverNow = function () { return Date.now() + self.offset; };
    self.on = function (fn) { self.listeners.push(fn); };
    function emit() { self.listeners.forEach(function (fn) { try { fn(self.snap); } catch (e) { console.error(e); } }); }

    self.refresh = function () {
      if (!self.code || self.busy) return Promise.resolve();
      self.busy = true;
      var t0 = Date.now(), request = { code: self.code, generation: self.generation };
      self.request = request;
      return api.snapshot(request.code).then(function (s) {
        if (self.request !== request || self.generation !== request.generation || self.code !== request.code) return;
        var t1 = Date.now();
        self.busy = false; self.errors = 0;
        if (s && s.session.code !== request.code) return;
        var was = self.online; self.online = true;
        if (s && typeof s.now === 'number') self.offset = s.now - (t0 + t1) / 2;
        if (!s) { self.snap = null; emit(); return; }
        if (s.teams && root.FLCalc) s.teams.forEach(function (tm) { if (tm.raw_name == null) tm.raw_name = tm.name; tm.name = root.FLCalc.displayName({ name: tm.raw_name, table_no: tm.table_no }); });
        // re-render only when something actually changed
        var sig = s.session.rev + ':' + s.runs.length + ':' + s.teams.length;
        if (self.snap == null || sig !== self.sig || JSON.stringify(s.session) !== JSON.stringify(self.snap.session) || !was) {
          self.snap = s; self.sig = sig; emit();
        } else { self.snap = s; self.sig = sig; }
      }).catch(function () {
        if (self.request !== request || self.generation !== request.generation || self.code !== request.code) return;
        self.busy = false; self.errors++;
        if (self.errors >= 2 && self.online) { self.online = false; emit(); }
      });
    };

    self.start = function (code, interval) {
      self.stop();
      self.code = code; self.interval = interval || 2000; self.sig = null;
      self.refresh();
      self.timer = setInterval(self.refresh, self.interval);
      if (api.onExternalChange) api.onExternalChange(function () { self.refresh(); });
    };
    self.stop = function () { if (self.timer) clearInterval(self.timer); self.timer = null; self.generation++; self.request = null; self.busy = false; self.code = null; self.snap = null; self.sig = null; };

    // Optional realtime ping (Supabase only); polling keeps working if this fails.
    self.enableRealtime = function (cfg) {
      if (!cfg || !cfg.url || api.kind !== 'supabase') return;
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
      s.onload = function () {
        try {
          var sb = window.supabase.createClient(cfg.url, cfg.key, { realtime: { params: { eventsPerSecond: 10 } } });
          sb.channel('fl-' + self.code).on('postgres_changes', { event: '*', schema: 'public', table: 'fl_sessions', filter: 'code=eq.' + self.code }, function () { self.refresh(); }).subscribe();
        } catch (e) { /* polling only */ }
      };
      document.head.appendChild(s);
    };

    return self;
  }

  root.FLApi = { SupabaseApi: SupabaseApi, LocalApi: LocalApi, Store: Store };
})(typeof window !== 'undefined' ? window : this);
