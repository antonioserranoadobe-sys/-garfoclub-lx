import test from 'node:test';
import assert from 'node:assert/strict';
import {executive,visibleOrder,normalize,published,priceFor} from '../app/catalogue.mjs';
test('archive and strict 24h window',()=>{
 const o={created_at:new Date(0).toISOString()};
 assert.ok(visibleOrder(o,86399999));assert.ok(!visibleOrder(o,86400000));
 assert.ok(!visibleOrder({...o,status:'Archived'},1));
});
test('menu assignment, fallback, live executive and pause',()=>{
 const i={title:'Pasta',price:12,catalogue:normalize({menus:['room','executive','delivery'],course:1,photo:'',allergens:'',prices:{delivery:13}})};
 const lunch={category:'lunch_today',description:'Soup | | Tea'};
 assert.equal(executive([lunch,i]).choices[1][0],'Pasta');
 assert.equal(priceFor(i,'delivery'),13);assert.equal(priceFor(i,'room'),12);
 assert.ok(!published(i,'takeaway'));i.catalogue.paused=true;assert.equal(executive([lunch,i]),null);
});
import {drivingMeters} from '../app/api/db/distance.mjs';
test('distance uses a driving route and fails closed on missing response',async()=>{
 const stub=async(url,o)=>{
  assert.equal(JSON.parse(o.body).travelMode,'DRIVE');
  return Response.json({routes:[{distanceMeters:3499}]});
 };
 assert.equal(await drivingMeters('A','B','mock',stub),3499);
 await assert.rejects(drivingMeters('A','B','mock',async()=>Response.json({routes:[]})));
});
