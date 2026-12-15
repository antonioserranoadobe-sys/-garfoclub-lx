const labels={
 it:['Ordini','Sala','Menu','Clienti','Nome del tavolo','Lingua','Password','Mostra o nascondi la password','Numero con prefisso internazionale','Piano','Aggiorna','Centro operativo'],
 pt:['Pedidos','Sala','Ementa','Clientes','Nome da mesa','Idioma','Palavra-passe','Mostrar ou ocultar palavra-passe','Número com indicativo internacional','Plano','Atualizar','Painel de gestão'],
 en:['Orders','Tables','Menu','Customers','Table name','Language','Password','Show or hide password','Number with country code','Plan','Refresh','Dashboard'],
 es:['Pedidos','Sala','Carta','Clientes','Nombre de la mesa','Idioma','Contraseña','Mostrar u ocultar contraseña','Número con prefijo internacional','Plan','Actualizar','Panel de gestión'],
 fr:['Commandes','Salle','Menu','Clients','Nom de la table','Langue','Mot de passe','Afficher ou masquer le mot de passe','Numéro avec indicatif international','Formule','Actualiser','Tableau de bord'],
 de:['Bestellungen','Tische','Speisekarte','Gäste','Tischname','Sprache','Passwort','Passwort ein- oder ausblenden','Nummer mit Ländervorwahl','Tarif','Aktualisieren','Übersicht'],
 pl:['Zamówienia','Sala','Menu','Klienci','Nazwa stolika','Język','Hasło','Pokaż lub ukryj hasło','Numer z kodem kraju','Plan','Odśwież','Panel zarządzania']
};
export function labelsFor(lang){
 const [orders,hall,menu,clients,table,language,password,toggle,phone,plan,refresh,dashboard]=labels[lang]||labels.en;
 const search={it:'Cerca per nome, telefono o QR',pt:'Pesquisar por nome, telefone ou QR',en:'Search by name, phone or QR',fr:'Rechercher par nom, téléphone ou QR',de:'Name, Telefon oder QR suchen',es:'Buscar por nombre, teléfono o QR',pl:'Szukaj po nazwie, telefonie lub QR'}[lang]||'Search';
 return {search,orders,hall,menu,clients,table,language,password,toggle,phone,plan,refresh,dashboard};
}
export function darkBrand(hex){
 if(!/^#[\da-f]{6}$/i.test(hex)) return '#355245';
 const c=hex.slice(1).match(/../g).map(v=>parseInt(v,16));
 const linear=n=>n<=10?n/3294.6:((n/255+.055)/1.055)**2.4;
 while(.2126*linear(c[0])+.7152*linear(c[1])+.0722*linear(c[2])>.18){
   for(let i=0;i<3;i++) c[i]=Math.floor(c[i]*.95);
 }
 return '#'+c.map(n=>n.toString(16).padStart(2,'0')).join('');
}
