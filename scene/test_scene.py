"""Exercise both built apps in Chromium. Run from scene after building both targets."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/favicon.ico':
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()

    def log_message(self, *args):
        pass


def exercise(page, url, web):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.goto(url + '?preview&date=5-20' + ('&wardrobe' if web else ''), timeout=90000)
    page.wait_for_function('!!window.__rigReady', timeout=90000)
    assert page.evaluate('window.__rigReady'), 'Rigs failed to load'
    if web:
        page.wait_for_selector('#wardrobe select')
    assert page.evaluate('exportBaked()') == 'AAAAAA==', 'Unbaked sculpt on startup'
    page.evaluate("""() => {
      const check = (ok, label) => { if (!ok) throw Error(label) };
      const get = name => __dbg.scene.getObjectByName(name);
      const mouth = get('Nom_mouth4');
      const weight = key => mouth.morphTargetInfluences[mouth.morphTargetDictionary[key]];
      const frame = (params, time=0) => {
        for (const k of [...__params.keys()]) if (!['preview','date'].includes(k)) __params.delete(k);
        for (const [k,v] of Object.entries(params)) __params.set(k,v);
        __pose(time);
      };
      for (const api of ['setMouse','nudge','setWeather','doActivity','sceneState','pat','sayLines',
        'wearCostume','playBirthday','setBirthdayDay','birthdayThanks','friendReady','setReview','setMusic'])
        check(typeof window[api] === 'function', api);
      // Test the actual idle schedule without the accelerated preview sips.
      __params.delete('preview');
      setMouse(-1000,-1000); // Keep the web shell's arrival wave out of idle samples.
      for (const [time, key] of [[1,'Sleep smile'],[6.9,'Smile'],[8,'Sleep smile'],[15,'Curious'],[18,'Sleep smile']]) {
        frame({},time);
        check(weight(key) > .95, 'idle at '+time+' expected '+key);
        for (const part of ['Nom_mouth4','Nom_mouth5','Nom_mouth6']) {
          const m = get(part), weights = m.morphTargetInfluences;
          check(Math.abs(weights.reduce((a,b)=>a+b,0)-1)<1e-5 && weights[m.morphTargetDictionary[key]]>.95, part);
        }
      }
      for (const name of ['Nom_mouth5','Nom_mouth6']) {
        const m = get(name), v = m.position.clone();
        m.getVertexPosition(0,v);
        check(v.y > .79 && v.y < .87 && v.z > .35, 'teeth below closed smile');
      }
      __params.set('preview','');
      frame({costume:'ghost',boo:2,ct:.8,rest:1},2);
      for (const who of ['Barry','Nom']) {
        const sheet = get(who+'_sheet');
        check(sheet.visible && sheet.geometry.index.count > 10000, 'continuous sheet '+who);
      }
      check(__W.chat?.fx === 'boo','ghost float');
      __D.chat = null;
      frame({costume:'witch',moment:'fix',mt:2,rest:1},2);
      check(!get('Barry_sheet').visible && !get('Nom_sheet').visible,'sheets removed');
      frame({moment:'copy',mt:4.5,rest:1},4.5);
      check(weight('Smile') > .95,'caught copying');
      frame({expr:'curious'},2);
      check(weight('Curious') > .95, 'curious O');
      frame({wave:.73});
      check(weight('Hello E') > .95, 'hello E');
      frame({wave:1.23});
      check(weight('Hello O') > .95, 'hello O');
      frame({wake:3,mug:1});
      check(weight('Yawn') > .95, 'yawn');
      for (const name of ['Nom_Body','Barry_Body']) {
        const m = get(name);
        check(m.morphTargetInfluences[m.morphTargetDictionary.Standing] > .95, 'standing '+name);
      }
      frame({sleep:1,mug:1});
      check(weight('Sleep smile') > .95, 'sleep');
      __D.sleep = 0;
      __D.deep = false;
      let sip = 0;
      for (let i=0; i<14; i++) { frame({mug:0},i/2); sip = Math.max(sip,weight('Sip')); }
      check(sip > .95,'sip');
      frame({visit:20});
      check(__puedco.visible && __pigTea().visible, 'Puedco and tea');
      frame({croc:1});
      check(__W.croc === 1 && get('Greg_detail0').parent.parent.visible, 'Greg');
      // Sample pickup and return. Neither the standing morph nor the old
      // root-height hop should run while Nom is reaching for Greg.
      const nom = get('Nom_Body');
      let seat = nom;
      while (seat.parent !== __dbg.scene) seat = seat.parent;
      const seatedY = seat.position.y;
      const toy = get('Greg_detail0').parent.parent;
      const bone = name => nom.skeleton.bones.find(b=>b.name===name);
      const foot = side => bone('Foot'+side).getWorldPosition(nom.position.clone());
      const rotation = name => bone(name).getWorldQuaternion(nom.quaternion.clone());
      let previous = null, feet;
      for (let i=0; i<=100; i++) {
        const c = 1-Math.abs(1-i/50);
        frame({croc:c,rest:1},i*.068);
        check(nom.morphTargetInfluences[nom.morphTargetDictionary.Standing] === 0, 'stood for Greg');
        check(Math.abs(seat.position.y-seatedY) < .001, 'jumped for Greg');
        if (i===0) feet = [foot('R'),foot('L')];
        if (Math.abs(c-.42)<.001) {
          const r = foot('R'), l = foot('L');
          const dr = feet[0].distanceTo(r), dl = feet[1].distanceTo(l);
          check(dr>dl && dl>.08 && dr<.18, 'leg travel '+dr+', '+dl);
          check(Math.abs(r.y-feet[0].y)<.005 && Math.abs(l.y-feet[1].y)<.005, 'feet lifted');
          const twist = rotation('Hips').angleTo(rotation('Chest'));
          check(twist>.8 && twist<1, 'unexpected spine twist '+twist);
          check(Math.abs(seat.rotation.y)<.01, 'Nom swivelled as a unit');
        }
        if (c > 0 && c < .94) {
          const p = toy.getWorldPosition(toy.position.clone());
          if (previous) check(p.distanceTo(previous)<.2, 'Greg jumped at '+c);
          previous = p;
        } else previous = null;
      }
      // Compare the contact poses to the same frame at rest, then release.
      const joint = (body,name) => get(body+'_Body').skeleton.bones.find(b=>b.name===name);
      const hand = (body,side) => joint(body,'Paw'+side).getWorldPosition(nom.position.clone());
      const rest = {rest:1,mug:0};
      frame(rest,1.45);
      const relaxed = hand('Barry','R'), freePaw = hand('Nom','L');
      frame({...rest,moment:'pat',mt:1.45},1.45);
      check(hand('Barry','R').y > relaxed.y+.18,'pat did not reach crown');
      check(Math.abs(bone('EarMidR').quaternion.z)>.04,'ears did not react');
      frame({...rest,moment:'tug',mt:1.32},1.32);
      check(hand('Nom','L').distanceTo(freePaw)>.1,'tug did not reach across');
      frame(rest,1.45);
      check(hand('Barry','R').distanceTo(relaxed)<.001,'contact persisted');
      frame({...rest,croc:1},10.9);
      const lap = toy.getWorldPosition(nom.position.clone());
      frame({...rest,croc:1,act:'croc',at:10.9},10.9);
      check(toy.getWorldPosition(nom.position.clone()).x>lap.x+.15,'Greg offer');
      frame({...rest,croc:0,pot:.52,act:'refill',at:3.4},3.4);
      check(nom.morphTargetInfluences[nom.morphTargetDictionary.Standing]===0,'stood for pot');
      frame({...rest,pot:0,croc:0},0);
      for (const [act,len] of Object.entries({toast:5,croc:19,stretch:10,story:48,refill:17,movie:62,presents:15})) {
        for (let at=0;at<=len;at+=.5) {
          frame({act,at},at);
          for (const name of ['Barry_ArmL','Nom_ArmR','Greg_detail0']) {
            const m = get(name);
            m.updateWorldMatrix(true,false);
            check(m.matrixWorld.elements.every(Number.isFinite),act+' '+at);
            for (const b of m.skeleton.bones) check(b.quaternion.toArray().every(Number.isFinite), b.name);
          }
        }
      }
      frame({croc:0, mug:0, rest:1});
      renderAt(2);
      for (const [name,who] of [['Barry_Body','B'],['Nom_Body','N']]) {
        const m = get(name), pt = m.position.clone().set(0,who==='B'?1.8:1,0);
        m.localToWorld(pt).project(__camera);
        check(pat((pt.x+1)*innerWidth/2,(pt.y+1)*innerHeight/2) && __D.pat.who===who, 'pat '+who);
      }
      setMouse(200,120);
      setWeather(61,8,true);
      check(sceneState().weather.temp===8,'weather');
      setWeather(null);
      setBirthdayDay(true); playBirthday(); birthdayThanks(); nudge();
      sayLines([['N','Hello!',null,'curious']]);
      frame({},3);
      frame({},4);
      check(__W.party > .9 && __W.thanks > .9 && __W.hats,'birthday');
      check(__W.chat?.who === 'N' && __W.chat.text === 'Hello!', 'chat reply');
      frame({fireworks:1},5);
      check(__W.midnight, 'New Year');
    }""")
    if web:
        picker = page.locator('#wardrobe select')
        for costume in ('witch', 'pirate', 'mummy', 'santa', 'captain', ''):
            picker.select_option(costume)
            assert page.evaluate('sceneState().costume') == costume
        page.locator('[data-pose=wave]').click()
        assert page.evaluate('__D.pendingWave')
        page.locator('[data-pose=stretch]').click()
        assert page.evaluate("__D.pendingAct === 'stretch'")
        page.wait_for_selector('#menuBtn')
        page.locator('#menuBtn').click()
        page.locator('[data-act="story"]').click()
        assert page.evaluate("__D.pendingAct === 'story'")
        page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
        page.wait_for_function('!!navigator.serviceWorker.controller')
        page.context.set_offline(True)
        page.goto(url, timeout=90000)
        page.wait_for_function('!!window.__rigReady', timeout=90000)
        assert page.evaluate('window.__rigReady')
        page.wait_for_function('!!window.buddyChat && !document.querySelector("#loading")')
        page.wait_for_function('window.__D?.lastT > 0', timeout=60000)
        assert page.locator('#wardrobe').is_hidden()
        page.context.set_offline(False)
        # Reuse the replay clock so the tests exercise real clip timings.
        page.goto(url+'motion.html#costumes',timeout=90000)
        page.wait_for_function("document.querySelector('#outfit')?.disabled === false",timeout=90000)
        count = page.evaluate("""() => {
          const clips = document.querySelector('select'), outfit = document.querySelector('#outfit');
          const range = document.querySelector('input');
          if (outfit.value !== 'pirate') throw Error('costume replay link');
          const render = window.renderAt;
          let pairs = 0;
          // Pose samples need no GPU readback. Draw the final pose normally.
          window.renderAt = t => {
            __pose(t);
            __dbg.scene.updateMatrixWorld(true);
            __dbg.scene.traverseVisible(m=>{
              if (!m.matrixWorld.elements.every(Number.isFinite)) throw Error(m.name+' transform');
            });
          };
          try {
            for (const o of outfit.options) {
              if (!o.value || o.value==='auto') continue;
              outfit.value=o.value;
              for (let i=0;i<clips.length;i++) {
                clips.selectedIndex=i;
                clips.onchange();
                for (const t of [1.35,1.46,2.28,3.15,+range.max*.77]) {
                  range.value=t;
                  range.oninput();
                }
                if (__params.get('costume')!==(o.value==='winter'?'':o.value)) throw Error('outfit lost');
                pairs++;
              }
            }
          } finally {window.renderAt=render;}
          outfit.value='winter'; clips.selectedIndex=15; clips.onchange();
          range.value=2.1; range.oninput();
          if (!__dbg.nomScarf.visible || !__puedco.visible) throw Error('winter accessories');
          // Compare the band's outer ellipse to skinned torso samples at
          // neck height, in the scarf parent's frame. Arms may pass in front.
          for (const [name,scarf] of [['Nom_Body',__dbg.nomScarf],['Barry_Body',__dbg.bearScarf]]) {
            const body = __dbg.scene.getObjectByName(name), ring = scarf.children[0];
            const p = scarf.position.clone();
            const local = scarf.parent.matrixWorld.clone().invert();
            const band = local.clone().multiply(ring.matrixWorld);
            let width=0, depth=0, samples=0;
            for (let i=0;i<ring.geometry.attributes.position.count;i++) {
              ring.getVertexPosition(i,p).applyMatrix4(band);
              width=Math.max(width,p.x);
              depth=Math.max(depth,p.z);
            }
            local.multiply(body.matrixWorld);
            for (let i=0;i<body.geometry.attributes.position.count;i++) {
              body.getVertexPosition(i,p).applyMatrix4(local);
              if (p.z<0 || Math.abs(p.y-scarf.position.y)>.04) continue;
              if (Math.hypot(p.x/width,p.z/depth)>.98) throw Error(name+' scarf inside torso');
              samples++;
            }
            if (!samples) throw Error(name+' missing neck samples');
          }
          for (const name of ['santa','traveller','ghost','captain','mummy']) {
            __params.set('costume',name);
            __pose(2.1);
            if (__dbg.nomScarf.visible || __dbg.bearScarf.visible) throw Error('double wrap '+name);
          }
          return pairs;
        }""")
        print('Checked costume and animation pairs',count,flush=True)
    else:
        for costume in ('captain', 'ghost', 'santa', 'witch', 'pirate', 'mummy', 'traveller', 'devil', 'vampire'):
            page.evaluate("""name=>{__params.set('costume',name); renderAt(1);
              document.getElementById('c').toDataURL()}""", costume)
        page.evaluate("""()=>{__params.delete('costume'); __params.set('jam','1');
          for(const mode of ['party','band','groove']) {__params.set('jamset',mode); renderAt(2)}}""")
        page.evaluate("document.getElementById('c').toDataURL()")
        page.evaluate("""()=>{__params.delete('jam'); __params.set('ceo','1');
          setReview(['Test line']); renderAt(3); __D.ceoNext=true; renderAt(4)}""")
        assert page.evaluate("__W.chat?.who === 'O' && __W.chat.text === 'Test line'")
        page.goto(url + '?preview&classic', timeout=90000)
        assert page.evaluate('window.__rigReady') is False
        assert page.evaluate('()=>{renderAt(1); return !__dbg.scene.getObjectByName("Nom_Body")}')
    assert not errors, errors
    print('PASS', url, flush=True)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0), partial(Handler,directory=str(ROOT))) as server, sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/'
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        for web in (True, False):
            page = browser.new_page(viewport={'width':390 if web else 460,'height':700 if web else 340})
            page.add_init_script("localStorage.setItem('buddies.weather', JSON.stringify({on:false}))")
            exercise(page, base + ('site/' if web else 'buddies.html'), web)
            page.close()
        browser.close()
        server.shutdown()
