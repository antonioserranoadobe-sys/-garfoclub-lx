import { NextResponse } from 'next/server';

const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const FROM_EMAIL = process.env.EMAIL_FROM || 'TheYep PRO <onboarding@resend.dev>';
const SUPABASE_URL = 'https://supabase.co';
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
  },
};

async function sendResendEmail({ to, subject, html }) {
  if (!RESEND_API_KEY || !to) {
    return { ok: false, skipped: true, reason: 'RESEND_API_KEY non configurata' };
  }
  const res = await fetch('https://resend.com', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html }),
  });
  const data = await res.json();
  return { ok: res.ok, data };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { type, to, restaurantName, restaurantId, plan, trialEndsAt, lang = 'pt' } = body;
    const copy = EMAIL_COPY[lang] || EMAIL_COPY.pt;
    const origin = req.headers.get('origin') || 'https://vercel.app';
    const appLink =
      plan === 'whitelabel'
        ? `${origin}/r/${encodeURIComponent(restaurantId)}?name=${encodeURIComponent(restaurantName || '')}`
        : `${origin}/?r=${encodeURIComponent(restaurantId)}&name=${encodeURIComponent(restaurantName || '')}&staff=1`;

    const formattedDate = trialEndsAt
      ? new Date(trialEndsAt).toLocaleDateString(lang === 'it' ? 'it-IT' : lang === 'en' ? 'en-GB' : 'pt-PT')
      : '';

    if (type === 'welcome_merchant') {
      const html = `
        <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #F6F7F4; border-radius: 16px; color: #1C2420;">
          <h2 style="color: #355245; margin-bottom: 8px;">${copy.title}</h2>
          <p style="font-size: 15px;"><strong>${restaurantName}</strong></p>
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
        to,
        subject: `${copy.subjectWelcome} — ${restaurantName}`,
        html,
      });

      return NextResponse.json({ ok: true, result });
    }

    return NextResponse.json({ ok: false, error: 'Tipo email non valido' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

// Endpoint GET per il Cron Job giornaliero dei promemoria di scadenza a 14 giorni
export async function GET() {
  try {
    const res = await fetch(`${SUPABASE_URL}/restaurants?select=*`, {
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
      // Invia promemoria a 3 giorni dalla scadenza e il giorno stesso della scadenza (0 giorni)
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
