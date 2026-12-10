import {
  validateEmail,
  validatePassword,
  validateName,
  validateLoginForm,
  validateRegisterForm,
  validateLocationForm,
} from '../src/utils/validators';

describe('validateEmail', () => {
  test('menolak email kosong', () => {
    expect(validateEmail('')).toBe('Email wajib diisi');
    expect(validateEmail('   ')).toBe('Email wajib diisi');
  });
  test('menolak format salah', () => {
    expect(validateEmail('abc')).toBe('Format email tidak valid');
    expect(validateEmail('a@b')).toBe('Format email tidak valid');
  });
  test('menerima email valid', () => {
    expect(validateEmail('uji@mail.com')).toBeNull();
    expect(validateEmail('  uji@mail.com  ')).toBeNull();
  });
});

describe('validatePassword', () => {
  test('menolak kosong dan terlalu pendek', () => {
    expect(validatePassword('')).toBe('Password wajib diisi');
    expect(validatePassword('12345')).toBe('Password minimal 6 karakter');
  });
  test('menolak lebih dari 72 karakter', () => {
    expect(validatePassword('a'.repeat(73))).toBe('Password maksimal 72 karakter');
  });
  test('menerima password valid', () => {
    expect(validatePassword('rahasia1')).toBeNull();
  });
});

describe('validateName', () => {
  test('menolak nama kosong atau terlalu panjang', () => {
    expect(validateName(' ')).toBe('Nama wajib diisi');
    expect(validateName('a'.repeat(61))).toBe('Nama maksimal 60 karakter');
  });
  test('menerima nama valid', () => {
    expect(validateName('Eddy')).toBeNull();
  });
});

describe('validateLoginForm', () => {
  test('mengumpulkan semua kesalahan', () => {
    expect(validateLoginForm({ email: '', password: '' })).toEqual({
      email: 'Email wajib diisi',
      password: 'Password wajib diisi',
    });
  });
  test('kosong bila valid', () => {
    expect(validateLoginForm({ email: 'a@b.co', password: 'x' })).toEqual({});
  });
});

describe('validateRegisterForm', () => {
  const valid = { name: 'Uji', email: 'uji@mail.com', password: 'rahasia1', confirmPassword: 'rahasia1' };
  test('valid', () => {
    expect(validateRegisterForm(valid)).toEqual({});
  });
  test('konfirmasi password harus sama', () => {
    expect(validateRegisterForm({ ...valid, confirmPassword: 'beda' })).toEqual({
      confirmPassword: 'Konfirmasi password tidak sama',
    });
  });
  test('semua kolom kosong', () => {
    const errors = validateRegisterForm({ name: '', email: '', password: '', confirmPassword: '' });
    expect(Object.keys(errors).sort()).toEqual(['email', 'name', 'password']);
  });
});

describe('validateLocationForm', () => {
  const valid = { name: 'Tempat sendiri', address: 'Alamat yang boleh dibagikan', latitude: '-6.2', longitude: '106.8' };
  test('menerima angka desimal dengan spasi dan kedua batas inklusif', () => {
    expect(validateLocationForm({ ...valid, latitude: ' -6.2 ', longitude: ' 106.8 ' })).toEqual({});
    expect(validateLocationForm({ ...valid, latitude: '-90', longitude: '-180' })).toEqual({});
    expect(validateLocationForm({ ...valid, latitude: '90', longitude: '180' })).toEqual({});
    expect(validateLocationForm({ ...valid, latitude: '0', longitude: '0' })).toEqual({});
  });
  test('menolak nama, alamat, dan koordinat berisi spasi saja', () => {
    expect(Object.keys(validateLocationForm({ name: ' ', address: ' ', latitude: ' ', longitude: '' })).sort())
      .toEqual(['address', 'latitude', 'longitude', 'name']);
  });
  test.each(['NaN', NaN, 'Infinity', '-Infinity', 'abc', '6,2'])('menolak koordinat bukan angka finite: %s', (value) => {
    expect(validateLocationForm({ ...valid, latitude: value, longitude: value })).toEqual({
      latitude: 'Lintang harus berupa angka antara -90 dan 90',
      longitude: 'Bujur harus berupa angka antara -180 dan 180',
    });
  });
  test.each([['90.0001', '180.0001'], ['-90.0001', '-180.0001']])('menolak koordinat di luar bumi', (latitude, longitude) => {
    expect(Object.keys(validateLocationForm({ ...valid, latitude, longitude })).sort()).toEqual(['latitude', 'longitude']);
  });
  test('menerima panjang maksimum backend setelah pemangkasan spasi', () => {
    expect(validateLocationForm({
      ...valid, name: ` ${'n'.repeat(120)} `, address: ` ${'a'.repeat(500)} `, description: ` ${'d'.repeat(2000)} `,
    })).toEqual({});
  });
  test.each([
    ['name', 121, 'Nama tempat maksimal 120 karakter'],
    ['address', 501, 'Alamat maksimal 500 karakter'],
    ['description', 2001, 'Deskripsi maksimal 2000 karakter'],
  ])('menolak %s melebihi batas backend', (field, length, message) => {
    expect(validateLocationForm({ ...valid, [field]: 'x'.repeat(length) })).toEqual({ [field]: message });
  });
  test('deskripsi boleh kosong atau hanya spasi', () => {
    expect(validateLocationForm({ ...valid, description: '' })).toEqual({});
    expect(validateLocationForm({ ...valid, description: '   ' })).toEqual({});
  });
});
