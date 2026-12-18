import test from 'node:test';
import assert from 'node:assert/strict';
import {validBrandLogo,photoDimensions} from '../app/dish-photo.mjs';
test('brand logo respects existing server bound and raster format',()=>{
 for(const t of ['png','jpeg'])assert.ok(validBrandLogo('data:image/'+t+';base64,abcd'));
 assert.equal(validBrandLogo('data:image/svg+xml;base64,abcd'),false);
 assert.equal(validBrandLogo('data:image/png;base64,'+'a'.repeat(125000)),false);
 assert.deepEqual(photoDimensions(2048,1024,512),[512,256]);
});
