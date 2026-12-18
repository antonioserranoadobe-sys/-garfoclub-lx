import {identity} from '../../api/manifest/brand.mjs';
import {restaurantInstallMetadata} from '../../installIcons.mjs';

export const dynamic='force-dynamic';
export async function generateMetadata({params}){
 const {id}=await params;
 if(!/^[a-zA-Z0-9_-]+$/.test(id))return {};
 try{
  const brand=await identity(new URLSearchParams({r:id}));
  return restaurantInstallMetadata(brand);
 }catch{
  return {title:'TheYep',description:'TheYep - VIP Card & Digital Menu'};
 }
}

export default function WhiteLabelLayout({children}){
 return children;
}
