import {pilotText} from '../../pilot.mjs';
import {trialCopy,planLabels} from '../../plans.mjs';
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const FROM_EMAIL = process.env.EMAIL_FROM || process.env.FROM_EMAIL;
const RESEND_URL = ['https://', 'api.', 'resend', '.com/emails'].join('');
const EMAIL_COPY = {
  pt: {
    subjectWelcome: 'Bem-vindo ao TheYep PRO — Conta confirmada ({days} dias grátis)',
    title: 'Parabéns! A tua conta TheYep PRO está ativa 🎉',
    intro: 'O teu restaurante já está configurado. A partir deste momento podes:',
    features: [
      '📱 Gerar o QR Code exclusivo para as mesas e redes sociais',
      '🍽️ Publicar o Menu Almoço Executivo e a carta digital em 7 idiomas',
      '🛒 Receber pedidos diretamente da mesa em tempo real',
      '🎁 Fidelizar clientes com Cartão VIP digital, pontos e carimbos 5+1',
      '💬 Conversar em direto com os clientes e enviar campanhas WhatsApp',
    ],
    installTip: '💡 Dica: Abre o link do teu restaurante no telemóvel e toca em Partilhar → "Adicionar ao Ecrã Principal" para teres o ícone da tua app sempre à mão.',
    trialBox: '⏳ Período Experimental Gratuito: Tens {days} dias gratuitos completos. Data de expiração:',
    cta: 'Abrir o Meu Painel Agora',
    subjectReminder: 'Lembrete: O teu período gratuito TheYep PRO termina em breve',
    reminderBody: 'O teu período experimental de {days} dias termina em',
    clientSubject: 'O teu Cartão VIP está ativo 🎉',
    clientTitle: 'Bem-vindo ao Clube VIP!',
    clientIntro: "Mostra o QR da tua carta na caixa para acumulares pontos. Na app podes consultar o saldo e a ementa do restaurante.",
    clientLogin: "Se te for pedido para iniciar sessão, usa o número de telefone com indicativo internacional e a palavra-passe que escolheste.",
    clientCta: 'Abrir o Meu Cartão VIP',
  },
  it: {
    subjectWelcome: 'Benvenuto su TheYep PRO — Iscrizione confermata ({days} giorni gratis)',
    title: 'Complimenti! TheYep PRO è attivo sul tuo locale 🎉',
    intro: 'La tua iscrizione è confermata. Da questo momento puoi:',
    features: [
      '📱 Generare il QR Code esclusivo per i tavoli e i social',
      '🍽️ Pubblicare il Menu Pranzo e il menu digitale in 7 lingue',
      '🛒 Ricevere gli ordini direttamente dal tavolo in tempo reale',
      '🎁 Fidelizzare i clienti con Carta VIP digitale, punti e timbri 5+1',
      '💬 Chattare in diretta con i clienti e inviare offerte su WhatsApp',
    ],
    installTip: '💡 Consiglio: Apri il link del tuo locale sul telefono e tocca Condividi → "Aggiungi alla schermata Home" per installare l’icona dell’app.',
    trialBox: '⏳ Prova Gratuita di {days} Giorni: Hai {days} giorni di utilizzo gratuito completo. Scadenza:',
    cta: 'Apri il Mio Pannello Ora',
    subjectReminder: 'Promemoria: La tua prova gratuita di {days} giorni sta per scadere',
    reminderBody: 'Il tuo periodo di prova gratuita di {days} giorni scade il',
    clientSubject: 'La tua Carta VIP è attiva 🎉',
    clientTitle: 'Benvenuto nel Club VIP!',
    clientIntro: "Mostra il QR della tua carta alla cassa per raccogliere punti. Nell’app trovi il saldo aggiornato e il menu del ristorante.",
    clientLogin: "Se ti viene chiesto di accedere, usa il numero di telefono con prefisso internazionale e la password che hai scelto.",
    clientCta: 'Apri la Mia Carta VIP',
  },
  en: {
    subjectWelcome: 'Welcome to TheYep PRO — Registration Confirmed ({days} Days Free)',
    title: 'Congratulations! Your TheYep PRO account is active 🎉',
    intro: 'Your restaurant is ready. From this moment you can:',
    features: [
      '📱 Generate your exclusive QR Code for tables & social media',
      '🍽️ Publish your Daily Lunch Menu & digital menu in 7 languages',
      '🛒 Receive orders directly from the table in real time',
      '🎁 Build loyalty with digital VIP Cards, points & 5+1 stamps',
      '💬 Chat live with customers & send targeted WhatsApp offers',
    ],
    installTip: '💡 Tip: Open your restaurant link on your phone and tap Share → "Add to Home Screen" to install your app icon.',
    trialBox: '⏳ {days}-Day Free Trial: You have {days} full days of free usage. Expiration date:',
    cta: 'Open My Dashboard Now',
    subjectReminder: 'Reminder: Your {days}-day TheYep PRO free trial is ending soon',
    reminderBody: 'Your {days}-day free trial expires on',
    clientSubject: 'Your VIP Card is active 🎉',
    clientTitle: 'Welcome to the VIP Club!',
    clientIntro: "Show your card’s QR code at checkout to collect points. Open the app to check your balance and browse the restaurant’s menu.",
    clientLogin: "If asked to sign in, enter your phone number including the country code and the password you chose.",
    clientCta: 'Open My VIP Card',
  },
  es: {
    subjectWelcome: 'Bienvenido a TheYep PRO — Cuenta confirmada ({days} días gratis)',
    title: '¡Felicidades! Tu cuenta TheYep PRO está activa 🎉',
    intro: 'Tu restaurante ya está listo. Desde este momento puedes:',
    features: [
      '📱 Generar tu código QR exclusivo para mesas y redes sociales',
      '🍽️ Publicar el Menú del Día y la carta digital en 7 idiomas',
      '🛒 Recibir pedidos directamente desde la mesa en tiempo real',
      '🎁 Fidelizar clientes con Tarjeta VIP digital, puntos y sellos 5+1',
      '💬 Chatear en directo con clientes y enviar ofertas por WhatsApp',
    ],
    installTip: '💡 Consejo: Abre el enlace de tu restaurante en el móvil y pulsa Compartir → "Añadir a pantalla de inicio" para tener el icono de tu app.',
    trialBox: '⏳ Prueba Gratuita de {days} Días: Tienes {days} días completos gratis. Fecha de vencimiento:',
    cta: 'Abrir Mi Panel Ahora',
    subjectReminder: 'Recordatorio: Tu prueba gratuita de TheYep PRO termina pronto',
    reminderBody: 'Tu periodo de prueba gratuita de {days} días vence el',
    clientSubject: 'Tu Tarjeta VIP está activa 🎉',
    clientTitle: '¡Bienvenido al Club VIP!',
    clientIntro: "Muestra el QR de tu tarjeta en caja para sumar puntos. En la app puedes consultar tu saldo y la carta del restaurante.",
    clientLogin: "Si se te pide iniciar sesión, usa tu teléfono con prefijo internacional y la contraseña que elegiste.",
    clientCta: 'Abrir Mi Tarjeta VIP',
  },
  fr: {
    subjectWelcome: 'Bienvenue sur TheYep PRO — Compte confirmé ({days} jours gratuits)',
    title: 'Félicitations ! Votre compte TheYep PRO est actif 🎉',
    intro: 'Votre restaurant est prêt. Dès maintenant vous pouvez :',
    features: [
      '📱 Générer votre QR Code exclusif pour les tables et réseaux sociaux',
      '🍽️ Publier votre Menu Midi et la carte digitale en 7 langues',
      '🛒 Recevoir les commandes directement depuis la table en temps réel',
      '🎁 Fidéliser vos clients avec Carte VIP digitale, points et tampons 5+1',
      '💬 Discuter en direct avec vos clients et envoyer des offres WhatsApp',
    ],
    installTip: '💡 Astuce : Ouvrez le lien de votre restaurant sur votre téléphone et appuyez sur Partager → "Sur l’écran d’accueil" pour installer l’icône.',
    trialBox: '⏳ Essai Gratuit de {days} Jours : Vous avez {days} jours complets gratuits. Date d’expiration :',
    cta: 'Ouvrir Mon Tableau de Bord',
    subjectReminder: 'Rappel : Votre essai gratuit TheYep PRO se termine bientôt',
    reminderBody: 'Votre période d’essai gratuite de {days} jours expire le',
    clientSubject: 'Votre Carte VIP est active 🎉',
    clientTitle: 'Bienvenue au Club VIP !',
    clientIntro: "Présentez le QR code de votre carte en caisse pour cumuler des points. Retrouvez votre solde et le menu du restaurant dans l’application.",
    clientLogin: "Si vous devez vous connecter, utilisez votre numéro avec l’indicatif international et le mot de passe choisi.",
    clientCta: 'Ouvrir Ma Carte VIP',
  },
  de: {
    subjectWelcome: 'Willkommen bei TheYep PRO — Konto bestätigt ({days} Tage kostenlos)',
    title: 'Herzlichen Glückwunsch! Ihr TheYep PRO-Konto ist aktiv 🎉',
    intro: 'Ihr Restaurant ist bereit. Ab sofort können Sie:',
    features: [
      '📱 Ihren exklusiven QR-Code für Tische & Social Media erstellen',
      '🍽️ Ihr Mittagsmenü & die digitale Speisekarte in 7 Sprachen veröffentlichen',
      '🛒 Bestellungen direkt vom Tisch in Echtzeit empfangen',
      '🎁 Kunden mit digitaler VIP-Karte, Punkten & 5+1-Stempeln binden',
      '💬 Live mit Gästen chatten & WhatsApp-Angebote senden',
    ],
    installTip: '💡 Tipp: Öffnen Sie Ihren Restaurant-Link auf dem Smartphone und tippen Sie auf Teilen → "Zum Home-Bildschirm", um das App-Symbol hinzuzufügen.',
    trialBox: '⏳ {days} Tage kostenlos testen: Sie haben {days} volle Tage kostenlose Nutzung. Ablaufdatum:',
    cta: 'Mein Dashboard jetzt öffnen',
    subjectReminder: 'Erinnerung: Ihre {days}-tägige kostenlose Testphase endet bald',
    reminderBody: 'Ihre {days}-tägige kostenlose Testphase endet am',
    clientSubject: 'Ihre VIP-Karte ist aktiv 🎉',
    clientTitle: 'Willkommen im VIP-Club!',
    clientIntro: "Zeigen Sie den QR-Code Ihrer Karte an der Kasse vor, um Punkte zu sammeln. Ihren Punktestand und die Speisekarte finden Sie in der App.",
    clientLogin: "Falls Sie sich anmelden müssen, verwenden Sie Ihre Telefonnummer mit Ländervorwahl und Ihr gewähltes Passwort.",
    clientCta: 'Meine VIP-Karte öffnen',
  },
  pl: {
    subjectWelcome: 'Witamy w TheYep PRO — Konto potwierdzone ({days} dni za darmo)',
    title: 'Gratulacje! Twoje konto TheYep PRO jest aktywne 🎉',
    intro: 'Twoja restauracja jest gotowa. Od teraz możesz:',
    features: [
      '📱 Wygenerować własny kod QR na stoliki i do mediów społecznościowych',
      '🍽️ Opublikować Menu Lunchowe i kartę dań w 7 językach',
      '🛒 Odbierać zamówienia bezpośrednio ze stolika w czasie rzeczywistym',
      '🎁 Budować lojalność dzięki cyfrowej Karcie VIP, punktom i pieczątkom 5+1',
      '💬 Rozmawiać na żywo z gośćmi i wysyłać oferty przez WhatsApp',
    ],
    installTip: '💡 Wskazówka: Otwórz link restauracji w telefonie i wybierz Udostępnij → "Dodaj do ekranu początkowego", aby zainstalować ikonę aplikacji.',
    trialBox: '⏳ {days}-dniowy bezpłatny okres próbny: Masz {days} pełnych dni za darmo. Data wygaśnięcia:',
    cta: 'Otwórz Mój Panel Teraz',
    subjectReminder: 'Przypomnienie: Twój {days}-dniowy okres próbny TheYep PRO wkrótce się kończy',
    reminderBody: 'Twój {days}-dniowy bezpłatny okres próbny wygasa dnia',
    clientSubject: 'Twoja Karta VIP jest aktywna 🎉',
    clientTitle: 'Witamy w Klubie VIP!',
    clientIntro: "Pokaż kod QR swojej karty przy kasie, aby zbierać punkty. W aplikacji sprawdzisz liczbę punktów i menu restauracji.",
    clientLogin: "Jeśli pojawi się prośba o zalogowanie, użyj numeru telefonu z kodem kraju i wybranego hasła.",
    clientCta: 'Otwórz Moją Kartę VIP',
  },
};

