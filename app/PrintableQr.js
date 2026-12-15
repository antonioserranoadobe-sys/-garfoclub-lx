'use client';
import {useRef} from 'react';
import {QRCodeSVG} from 'qrcode.react';
import {Download} from 'lucide-react';

const downloadLabel={pt:'Descarregar QR',it:'Scarica QR',en:'Download QR',es:'Descargar QR',fr:'Télécharger le QR',de:'QR herunterladen',pl:'Pobierz kod QR'};
export default function PrintableQr({url,filename,lang}){
 const frame=useRef(null);
 function download(){
   const svg=frame.current.querySelector('svg').cloneNode(true);
   svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
   svg.setAttribute('width','1024');
   svg.setAttribute('height','1024');
   const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'});
   const a=document.createElement('a');
   a.href=URL.createObjectURL(blob);
   a.download=filename.replace(/[^a-z0-9_-]/gi,'_')+'.svg';
   document.body.appendChild(a);
   a.click();
   a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 return <>
   <div ref={frame} className="printable-qr"><QRCodeSVG value={url} size={208} includeMargin level="M" fgColor="#1C2420"/></div>
   <button className="btn-role" type="button" onClick={download}><Download size={16}/> {downloadLabel[lang]} · SVG</button>
 </>;
}
