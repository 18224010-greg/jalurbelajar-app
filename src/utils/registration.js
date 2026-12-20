// Status pendaftaran siswa ke lokasi mentor (nilai persis seperti dikirim server).
export const REGISTRATION_STATUS = {
  menunggu: { label: 'Menunggu mentor', tone: 'warn' },
  diterima: { label: 'Diterima mentor', tone: 'success' },
  ditolak: { label: 'Ditolak mentor', tone: 'error' },
  dibatalkan: { label: 'Dibatalkan', tone: 'default' },
};

export const REGISTRATION_NOTE_MAX = 500;

// Pendaftaran yang masih berjalan: tidak boleh didaftarkan ulang, boleh dibatalkan siswa.
const ACTIVE = ['menunggu', 'diterima'];

export function registrationStatus(status) {
  return REGISTRATION_STATUS[status] || { label: String(status || 'Tidak diketahui'), tone: 'default' };
}

export function isActiveRegistration(registration) {
  return Boolean(registration) && ACTIVE.includes(registration.status);
}

// Pendaftaran aktif milik siswa untuk satu lokasi (id lokasi publik), atau null.
export function findActiveRegistration(items, locationId) {
  const found = (items || []).find(
    (item) => String(item.location_id) === String(locationId) && isActiveRegistration(item),
  );
  return found || null;
}

export function validateRegistrationNote(value) {
  if ((value || '').trim().length > REGISTRATION_NOTE_MAX) {
    return `Pesan maksimal ${REGISTRATION_NOTE_MAX} karakter`;
  }
  return null;
}

// Filter di layar mentor; key null berarti semua status.
export const MENTOR_REGISTRATION_FILTERS = [
  { key: 'menunggu', label: 'Menunggu' },
  { key: 'diterima', label: 'Diterima' },
  { key: 'ditolak', label: 'Ditolak' },
  { key: 'dibatalkan', label: 'Dibatalkan' },
  { key: null, label: 'Semua' },
];
