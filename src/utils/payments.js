import { Linking, Platform } from 'react-native';

const SNAP_HOSTS = new Set(['app.sandbox.midtrans.com', 'app.midtrans.com']);
const SNAP_PATH_RE = /^\/snap\/v[1-9][0-9]*\/(?:vtweb|redirection)\/[A-Za-z0-9_-]+\/?$/;

export const DEFAULT_PACKAGES = [
  { duration_minutes: 30, amount: 25000, label: 'Konsultasi 30 menit' },
  { duration_minutes: 60, amount: 50000, label: 'Konsultasi 60 menit' },
  { duration_minutes: 90, amount: 75000, label: 'Konsultasi 90 menit' },
];

export const QUICK_TIME_SLOTS = ['09:00', '10:00', '13:00', '15:00', '17:00', '19:00'];

export function isAllowedMidtransUrl(value) {
  if (typeof value !== 'string' || !value || value.length > 2048) return false;
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return false;
  }
  return (
    parsed.protocol === 'https:' &&
    SNAP_HOSTS.has(parsed.hostname) &&
    !parsed.port &&
    !parsed.username &&
    !parsed.password &&
    !parsed.hash &&
    SNAP_PATH_RE.test(parsed.pathname)
  );
}

export async function openMidtransPayment(url) {
  if (!isAllowedMidtransUrl(url)) {
    throw new Error('Alamat pembayaran Midtrans tidak valid.');
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.open === 'function') {
    const popup = window.open(url, '_blank', 'noopener,noreferrer');
    if (popup) return true;
  }
  await Linking.openURL(url);
  return true;
}

export function todayIsoDate(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function defaultBookingDate(now = new Date()) {
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  return todayIsoDate(tomorrow);
}

export function bookingStatusMeta(status) {
  switch (status) {
    case 'confirmed':
      return { label: 'Terkonfirmasi', tone: 'success' };
    case 'pending_payment':
      return { label: 'Menunggu pembayaran', tone: 'warn' };
    case 'expired':
      return { label: 'Pembayaran kedaluwarsa', tone: 'error' };
    case 'cancelled':
      return { label: 'Dibatalkan', tone: 'error' };
    default:
      return { label: status || 'Tidak diketahui', tone: 'default' };
  }
}

export function paymentStatusMeta(status) {
  switch (status) {
    case 'paid':
      return { label: 'Lunas', tone: 'success' };
    case 'pending':
      return { label: 'Belum dibayar', tone: 'warn' };
    case 'expired':
      return { label: 'Kedaluwarsa', tone: 'error' };
    case 'cancelled':
      return { label: 'Dibatalkan', tone: 'error' };
    case 'failed':
      return { label: 'Gagal', tone: 'error' };
    default:
      return { label: status || 'Menyiapkan', tone: 'default' };
  }
}
