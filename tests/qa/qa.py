"""QA automation for Just Throw a Party. Usage: python3 tests/qa/qa.py [base_url]
Runs every page and the full party flow for all 7 worlds on desktop and phone, writes tests/qa/report.md."""
import json, re, sys, time
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173'
WORLDS = ['Italian', 'Greek', 'Disco', 'Cafe', 'Garden', 'Pink Champagne', 'Old Hollywood']
ACC = ['#6F9B2B', '#2F5DA8', '#161319', '#522B1A', '#8BB080', '#E07FA9', '#B8893A']
PAGES = ['', 'HomeStart', 'HomeFood', 'HomeStep3', 'HomeStep4', 'HomeLoading', 'HomeStep6', 'HomeHow', 'Faq', 'Login', 'Signup', 'MyParties',
         'HomeGreek', 'HomeDisco', 'HomeCafe', 'HomeGarden', 'HomeWine', 'HomeCoquette', 'WorldItalian2', 'WorldGreek', 'WorldDisco', 'WorldCafe',
         'WorldGarden', 'WorldWine', 'WorldCoquette', 'HomeAfter', 'admin']
UA_M = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
NOISE = re.compile(r'supabase|fonts\.g|ERR_|Failed to load resource|net::|403|proxy|pinterest|wa\.me', re.I)
BAD = re.compile(r'\bundefined\b|\bNaN\b|\{\{|\[object|null\b')
F = []  # findings: (severity, device, area, text)
def add(sev, dev, area, text):
    if (sev, dev, area, text) not in F: F.append((sev, dev, area, text))

