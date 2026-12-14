import { waLink } from '../api/client';

export const SOCIAL_PLATFORMS = [
  { value: 'tiktok', label: 'TikTok', placeholder: '@username atau link TikTok', url: (h) => `https://www.tiktok.com/@${h}` },
  { value: 'facebook', label: 'Facebook', placeholder: 'Nama halaman atau link Facebook', url: (h) => `https://www.facebook.com/${h}` },
  { value: 'youtube', label: 'YouTube', placeholder: '@channel atau link YouTube', url: (h) => `https://www.youtube.com/@${h}` },
  { value: 'x', label: 'X (Twitter)', placeholder: '@username atau link X', url: (h) => `https://x.com/${h}` },
  { value: 'lainnya', label: 'Lainnya', placeholder: 'https://… (misal link GoFood)', url: () => '' },
];

const isUrl = (v) => /^https?:\/\//i.test(v);
const handle = (v) => v.trim().replace(/^@/, '').replace(/\s+/g, '');

export function instagramUrl(value) {
  const v = (value || '').trim();
  if (!v) return '';
  return isUrl(v) ? v : `https://www.instagram.com/${handle(v)}`;
}

function hostLabel(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'Link'; }
}

export function socialLinks(s) {
  if (!s) return [];
  const out = [];
  const ig = instagramUrl(s.instagram);
  if (ig) out.push({ name: 'instagram', label: 'Instagram', href: ig });
  for (const item of s.socials || []) {
    const p = SOCIAL_PLATFORMS.find((x) => x.value === item.platform);
    const v = (item.value || '').trim();
    if (!p || !v) continue;
    if (p.value === 'lainnya') {
      if (isUrl(v)) out.push({ name: 'lainnya', label: hostLabel(v), href: v });
      continue;
    }
    out.push({ name: p.value, label: p.label, href: isUrl(v) ? v : p.url(handle(v)) });
  }
  if (s.whatsapp) out.push({ name: 'whatsapp', label: 'WhatsApp', href: waLink(s.whatsapp, 'Halo NANAKOE, saya ingin bertanya.') });
  return out;
}
