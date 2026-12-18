'use client';
import {useRef} from 'react';
import {X,ZoomIn} from 'lucide-react';

export const photoText={
 it:['Ingrandisci foto','Chiudi foto','JPG, PNG o WebP · max 16 MB. Compressione automatica.','Impossibile aprire la foto. Prova con JPG, PNG o WebP.','Rimuovi foto'],
 en:['Enlarge photo','Close photo','JPG, PNG or WebP · max 16 MB. Automatic compression.','Unable to open the photo. Try JPG, PNG or WebP.','Remove photo'],
 pt:['Ampliar foto','Fechar foto','JPG, PNG ou WebP · máx. 16 MB. Compressão automática.','Não foi possível abrir a foto. Tenta JPG, PNG ou WebP.','Remover foto'],
 es:['Ampliar foto','Cerrar foto','JPG, PNG o WebP · máx. 16 MB. Compresión automática.','No se puede abrir la foto. Prueba JPG, PNG o WebP.','Eliminar foto'],
 fr:['Agrandir la photo','Fermer la photo','JPG, PNG ou WebP · max. 16 Mo. Compression automatique.','Impossible d’ouvrir la photo. Essayez JPG, PNG ou WebP.','Supprimer la photo'],
 de:['Foto vergrößern','Foto schließen','JPG, PNG oder WebP · max. 16 MB. Automatische Komprimierung.','Foto konnte nicht geöffnet werden. Versuche JPG, PNG oder WebP.','Foto entfernen'],
 pl:['Powiększ zdjęcie','Zamknij zdjęcie','JPG, PNG lub WebP · maks. 16 MB. Automatyczna kompresja.','Nie można otworzyć zdjęcia. Spróbuj JPG, PNG lub WebP.','Usuń zdjęcie']
};
export function DishPhoto({src,title,lang='en',compact=false}){
 const dialog=useRef(null),trigger=useRef(null);
 const t=photoText[lang]||photoText.en;
 if(!src)return null;
 return <>
  <button ref={trigger} type="button" className={'dish-photo-trigger'+(compact?' compact':'')}
   aria-label={t[0]+': '+title} onClick={()=>dialog.current?.showModal()}>
    <img src={src} alt={title} loading="lazy"/>
    <span aria-hidden="true"><ZoomIn size={15}/></span>
  </button>
  <dialog ref={dialog} className="dish-photo-dialog" aria-label={title}
   onClose={()=>trigger.current?.focus()} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
    <div className="dish-photo-view">
     <button type="button" className="dish-photo-close" aria-label={t[1]} onClick={()=>dialog.current?.close()}><X size={25}/></button>
     <img src={src} alt={title} loading="lazy"/>
     <strong>{title}</strong>
    </div>
  </dialog>
 </>;
}
