import { NextResponse } from 'next/server';

const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const FROM_EMAIL = process.env.EMAIL_FROM || 'TheYep <onboarding@resend.dev>';
const SUPABASE_BASE = ['https://', 'bberhpcwqmaurifebswe', '.supabase.co/rest/v1'].join('');
const RESEND_URL = ['https://', 'api.', 'resend', '.com/emails'].join('');
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  'sb_publishable_ZRy8rpk7h8paIfr6EKnVaw_UqsWIBPN';

const EMAIL_COPY = {
  pt: {
    subjectWelcome: 'Bem-vindo ao TheYep PRO — Conta confirmada (14 dias grátis)',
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
    trialBox: '⏳ Período Experimental Gratuito: Tens 14 dias gratuitos completos. Data de expiração:',
    cta: 'Abrir o Meu Painel Agora',
    subjectReminder: 'Lembrete: O teu período gratuito TheYep PRO termina em breve',
    reminderBody: 'O teu período experimental de 14 dias termina em',
    clientSubject: 'O teu Cartão VIP está ativo 🎉',
    clientTitle: 'Bem-vindo ao Clube VIP!',
    clientIntro: 'O teu Cartão VIP digital já está pronto. Mostra o teu código QR no restaurante para acumular pontos e almoços grátis:',
    clientCta: 'Abrir o Meu Cartão VIP',
  },
  it: {
    subjectWelcome: 'Benvenuto su TheYep PRO — Iscrizione confermata (14 giorni gratis)',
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
    trialBox: '⏳ Prova Gratuita di 14 Giorni: Hai 14 giorni di utilizzo gratuito completo. Scadenza:',
    cta: 'Apri il Mio Pannello Ora',
    subjectReminder: 'Promemoria: La tua prova gratuita di 14 giorni sta per scadere',
    reminderBody: 'Il tuo periodo di prova gratuita di 14 giorni scade il',
    clientSubject: 'La tua Carta VIP è attiva 🎉',
    clientTitle: 'Benvenuto nel Club VIP!',
    clientIntro: 'La tua Carta VIP digitale è pronta. Mostra il tuo codice QR al ristorante per accumulare punti e pranzi gratis:',
    clientCta: 'Apri la Mia Carta VIP',
  },
  en: {
    subjectWelcome: 'Welcome to TheYep PRO — Registration Confirmed (14 Days Free)',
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
    trialBox: '⏳ 14-Day Free Trial: You have 14 full days of free usage. Expiration date:',
    cta: 'Open My Dashboard Now',
    subjectReminder: 'Reminder: Your 14-day TheYep PRO free trial is ending soon',
    reminderBody: 'Your 14-day free trial expires on',
    clientSubject: 'Your VIP Card is active 🎉',
    clientTitle: 'Welcome to the VIP Club!',
    clientIntro: 'Your digital VIP Card is ready. Show your QR code at the restaurant to collect points and free lunches:',
    clientCta: 'Open My VIP Card',
  },
  es: {
    subjectWelcome: 'Bienvenido a TheYep PRO — Cuenta confirmada (14 días gratis)',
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
    trialBox: '⏳ Prueba Gratuita de 14 Días: Tienes 14 días completos gratis. Fecha de vencimiento:',
    cta: 'Abrir Mi Panel Ahora',
    subjectReminder: 'Recordatorio: Tu prueba gratuita de TheYep PRO termina pronto',
    reminderBody: 'Tu periodo de prueba gratuita de 14 días vence el',
    clientSubject: 'Tu Tarjeta VIP está activa 🎉',
    clientTitle: '¡Bienvenido al Club VIP!',
    clientIntro: 'Tu Tarjeta VIP digital ya está lista. Muestra tu código QR en el restaurante para acumular puntos y comidas gratis:',
    clientCta: 'Abrir Mi Tarjeta VIP',
  },
  fr: {
    subjectWelcome: 'Bienvenue sur TheYep PRO — Compte confirmé (14 jours gratuits)',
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
    trialBox: '⏳ Essai Gratuit de 14 Jours : Vous avez 14 jours complets gratuits. Date d’expiration :',
    cta: 'Ouvrir Mon Tableau de Bord',
    subjectReminder: 'Rappel : Votre essai gratuit TheYep PRO se termine bientôt',
    reminderBody: 'Votre période d’essai gratuite de 14 jours expire le',
    clientSubject: 'Votre Carte VIP est active 🎉',
    clientTitle: 'Bienvenue au Club VIP !',
    clientIntro: 'Votre Carte VIP digitale est prête. Présentez votre code QR au restaurant pour cumuler des points et repas offerts :',
    clientCta: 'Ouvrir Ma Carte VIP',
  },
  de: {
    subjectWelcome: 'Willkommen bei TheYep PRO — Konto bestätigt (14 Tage kostenlos)',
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
    trialBox: '⏳ 14 Tage kostenlos testen: Sie haben 14 volle Tage kostenlose Nutzung. Ablaufdatum:',
    cta: 'Mein Dashboard jetzt öffnen',
    subjectReminder: 'Erinnerung: Ihre 14-tägige kostenlose Testphase endet bald',
    reminderBody: 'Ihre 14-tägige kostenlose Testphase endet am',
    clientSubject: 'Ihre VIP-Karte ist aktiv 🎉',
    clientTitle: 'Willkommen im VIP-Club!',
    clientIntro: 'Ihre digitale VIP-Karte ist bereit. Zeigen Sie Ihren QR-Code im Restaurant vor, um Punkte und Gratis-Mittagessen zu sammeln:',
    clientCta: 'Meine VIP-Karte öffnen',
  },
  pl: {
    subjectWelcome: 'Witamy w TheYep PRO — Konto potwierdzone (14 dni za darmo)',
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
    trialBox: '⏳ 14-dniowy bezpłatny okres próbny: Masz 14 pełnych dni za darmo. Data wygaśnięcia:',
    cta: 'Otwórz Mój Panel Teraz',
    subjectReminder: 'Przypomnienie: Twój 14-dniowy okres próbny TheYep PRO wkrótce się kończy',
    reminderBody: 'Twój 14-dniowy bezpłatny okres próbny wygasa dnia',
    clientSubject: 'Twoja Karta VIP jest aktywna 🎉',
    clientTitle: 'Witamy w Klubie VIP!',
    clientIntro: 'Twoja cyfrowa Karta VIP jest gotowa. Pokaż swój kod QR w restauracji, aby zbierać punkty i darmowe lunche:',
    clientCta: 'Otwórz Moją Kartę VIP',
  },
};

