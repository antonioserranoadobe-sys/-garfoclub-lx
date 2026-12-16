from playwright.sync_api import sync_playwright
import sys, os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
 page=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
 errors=[]
 page.on('pageerror',lambda error: errors.append(type(error).__name__))
 for lang in ['it','en','fr','pt','de','es','pl']:
  page.goto(sys.argv[1]+'/r/wl-demo?tavolo=5')
  page.evaluate("(lang)=>localStorage.setItem('garfo_lang',lang)",lang)
  page.reload()
  page.wait_for_selector('link[rel=manifest][href="/api/manifest?r=wl-demo"]',state='attached',timeout=8000)
  page.wait_for_selector('text=Pasta',timeout=5000)
  assert page.evaluate('document.documentElement.lang')==lang
  assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),lang
  assert page.title()=='Demo'
  assert not errors,errors
  print('OK',lang,flush=True)
 # Independent synthetic merchant. Never log the code or either password.
 import secrets
 old=secrets.token_hex(18)
 new=secrets.token_hex(18)
 page.set_default_timeout(7000)
 page.evaluate("()=>localStorage.setItem('garfo_lang','it')")
 base=sys.argv[1]
 assert base.startswith('http://127.0.0.1:')
 signup={'table':'restaurants','method':'POST','body':[{'id':'reset-ui','name':'UI','owner_contact':'+351900000004','owner_email':'test@example.test','staff_pin':old}]}
 assert page.request.post(base+'/api/db',data=signup).ok
 url=base+'/?staff=1&r=reset-ui'
 def login(password):
  page.goto(url)
  page.locator('input[autocomplete=current-password]').fill(password)
  page.locator('form button[type=submit]').click()
  page.get_by_text('Sicurezza account',exact=True).click()
 login(old)
 page.locator('input[name=password]').fill(old)
 page.get_by_text('Genera codice di recupero',exact=True).click()
 code=page.locator('strong[role=status]').inner_text()
 assert len(code)==47
 page.goto(url)
 page.get_by_text('Hai dimenticato la password?',exact=True).click()
 page.locator('input[name=code]').fill(code)
 for name in ['password','repeat']:
  page.locator('input[name='+name+']').fill(new)
 page.get_by_text('Cambia password',exact=True).click()
 page.get_by_text('Password cambiata.',exact=False).wait_for()
 login(new)
 assert not errors,errors
 print('OK merchant recovery UI')
 b.close()
