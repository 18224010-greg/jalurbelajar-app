import ApiService, { setAuthToken, setUnauthorizedHandler } from '../src/services/ApiService';
import { API_BASE_URL } from '../src/config';
import {
  MENTOR_REGISTRATION_FILTERS,
  findActiveRegistration,
  isActiveRegistration,
  registrationStatus,
  validateRegistrationNote,
} from '../src/utils/registration';

function mockResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(body) };
}

beforeEach(() => {
  global.fetch = jest.fn();
  setAuthToken('token-uji');
  setUnauthorizedHandler(null);
});

describe('ApiService pendaftaran', () => {
  test('registerToLocation mengirim POST dengan catatan dan token', async () => {
    global.fetch.mockResolvedValue(mockResponse(201, { id: 5, status: 'menunggu' }));
    const result = await ApiService.registerToLocation(1000003, 'Saya pemula');
    expect(result.id).toBe(5);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/locations/1000003/registrations`);
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({ note: 'Saya pemula' });
    expect(options.headers.Authorization).toBe('Bearer token-uji');
  });

  test('getMyRegistrations dan cancelRegistration memakai jalur yang benar', async () => {
    global.fetch.mockResolvedValue(mockResponse(200, { items: [], total: 0 }));
    await ApiService.getMyRegistrations();
    await ApiService.cancelRegistration(7);
    expect(global.fetch.mock.calls[0][0]).toBe(`${API_BASE_URL}/students/me/registrations`);
    expect(global.fetch.mock.calls[1][0]).toBe(`${API_BASE_URL}/registrations/7/cancel`);
    expect(global.fetch.mock.calls[1][1].method).toBe('POST');
  });

  test('getMentorRegistrations menambahkan filter status hanya bila diisi', async () => {
    global.fetch.mockResolvedValue(mockResponse(200, { items: [], total: 0 }));
    await ApiService.getMentorRegistrations('menunggu');
    await ApiService.getMentorRegistrations(null);
    expect(global.fetch.mock.calls[0][0]).toBe(`${API_BASE_URL}/mentor/registrations?status=menunggu`);
    expect(global.fetch.mock.calls[1][0]).toBe(`${API_BASE_URL}/mentor/registrations`);
  });

  test('accept dan reject memanggil endpoint keputusan mentor', async () => {
    global.fetch.mockResolvedValue(mockResponse(200, { id: 3, status: 'diterima' }));
    await ApiService.acceptRegistration(3);
    await ApiService.rejectRegistration(4);
    expect(global.fetch.mock.calls[0][0]).toBe(`${API_BASE_URL}/mentor/registrations/3/accept`);
    expect(global.fetch.mock.calls[1][0]).toBe(`${API_BASE_URL}/mentor/registrations/4/reject`);
  });

  test('konflik 409 (sudah terdaftar) dilempar sebagai error berpesan', async () => {
    global.fetch.mockResolvedValue(mockResponse(409, { detail: 'Kamu sudah mendaftar di tempat ini' }));
    await expect(ApiService.registerToLocation(1000001, '')).rejects.toMatchObject({
      status: 409,
      message: expect.stringContaining('sudah mendaftar'),
    });
  });
});

describe('utilitas pendaftaran', () => {
  test('label status dikenal dan status asing tidak merusak tampilan', () => {
    expect(registrationStatus('menunggu').label).toBe('Menunggu mentor');
    expect(registrationStatus('diterima').tone).toBe('success');
    expect(registrationStatus('aneh').label).toBe('aneh');
    expect(registrationStatus(undefined).label).toBe('Tidak diketahui');
  });

  test('hanya menunggu dan diterima yang dianggap aktif', () => {
    expect(isActiveRegistration({ status: 'menunggu' })).toBe(true);
    expect(isActiveRegistration({ status: 'diterima' })).toBe(true);
    expect(isActiveRegistration({ status: 'ditolak' })).toBe(false);
    expect(isActiveRegistration({ status: 'dibatalkan' })).toBe(false);
    expect(isActiveRegistration(null)).toBe(false);
  });

  test('findActiveRegistration mencocokkan lokasi (angka/teks) dan mengabaikan yang selesai', () => {
    const items = [
      { id: 1, location_id: 1000001, status: 'ditolak' },
      { id: 2, location_id: 1000001, status: 'menunggu' },
      { id: 3, location_id: 1000002, status: 'diterima' },
    ];
    expect(findActiveRegistration(items, '1000001').id).toBe(2);
    expect(findActiveRegistration(items, 1000002).id).toBe(3);
    expect(findActiveRegistration(items, 1000009)).toBeNull();
    expect(findActiveRegistration(undefined, 1)).toBeNull();
  });

  test('catatan lebih dari 500 karakter ditolak, kosong boleh', () => {
    expect(validateRegistrationNote('')).toBeNull();
    expect(validateRegistrationNote('a'.repeat(500))).toBeNull();
    expect(validateRegistrationNote('a'.repeat(501))).toMatch(/500/);
    expect(validateRegistrationNote(`  ${'a'.repeat(500)}  `)).toBeNull();
  });

  test('filter mentor mencakup semua status server plus Semua', () => {
    const keys = MENTOR_REGISTRATION_FILTERS.map((f) => f.key);
    expect(keys).toEqual(['menunggu', 'diterima', 'ditolak', 'dibatalkan', null]);
  });
});
