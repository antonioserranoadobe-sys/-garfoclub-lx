import test from 'node:test';
import assert from 'node:assert/strict';
import {amount,rules,quote} from '../app/delivery.mjs';
const config={delivery_fee:250,delivery_minimum:1000,delivery_free:2000,delivery_zones:'1050*, 00100, SW1A 1AA'};
test('delivery terms accept comma prices, normalize codes and reject invalid limits',()=>{
 assert.equal(amount('2,50'),250);
 assert.equal(amount('2.5'),250);
 for(const invalid of ['','-1','1.345','Infinity'])assert.ok(Number.isNaN(amount(invalid)));
 assert.equal(rules({...config,delivery_free:999}),null);
 for(const bad of ['*','10*2','1050,,5','123;*','-'])assert.equal(rules({...config,delivery_zones:bad}),null);
});
test('coverage handles exact codes, leading zeros and prefixes',()=>{
 const s=rules(config);
 for(const code of ['1050-123','00100','sw1a 1aa'])assert.ok(quote(s,1500,code).ok);
 for(const code of ['','100','001001','1050','1051-123'])assert.ok(!quote(s,1500,code).ok);
});
test('fee never counts towards minimum or free threshold',()=>{
 const s=rules(config);
 assert.equal(quote(s,999,'00100').missing,1);
 assert.equal(quote(s,1000,'00100').total,1250);
 assert.equal(quote(s,1999,'00100').total,2249);
 assert.equal(quote(s,2000,'00100').total,2000);
 assert.equal(quote({...s,delivery_free:null},2000,'00100').total,2250);
});
