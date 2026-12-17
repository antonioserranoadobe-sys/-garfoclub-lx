import {db} from '../db/store.mjs';
import {publicRestaurant,field} from '../db/access.mjs';
import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';

export async function identity(params) {
  if(params.get('business')==='1') return {path:'/?business=1',name:'TheYep PRO'};
  if(!params.has('r')) return {path:'/',name:'TheYep'};
  const id=field(params.get('r'));
  if(!/^[a-zA-Z0-9_-]+$/.test(id)) throw Error('Invalid restaurant');
  const [row]=await db('restaurants','GET',{id:'eq.'+id,select:'id,name,color,logo,plan,created_at,paid_until'});
  const brand=publicRestaurant(row);
  return {...brand,path:'/r/'+id,name:brand.white?brand.name:'TheYep'};
}

export async function renderLogo(logo,size){
  const bytes=logo ? Buffer.from(logo.split(',')[1],'base64') :
    await readFile(join(process.cwd(),'app/ab82eec1-7da6-48ed-981c-d8a567b70988_2A113AC6-63F5-472D-BF59-D8FE62AA3F0C.jpeg'));
  const input=sharp(bytes,{limitInputPixels:16000000,failOn:'warning'});
  const meta=await input.metadata();
  if(!['png','jpeg'].includes(meta.format) || (logo && !logo.startsWith('data:image/'+meta.format+';'))) throw Error('Invalid logo');
  return input.rotate().resize(size,size,{fit:'contain',background:'#f6f7f4'}).flatten({background:'#f6f7f4'}).png().toBuffer();
}
