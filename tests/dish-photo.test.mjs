import test from 'node:test';
import assert from 'node:assert/strict';
import {photoDimensions,validPhoto,PHOTO_MAX_LENGTH} from '../app/dish-photo.mjs';
import {normalize} from '../app/catalogue.mjs';
test('photo dimensions keep landscape, portrait and small originals',()=>{
 assert.deepEqual(photoDimensions(4000,3000),[960,720]);
 assert.deepEqual(photoDimensions(3000,4000),[720,960]);
 assert.deepEqual(photoDimensions(100,50),[100,50]);
 assert.deepEqual(photoDimensions(100000,1),[960,1]);
 assert.throws(()=>photoDimensions(0,10));
});
test('photo accepts only bounded JPEG data, retaining existing photos and removal',()=>{
 assert.equal(validPhoto(''),true);
 assert.equal(validPhoto('data:image/jpeg;base64,abcd'),true);
 assert.equal(validPhoto('data:image/png;base64,abcd'),false);
 assert.equal(validPhoto('data:image/jpeg;base64,'+'a'.repeat(PHOTO_MAX_LENGTH)),false);
 const base={menus:['room'],prices:{},course:1,allergens:'',photo:'data:image/jpeg;base64,abcd'};
 assert.equal(normalize(base).photo,base.photo);
 assert.throws(()=>normalize({...base,photo:'https://example.com/a.jpg'}));
});
