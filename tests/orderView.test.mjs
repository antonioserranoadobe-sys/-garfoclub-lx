import test from 'node:test';
import assert from 'node:assert/strict';
import {extractOrderTable,orderBody,dishLines,orderLabels} from '../app/orderView.mjs';
test('course headers never become tables and ordering notes survive',()=>{
 const order={item_title:'[Entradas] 1x Polpette\n[Sobremesas] 2x Tiramisù\n📝 Note'};
 assert.equal(extractOrderTable(order),'');
 assert.deepEqual(dishLines(orderBody(order)),['1 × Polpette','2 × Tiramisù','📝 Note']);
 const old={item_title:'[Tavolo Terrazza 5] '+order.item_title};
 assert.equal(extractOrderTable(old),'Terrazza 5');
 assert.equal(orderBody(old),order.item_title);
 assert.equal(extractOrderTable({...old,table_number:'7'}),'7');
 assert.equal(Object.keys(orderLabels).length,7);
});