async function sendResendEmail({ to, subject, html }) {
  if (!RESEND_API_KEY || !to) {
    return { ok: false, skipped: true, reason: 'RESEND_API_KEY non configurata su Vercel' };
  }
  const res = await fetch(RESEND_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(6000),
    redirect: 'error',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html }),
  });
  return { ok: res.ok, status: res.status };
}
export async function welcome(body) {
    if (!process.env.APP_ORIGIN || !FROM_EMAIL) return false;
    const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    body.name = escape(body.name || '');
    body.restaurantName = escape(body.restaurantName);

    const {
      type,
      to,
      email,
      name,
      restaurantName,
      restaurant_name,
      restaurantId,
      plan,
      trialEndsAt,
      lang = 'pt',
    } = body;

    const targetEmail = to || email;
    const restLabel = restaurantName || restaurant_name || 'TheYep';
    const base = trialCopy(Object.hasOwn(EMAIL_COPY,lang) ? EMAIL_COPY[lang] : EMAIL_COPY.pt,plan);
    const copy = plan==='whitelabel' ? {...base,
      title:base.title.replace('TheYep PRO','TheYep White Label'),
      subjectWelcome:base.subjectWelcome.replace('TheYep PRO','TheYep White Label')
    } : base;
    const origin = new URL(process.env.THEYEP_PUBLIC_ORIGIN || process.env.APP_ORIGIN).origin;

    if (type === 'welcome_client') {
      const locale=Object.hasOwn(EMAIL_COPY,lang)?lang:'pt';
      const id=encodeURIComponent(restaurantId);
      const clientLink=origin+'/r/'+id+'?vip=1&amp;lang='+locale;
      const html = `
        <div lang="${locale}" style="background:#f6f7f4;padding:18px 10px;font:16px/1.5 Arial,sans-serif;color:#1c2420">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:auto;background:white;border-radius:20px">
            <tr><td bgcolor="#355245" style="border-radius:20px 20px 0 0;padding:24px;color:white">
              <img src="${origin}/api/manifest/icon?size=192&amp;r=${id}" alt="" width="44" height="44" style="border-radius:10px;vertical-align:middle">
              <span style="font-size:13px;letter-spacing:3px;font-weight:bold">&nbsp; VIP CLUB</span>
              <h1 style="font-size:29px;line-height:1.15;margin:24px 0 6px;overflow-wrap:anywhere">${restLabel}</h1>
              <strong style="color:#f5e1ce">${name}</strong>
            </td></tr>
            <tr><td style="padding:24px">
              <h2 style="font-size:22px;line-height:1.25;color:#254437;margin:0">${copy.clientTitle}</h2>
              <p style="margin:14px 0 22px">${copy.clientIntro}</p>
              <a href="${clientLink}" style="display:block;text-align:center;padding:15px 10px;background:#a94e34;color:white;text-decoration:none;font-weight:bold;border-radius:12px">${copy.clientCta}</a>
              <p style="margin:22px 0 0;padding-top:16px;border-top:1px solid #dfe7df;font-size:14px;color:#45574e">${copy.clientLogin}</p>
            </td></tr>
          </table>
        </div>`;

      const result = await sendResendEmail({
        to: targetEmail,
        subject: `${restLabel}: ${copy.clientSubject}`,
        html,
      });

      return result.ok;
    }

    const appLink = origin+'/?staff=1&r='+encodeURIComponent(restaurantId);
    const formattedDate = trialEndsAt
      ? new Date(trialEndsAt).toLocaleDateString(Object.hasOwn(EMAIL_COPY,lang)?lang:'pt-PT')
      : '';

    if (type === 'welcome_merchant') {
      const html = `
        <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #F6F7F4; border-radius: 16px; color: #1C2420;">
          <h2 style="color: #355245; margin-bottom: 8px;">${copy.title}</h2>
          <p style="font-size: 15px;"><strong>${restLabel}</strong></p>
          <p style="font-size: 14px; line-height: 1.5;">${copy.intro}</p>
          <ul style="font-size: 14px; line-height: 1.7; padding-left: 18px;">
            ${copy.features.map((f) => `<li>${f}</li>`).join('')}
          </ul>
          <div style="background: #EFE6DD; border-left: 4px solid #C06C52; padding: 12px 14px; border-radius: 8px; margin: 16px 0; font-size: 13px;">
            <strong>${copy.trialBox} ${formattedDate}</strong><br/>${process.env.VERCEL_ENV==='production'?pilotText(lang)[5]:planLabels(lang)[1]}
          </div>
          <p style="font-size: 13px; color: #4A5550; background: #fff; padding: 12px; border-radius: 8px;">
            ${copy.installTip}
          </p>
          <div style="text-align: center; margin-top: 22px;">
            <a href="${appLink}" style="display: inline-block; background: #355245; color: #ffffff; text-decoration: none; padding: 14px 24px; border-radius: 12px; font-weight: bold; font-size: 14px;">
              ${copy.cta}
            </a>
          </div>
        </div>
      `;

      const result = await sendResendEmail({
        to: targetEmail,
        subject: `${copy.subjectWelcome} — ${restLabel}`,
        html,
      });

      return result.ok;
    }

}

