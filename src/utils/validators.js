const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function validateEmail(value) {
  const email = (value || '').trim();
  if (!email) return 'Email wajib diisi';
  if (!EMAIL_PATTERN.test(email)) return 'Format email tidak valid';
  return null;
}

export function validatePassword(value) {
  if (!value) return 'Password wajib diisi';
  if (value.length < 6) return 'Password minimal 6 karakter';
  if (value.length > 72) return 'Password maksimal 72 karakter';
  return null;
}

export function validateName(value) {
  const name = (value || '').trim();
  if (!name) return 'Nama wajib diisi';
  if (name.length > 60) return 'Nama maksimal 60 karakter';
  return null;
}

// Mengembalikan objek { field: pesan }. Objek kosong berarti semua valid.
export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = 'Password wajib diisi';
  return errors;
}

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  const errors = {};
  const nameError = validateName(name);
  if (nameError) errors.name = nameError;
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;
  else if (password !== confirmPassword) errors.confirmPassword = 'Konfirmasi password tidak sama';
  return errors;
}

export const LOCATION_FIELD_LIMITS = { name: 120, address: 500, description: 2000 };

export function validateLocationForm({ name, address, description = '', latitude, longitude }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Nama tempat wajib diisi';
  else if (name.trim().length > LOCATION_FIELD_LIMITS.name) errors.name = 'Nama tempat maksimal 120 karakter';
  if (!address.trim()) errors.address = 'Alamat wajib diisi';
  else if (address.trim().length > LOCATION_FIELD_LIMITS.address) errors.address = 'Alamat maksimal 500 karakter';
  if (description.trim().length > LOCATION_FIELD_LIMITS.description) errors.description = 'Deskripsi maksimal 2000 karakter';
  for (const [field, value, limit, label] of [
    ['latitude', latitude, 90, 'Lintang'],
    ['longitude', longitude, 180, 'Bujur'],
  ]) {
    if (String(value).trim() === '') errors[field] = `${label} wajib diisi`;
    else if (!Number.isFinite(Number(value)) || Math.abs(Number(value)) > limit) {
      errors[field] = `${label} harus berupa angka antara -${limit} dan ${limit}`;
    }
  }
  return errors;
}

export const BOOKING_FIELD_LIMITS = { topic: 200, notes: 500 };
export const BOOKING_DURATIONS = [30, 60, 90];

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function validateBookingForm({
  scheduledDate = '',
  scheduledTime = '',
  durationMinutes = 60,
  topic = '',
  notes = '',
  todayIso,
}) {
  const errors = {};
  const dateStr = String(scheduledDate).trim();
  const dateMatch = DATE_PATTERN.exec(dateStr);
  if (!dateStr) {
    errors.scheduledDate = 'Tanggal konsultasi wajib diisi (YYYY-MM-DD)';
  } else if (!dateMatch) {
    errors.scheduledDate = 'Format tanggal harus YYYY-MM-DD';
  } else {
    const [, y, m, d] = dateMatch.map(Number);
    const parsed = new Date(Date.UTC(y, m - 1, d));
    if (
      parsed.getUTCFullYear() !== y ||
      parsed.getUTCMonth() !== m - 1 ||
      parsed.getUTCDate() !== d
    ) {
      errors.scheduledDate = 'Tanggal tidak valid';
    } else if (todayIso && dateStr < todayIso) {
      errors.scheduledDate = 'Tanggal konsultasi tidak boleh di masa lalu';
    }
  }

  const timeStr = String(scheduledTime).trim();
  const timeMatch = TIME_PATTERN.exec(timeStr);
  if (!timeStr) {
    errors.scheduledTime = 'Jam konsultasi wajib diisi (HH:MM)';
  } else if (!timeMatch) {
    errors.scheduledTime = 'Format jam harus HH:MM (contoh 10:00)';
  } else {
    const minutes = Number(timeMatch[1]) * 60 + Number(timeMatch[2]);
    if (minutes < 7 * 60 || minutes > 21 * 60) {
      errors.scheduledTime = 'Jam konsultasi tersedia antara 07:00 hingga 21:00';
    }
  }

  if (!BOOKING_DURATIONS.includes(Number(durationMinutes))) {
    errors.durationMinutes = 'Pilih durasi 30, 60, atau 90 menit';
  }

  const cleanTopic = String(topic).trim();
  if (!cleanTopic) errors.topic = 'Topik konsultasi wajib diisi';
  else if (cleanTopic.length > BOOKING_FIELD_LIMITS.topic) {
    errors.topic = `Topik maksimal ${BOOKING_FIELD_LIMITS.topic} karakter`;
  }

  if (String(notes).trim().length > BOOKING_FIELD_LIMITS.notes) {
    errors.notes = `Catatan maksimal ${BOOKING_FIELD_LIMITS.notes} karakter`;
  }

  return errors;
}
