# Viewport simulation (NOT real phones, bots are NOT people). Mock LocalApi build: serve src/dist on :8766, run python3 this_file.py.
# Real seconds are 30/30/60; the page clock is jumped forward (window.__off) instead of waiting.
import asyncio, json, sys
from playwright.async_api import async_playwright
URL='http://localhost:8766/index.html'
OUT='/tmp/shots/'
INIT="window.__off=+(localStorage.getItem('__off')||0);(function(){var r=Date.now.bind(Date);Date.now=function(){return r()+window.__off;};})();"
SETUP=r"""async()=>{
 const api=FL.api,C=FLCalc,key='review-key';const code=await api.create(key);
 await api.hostSet(code,key,{params:{classroom_v2:true,extended_rounds:true,roster:{names:C.defaultRoster(14)},p:2,w:6,F:12,practice_secs:30,trial_secs:30,secs:60}});
 const ids=[];for(let i=0;i<14;i++)ids.push(await api.joinV2(code,i+1,i%3===1?3:4,'c'.repeat(40)+i));
 localStorage.setItem('__ids',JSON.stringify(ids));localStorage.setItem('__code',code);FL.ls.set('fl_host',JSON.stringify({code,key}));return code;}"""
async def jump(pg,ms):
    await pg.evaluate("ms=>{window.__off+=ms;localStorage.setItem('__off',window.__off);}",ms)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1366,'height':768},locale='en-US')
        await ctx.add_init_script(INIT)
        errs=[]
        host=await ctx.new_page();host.on('pageerror',lambda e:errs.append(str(e)))
        await host.goto(URL+'#/');await host.wait_for_function('window.FL&&FL.api')
        code=await host.evaluate(SETUP)
        ids=json.loads(await host.evaluate("localStorage.getItem('__ids')"))
        H="async(p)=>{const s=await FL.api.snapshot(localStorage.getItem('__code'));return FL.api.hostSet(s.session.code,'review-key',Object.assign({_epoch:s.session.flow_epoch},p));}"
        async def hs(patch): await host.evaluate(H,patch)
        async def snap(): return await host.evaluate("()=>FL.api.snapshot(localStorage.getItem('__code'))")
        async def shift(L=None):
            s=await snap();ph=s['session']['phase']
            secs=30 if ph in('practice','trial') else 60
            await hs({'shift':{'phase':ph,'id':'sh-%s-%s'%(ph,L),'L':L,'secs':secs}})
            s=await snap();return s
        async def finish():
            s=await snap();sh=s['session']['shift'];await jump(host,sh['ends_at']-s['now']+500 if 'now' in s else 70000)
        async def report(kind,fn):
            s=await snap();sh=s['session']['shift']
            for i,b_ in enumerate(ids):
                tm=[t for t in s['teams'] if t['id']==b_['team_id']][0]
                L=fn(i,tm,s)
                if not L: continue
                q=[0,6,10,12,13][L] if kind!='trial' else [0,3,5,6,7][L]
                if kind!='trial' and i==13: continue  # factory 14 forgets to report in its round (missing data)
                await host.evaluate("a=>FL.api.reportSelf(...a)",[b_['team_id'],b_['token'],kind,L,q,sh['id'],s['session']['flow_epoch'],int(1e15)+i*1000+len(kind)])

        async def hostview():
            await host.goto(URL+'#/');await host.wait_for_function('window.FL&&FL.api')
            await host.evaluate("c=>{FL.host={code:c,key:'review-key'};FL.ls.set('fl_host',JSON.stringify(FL.host));location.hash='#/host/'+c;}",code)
            await host.wait_for_timeout(2500)
        await hs({'phase':'practice','shift':{}});await shift();await finish()
        await hs({'phase':'trial','shift':{}})
        for L in [1,2,3,4]:
            await shift(L);await finish()
            await report('trial',lambda i,tm,s,L=L: L if L<=tm['present'] else 0)
        await hs({'phase':'market','shift':{}})
        phones={}
        async def phone(w,team_i):
            k=(w,team_i)
            if k not in phones:
                pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
                await pg.set_viewport_size({'width':w,'height':800 if w<400 else 900})
                b_=ids[team_i];await pg.goto(URL+'#/team/%s/%s/%s'%(code,b_['team_id'],b_['token']))
                phones[k]=pg
            return phones[k]
        async def shoot(name,team_i=0,full=False):
            for w in (360,390,430):
                pg=await phone(w,team_i);await pg.wait_for_timeout(2600)
                await pg.screenshot(path=OUT+'%s_%d.png'%(name,w),full_page=full)
        await shoot('01_market')
        await hs({'phase':'decide0','params':{'market_published':True},'shift':{}})
        await shoot('02_decide_r1_empty')
        # decisions: varied; factory 2 (index1) stops (L=0)
        plan={0:[2,0,3,1,4,2,2,3,2,1,2,3,2,2],1:[2,0,2,3,2,2,1,2,3,2,2,2,2,2],2:None}
        for per in (0,1,2):
            if per>0: await hs({'phase':'decide%d'%per,'shift':{}})
            s=await snap()
            for i,b_ in enumerate(ids):
                if per<2: renew,L=True,plan[per][i]
                else: renew = i%4!=2; L = (0 if i==5 else 2) if renew else 0
                L=min(L,[t for t in s['teams'] if t['id']==b_['team_id']][0]['present'])
                await host.evaluate("a=>FL.api.decideV2(...a)",[b_['team_id'],b_['token'],per,renew,L,s['session']['flow_epoch'],int(2e15)+per*100000+i])
            if per==0:
                await shoot('03_decide_r1_saved',0); await shoot('04_decide_r1_stop',1)
            if per==2:
                await shoot('05_decide_r3_renew',0); await shoot('06_decide_r3_exit',2)
            await hs({'phase':'run%d'%per,'reveal':per,'shift':{}});await shift()
            if per==0:
                await jump(host,6000);await hostview()
                await host.click('.v-command [data-act=vpause]');await host.wait_for_timeout(2500)
                await host.screenshot(path=OUT+'13_host_paused.png')
                print('host paused cmd:',await host.inner_text('.v-command'))
                await host.click('.v-command [data-act=vpause]');await host.wait_for_timeout(1500)
                await host.goto(URL+'#/');await host.reload();await host.wait_for_function('window.FL&&FL.api');await host.evaluate('()=>{FL.store.stop&&FL.store.stop();FL.store.snap=null}')
            await finish()
            if per==0: await shoot('07_run_report',0)
            await report('p%d'%per,lambda i,tm,s,per=per:(lambda d:(d['L'] if d and d['renew'] else 0))(next((d for d in s['decisions'] if d['team_id']==tm['id'] and d['period']==per),None)) if False else 0)
            # reports via teacher snapshot lacks decisions (private); use our plan
            s=await snap();sh=s['session']['shift']
            for i,b_ in enumerate(ids):
                pres=[t for t in s['teams'] if t['id']==b_['team_id']][0]['present']
                if per<2: L=min(plan[per][i],pres)
                else: L=0 if (i%4==2 or i==5) else min(2,pres)
                if L==0 or i==13: continue
                await host.evaluate("a=>FL.api.reportSelf(...a)",[b_['team_id'],b_['token'],'p%d'%per,L,[0,6,10,12,13][L],sh['id'],s['session']['flow_epoch'],int(3e15)+per*100000+i])
            # factory 14 missing -> TA proxy entry by host, except in round 3 (left missing on purpose)
            if per<2:
                L=min(plan[per][13],4)
                try: await host.evaluate("a=>FL.api.hostRunV2(...a)",[code,'review-key',ids[13]['team_id'],'p%d'%per,L,[0,6,10,12,13][L],s['session']['flow_epoch']])
                except Exception as e:
                    print('DBG',str(e)[:80], await host.evaluate("t=>{for(const k of Object.keys(localStorage)){const v=localStorage.getItem(k);if(v&&v.includes('decisions')){const db=JSON.parse(v);return JSON.stringify(db.decisions.filter(d=>d.team_id===t))}}}",ids[13]['team_id']));raise
            if per==2: break
            await hs({'phase':'ledger%d'%per,'shift':{}})
            if per==0: await shoot('08_ledger_r1',0)
        # round 3: factory 14 still missing -> host must force or proxy; try normal advance to see block
        try:
            await hs({'phase':'ledger2','shift':{}});blocked=False
        except Exception as e: blocked=str(e)
        print('advance with missing report blocked ->',blocked)
        await hostview()
        await host.screenshot(path=OUT+'09_host_r3_missing.png',full_page=True)
        await host.goto(URL+'#/');await host.reload();await host.wait_for_function('window.FL&&FL.api');await host.evaluate('()=>{FL.store.stop&&FL.store.stop();FL.store.snap=null}')
        s=await snap()
        await host.evaluate("a=>FL.api.hostRunV2(...a)",[code,'review-key',ids[13]['team_id'],'p2',2,10,s['session']['flow_epoch']])
        await hs({'phase':'ledger2','shift':{}});await hs({'phase':'debrief','shift':{}})
        await shoot('10_final',0,full=True)
        scr=await ctx.new_page();await scr.set_viewport_size({'width':1920,'height':1080})
        await scr.goto(URL+'#/screen/'+code);await scr.wait_for_timeout(3000)
        await scr.screenshot(path=OUT+'11_projector_final_1920.png')
        over=await scr.evaluate("()=>({sh:document.documentElement.scrollHeight,rows:document.querySelectorAll('.v-ranking tbody tr').length})")
        print('projector',over)
        await hostview()
        await host.screenshot(path=OUT+'12_host_debrief.png',full_page=True)
        csv=await host.evaluate("async()=>FL.classroom.csv(await FL.api.snapshot(localStorage.getItem('__code')))")
        open(OUT+'final.csv','w').write(csv)
        print('errors',errs)
        await b.close()
asyncio.run(main())
