// Alamat API JalurBelajar (microservice di STB lewat Cloudflare Tunnel).
export const API_BASE_URL = 'https://pawm-tst-jaya.stei.site/api';
// API konsultasi di STB pada domain yang sama; tidak menerima token login.
export const CONSULTATION_API_URL = (
  process.env.EXPO_PUBLIC_CONSULTATION_API_URL ||
  'https://pawm-tst-jaya.stei.site/api'
).replace(/\/+$/, '');
export const REQUEST_TIMEOUT_MS = 12000;
