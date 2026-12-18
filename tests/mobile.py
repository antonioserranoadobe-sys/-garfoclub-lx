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
  page.locator('main button.btn-dark:has(svg.lucide-plus)').first.click()
  page.locator('.cart-lines').get_by_text('1 × Pasta',exact=True).wait_for(timeout=5000)
  assert '#5' in page.locator('.order-mode').inner_text()
  page.locator('.cart-toggle').click()
  page.locator('.cart-step button').last.click()
  assert '2 × Pasta' in page.locator('.cart-lines').inner_text()
  page.locator('.cart-step button').first.click()
  assert '1 × Pasta' in page.locator('.cart-lines').inner_text()
  assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
  page.locator('.cart-step button').first.click()
  assert page.locator('.live-cart').count()==0
  assert not errors,errors
  print('OK',lang,flush=True)
 for lang in ['it','en','fr','pt','de','es','pl']:
  for venue,name in [('wl-demo','Demo'),('demo-pro','Bistro')]:
   page.goto(sys.argv[1]+'/?staff=1&r='+venue+'&name=Fake&lang='+lang)
   page.get_by_text(name,exact=True).wait_for(timeout=7000)
   assert page.locator('main input[autocomplete=current-password]').count()==1
   assert not page.locator('main > div > button').count()
   assert 'Fake' not in page.locator('body').inner_text()
   assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
  page.goto(sys.argv[1]+'/?pro=1&lang='+lang)
  page.locator('button[aria-pressed=true]').wait_for()
  assert not page.locator('main > div > button').count()
  assert not errors,errors
 print('OK staff names and registration separation in seven languages')
 # Independent synthetic merchant. Never log the code or either password.
 import secrets
 old=secrets.token_hex(18)
 new=secrets.token_hex(18)
 page.set_default_timeout(7000)
 page.evaluate("()=>localStorage.setItem('garfo_lang','it')")
 base=sys.argv[1]
 def home(name,query):
  page.locator('link[rel=manifest][href="/api/manifest?'+query+'"]').wait_for(state='attached',timeout=8000)
  assert page.title()==name
  assert page.locator('meta[name=apple-mobile-web-app-title]').get_attribute('content')==name
 page.goto(base+'/?business=1')
 page.locator('input[autocomplete=current-password]').wait_for()
 home('TheYep PRO','business=1')
 assert base.startswith('http://127.0.0.1:')
 signup={'table':'restaurants','method':'POST','body':[{'id':'reset-ui','name':'UI','owner_contact':'+351900000004','owner_email':'test@example.test','staff_pin':old}]}
 assert page.request.post(base+'/api/db',data=signup).ok
 fixture={'table':'clients','method':'POST','body':[{'restaurant_id':'reset-ui','full_name':'Test VIP','phone':'+351900000009','email':'vip@example.test','password':secrets.token_hex(16),'segments':['Almoco','Aperitivo','Jantar']}]}
 assert page.request.post(base+'/api/db',data=fixture).ok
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
 page.get_by_text('Usa un codice di emergenza salvato',exact=True).click()
 page.locator('input[name=code]').fill(code)
 for name in ['password','repeat']:
  page.locator('input[name='+name+']').fill(new)
 page.get_by_text('Cambia password',exact=True).click()
 page.get_by_text('Password cambiata.',exact=False).wait_for()
 login(new)
 page.goto(base+'/?business=1')
 page.locator('[data-section=qr]').wait_for()
 home('TheYep PRO','business=1')
 assert not errors,errors
 print('OK merchant recovery UI')
 guide=page.locator('details[data-guide]')
 guide.locator('summary').click()
 assert guide.locator('[data-step]').count()==3
 assert guide.locator('a').get_attribute('href')==base+'/?r=reset-ui'
 guide.locator('[data-step=team]').click()
 page.locator('details[data-team][open]').wait_for()
 page.locator('details[data-team] summary').click()
 guide.locator('[data-step=wa]').click()
 page.locator('#wa-public').wait_for()
 page.locator('button[data-section=home]').click()
 guide.locator('summary').wait_for()
 print('OK owner guide, guest link, staff settings and WhatsApp')
 # Keep the authenticated browser and scan the actual rendered codes.
 from PIL import Image
 import io,zxingcpp
 page.locator('[data-section=qr]').click()
 codes=page.locator('.printable-qr')
 def read(index):
  codes.nth(index).evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
  png=codes.nth(index).screenshot()
  return zxingcpp.read_barcode(Image.open(io.BytesIO(png))).text
 social=read(0)
 staff=read(1)
 assert social==base+'/?r=reset-ui'
 assert staff==social+'&staff=1'
 page.locator('.card-box:has(.printable-qr) input').fill('7')
 table=read(0)
 assert table==social+'&tavolo=7'
 for link in [staff,staff+'&name=Demo']:
  page.goto(link)
  page.locator('input[autocomplete=current-password]').wait_for()
  page.get_by_text('UI',exact=True).wait_for()
  assert 'reset-ui' not in page.locator('body').inner_text()
  assert not page.locator('input[readonly]').count()
  assert not page.get_by_text('Torna alla Carta Cliente').count()
  assert not page.get_by_text('TheYep PRO — Per Ristoranti').count()
  assert not page.locator('.business').count()
 for link in [social,social+'&name=Demo',table,base+'/r/wl-demo?tavolo=5',base+'/?r=wl-demo&name=Demo']:
  page.goto(link)
  page.locator('link[rel=manifest][href*="?r="]').wait_for(state='attached')
  assert not page.locator('.business').count()
  if 'wl-demo' in link:
   page.get_by_text('Pasta',exact=True).first.wait_for()
   assert bool(page.locator('main button.btn-dark svg.lucide-plus').count())==('tavolo' in link)
  if link==social: home('TheYep','r=reset-ui')
  if link==table:
   assert '#7' in page.locator('header').inner_text()
  if link==social:
   page.locator('main button').first.click()
   page.locator('.vip-registration .vip-login').click()
   page.locator('#mobile').wait_for()
   page.locator('.access > button').first.click()
   page.locator('.vip-login').wait_for()
 page.goto(base+'/')
 page.locator('.business').wait_for()
 assert 'UI' in page.locator('header').inner_text()
 assert not errors,errors
 print('OK scanned QR staff, menu, table, legacy links and merchant return')
 page.locator('[data-team] summary').click()
 page.locator('[name=ownerSecret]').fill(new)
 page.locator('[data-team] [value=rotate]').click()
 teamcode=page.locator('[data-team] code').inner_text()
 team=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
 team.set_default_timeout(7000)
 team.goto(staff)
 team.locator('input[autocomplete=current-password]').fill(teamcode)
 team.locator('form button[type=submit]').click()
 team.locator('.business').wait_for()
 team.locator('[data-section=clients]').click()
 team.locator('input[type=search]').wait_for()
 assert not team.locator('[data-section=wa],[data-section=menu],[data-team],[data-guide]').count()
 page.locator('[name=ownerSecret]').fill(new)
 page.locator('[data-team] [value=revoke]').click()
 page.locator('[data-team] [value=revoke]').wait_for(state='detached')
 assert team.request.post(base+'/api/db',data={'action':'session'}).json()['data'] is None
 team.bring_to_front()
 team.locator('[data-session-ended]').wait_for(timeout=16000)
 assert not team.locator('.business').count()
 team.locator('[data-session-ended] button').click()
 team.locator('input[autocomplete=current-password]').wait_for()
 team.close()
 print('OK mobile cashier QR, limited navigation and live revocation')
 page.locator('button[data-section=wa]').click()
 panel=page.locator('.card-box:has(#whatsapp)')
 panel.locator('#whatsapp').wait_for()
 assert 'Test VIP' not in panel.inner_text()
 opt=b.new_page()
 opt.set_default_timeout(7000)
 opt.goto(base+'/r/reset-ui?vip=1&lang=it')
 opt.locator('#mobile').fill(fixture['body'][0]['phone'])
 opt.locator('form:has(#mobile) input[type=password]').fill(fixture['body'][0]['password'])
 opt.locator('form:has(#mobile) button[type=submit]').click()
 marketing=opt.locator('[name=wa_consent]')
 marketing.wait_for()
 assert not marketing.is_checked()
 marketing.click()
 opt.locator('[name=wa_personalized]').click()
 opt.wait_for_function("document.querySelector('[name=wa_personalized]').checked && !document.querySelector('[name=wa_consent]').disabled")
 page.locator('button.refresh').first.click()
 expected={'en':'Lunch, Aperitif, Dinner','fr':'Déjeuner, Apéritif, Dîner','pt':'Almoço, Aperitivo, Jantar','de':'Mittagessen, Aperitif, Abendessen','es':'Almuerzo, Aperitivo, Cena','pl':'Obiad, Aperitif, Kolacja','it':'Pranzo, Aperitivo, Cena'}
 panel=page.locator('.card-box:has(#whatsapp)')
 for lang,labels in expected.items():
  page.locator('header select').select_option(lang)
  panel.get_by_text('Test VIP ('+labels+')',exact=True).wait_for()
  for key,label in zip(['Almoco','Aperitivo','Jantar'],labels.split(', ')):
   panel.locator('select').select_option(key)
   assert label in panel.locator('option:checked').inner_text()
   assert panel.get_by_text('Test VIP',exact=True).is_visible()
  assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
 assert not errors,errors
 print('OK WhatsApp client preferences and filters in all seven languages')
 marketing.click()
 opt.wait_for_function("!document.querySelector('[name=wa_consent]').checked && !document.querySelector('[name=wa_consent]').disabled")
 opt.close()
 page.locator('button.refresh').first.click()
 panel.get_by_text('Test VIP',exact=True).wait_for(state='hidden')
 page.locator('#wa-public').fill('+351900000010')
 page.locator('form:has(#wa-public) button').click()
 page.get_by_text('Salvato',exact=True).wait_for(timeout=5000)
 guest=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
 guest.set_default_timeout(6000)
 guest.goto(base+'/r/reset-ui?tavolo=7&lang=it')
 guest.locator('.vip-login').click()
 guest.locator('#mobile').wait_for()
 assert '#7' in guest.locator('header').inner_text()
 vip=base+'/r/reset-ui?vip=1&lang=it'
 guest.goto(vip)
 guest.locator('#mobile').fill(fixture['body'][0]['phone'])
 guest.locator('form:has(#mobile) input[type=password]').fill(fixture['body'][0]['password'])
 guest.locator('form:has(#mobile) button[type=submit]').click()
 guest.locator('.vip-pass .vip-contact').wait_for()
 guest.reload()
 assert guest.locator('.vip-pass .vip-contact').get_attribute('href')=='https://wa.me/351900000010'
 guest.locator('.vip-pass button').click()
 guest.locator('.vip-card').wait_for()
 guest.locator('.vip-contact').wait_for()
 print('OK VIP registration switch, table login, email sign-in, session and public WhatsApp')
 guest.context.clear_cookies()
 def signup(number):
  guest.goto(base+'/r/reset-ui?lang=it')
  guest.get_by_text('Attiva Carta VIP',exact=True).click()
  form=guest.locator('.vip-registration')
  form.locator('input[autocomplete=name]').fill('Synthetic visitor')
  form.locator('select').select_option('39')
  form.locator('#register-phone').fill(number)
  for i in range(2):
   form.locator('input[type=email]').nth(i).fill('test@example.test')
   form.locator('input[type=password]').nth(i).fill('synthetic-password')
  form.locator('#vip-bday').fill('1990-01-01')
  for i in range(3):form.locator('.seg-row button').nth(i).click()
  form.locator('button[type=submit]').click()
 signup('900000017')
 guest.locator('.vip-pass').wait_for()
 guest.context.clear_cookies()
 signup('900000017')
 assert 'una sola Carta VIP' in guest.locator('.vip-registration [role=alert]').inner_text()
 guest.locator('.vip-registration .vip-login').last.click()
 assert guest.locator('#mobile').input_value()=='900000017'
 assert guest.locator('form:has(#mobile) select').input_value()=='39'
 assert guest.locator('form:has(#mobile) input[type=password]').input_value()==''
 print('OK Italian VIP creation, duplicate guidance and sign-in without password transfer')
 import json
 signup('900000018')
 privacy=guest.locator('.vip-data')
 privacy.locator('summary').click()
 privacy.get_by_text('Scarica i miei dati',exact=True).click()
 privacy.locator('input[name=current]').fill('synthetic-password')
 with guest.expect_download() as downloaded:
  privacy.locator('[type=submit]').click()
 data=json.loads(downloaded.value.path().read_text())
 assert data['profile']['name']=='Synthetic visitor' and data['restaurant']=='reset-ui'
 privacy.get_by_text('Elimina questa Carta VIP',exact=True).click()
 privacy.locator('input[name=current]').fill('synthetic-password')
 assert not privacy.locator('form').evaluate('f=>f.checkValidity()')
 privacy.locator('input[name=confirmErase]').check()
 guest.once('dialog',lambda dialog:dialog.accept())
 privacy.locator('[type=submit]').click()
 guest.wait_for_url(base+'/r/reset-ui?r=reset-ui')
 assert guest.request.post(base+'/api/db',data={'action':'session'}).json()['data'] is None
 print('OK mobile VIP file download, deletion confirmation and logout')
 # Simulate the merchant API on a separate device. Never navigate to a payment provider.
 shop=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
 shop.set_default_timeout(7000)
 attempts=[]
 def simulate(route):
  req=route.request.post_data_json
  if req.get('table')=='restaurants' and req.get('method')=='POST':
   data=[{'id':req['body'][0]['id'],'created_at':'2026-12-17T10:00:00Z','billingTest':True}]
  elif req.get('action')=='billing_options':
   data={'firstCharge':1800000000 if len(attempts)==idx else 0,'waiting':False,'methods':['card','revolut_pay','paypal'],'monthly':{'pro':790,'whitelabel':1990}}
  elif req.get('action')=='billing':
   attempts.append(req['quote'])
   data=None
  else:
   data=None
  route.fulfill(json={'data':data})
 shop.route('**/api/db',simulate)
 for idx,plan in enumerate(['pro','whitelabel']):
  shop.goto(base+'/?pro=1&lang=it')
  shop.locator('form button[aria-pressed]').nth(idx).click()
  assert '30 giorni gratis' in shop.locator('form').inner_text()
  assert 'automaticamente a Free' in shop.locator('form').inner_text()
  shop.locator('form input[type=text]').first.fill('Demo')
  shop.locator('form input[type=email]').fill('demo@example.test')
  shop.locator('form input[type=tel]').fill('900000001')
  for field in shop.locator('form input[type=password]').all():
   field.fill('Demo!Test1234')
  shop.locator('form button[type=submit]').click()
  shop.get_by_text('Carta · Revolut Pay · PayPal',exact=True).wait_for()
  assert 'Primo addebito' in shop.locator('[data-first-charge]').inner_text()
  assert 'Klarna' not in shop.locator('body').inner_text()
  assert shop.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
  assert ['TheYep PRO','White Label'][idx] in shop.get_by_role('button',name='Continua ·').inner_text()
  shop.get_by_role('button',name='Continua ·').click()
  shop.locator('small[role=alert]').wait_for()
  assert attempts[-1]=={'plan':plan,'amount':[790,1990][idx],'firstCharge':1800000000}
  shop.get_by_role('button',name='Aggiorna il riepilogo').click()
  shop.get_by_text('Primo addebito · Alla conferma su Stripe',exact=True).wait_for()
  assert len(attempts)==idx+1
 print('OK simulated mobile subscription options for PRO and White Label')
 b.close()
