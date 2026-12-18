import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installIcon,manifestIcons,logoVersion,manifestUrl,restaurantInstallMetadata} from '../app/installIcons.mjs';

test('original TheYep install icons are real PNGs in native sizes',()=>{
  for(const size of [180,192,512]){
    const image=readFileSync(new URL('../public'+installIcon(size),import.meta.url));
    assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(image.readUInt32BE(16),size);
    assert.equal(image.readUInt32BE(20),size);
  }
  assert.equal(installIcon(180),'/apple-touch-icon.png');
});
test('standard and merchant manifests use static icons; white label keeps scoped logo',()=>{
  for(const brand of [{},{id:'r1',white:false,logo:'ignored'},{id:'r1',white:true}]){
    assert.deepEqual(manifestIcons(brand).map(i=>i.src),['/icons/theyep-192.png','/icons/theyep-512.png']);
  }
  assert.deepEqual(manifestIcons({id:'wl-a',white:true,logo:'data:image/png;base64,abc'}).map(i=>i.src),
    [192,512].map(size=>'/api/manifest/icon/wl-a/v2-'+logoVersion('data:image/png;base64,abc')+'/'+size+'.png'));
  assert.throws(()=>installIcon(100));
});
test('server metadata declares Apple PNG before client effects',()=>{
  const layout=readFileSync(new URL('../app/layout.js',import.meta.url),'utf8');
  assert.match(layout,/apple:.*installIcon\(180\).*180x180/);
});

test('changing logo changes the URL of the custom installation icon',()=>{
 assert.notEqual(installIcon(180,'r1','data:image/png;base64,abc'),installIcon(180,'r1','data:image/png;base64,def'));
 assert.equal(installIcon(180,null,'ignored'),'/apple-touch-icon.png');
});

test('restaurant route serves the branded Apple icon and manifest in server metadata',()=>{
 const logo='data:image/png;base64,abc';
 const brand={id:'figo-457',name:'Figo',white:true,logo};
 const m=restaurantInstallMetadata(brand);
 assert.equal(m.appleWebApp.title,'Figo');
 assert.equal(m.manifest,'/api/manifest?r=figo-457&v=v2-'+logoVersion(logo));
 assert.equal(m.icons.apple[0].url,installIcon(180,brand.id,logo));
 assert.equal(restaurantInstallMetadata({...brand,white:false}).icons.apple[0].url,installIcon(180));
 assert.match(readFileSync(new URL('../app/r/[id]/layout.js',import.meta.url),'utf8'),/restaurantInstallMetadata\(brand\)/);
 assert.doesNotMatch(readFileSync(new URL('../next.config.mjs',import.meta.url),'utf8'),/htmlLimitedBots:\s*\/\.\*\//);
});

test('restaurant icon is a versioned PNG path and QR route is stable',()=>{
 const url=installIcon(180,'figo-457','data:image/png;base64,abc');
 assert.match(url,/^\/api\/manifest\/icon\/figo-457\/v2-[a-z0-9]+\/180\.png$/);
 assert.equal(manifestUrl({},true),'/api/manifest?business=1');
 assert.equal(manifestUrl({id:'figo-457',white:false}),'/api/manifest?r=figo-457');
 const page=readFileSync(new URL('../app/r/[id]/page.js',import.meta.url),'utf8');
 assert.doesNotMatch(page,/replaceState/);
});
