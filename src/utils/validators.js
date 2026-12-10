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
