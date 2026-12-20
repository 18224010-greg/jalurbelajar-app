import ApiService, {
  ApiError,
  extractMessage,
  setAuthToken,
  setUnauthorizedHandler,
} from '../src/services/ApiService';
import { API_BASE_URL, CONSULTATION_API_URL, REQUEST_TIMEOUT_MS } from '../src/config';

function mockResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (body === undefined ? '' : JSON.stringify(body)),
  };
}

beforeEach(() => {
  global.fetch = jest.fn();
  setAuthToken(null);
  setUnauthorizedHandler(null);
});

describe('ApiService', () => {
  test('login mengirim POST tanpa header Authorization', async () => {
    setAuthToken('token-lama');
    global.fetch.mockResolvedValue(mockResponse(200, { access_token: 'abc', user: { id: 1 } }));
    const result = await ApiService.login('uji@mail.com', 'rahasia1');
    expect(result.access_token).toBe('abc');
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/auth/login`);
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBeUndefined();
    expect(JSON.parse(options.body)).toEqual({ email: 'uji@mail.com', password: 'rahasia1' });
  });

  test('permintaan terautentikasi membawa token Bearer', async () => {
    setAuthToken('abc');
    global.fetch.mockResolvedValue(mockResponse(200, []));
    await ApiService.getModules({ topic: 'python' });
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/modules?topic=python`);
    expect(options.headers.Authorization).toBe('Bearer abc');
  });

  test('parameter kosong tidak ikut di query string', async () => {
    global.fetch.mockResolvedValue(mockResponse(200, []));
    await ApiService.getModules({ topic: '', level: undefined });
    expect(global.fetch.mock.calls[0][0]).toBe(`${API_BASE_URL}/modules`);
  });

  test('submitQuiz mengirim jawaban', async () => {
    setAuthToken('abc');
    global.fetch.mockResolvedValue(mockResponse(200, { score: 3 }));
    await ApiService.submitQuiz(7, [{ question_id: 1, answer_index: 2 }]);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/quizzes/7/submit`);
    expect(JSON.parse(options.body)).toEqual({ answers: [{ question_id: 1, answer_index: 2 }] });
  });

  test('status error dilempar sebagai ApiError dengan pesan dari server', async () => {
    global.fetch.mockResolvedValue(mockResponse(409, { detail: 'Email sudah terdaftar' }));
    await expect(ApiService.register('Uji', 'uji@mail.com', 'rahasia1')).rejects.toMatchObject({
      name: 'ApiError',
      status: 409,
      message: 'Email sudah terdaftar',
    });
  });

  test('401 pada permintaan bertoken memanggil handler sesi habis', async () => {
    const handler = jest.fn();
    setUnauthorizedHandler(handler);
    setAuthToken('abc');
    global.fetch.mockResolvedValue(mockResponse(401, { detail: 'Autentikasi diperlukan' }));
    await expect(ApiService.getProgress()).rejects.toBeInstanceOf(ApiError);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  test('401 pada login (salah password) tidak memanggil handler', async () => {
    const handler = jest.fn();
    setUnauthorizedHandler(handler);
    global.fetch.mockResolvedValue(mockResponse(401, { detail: 'Email atau password salah' }));
    await expect(ApiService.login('a@b.co', 'x')).rejects.toMatchObject({ status: 401 });
    expect(handler).not.toHaveBeenCalled();
  });

  test('server tidak terjangkau menjadi ApiError status 0 yang ramah', async () => {
    global.fetch.mockRejectedValue(new TypeError('Network request failed'));
    await expect(ApiService.getModules()).rejects.toMatchObject({
      status: 0,
      message: 'Tidak dapat terhubung ke server. Periksa koneksi internet.',
    });
  });

  test('timeout menjadi pesan khusus', async () => {
    const abort = new Error('aborted');
    abort.name = 'AbortError';
    global.fetch.mockRejectedValue(abort);
    await expect(ApiService.getModules()).rejects.toMatchObject({
      status: 0,
      message: 'Server tidak merespons. Coba lagi sebentar lagi.',
    });
  });

  test('jawaban bukan JSON tidak membuat aplikasi crash', async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 502, text: async () => '<html>Bad Gateway</html>' });
    await expect(ApiService.getModules()).rejects.toMatchObject({
      status: 502,
      message: 'Terjadi kesalahan pada server (kode 502)',
    });
  });

  test('401 integrasi tidak mengirim token belajar atau mengakhiri sesi', async () => {
    const handler = jest.fn();
    setAuthToken('token-belajar');
    setUnauthorizedHandler(handler);
    global.fetch.mockResolvedValue(mockResponse(401, { detail: 'Mitra tidak tersedia' }));
    await expect(ApiService.getBranches()).rejects.toMatchObject({ status: 401 });
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${CONSULTATION_API_URL}/branches`);
    expect(options.headers.Authorization).toBeUndefined();
    expect(handler).not.toHaveBeenCalled();
  });

  test.each(['<html>Tunnel unavailable</html>', '{invalid', ''])(
    'respons sukses yang bukan JSON ditolak: %s',
    async (text) => {
      global.fetch.mockResolvedValue({ ok: true, status: 200, text: async () => text });
      await expect(ApiService.getBranches()).rejects.toMatchObject({
        name: 'ApiError',
        status: 200,
        message: 'Respons server bukan JSON yang valid. Coba lagi sebentar lagi.',
      });
    },
  );

  test('timeout tetap aktif saat membaca body respons', async () => {
    jest.useFakeTimers();
    try {
      global.fetch.mockImplementation(async (_url, { signal }) => ({
        ok: true,
        status: 200,
        text: () => new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => {
            const error = new Error('aborted');
            error.name = 'AbortError';
            reject(error);
          });
        }),
      }));
      const pending = ApiService.getBranches();
      const rejection = expect(pending).rejects.toMatchObject({
        status: 0,
        message: 'Server tidak merespons. Coba lagi sebentar lagi.',
      });
      await Promise.resolve();
      jest.advanceTimersByTime(REQUEST_TIMEOUT_MS);
      await rejection;
    } finally {
      jest.useRealTimers();
    }
  });
});

