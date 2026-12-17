export async function drivingMeters(origin,destination,key,send=fetch){
 if(!origin||!destination||!key)throw Error('Routing unavailable');
 const response=await send('https://routes.googleapis.com/directions/v2:computeRoutes',{
   method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),
   headers:{'Content-Type':'application/json','X-Goog-Api-Key':key,'X-Goog-FieldMask':'routes.distanceMeters'},
   body:JSON.stringify({origin:{address:origin},destination:{address:destination},travelMode:'DRIVE'})
 });
 if(!response.ok)throw Error('Routing unavailable');
 const metres=(await response.json()).routes?.[0]?.distanceMeters;
 if(!Number.isSafeInteger(metres)||metres<0)throw Error('Missing distance');
 return metres;
}
