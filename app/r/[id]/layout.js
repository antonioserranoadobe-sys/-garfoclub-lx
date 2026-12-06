export async function generateMetadata({ params }) {
  const { id } = await params;
  const label = decodeURIComponent(id || 'TheYep')
    .replace(/^wl-/, '')
    .replace(/-\d+$/, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return { title: label, description: `${label} - VIP Card & Digital Menu` };
}

export default function WhiteLabelLayout({ children }) {
  return children;
}
