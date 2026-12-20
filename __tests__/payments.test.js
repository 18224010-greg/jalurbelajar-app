import { formatRupiah } from '../src/utils/format';
import {
  bookingStatusMeta,
  isAllowedMidtransUrl,
  paymentStatusMeta,
} from '../src/utils/payments';
import { validateBookingForm } from '../src/utils/validators';

describe('isAllowedMidtransUrl', () => {
  test('menerima URL Midtrans Snap Sandbox dan Production yang sah', () => {
    expect(isAllowedMidtransUrl('https://app.sandbox.midtrans.com/snap/v4/redirection/abc-123_XYZ')).toBe(true);
    expect(isAllowedMidtransUrl('https://app.midtrans.com/snap/v2/vtweb/token_99')).toBe(true);
  });

  test.each([
    'http://app.sandbox.midtrans.com/snap/v4/redirection/abc',
    'https://evil.example/snap/v4/redirection/abc',
    'https://app.sandbox.midtrans.com/other/path',
    'https://app.sandbox.midtrans.com:8443/snap/v4/redirection/abc',
    'https://user:pass@app.sandbox.midtrans.com/snap/v4/redirection/abc',
    'https://app.sandbox.midtrans.com/snap/v4/redirection/abc#frag',
    'javascript:alert(1)',
    '',
    null,
  ])('menolak URL tidak aman atau tidak valid: %s', (url) => {
    expect(isAllowedMidtransUrl(url)).toBe(false);
  });
});

describe('validateBookingForm', () => {
  const valid = {
    scheduledDate: '2026-12-25',
    scheduledTime: '10:00',
    durationMinutes: 60,
    topic: 'Review Python dasar',
    notes: 'Bawa latihan kuis',
    todayIso: '2026-12-20',
  };

  test('menerima input booking valid', () => {
    expect(validateBookingForm(valid)).toEqual({});
    expect(validateBookingForm({ ...valid, durationMinutes: 30, notes: '' })).toEqual({});
    expect(validateBookingForm({ ...valid, durationMinutes: 90, scheduledTime: '21:00' })).toEqual({});
  });

  test('menolak tanggal masa lalu, tanggal kalender tidak valid, dan jam di luar operasional', () => {
    expect(validateBookingForm({ ...valid, scheduledDate: '2026-12-19' }).scheduledDate).toBeDefined();
    expect(validateBookingForm({ ...valid, scheduledDate: '2026-02-30' }).scheduledDate).toBeDefined();
    expect(validateBookingForm({ ...valid, scheduledTime: '06:59' }).scheduledTime).toBeDefined();
    expect(validateBookingForm({ ...valid, scheduledTime: '21:01' }).scheduledTime).toBeDefined();
  });

  test('menolak durasi tidak valid, topik kosong, dan catatan melebihi batas', () => {
    const errors = validateBookingForm({
      ...valid,
      durationMinutes: 45,
      topic: '   ',
      notes: 'x'.repeat(501),
    });
    expect(Object.keys(errors).sort()).toEqual(['durationMinutes', 'notes', 'topic']);
  });
});

describe('formatRupiah and status meta', () => {
  test('memformat rupiah dan memetakan label status', () => {
    expect(formatRupiah(50000)).toMatch(/50\.000/);
    expect(bookingStatusMeta('confirmed')).toEqual({ label: 'Terkonfirmasi', tone: 'success' });
    expect(bookingStatusMeta('pending_payment').tone).toBe('warn');
    expect(paymentStatusMeta('paid')).toEqual({ label: 'Lunas', tone: 'success' });
    expect(paymentStatusMeta('expired').tone).toBe('error');
  });
});
