import os, sys, secrets, time
from pathlib import Path
from playwright.sync_api import sync_playwright
base, mailbox=sys.argv[1:]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 page=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
 page.set_default_timeout(9000)
 old,new=secrets.token_hex(16),secrets.token_hex(16)
 email='test@example.test'
 signup={'table':'restaurants','method':'POST','body':[{'id':'demo-mail','name':'Demo','owner_contact':'+351900000004','owner_email':email,'staff_pin':old}]}
 assert page.request.post(base+'/api/db',data=signup).ok
 page.goto(base+'/?staff=1&r=demo-mail&lang=it')
 page.get_by_text('Hai dimenticato la password?',exact=True).click()
 page.locator('input[name=email]').fill(email)
 page.get_by_text('Invia codice via email',exact=True).click()
 page.get_by_text('6 cifre',exact=False).wait_for()
 for _ in range(50):
  if Path(mailbox).exists():break
  time.sleep(.1)
 page.locator('input[name=code]').fill(Path(mailbox).read_text())
 for name in ['password','repeat']:
  page.locator('input[name='+name+']').fill(new)
 assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
 page.get_by_text('Cambia password',exact=True).click()
 page.get_by_text('Password cambiata.',exact=False).wait_for()
 page.locator('input[autocomplete=current-password]').fill(new)
 page.locator('form button[type=submit]').click()
 page.get_by_text('Sicurezza account',exact=True).wait_for()
 print('OK mobile email reset and new login')
 Path(mailbox).unlink()
 signup={'table':'clients','method':'POST','body':[{'restaurant_id':'demo-mail','full_name':'VIP','phone':'+39900000001','email':email,'password':old,'segments':[]}]}
 assert page.request.post(base+'/api/db',data=signup).ok
 page.context.clear_cookies()
 page.goto(base+'/r/demo-mail?vip=1&lang=it')
 page.get_by_text('Hai dimenticato la password?',exact=True).click()
 page.locator('form:has(#reset-phone) select').select_option('39')
 page.locator('#reset-phone').fill('900000001')
 page.locator('input[name=email]').fill(email)
 page.get_by_text('Invia codice via email',exact=True).click()
 page.get_by_text('6 cifre',exact=False).wait_for()
 for _ in range(50):
  if Path(mailbox).exists():break
  time.sleep(.1)
 page.locator('input[name=code]').fill(Path(mailbox).read_text())
 for name in ['password','repeat']:
  page.locator('input[name='+name+']').fill(new)
 page.get_by_text('Cambia password',exact=True).click()
 page.get_by_text('Password cambiata.',exact=False).wait_for()
 page.locator('form:has(#mobile) select').select_option('39')
 page.locator('#mobile').fill('900000001')
 page.locator('form:has(#mobile) input[type=password]').fill(new)
 page.locator('form:has(#mobile) button[type=submit]').click()
 page.locator('.vip-pass').wait_for()
 print('OK VIP recovery with Italian prefix, simulated email and new login')
 page.locator('.vip-pass button').click()
 page.get_by_text('Sicurezza account',exact=True).click()
 link=page.locator('form:has(input[name=confirm])')
 link.locator('input[name=email]').fill(email)
 link.locator('input[name=confirm]').fill(email)
 link.locator('input[name=password]').fill(new)
 link.locator('button').click()
 page.get_by_text('Email di recupero salvata.',exact=True).wait_for()
 print('OK linking recovery email from account security')
 staff=b.new_page()
 def api(data):
  cookie='; '.join(c['name']+'='+c['value'] for c in staff.context.cookies())
  r=staff.request.post(base+'/api/db',data=data,headers={'Cookie':cookie})
  assert r.ok,r.status
  return r.json()['data']
 staff.goto(base+'/?staff=1&r=demo-mail&lang=it')
 staff.locator('input[autocomplete=current-password]').fill(new)
 staff.locator('form button[type=submit]').click()
 staff.get_by_text('Sicurezza account',exact=True).wait_for(timeout=7000)
 for title,cat,price in [('Polpette','entradas',7.9),('Tiramisù','dessert',6)]:
  api(dict(table='items',method='POST',body=[dict(restaurant_id='demo-mail',title=title,category=cat,price=price,points_required=0)]))
 page.goto(base+'/r/demo-mail?lang=it')
 page.get_by_text('Menu',exact=True).click()
 def add(title):
  page.locator('.card-box').filter(has_text=title).locator('button:has(.lucide-plus)').click()
 add('Polpette')
 add('Tiramisù')
 assert '13,90' in page.locator('.cart-toggle').inner_text()
 assert 'Senza tavolo' in page.locator('.live-cart').inner_text()
 page.locator('.cart-toggle').click()
 page.locator('.live-cart input').fill('Test')
 page.locator('.live-cart .btn-qr').click()
 ticket=page.locator('.order-ticket')
 ticket.get_by_text('Inviato',exact=True).wait_for()
 assert 'Senza tavolo' in ticket.inner_text() and 'Entradas' not in ticket.inner_text()
 assert ticket.locator('li').count()==3
 rows=api(dict(table='orders',method='GET',query='?restaurant_id=eq.demo-mail'))
 assert len(rows)==1 and rows[0]['table_number'] is None
 api(dict(table='orders',method='PATCH',query='?id=eq.'+rows[0]['id'],body={'status':'Completed'}))
 ticket.get_by_text('Completato',exact=True).wait_for(timeout=17000)
 for title,cat,price in [('Box','takeaway',9),('Executive','lunch_today',13)]:
  api(dict(table='items',method='POST',body=[dict(restaurant_id='demo-mail',title=title,category=cat,description='Soup | Pasta | Water',price=price,points_required=0)]))
 page.goto(base+'/r/demo-mail?lang=it')
 page.get_by_text('Executive',exact=True).wait_for()
 assert not page.get_by_text('Soup',exact=True).count()
 page.get_by_text('Executive',exact=True).click()
 page.get_by_text('Soup',exact=True).wait_for()
 page.get_by_text('Indietro',exact=True).click()
 page.get_by_text('Asporto',exact=True).click()
 assert not page.get_by_text('Polpette',exact=True).count()
 add('Box')
 page.locator('.cart-toggle').click()
 page.locator('.live-cart input[type=time]').fill('19:30')
 page.locator('.live-cart .btn-qr').click()
 ticket.filter(has_text='Box').get_by_text('Asporto',exact=True).wait_for()
 assert '19:30' in ticket.filter(has_text='Box').inner_text()
 print('OK Executive tile and separate takeaway with pickup time')
 page.context.clear_cookies()
 page.goto(base+'/r/demo-mail?tavolo=5&lang=it')
 add('Polpette')
 page.locator('.cart-toggle').click()
 page.locator('.live-cart .btn-qr').click()
 assert 'Tavolo #5' in page.locator('.order-ticket').inner_text()
 print('OK live cart, VIP order without table, automatic status refresh and guest table receipt')
 b.close()