describe('extractMessage', () => {
  test('detail berupa daftar (422) menjadi pesan umum', () => {
    expect(extractMessage({ detail: [{ msg: 'x' }] }, 422)).toBe('Data yang dikirim tidak valid');
  });
  test('tanpa detail memakai kode status', () => {
    expect(extractMessage(null, 500)).toBe('Terjadi kesalahan pada server (kode 500)');
  });
});

describe('mentor authentication and locations', () => {
  test.each([
    [undefined, '/auth/login', 'student'],
    ['mentor', '/auth/mentor/login', 'mentor'],
    [undefined, '/auth/login', 'mentor'],
  ])('login role %s uses %s and preserves server role %s', async (role, endpoint, serverRole) => {
    setAuthToken('old-token');
    const user = { id: 20, name: 'Pemilik akun', role: serverRole };
    global.fetch.mockResolvedValue(mockResponse(200, { access_token: 'new-token', user }));
    const result = await ApiService.login('owner@example.com', 'password', role);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}${endpoint}`);
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBeUndefined();
    expect(JSON.parse(options.body)).toEqual({ email: 'owner@example.com', password: 'password' });
    expect(result.user).toEqual(user);
  });

  test.each([[undefined, '/auth/register'], ['mentor', '/auth/mentor/register']])('register role %s uses the matching endpoint without auth', async (role, endpoint) => {
    setAuthToken('old-token');
    global.fetch.mockResolvedValue(mockResponse(201, { id: 20, role: role || 'student' }));
    await ApiService.register('Pemilik', 'owner@example.com', 'password', role);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}${endpoint}`);
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBeUndefined();
    expect(JSON.parse(options.body)).toEqual({ name: 'Pemilik', email: 'owner@example.com', password: 'password' });
  });

  test('restored session gets the server mentor role using the core token', async () => {
    setAuthToken('mentor-token');
    global.fetch.mockResolvedValue(mockResponse(200, { id: 20, role: 'mentor' }));
    await expect(ApiService.getMe()).resolves.toMatchObject({ role: 'mentor' });
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/auth/me`);
    expect(options.headers.Authorization).toBe('Bearer mentor-token');
  });

  const location = { name: 'Tempat sendiri', address: 'Alamat publik', description: '', latitude: -6.2, longitude: 106.8, published: false };
  test('lists only through authenticated core mentor endpoint', async () => {
    setAuthToken('mentor-token');
    global.fetch.mockResolvedValue(mockResponse(200, { items: [], total: 0 }));
    await expect(ApiService.getMentorLocations()).resolves.toEqual({ items: [], total: 0 });
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/mentor/locations`);
    expect(options.method).toBe('GET');
    expect(options.headers.Authorization).toBe('Bearer mentor-token');
  });

  test('creates draft with all location fields and Bearer auth', async () => {
    setAuthToken('mentor-token');
    global.fetch.mockResolvedValue(mockResponse(201, { id: 1000001, ...location }));
    await ApiService.createMentorLocation(location);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/mentor/locations`);
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer mentor-token');
    expect(JSON.parse(options.body)).toEqual(location);
  });

  test.each([true, false])('publication %s sends full PUT for the selected own ID', async (published) => {
    setAuthToken('mentor-token');
    const input = { ...location, published };
    global.fetch.mockResolvedValue(mockResponse(200, { id: 1000001, ...input }));
    await ApiService.updateMentorLocation(1000001, input);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/mentor/locations/1000001`);
    expect(options.method).toBe('PUT');
    expect(options.headers.Authorization).toBe('Bearer mentor-token');
    expect(JSON.parse(options.body)).toEqual(input);
  });

  test('delete accepts 204 with no body and uses core Bearer token', async () => {
    setAuthToken('mentor-token');
    global.fetch.mockResolvedValue(mockResponse(204));
    await expect(ApiService.deleteMentorLocation(1000001)).resolves.toBeNull();
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/mentor/locations/1000001`);
    expect(options.method).toBe('DELETE');
    expect(options.headers.Authorization).toBe('Bearer mentor-token');
    expect(options.body).toBeUndefined();
  });

  test('forbidden mentor access remains a server error without logging student out', async () => {
    const expired = jest.fn();
    setAuthToken('student-token');
    setUnauthorizedHandler(expired);
    global.fetch.mockResolvedValue(mockResponse(403, { detail: 'Akun mentor diperlukan' }));
    await expect(ApiService.getMentorLocations()).rejects.toMatchObject({ status: 403, message: 'Akun mentor diperlukan' });
    expect(expired).not.toHaveBeenCalled();
  });

  test.each(['getBranches', 'getBranch', 'getBranchReviews', 'getBranchParking'])('mentor token stays isolated from public consultation %s', async (method) => {
    const expired = jest.fn();
    setAuthToken('mentor-token');
    setUnauthorizedHandler(expired);
    global.fetch.mockResolvedValue(mockResponse(401, { detail: 'Mitra tidak tersedia' }));
    await expect(ApiService[method](1000001)).rejects.toMatchObject({ status: 401 });
    expect(global.fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
    expect(expired).not.toHaveBeenCalled();
  });
});

describe('consultation bookings and Midtrans payments', () => {
  test('fetches Midtrans payment config with Bearer token', async () => {
    setAuthToken('student-token');
    global.fetch.mockResolvedValue(mockResponse(200, { provider: 'midtrans', configured: true, is_production: false, currency: 'IDR', packages: [] }));
    const cfg = await ApiService.getPaymentConfig();
    expect(cfg.provider).toBe('midtrans');
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/payments/config`);
    expect(options.method).toBe('GET');
    expect(options.headers.Authorization).toBe('Bearer student-token');
  });

  test('creates consultation booking via authenticated POST /bookings', async () => {
    setAuthToken('student-token');
    const payload = {
      location_id: 1000001,
      scheduled_date: '2026-12-25',
      scheduled_time: '10:00',
      duration_minutes: 60,
      topic: 'Review Python',
      notes: '',
    };
    global.fetch.mockResolvedValue(mockResponse(201, { id: 1, status: 'pending_payment', amount: 50000 }));
    const created = await ApiService.createBooking(payload);
    expect(created.id).toBe(1);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/bookings`);
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer student-token');
    expect(JSON.parse(options.body)).toEqual(payload);
  });

  test.each([
    ['getBookings', [], 'GET', '/bookings'],
    ['getMentorBookings', [], 'GET', '/mentor/bookings'],
    ['getBooking', [7], 'GET', '/bookings/7'],
    ['payBooking', [7], 'POST', '/bookings/7/pay'],
    ['verifyBookingPayment', [7], 'POST', '/bookings/7/verify-payment'],
    ['cancelBooking', [7], 'POST', '/bookings/7/cancel'],
  ])('%s calls %s %s with Bearer auth', async (method, args, httpMethod, path) => {
    setAuthToken('session-token');
    global.fetch.mockResolvedValue(mockResponse(200, { ok: true }));
    await ApiService[method](...args);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}${path}`);
    expect(options.method).toBe(httpMethod);
    expect(options.headers.Authorization).toBe('Bearer session-token');
  });
});
