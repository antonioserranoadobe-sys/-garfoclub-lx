const keys=['summary','none','active','trial','scheduled','cancelled','failed','review','resumed','partial','refunded','paid','history'];
const values={
 it:['Verifica rinnovo','Nessun abbonamento','Rinnovo automatico','In prova','Disdetta a fine periodo','Abbonamento terminato','Pagamento da verificare','Verifica necessaria','Rinnovo riattivato','Rimborso parziale','Rimborso totale','Fattura pagata','Ultimi movimenti'],
 pt:['Verificar renovação','Sem subscrição','Renovação automática','Em teste','Cancelamento no fim do período','Subscrição terminada','Verificar pagamento','Verificação necessária','Renovação reativada','Reembolso parcial','Reembolso total','Fatura paga','Últimos movimentos'],
 en:['Check renewal','No subscription','Auto-renewal','Trial','Cancels at period end','Subscription ended','Check payment','Review required','Renewal restored','Partial refund','Full refund','Invoice paid','Recent activity'],
 es:['Consultar renovación','Sin suscripción','Renovación automática','En prueba','Cancelación al final del período','Suscripción finalizada','Revisar el pago','Revisión necesaria','Renovación reactivada','Reembolso parcial','Reembolso total','Factura pagada','Últimos movimientos'],
 fr:['Vérifier le renouvellement','Aucun abonnement','Renouvellement automatique','Essai en cours','Résiliation en fin de période','Abonnement terminé','Paiement à vérifier','Vérification requise','Renouvellement réactivé','Remboursement partiel','Remboursement intégral','Facture payée','Activité récente'],
 de:['Verlängerung prüfen','Kein Abo','Automatische Verlängerung','Testphase','Kündigung zum Laufzeitende','Abo beendet','Zahlung prüfen','Prüfung erforderlich','Verlängerung reaktiviert','Teilerstattung','Vollständige Erstattung','Rechnung bezahlt','Letzte Aktivitäten'],
 pl:['Sprawdź odnowienie','Brak subskrypcji','Automatyczne odnowienie','Okres próbny','Anulowanie na koniec okresu','Subskrypcja zakończona','Sprawdź płatność','Wymagana weryfikacja','Wznowiono odnowienie','Częściowy zwrot','Pełny zwrot','Faktura opłacona','Ostatnie operacje']
};
const disputes={
 it:['Contestazione aperta','Contestazione vinta','Contestazione persa','Contestazione chiusa'],
 pt:['Contestação aberta','Contestação ganha','Contestação perdida','Contestação encerrada'],
 en:['Dispute opened','Dispute won','Dispute lost','Dispute closed'],
 es:['Disputa abierta','Disputa ganada','Disputa perdida','Disputa cerrada'],
 fr:['Litige ouvert','Litige gagné','Litige perdu','Litige clos'],
 de:['Streitfall eröffnet','Streitfall gewonnen','Streitfall verloren','Streitfall geschlossen'],
 pl:['Spór otwarty','Spór wygrany','Spór przegrany','Spór zamknięty']
};
export function billingLabels(lang){
 const list=values[lang]||values.en;
 const [disputed,won,lost,closed]=disputes[lang]||disputes.en;
 return {...Object.fromEntries(keys.map((key,i)=>[key,list[i]])),disputed,won,lost,closed};
}
