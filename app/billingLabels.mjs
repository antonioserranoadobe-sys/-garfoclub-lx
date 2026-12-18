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

const actions={
 it:['Piano al prossimo rinnovo','Disdici a fine periodo','Il cambio avrà effetto al rinnovo pagato. Conferma su Stripe.','Durante le ultime 49 ore della prova, attendi la scadenza per attivare il piano.','Abbonamento disponibile solo in modalità di prova. Verifica il piano o un pagamento già aperto.'],
 en:['Next renewal plan','Cancel at period end','Changes apply on paid renewal. Confirm on Stripe.','In the last 49 hours of your trial, wait until it ends to subscribe.','Test subscriptions only. Check the plan or a pending checkout.'],
 pt:['Plano na próxima renovação','Cancelar no fim do período','A alteração entra em vigor na renovação paga. Confirme no Stripe.','Nas últimas 49 horas do teste, aguarde o fim do teste para subscrever.','Apenas subscrições de teste. Verifique o plano ou um pagamento pendente.'],
 fr:['Formule au prochain renouvellement','Résilier en fin de période','Le changement prendra effet au renouvellement payé. Confirmez sur Stripe.','Pendant les 49 dernières heures de l’essai, attendez la fin pour vous abonner.','Abonnements de test uniquement. Vérifiez la formule ou un paiement en attente.'],
 es:['Plan en la próxima renovación','Cancelar al final del periodo','El cambio se aplica al pagar la renovación. Confirma en Stripe.','En las últimas 49 horas de prueba, espera a que termine para suscribirte.','Solo suscripciones de prueba. Comprueba el plan o un pago pendiente.'],
 de:['Tarif bei der nächsten Verlängerung','Zum Laufzeitende kündigen','Der Wechsel gilt nach Zahlung der Verlängerung. Auf Stripe bestätigen.','In den letzten 49 Teststunden ist ein Abschluss erst nach Testende möglich.','Nur Testabos. Tarif oder offenen Bezahlvorgang prüfen.'],
 pl:['Plan przy odnowieniu','Anuluj z końcem okresu','Zmiana nastąpi po opłaceniu odnowienia. Potwierdź w Stripe.','W ostatnich 49 godzinach okresu próbnego poczekaj na jego koniec, aby wykupić plan.','Tylko subskrypcje testowe. Sprawdź plan lub oczekującą płatność.']
};
export function billingActions(lang){
 const [next,cancel,notice,wait,error]=actions[lang]||actions.en;
 return {next,cancel,notice,wait,error};
}
