"""Changes every field in the admin, in every world, and checks that the open site page shows it (desktop and phone).
Run: npx vite build && npx vite preview --port 4173, then python3 tests/qa/admin_sync.py   (no database: edits stay in the test browser)"""
import json, sys
from playwright.sync_api import sync_playwright
U = 'http://localhost:4173/'
W = ['italian', 'greek', 'disco', 'cafe', 'garden', 'wine', 'coquette']
HOME = ['Piece-2qpu', 'HomeGreek', 'HomeDisco', 'HomeCafe', 'HomeGarden', 'HomeWine', 'HomeCoquette']
INSP = ['WorldItalian2', 'WorldGreek', 'WorldDisco', 'WorldCafe', 'WorldGarden', 'WorldWine', 'WorldCoquette']
bad = []; n = 0
def ok(c, msg):
    global n; n += 1
    if not c: bad.append(msg); print('FAIL', msg)
PNG = '/media/card-disco.jpeg?t='
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1440, 'height': 900})
    errs = []
    adm = cx.new_page(); site = cx.new_page(); ph = cx.new_page(); ph.set_viewport_size({'width': 390, 'height': 844})
    for q in (adm, site, ph): q.on('pageerror', lambda e: errs.append(str(e)[:200])); q.route('**/*', lambda r: r.continue_() if r.request.url.startswith((U, 'data:', 'blob:')) else r.abort())
    adm.goto(U + '#/admin'); adm.wait_for_selector('.card')
    def chip(t): adm.locator('button.chip', has_text=t).first.click()
    def world(i): chip('Worlds'); adm.locator('.row').nth(1).locator('button').nth(i).click(); adm.wait_for_timeout(60)
    def put(i, k, v, ent='world'):
        el = adm.locator(f'#{ent}-{i}-{k}'); adm.evaluate("e=>{for(let d=e.closest('details');d;d=d.parentElement.closest('details'))d.open=true}", el.element_handle())
        el.fill(v); el.blur(); adm.wait_for_timeout(30)
    def link(i, k, label, v): el = adm.locator(f'#world-{i}-{k} + input'); el.fill(v); el.blur(); adm.wait_for_timeout(30)
    def plan(i, food=1, **kw): site.evaluate("([w,f,x])=>localStorage.setItem('jtap2',JSON.stringify(Object.assign({world:w,food:f,picked:0,guests:10,place:'P',t:Date.now()},x)))", [i, food, kw])
    def go(pg, h): pg.goto(U + '#/' + h); pg.wait_for_timeout(80); pg.evaluate("sessionStorage.clear()"); pg.reload(); pg.wait_for_selector('.dcfade'); pg.wait_for_timeout(250)
    text = lambda pg: pg.evaluate('document.body.innerText')
    site.goto(U)
    for i, w in enumerate(W):
        world(i)
        # --- home and inspiration pages, already open while the admin changes ---
        go(site, HOME[i]); go(ph, 'HomeM')
        put(w, 'name', f'Name{i} X'); put(w, 'tags', f'Ember invite {i}\nOrange list\nParty lights'); put(w, 'cap', f'Cap line {i}'); link(w, 'cardImg', '', PNG + w)
        site.wait_for_timeout(250); t = text(site); tm = text(ph)
        for x in [f'Name{i} X', f'Ember invite {i}', 'Orange list', 'Party lights', f'Cap line {i}']: ok(x in t, f'{w} home: {x}')
        ok(f'Name{i} X' in tm and f'Cap line {i}' in tm, f'{w} phone home name and line')
        ok(site.locator(f'img[src="{PNG + w}"]').count() == 2, f'{w} home: picture and thumbnail'); ok(ph.locator(f'img[src="{PNG + w}"]').count() == 1, f'{w} phone home picture')
        go(site, INSP[i]); go(ph, INSP[i])
        put(w, 'desc', f'Desc text {i}'); put(w, 'pinterest', f'https://www.pinterest.com/me/board-{i}')
        site.wait_for_timeout(250)
        for q, nm in ((site, 'desktop'), (ph, 'phone')):
            t = text(q); d = adm.locator('[data-derived=tags]').inner_text()
            ok(f'Desc text {i}' in t and f'Name{i} X' in t, f'{w} {nm} inspiration text'); ok(d in t and f'an ember invite {i}, an orange list and party lights' in d, f'{w} {nm} text under tags')
            ok(q.locator(f'img[src="{PNG + w}"]').count() == 1, f'{w} {nm} inspiration picture')
            hrefs = q.eval_on_selector_all('.pinslot', 'a=>a.map(x=>x.dataset.href)'); ok(hrefs == [f'https://www.pinterest.com/me/board-{i}/{s}/' for s in ('mood', 'table-setup', 'food')], f'{w} {nm} sections {hrefs}')
            ok(q.locator(f'a[href="https://www.pinterest.com/me/board-{i}/"]', has_text='Open the full board on Pinterest').count() == 1, f'{w} {nm} board link')
        put(w, 'pinterest', ''); site.wait_for_timeout(200); ok(site.locator('.pinslot').count() == 0 and 'Pinterest' not in text(site), f'{w} no board, no sections')
        # --- making a party ---
        plan(i); go(site, 'HomeStart'); b0 = site.locator('img[style*="440px"]').first.get_attribute('src')
        put(w, 'flag2', '#12ab34'); put(w, 'colorMain', '#123456'); site.wait_for_timeout(300); b1 = site.locator('img[style*="440px"]').first.get_attribute('src')
        ok(b0 != b1 and b1 == adm.evaluate(f'window.__jtapC.bunt({i})'), f'{w} bunting'); ok('rgb(18, 52, 86)' in site.evaluate("document.querySelector('.dcfade').outerHTML"), f'{w} main colour')
        go(site, 'HomeFood'); ok('Full meal' in text(site), f'{w} full meal offered')
        adm.locator(f'#world-{w}-fullMeal').uncheck(); site.wait_for_timeout(250); ok('Full meal' not in text(site), f'{w} full meal gone')
        plan(i, 1); go(site, 'HomeStep6'); t = text(site); ok('Mains' not in t and 'mains' not in t.split('shopping list')[0], f'{w} plan is snacks only')
        adm.locator(f'#world-{w}-fullMeal').check()
        # invitations
        for k in (1, 2, 3): link(w, f'inv{k}', '', f'/media/table-greek-meal.jpeg?i={k}')
        plan(i); go(site, 'HomeStep3'); seen = []
        for k in range(3): seen.append(site.evaluate("(document.querySelector('.dcfade').outerHTML.match(/table-greek-meal\\.jpeg\\?i=(\\d)/)||[])[1]")); site.locator('[aria-label*="ext"][role=button],[onclick]').count(); site.evaluate("[...document.querySelectorAll('[role=button]')].filter(e=>/next/i.test(e.getAttribute('aria-label')||''))[0]?.click()"); site.wait_for_timeout(60)
        ok(seen == ['1', '2', '3'], f'{w} three invitations {seen}')
        go(site, 'HomeStep6'); ok('table-greek-meal.jpeg?i=1' in site.locator('#invCard').get_attribute('style'), f'{w} plan invitation')
        # the world's sentence is on every invitation: our designs, the plain one and uploads
        put(w, 'invLine', f'World line {i}')
        shown = lambda: site.evaluate("(()=>{const e=document.querySelector('#invCard').lastElementChild;const r=e.getBoundingClientRect(),b=document.querySelector('#invCard').getBoundingClientRect();return [e.innerText.trim(),r.height>0&&r.top>=b.top&&r.bottom<=b.bottom+1]})()")
        for src in (f'design:{w}-plain' if w != 'italian' else 'design:italian-2', '/media/table-greek-meal.jpeg?i=1'):
            link(w, 'inv1', '', src)
            plan(i); go(site, 'HomeStep6'); ok(shown() == [f'World line {i}', True], f'{w} sentence on {src}: {shown()}')
            if src.startswith('design:'): adm.locator('[data-part=invitation]').get_by_text('Remove', exact=True).first.click(); adm.wait_for_timeout(60)
        # the finished plan: menu, table, playlist, extra categories
        link(w, 'menuBg', '', '/media/table-greek-snacks.jpeg?m'); link(w, 'tableMealImg', '', PNG + 'meal'); link(w, 'tableSnackImg', '', PNG + 'snack'); put(w, 'spotify', 'https://open.spotify.com/playlist/abc' + str(i) + '?si=1')
        first = adm.evaluate(f"window.__jtapC.tableItems({i},1)[0].id"); put(first, 'name', f'Cloth {i}', 'titem'); put(w, 'movie', f'Film A{i}\nFilm B{i}'); link(w, 'movieImg', '', PNG + 'film'); put(w, 'movieLink', 'https://example.com/m'); put(w, 'party', f'Bash {i}'); put(w, 'cheer', f'yay {i}')
        site.wait_for_timeout(300); t = text(site)
        for x in [f'Cloth {i}', f'Film A{i}', f'Film B{i}', 'background movie', f'Your Bash {i} is ready', f'yay {i}']: ok(x in t, f'{w} plan: {x}')
        ok('table-greek-snacks.jpeg?m' in site.locator('#menuCard').get_attribute('style'), f'{w} menu art'); ok(site.locator(f'img[src="{PNG}meal"]').count() == 1 and site.locator(f'img[src="{PNG}snack"]').count() == 0, f'{w} full meal photo')
        ok(site.locator('iframe').get_attribute('src') == f'https://open.spotify.com/embed/playlist/abc{i}', f'{w} playlist'); ok(site.locator(f'img[src="{PNG}film"]').count() == 1 and site.locator('a[href="https://example.com/m"]').count() == 1, f'{w} category picture and link')
        plan(i, 0); go(site, 'HomeStep6'); ok(site.locator(f'img[src="{PNG}snack"]').count() == 1, f'{w} snack photo')
        # empty -> not there
        put(w, 'movie', ''); link(w, 'movieImg', '', ''); put(w, 'movieLink', ''); put(w, 'spotify', ''); site.wait_for_timeout(250); t = text(site); ok('background movie' not in t and 'the playlist' not in t and 'Put the playlist on' not in t, f'{w} empty parts are gone')
        put(w, 'movie', f'Film Z{i}'); put(w, 'spotify', 'https://open.spotify.com/playlist/zzz')
        # off -> not there; back on -> there
        parts = {'invitation': 'the invitation', 'menu': 'the menu', 'table': 'for the table', 'playlist': 'the playlist', 'shopping': 'shopping list', 'todo': 'to do', 'movie': 'background movie'}
        heads = lambda: [x.strip().lower() for x in site.eval_on_selector_all('.dcfade div', "a=>a.filter(e=>!e.children.length&&/Reenie/.test(e.style.fontFamily)).map(e=>e.innerText)")]
        site.wait_for_timeout(250); h = heads()
        for pid, title in parts.items(): ok(title in h, f'{w} {title} is on')
        for pid in parts: adm.locator(f'[data-part={pid}] > div >> button.chip').first.click(); adm.wait_for_timeout(20)
        site.wait_for_timeout(300); h = heads()
        for pid, title in parts.items(): ok(title not in h, f'{w} {title} is off')
        go(site, 'HomeFood'); ok(site.locator('a', has_text='Next').get_attribute('href') == '#/HomeStep4', f'{w} invitation step skipped')
        for pid in parts: adm.locator(f'[data-part={pid}] > div >> button.chip').first.click(); adm.wait_for_timeout(20)
    # --- a category of her own ---
    world(2); adm.get_by_label('New category name').fill('Party games'); adm.locator('button.btn', has_text='Add').click(); adm.wait_for_timeout(100)
    cid = adm.evaluate("Array.from(document.querySelectorAll('[data-part]')).pop().dataset.part"); put('disco', cid, 'Limbo')
    plan(2); go(site, 'HomeStep6'); go(ph, 'HomeStep6'); ph.locator('.tabx', has_text='Party kit').click(); ph.wait_for_timeout(100)
    ok('party games' in text(site) and 'Limbo' in text(site), 'own category on the plan'); ok('party games' in text(ph) and 'Limbo' in text(ph), 'own category on the phone')
    box = ph.locator(f'[data-cat={cid}] > div').bounding_box(); ok(box and box['y'] + box['height'] < ph.evaluate('document.documentElement.scrollHeight - scrollY'), 'phone page is long enough')
    plan(0); go(site, 'HomeStep6'); ok('party games' not in text(site), 'own category stays out of a world where it is empty')
    # sections: the same for every world
    world(0); put('italian', 'pinterest', 'https://www.pinterest.com/me/a/'); chip('All worlds'); put('mood', 'title', 'the mood!', 'section'); adm.locator('#section-decorations-on').check(); adm.wait_for_timeout(100); go(site, INSP[0]); t = text(site); ok('the mood!' in t and 'the decorations' in t, 'section names')
    adm.locator(f'[data-row={cid}]').get_by_text('Remove', exact=True).click(); adm.get_by_text('Yes, remove from all worlds').click(); plan(2); go(site, 'HomeStep6'); ok('party games' not in text(site), 'removed category is gone')
    # --- dishes -> menu, shopping list, to do ---
    for i, w in enumerate(W):
        chip('Dishes'); adm.locator('.row').nth(1).locator('button').nth(i).click(); plan(i, 0); go(site, 'HomeStep6')
        did, nm = adm.evaluate(f"(()=>{{const d=window.__jtapC.dishData({i},0);const id=d.SNACKMENUS[1][0];return [id,d.DL.find(r=>r[0]===id)[2]]}})()")
        adm.get_by_text('▸ ' + nm, exact=True).first.click(); put(did, 'name', f'Zorp bites {i}', 'dish'); put(did, 'ingText', '90 g Purple yams', 'dish'); site.wait_for_timeout(300); t = text(site)
        ok(f'Zorp bites {i}' in site.locator('#menuCard').inner_text(), f'{w} dish on the menu'); ok('Purple yams' in t.split('shopping list')[-1], f'{w} ingredient on the shopping list'); ok(f'zorp bites {i}' in t.split('Party day')[0].lower() + t.lower().split('party day')[1][:900], f'{w} dish in the to-do list')
    # what the admin says and what a freshly opened site says
    fresh = cx.new_page(); fresh.goto(U + '#/'); fresh.wait_for_timeout(600)
    dump = "JSON.stringify([0,1,2,3,4,5,6].map(i=>[JSON.stringify(__jtapC.view(i)),__jtapC.cards(i),__jtapC.invites(i),__jtapC.menuArt(i),__jtapC.spotify(i),__jtapC.tableItems(i,0),__jtapC.tableItems(i,1),__jtapC.dishData(i,1)]))"
    ok(fresh.evaluate(dump) == adm.evaluate(dump), 'a new visit gets the same content'); ok(not errs, 'page errors: ' + str(errs[:3]))
    b.close()
print(f'{n - len(bad)} of {n} checks passed'); sys.exit(bool(bad))