def mk(b, dev):
    if dev == 'mobile':
        return b.new_context(user_agent=UA_M, viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    return b.new_context(viewport={'width': 1440, 'height': 900})

def watch(pg, dev, area, errs):
    pg.on('pageerror', lambda e: errs.append('JS: ' + str(e)[:160]))
    pg.on('console', lambda m: m.type == 'error' and not NOISE.search(m.text) and errs.append('console: ' + m.text[:160]))
    pg.route(re.compile(r'supabase\.co'), lambda r: r.abort())

def plan(w, food=1, bud=1, guests=12):
    return json.dumps({'world': w, 'food': food, 'bud': bud, 'guests': guests, 't': int(time.time() * 1000), 'hostName': 'Noa'})

def seed(pg, w, **k):
    pg.goto(BASE + '/#/HomeStart'); pg.evaluate("p=>localStorage.setItem('jtap2',p)", plan(w, **k))

def body(pg): return pg.evaluate("document.body.innerText")

def page_checks(pg, dev, name, errs):
    t = body(pg)
    if len(t.strip()) < 20: add('HIGH', dev, name, 'page is empty / did not render')
    m = BAD.search(t)
    if m and name != 'admin': add('MED', dev, name, 'raw text visible: "%s" ...%s' % (m.group(0), t[max(0, m.start() - 30):m.end() + 30].replace('\n', ' ')))
    ov = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    if ov > 2: add('MED', dev, name, 'horizontal scroll (page %dpx wider than screen)' % ov)
    broken = pg.evaluate("[...document.images].filter(i=>i.complete&&i.naturalWidth===0&&i.src).map(i=>i.src.split('/').slice(-2).join('/'))")
    for s in broken[:3]: add('MED', dev, name, 'broken image ' + s)
    dead = pg.evaluate("[...document.querySelectorAll('a')].filter(a=>a.getAttribute('href')==='#'||a.getAttribute('href')==='').map(a=>(a.innerText||a.getAttribute('aria-label')||'?').trim().slice(0,30))")
    for s in dead[:5]: add('MED', dev, name, 'dead link (href="#"): "%s"' % s)
    if dev == 'mobile':
        small = pg.evaluate("""[...document.querySelectorAll('a,button,[role=button],input')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(r.height<30||r.width<30)&&getComputedStyle(e).visibility!=='hidden'&&e.type!=='hidden'}).map(e=>(e.innerText||e.getAttribute('aria-label')||e.tagName).trim().slice(0,20)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))""")
        if small: add('LOW', dev, name, 'tap targets under 30px: ' + ', '.join(small[:4]))
    clip = pg.evaluate("""[...document.querySelectorAll('div,span,a,p,h1,h2')].filter(e=>e.children.length===0&&e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).overflow!=='visible'&&getComputedStyle(e).textOverflow!=='ellipsis'&&e.innerText&&e.clientWidth>0).map(e=>e.innerText.trim().slice(0,30))""")
    if clip: add('LOW', dev, name, 'text clipped: ' + ' | '.join(clip[:3]))
    for e in errs[:3]: add('HIGH', dev, name, e)

def run(b, dev):
    ctx = mk(b, dev); pg = ctx.new_page(); errs = []; watch(pg, dev, '', errs)
    # 1. every page loads
    for n in PAGES:
        errs.clear(); pg.goto(BASE + '/#/' + n); pg.reload(); pg.wait_for_timeout(900)
        seed(pg, 1); pg.goto(BASE + '/#/' + n); pg.reload(); pg.wait_for_timeout(1000)
        page_checks(pg, dev, '/' + n, list(errs))
    # 2. all internal links resolve
    seen = set(); hrefs = {}
    for n in ['', 'HomeStart', 'HomeHow', 'Faq', 'HomeGreek', 'WorldGreek', 'HomeStep6']:
        pg.goto(BASE + '/#/' + n); pg.reload(); pg.wait_for_timeout(700)
        for h in pg.evaluate("[...document.querySelectorAll('a[href^=\"#/\"]')].map(a=>a.getAttribute('href'))"): hrefs.setdefault(h, n)
    ok = set('/' + p if p else '/' for p in PAGES) | {'/' + p + 'M' for p in PAGES if p}
    for h, src in hrefs.items():
        r = h[1:].split('?')[0]
        if r not in ok and r.rstrip('/') not in ok and r not in ('/HomeM', '/Piece-2qpu', '/MenuM'): add('HIGH', dev, src, 'link to unknown page ' + h)
    # 3. whole flow for each world
    for w, nm in enumerate(WORLDS):
        for food, fl in ((1, 'meal'), (0, 'snacks')):
            ar = '%s/%s' % (nm, fl); errs.clear()
            pg.goto(BASE + '/#/'); pg.reload(); pg.evaluate("localStorage.removeItem('jtap2')")
            pg.goto(BASE + '/#/HomeStart'); pg.reload(); pg.evaluate("p=>localStorage.setItem('jtap2',p)", plan(w, food=food)); pg.reload(); pg.wait_for_timeout(900)
            # header colour matches world
            col = pg.evaluate("(()=>{const e=[...document.querySelectorAll('div')].find(d=>d.getBoundingClientRect().top<5&&d.getBoundingClientRect().height>40&&d.getBoundingClientRect().height<100&&d.getBoundingClientRect().width>300);return e?getComputedStyle(e).backgroundColor:''})()")
            exp = ACC[w]; r, g, bl = int(exp[1:3], 16), int(exp[3:5], 16), int(exp[5:7], 16)
            if col and col != 'rgb(%d, %d, %d)' % (r, g, bl): add('MED', dev, ar, 'step header colour %s is not the world colour %s' % (col, exp))
            # walk the steps with real clicks
            for step in ('HomeStart', 'HomeFood', 'HomeStep3', 'HomeStep4', 'HomeLoading'):
                pg.goto(BASE + '/#/' + step); pg.wait_for_timeout(500)
                nx = pg.locator('a:has-text("Next"), button:has-text("Next"), a:has-text("Build"), a:has-text("Let")').first
                if step in ('HomeStart', 'HomeFood', 'HomeStep3') and nx.count():
                    try:
                        nx.click(timeout=2000); pg.wait_for_timeout(500)
                    except Exception as e: add('HIGH', dev, ar + ' ' + step, '"Next" cannot be clicked: ' + str(e)[:80])
            pg.goto(BASE + '/#/HomeStep6'); pg.reload(); pg.wait_for_timeout(1400)
            t = body(pg)
            page_checks(pg, dev, ar + ' plan', list(errs))
            if nm.split()[0].lower().replace('cafe', 'caf') not in t.lower():
                add('MED', dev, ar + ' plan', 'world name "%s" does not appear on the plan page' % nm)
            others = [o for i, o in enumerate(['Italian', 'Greek', 'Disco', 'Café', 'Garden', 'Champagne', 'Hollywood']) if i != w]
            leak = [o for o in others if re.search(r'your %s night|%s night is ready' % (o, o), t, re.I)]
            if leak: add('HIGH', dev, ar + ' plan', 'plan mentions another world: ' + ', '.join(leak))
            if w != 0:
                it = re.findall(r'\b(pasta|tomato|mozzarella|tiramisu|parmesan|basil|carbonara|lasagn\w*|risotto|bruschetta|prosciutto|spaghetti)\b', t, re.I)
                if it: add('HIGH', dev, ar + ' plan', 'Italian dishes in a non-Italian world: ' + ', '.join(sorted(set(x.lower() for x in it))[:6]))
            if not re.search(r'[₪$€]\s?\d', t): add('MED', dev, ar + ' plan', 'no cost figure on plan page')
            # snacks mode must not show Starters/Mains sections
            if food == 0 and re.search(r'\bMains\b', t) and fl == 'snacks': add('LOW', dev, ar + ' plan', 'snacks mode still shows "Mains" heading')
        # budgets drive the menu
    # 4. budget chosen in step 2 drives the menu cost (real clicks)
    costs = []
    for bud in ('Cozy', 'Comfortable', 'Go all out'):
        pg.goto(BASE + '/#/'); pg.evaluate("localStorage.removeItem('jtap2')"); pg.goto(BASE + '/#/HomeStart'); pg.reload(); pg.wait_for_timeout(500)
        try:
            pg.click('text=Next', timeout=2000); pg.wait_for_timeout(400); pg.click('text=Full meal'); pg.click('text=' + bud); pg.click('text=Next'); pg.wait_for_timeout(500)
            for _ in range(3):
                if pg.locator('text=Next').count() and '/HomeStep6' not in pg.evaluate('location.hash'): pg.click('text=Next'); pg.wait_for_timeout(1300)
            pg.goto(BASE + '/#/HomeStep6'); pg.reload(); pg.wait_for_timeout(1000); costs.append(re.findall(r'₪([\d,]+)', body(pg))[:1])
        except Exception as e: add('HIGH', dev, 'budget flow', 'could not click through steps 1-3: ' + str(e)[:90]); break
    if len(costs) == 3 and len({str(c) for c in costs}) < 3: add('HIGH', dev, 'budget', 'cost does not change with budget: %s' % costs)
    # 5. guests change cost
    cs = []
    for g in (6, 30):
        seed(pg, 0, guests=g); pg.goto(BASE + '/#/HomeStep6'); pg.reload(); pg.wait_for_timeout(1000)
        cs.append(re.findall(r'₪\s?([\d,]+)', body(pg))[:1])
    if cs[0] == cs[1]: add('HIGH', dev, 'guests', 'cost does not change with guest count: %s' % cs)
    # 6. state expiry (3 h)
    pg.goto(BASE + '/#/HomeStep6'); pg.evaluate("localStorage.setItem('jtap2',JSON.stringify({world:2,food:1,bud:1,guests:12,t:Date.now()-4*3600*1000}))"); pg.reload(); pg.wait_for_timeout(900)
    if re.search(r'Your Disco', body(pg)): add('MED', dev, 'state', 'plan older than 3 h is still shown (no expiry)')
    # 7. empty state: plan page with no data
    pg.evaluate("localStorage.removeItem('jtap2')"); errs.clear(); pg.goto(BASE + '/#/HomeStep6'); pg.reload(); pg.wait_for_timeout(1000)
    page_checks(pg, dev, 'empty-state /HomeStep6', list(errs))
    # 8. back button on first step
    pg.goto(BASE + '/#/HomeStart'); pg.reload(); pg.wait_for_timeout(500)
    # 9. menu (mobile) links
    if dev == 'mobile':
        pg.goto(BASE + '/#/HomeM'); pg.reload(); pg.wait_for_timeout(700)
        b0 = pg.locator('[aria-label*="enu"]').first
        if b0.count():
            b0.click(); pg.wait_for_timeout(500)
            for lab in ('How it works', 'All vibes', 'FAQ'):
                if lab in body(pg): add('MED', dev, 'menu', 'menu still lists removed page "%s"' % lab)
        else: add('HIGH', dev, 'menu', 'no hamburger button on mobile home')
    # 10. date input
    pg.goto(BASE + '/#/HomeStart'); pg.reload(); pg.wait_for_timeout(700)
    n_date = pg.locator('input[type=date]').count()
    if n_date == 0: add('LOW', dev, 'HomeStart', 'no date input found')
    # 11. guest counter bounds
    pg.goto(BASE + '/#/HomeStart'); pg.reload(); pg.wait_for_timeout(700)
    minus = pg.locator('[aria-label*="ewer"], [aria-label*="inus"], button:has-text("−")').first
    if minus.count():
        for _ in range(40):
            try: minus.click(timeout=300)
            except Exception: break
        gv = pg.evaluate("(()=>{const m=document.body.innerText.match(/\\n(-?\\d+)\\n/g);return m})()")
        v = body(pg)
        if re.search(r'(^|\n)-\d+(\n|$)', v) or re.search(r'(^|\n)0(\n|$)', v): add('MED', dev, 'guests', 'guest counter can go to 0 or below')
    ctx.close()

def invite_share(b):
    # phone: Send works from the Plan tab
    ctx = mk(b, 'mobile'); pg = ctx.new_page(); errs = []; watch(pg, 'mobile', '', errs)
    seed(pg, 1); pg.goto(BASE + '/#/HomeStep6'); pg.reload(); pg.wait_for_timeout(500)
    pg.evaluate("(()=>{window.__s=0;navigator.canShare=()=>true;navigator.share=(d)=>{window.__s=(d.files||[]).length;return Promise.resolve()}})()")
    pg.wait_for_timeout(6500)
    try:
        pg.click('text=Send on WhatsApp', timeout=2000); pg.wait_for_timeout(300); pg.click('text=Invite my guests', timeout=2000); pg.wait_for_timeout(1000)
        if pg.evaluate('window.__s') != 1: add('HIGH', 'mobile', 'invitation', 'share sheet not opened with the image')
    except Exception as e: add('MED', 'mobile', 'invitation', 'WhatsApp panel buttons not found: ' + str(e)[:80])
    ctx.close()
    # desktop: Send must put an image in the clipboard flow & not scroll
    ctx = mk(b, 'desktop'); ctx.grant_permissions(['clipboard-read', 'clipboard-write']); pg = ctx.new_page(); watch(pg, 'desktop', '', errs)
    seed(pg, 1); pg.goto(BASE + '/#/HomeStep6'); pg.reload(); pg.wait_for_timeout(1200)
    y0 = pg.evaluate('scrollY')
    try:
        pg.get_by_text('Send', exact=True).first.click(timeout=2000); pg.wait_for_timeout(2500)
        if abs(pg.evaluate('scrollY') - y0) > 300: add('MED', 'desktop', 'invitation', 'Send scrolls the page')
        if not pg.locator('.invpop').count(): add('MED', 'desktop', 'invitation', 'Send popup did not open')
    except Exception as e: add('LOW', 'desktop', 'invitation', 'Send link not found: ' + str(e)[:80])
    ctx.close()

def per_world_content(b):
    ctx = mk(b, 'desktop'); pg = ctx.new_page(); errs = []; watch(pg, 'desktop', '', errs)
    texts = []
    for w in range(7):
        seed(pg, w); pg.goto(BASE + '/#/HomeStep6'); pg.reload(); pg.wait_for_timeout(1200)
        pg.mouse.wheel(0, 20000); pg.wait_for_timeout(300)
        texts.append(body(pg))
    names = ['Italian', 'Greek', 'Disco', 'Cafe', 'Garden', 'Pink Champagne', 'Old Hollywood']
    def menu(t):
        return set(re.findall(r'\n([A-Z][A-Za-z\' &-]{3,34})\n', t))
    base = menu(texts[0])
    for w in range(1, 7):
        sh = len(menu(texts[w]) & base) / max(1, len(menu(texts[w])))
        if sh > 0.6: add('HIGH', 'desktop', names[w] + ' plan', 'menu / list is %d%% identical to the Italian one (dishes are not per world)' % (sh * 100))
    ctx.close()


def interactions(b):
    ctx = mk(b, 'desktop'); pg = ctx.new_page(); errs = []; watch(pg, 'desktop', '', errs)
    # home: hover names on world thumbnails
    pg.goto(BASE + '/#/'); pg.reload(); pg.wait_for_timeout(900)
    n = pg.evaluate("[...document.querySelectorAll('.vt')].filter(e=>e.dataset.n).length")
    if n < 7: add('MED', 'desktop', 'home', 'only %d of 7 world thumbnails have a hover name' % n)
    links = pg.evaluate("[...document.querySelectorAll('.vt')].map(e=>e.getAttribute('href')||(e.closest('a')&&e.closest('a').getAttribute('href'))||'')")
    if len([l for l in links if l]) < 7: add('MED', 'desktop', 'home', 'world thumbnails without a link: %d' % (7 - len([l for l in links if l])))
    # plan: only one three-dot menu open at a time
    seed(pg, 1); pg.goto(BASE + '/#/HomeStep4'); pg.reload(); pg.wait_for_timeout(1000)
    dots = pg.locator('.mw')
    if dots.count() >= 2:
        dots.nth(0).hover(); dots.nth(1).hover(); pg.wait_for_timeout(300)
        vis = pg.evaluate("[...document.querySelectorAll('.mm')].filter(e=>getComputedStyle(e).display!=='none').length")
        if vis > 1: add('MED', 'desktop', 'HomeStep4', '%d three-dot menus open together' % vis)
        pg.mouse.move(5, 5); pg.wait_for_timeout(300)
        vis = pg.evaluate("[...document.querySelectorAll('.mm')].filter(e=>getComputedStyle(e).display!=='none').length")
        if vis: add('MED', 'desktop', 'HomeStep4', 'three-dot menu stays open after the mouse leaves')
    else: add('LOW', 'desktop', 'HomeStep4', 'no three-dot menus found')
    # plan page: copy lists, calendar links, ics
    seed(pg, 0); pg.goto(BASE + '/#/HomeStep6'); pg.reload(); pg.wait_for_timeout(1200)
    if pg.get_by_text('Add to Google Calendar').count() == 0: add('MED', 'desktop', 'plan', 'no calendar link (Google Calendar / .ics) found on the plan page')
    for lab in ('Copy list',):
        if pg.get_by_text(lab).count() == 0: add('LOW', 'desktop', 'plan', 'button "%s" not found' % lab)
    # checkboxes must not exist on plan (no task tracking)
    cb = pg.evaluate("document.querySelectorAll('input[type=checkbox]').length")
    if cb: add('MED', 'desktop', 'plan', '%d checkboxes on the plan page (product decision: no task tracking)' % cb)
    # no RSVP / join-in wording
    t = body(pg)
    if re.search(r'\bRSVP\b', t): add('MED', 'desktop', 'plan', 'RSVP wording on page (product decision: no RSVP)')
    # nav: My parties must be gone from the app bar
    pg.goto(BASE + '/#/'); pg.reload(); pg.wait_for_timeout(700)
    if 'My parties' in body(pg): add('LOW', 'desktop', 'home', '"My parties" still in the app bar')
    ctx.close()
    # phone: single date picker
    ctx = mk(b, 'mobile'); pg = ctx.new_page(); watch(pg, 'mobile', '', errs)
    pg.goto(BASE + '/#/HomeStart'); pg.reload(); pg.wait_for_timeout(700)
    pg.evaluate("window.__sp=0;HTMLInputElement.prototype.showPicker=function(){window.__sp++}")
    try: pg.click('input[type=date]', timeout=1500); pg.wait_for_timeout(300)
    except Exception: pass
    # (Playwright itself calls showPicker on date inputs, so only a stack check is reliable; page code is guarded by the phone user agent)
    ctx.close()

with sync_playwright() as p:
    b = p.chromium.launch()
    for dev in ('desktop', 'mobile'):
        print('running', dev, flush=True); run(b, dev)
    invite_share(b); per_world_content(b); interactions(b)
    b.close()
order = {'HIGH': 0, 'MED': 1, 'LOW': 2}
F.sort(key=lambda f: (order[f[0]], f[2]))
out = ['# QA report\n', 'Base: %s\n' % BASE]
for s in ('HIGH', 'MED', 'LOW'):
    items = [f for f in F if f[0] == s]; out.append('\n## %s (%d)\n' % (s, len(items)))
    for _, dev, area, txt in items: out.append('- [%s] %s: %s\n' % (dev, area, txt))
open('tests/qa/report.md', 'w').write(''.join(out)); print(''.join(out))
