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
 b.close()
