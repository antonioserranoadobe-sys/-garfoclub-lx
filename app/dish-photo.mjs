export const PHOTO_MAX_LENGTH=80000;
export const PHOTO_MAX_SIDE=960;
export const PHOTO_MAX_INPUT=16000000;
export const validPhoto=s=>typeof s==='string' && s.length<=PHOTO_MAX_LENGTH &&
 (!s || /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(s));
export function photoDimensions(width,height,maxSide=PHOTO_MAX_SIDE){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<1||height<1||maxSide<1)throw new RangeError();
 const scale=Math.min(1,maxSide/Math.max(width,height));
 return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}
async function decode(file){
 if(typeof createImageBitmap==='function'){
  try{
   const img=await createImageBitmap(file);
   return {img,width:img.width,height:img.height,dispose:()=>img.close()};
  }catch{}
 }
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url});
  return {img,width:img.naturalWidth,height:img.naturalHeight,dispose:()=>URL.revokeObjectURL(url)};
 }catch(err){URL.revokeObjectURL(url);throw err}
}
export async function compressDishPhoto(file){
 if(!file||!file.size||file.size>PHOTO_MAX_INPUT)throw new RangeError();
 const decoded=await decode(file);
 try{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)throw new Error();
  for(const side of [960,800,640,480,360,240,160,80]){
   const [w,h]=photoDimensions(decoded.width,decoded.height,side);
   canvas.width=w;canvas.height=h;
   ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
   ctx.drawImage(decoded.img,0,0,w,h);
   for(const quality of [.84,.72,.60,.48,.36]){
    const photo=canvas.toDataURL('image/jpeg',quality);
    if(photo && validPhoto(photo))return photo;
   }
  }
  throw new RangeError();
 }finally{decoded.dispose()}
}

export const validBrandLogo=s=>typeof s==='string' && s.length<125000 &&
 /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(s);
export async function compressBrandLogo(file){
 if(!file||!file.size||file.size>PHOTO_MAX_INPUT)throw new RangeError();
 const decoded=await decode(file);
 try{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)throw new Error();
  for(const side of [512,448,384,320,256,192]){
   const [w,h]=photoDimensions(decoded.width,decoded.height,side);
   canvas.width=w;canvas.height=h;
   ctx.drawImage(decoded.img,0,0,w,h);
   const png=canvas.toDataURL('image/png');
   if(validBrandLogo(png))return png;
  }
  for(const side of [512,384,256,192,128]){
   const [w,h]=photoDimensions(decoded.width,decoded.height,side);
   canvas.width=w;canvas.height=h;
   ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(decoded.img,0,0,w,h);
   for(const quality of [.9,.78,.65,.5]){
    const jpg=canvas.toDataURL('image/jpeg',quality);
    if(validBrandLogo(jpg))return jpg;
   }
  }
  throw new RangeError();
 }finally{decoded.dispose()}
}