async function sendResendEmail({ to, subject, html }) {
  if (!RESEND_API_KEY || !to) {
    console.error('Resend skip: manca RESEND_API_KEY o destinatario', { hasKey: Boolean(RESEND_API_KEY), to });
    return { ok: false, skipped: true, reason: 'RESEND_API_KEY non configurata su Vercel' };
  }
  const res = await fetch(RESEND_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html }),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error('Errore invio Resend:', res.status, data);
  }
  return { ok: res.ok, status: res.status, data };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      type,
      to,
      email,
      name,
      qr_code,
      restaurantName,
      restaurant_name,
      restaurantId,
      plan,
      trialEndsAt,
      lang = 'pt',
    } = body;

    const targetEmail = to || email;
    const restLabel = restaurantName || restaurant_name || 'TheYep';
    const copy = EMAIL_COPY[lang] || EMAIL_COPY.pt;
    const origin = req.headers.get('origin') || (['https://', 'garfoclub-lx-njt1', '.vercel.app'].join(''));

    if (type === 'welcome_client') {
      const clientLink = `${origin}/?qr=${encodeURIComponent(qr_code || '')}`;
      const html = `
        <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #F6F7F4; border-radius: 16px; color: #1C2420;">
          <h2 style="color: #355245; margin-bottom: 6px;">${copy.clientTitle}</h2>
          <p style="font-size: 15px; margin-top: 0;"><strong>${name || ''}</strong> — ${restLabel}</p>
          <p style="font-size: 14px; line-height: 1.5;">${copy.clientIntro}</p>
          <div style="background: #fff; border: 2px dashed #C06C52; padding: 16px; border-radius: 12px; text-align: center; margin: 18px 0;">
            <span style="font-size: 12px; color: #4A5550; display: block; margin-bottom: 4px;">QR CODE VIP</span>
            <strong style="font-size: 20px; letter-spacing: 1px; color: #1C2420;">${qr_code || ''}</strong>
          </div>
          <div style="text-align: center; margin-top: 22px;">
            <a href="${clientLink}" style="display: inline-block; background: #C06C52; color: #ffffff; text-decoration: none; padding: 14px 24px; border-radius: 12px; font-weight: bold; font-size: 14px;">
              ${copy.clientCta}
            </a>
          </div>
        </div>
      `;

      const result = await sendResendEmail({
        to: targetEmail,
        subject: `${restLabel}: ${copy.clientSubject}`,
        html,
      });

      return NextResponse.json({ ok: result.ok, result });
    }
    const appLink =
      plan === 'whitelabel'
        ? `${origin}/r/${encodeURIComponent(restaurantId)}?name=${encodeURIComponent(restLabel)}`
        : `${origin}/?r=${encodeURIComponent(restaurantId)}&name=${encodeURIComponent(restLabel)}&staff=1`;

    const formattedDate = trialEndsAt
      ? new Date(trialEndsAt).toLocaleDateString(lang === 'it' ? 'it-IT' : lang === 'en' ? 'en-GB' : 'pt-PT')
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
            <strong>${copy.trialBox} ${formattedDate}</strong>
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

      return NextResponse.json({ ok: result.ok, result });
    }

    return NextResponse.json({ ok: false, error: 'Tipo email non valido' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const res = await fetch(`${SUPABASE_BASE}/restaurants?select=*`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    const restaurants = await res.json();
    if (!Array.isArray(restaurants)) return NextResponse.json({ checked: 0 });

    const now = Date.now();
    let sentCount = 0;

    for (const r of restaurants) {
      if (!r.trial_ends_at) continue;
      const email = r.owner_email || (r.owner_contact || '').split('|')[1]?.trim();
      if (!email || !email.includes('@')) continue;

      const diffDays = Math.ceil((new Date(r.trial_ends_at).getTime() - now) / (1000 * 60 * 60 * 24));
      if (diffDays === 3 || diffDays === 0) {
        const copy = EMAIL_COPY.pt;
        const endDateStr = new Date(r.trial_ends_at).toLocaleDateString('pt-PT');
        const html = `
          <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; background: #F6F7F4; border-radius: 16px;">
            <h2 style="color: #C06C52;">${copy.subjectReminder}</h2>
            <p><strong>${r.name}</strong> — ${copy.reminderBody} <strong>${endDateStr}</strong>.</p>
          </div>
        `;
        const sent = await sendResendEmail({
          to: email,
          subject: `${copy.subjectReminder} (${r.name})`,
          html,
        });
        if (sent.ok) sentCount++;
      }
    }

    return NextResponse.json({ ok: true, checked: restaurants.length, sent: sentCount });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
