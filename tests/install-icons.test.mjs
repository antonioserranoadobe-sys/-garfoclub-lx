import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installIcon,manifestIcons,logoVersion} from '../app/installIcons.mjs';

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
    [192,512].map(size=>'/api/manifest/icon?size='+size+'&r=wl-a&v='+logoVersion('data:image/png;base64,abc')));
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
