import { API_BASE_URL, CONSULTATION_API_URL, REQUEST_TIMEOUT_MS } from '../config';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 = tidak ada respons dari server
  }
}

let authToken = null;
let unauthorizedHandler = null;

export function setAuthToken(token) {
  authToken = token;
}

// Dipanggil saat server menjawab 401 untuk permintaan yang memakai token (token kedaluwarsa).
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function extractMessage(data, status) {
  if (data && typeof data.detail === 'string') return data.detail;
  if (data && Array.isArray(data.detail)) return 'Data yang dikirim tidak valid';
  return `Terjadi kesalahan pada server (kode ${status})`;
}

async function request(path, { method = 'GET', body, auth = true, baseUrl = API_BASE_URL } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const authenticated = auth && baseUrl === API_BASE_URL && Boolean(authToken);
  if (authenticated) headers.Authorization = `Bearer ${authToken}`;

  let response;
  let text;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    text = await response.text();
  } catch (error) {
    const message =
      error && error.name === 'AbortError'
        ? 'Server tidak merespons. Coba lagi sebentar lagi.'
        : 'Tidak dapat terhubung ke server. Periksa koneksi internet.';
    throw new ApiError(message, 0);
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  let invalidJson = false;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      invalidJson = true;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && authenticated && unauthorizedHandler) unauthorizedHandler();
    throw new ApiError(extractMessage(data, response.status), response.status);
  }
  if (invalidJson || (!text && response.status !== 204)) {
    throw new ApiError('Respons server bukan JSON yang valid. Coba lagi sebentar lagi.', response.status);
  }
  return data;
}

function query(params) {
  const pairs = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  if (pairs.length === 0) return '';
  return `?${pairs.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')}`;
}

const ApiService = {
  register: (name, email, password, role = 'student') =>
    request(role === 'mentor' ? '/auth/mentor/register' : '/auth/register', {
      method: 'POST', auth: false, body: { name, email, password },
    }),
  login: (email, password, role = 'student') =>
    request(role === 'mentor' ? '/auth/mentor/login' : '/auth/login', {
      method: 'POST', auth: false, body: { email, password },
    }),
  getMe: () => request('/auth/me'),
  getModules: ({ topic, level } = {}) => request(`/modules${query({ topic, level })}`),
  getQuiz: (moduleId) => request(`/modules/${moduleId}/quiz`),
  submitQuiz: (quizId, answers) =>
    request(`/quizzes/${quizId}/submit`, { method: 'POST', body: { answers } }),
  getRecommendations: (topic) => request(`/recommendations${query({ topic })}`),
  getProgress: () => request('/students/me/progress'),
  getMentorLocations: () => request('/mentor/locations'),
  createMentorLocation: (location) =>
    request('/mentor/locations', { method: 'POST', body: location }),
  updateMentorLocation: (id, location) =>
    request(`/mentor/locations/${encodeURIComponent(id)}`, { method: 'PUT', body: location }),
  deleteMentorLocation: (id) =>
    request(`/mentor/locations/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getPaymentConfig: () => request('/payments/config'),
  createBooking: (booking) => request('/bookings', { method: 'POST', body: booking }),
  getBookings: () => request('/bookings'),
  getMentorBookings: () => request('/mentor/bookings'),
  getBooking: (bookingId) => request(`/bookings/${encodeURIComponent(bookingId)}`),
  payBooking: (bookingId) =>
    request(`/bookings/${encodeURIComponent(bookingId)}/pay`, { method: 'POST' }),
  verifyBookingPayment: (bookingId) =>
    request(`/bookings/${encodeURIComponent(bookingId)}/verify-payment`, { method: 'POST' }),
  cancelBooking: (bookingId) =>
    request(`/bookings/${encodeURIComponent(bookingId)}/cancel`, { method: 'POST' }),
  // Pendaftaran siswa ke lokasi mentor. locationId = id publik lokasi (>= 1000000).
  registerToLocation: (locationId, note = '') =>
    request(`/locations/${encodeURIComponent(locationId)}/registrations`, {
      method: 'POST', body: { note },
    }),
  getMyRegistrations: () => request('/students/me/registrations'),
  cancelRegistration: (registrationId) =>
    request(`/registrations/${encodeURIComponent(registrationId)}/cancel`, { method: 'POST' }),
  getMentorRegistrations: (status) => request(`/mentor/registrations${query({ status })}`),
  acceptRegistration: (registrationId) =>
    request(`/mentor/registrations/${encodeURIComponent(registrationId)}/accept`, { method: 'POST' }),
  rejectRegistration: (registrationId) =>
    request(`/mentor/registrations/${encodeURIComponent(registrationId)}/reject`, { method: 'POST' }),
  getBranches: () => request('/branches', { baseUrl: CONSULTATION_API_URL, auth: false }),
  getBranch: (branchId) =>
    request(`/branches/${encodeURIComponent(branchId)}`, { baseUrl: CONSULTATION_API_URL, auth: false }),
  getBranchReviews: (branchId) =>
    request(`/branches/${encodeURIComponent(branchId)}/reviews`, {
      baseUrl: CONSULTATION_API_URL,
      auth: false,
    }),
  getBranchParking: (branchId, radiusKm = 3) =>
    request(`/branches/${encodeURIComponent(branchId)}/parking${query({ radius_km: radiusKm })}`, {
      baseUrl: CONSULTATION_API_URL,
      auth: false,
    }),
};

export default ApiService;
