# JalurBelajar

Aplikasi React Native/Expo untuk belajar, kuis, rekomendasi, progres, dan informasi cabang konsultasi tatap muka. Backend belajar, API konsultasi, dan web produksi kini berada di STB; Mac hanya dipakai untuk pengembangan/build, bukan menjalankan layanan publik.

## Akses publik

- Aplikasi web: https://pawm-tst-jaya.stei.site/api/app/
- API belajar: https://pawm-tst-jaya.stei.site/api
- Dokumentasi belajar: https://pawm-tst-jaya.stei.site/api/docs
- Dokumentasi konsultasi: https://pawm-tst-jaya.stei.site/api/consultation/docs
- Daftar cabang: https://pawm-tst-jaya.stei.site/api/branches
- Daftar tempat: https://pawm-tst-jaya.stei.site/api/places

Tidak membutuhkan Expo Go atau Tailscale untuk membuka web/API publik. STB dan router tetap harus menyala dan mempunyai internet. Halaman `/` domain masih mengikuti rute panel lama Cloudflare; gunakan `/api/app/`. URL Expo/trycloudflare dan QR lama tidak lagi dipakai sebagai akses produksi.

Akun demo: `uji@mail.com` / `rahasia1`, atau daftar melalui aplikasi. Di web, sesi hanya berjalan dalam memori jika SecureStore native tidak tersedia; login ulang setelah reload. Di aplikasi native, sesi menggunakan expo-secure-store.

## Alur aplikasi

Login/Daftar -> Beranda, Belajar, Konsultasi, Progres, Profil. Konsultasi berisi Daftar Cabang -> Detail Cabang, dengan panel ulasan dan parkir yang dimuat serta dicoba ulang secara independen. Gangguan satu mitra tidak menghilangkan informasi cabang atau data mitra lain.

Cabang masih demonstrasi, tidak ada booking, tutor, atau jadwal konsultasi operasional.

- SpillSpot: cabang 1/2/3 memakai ID mitra 1/2/3 untuk demonstrasi. Ini bukan bukti bahwa ulasan memang membahas cabang nyata. Rating 0–50 dinormalisasi menjadi 0–5 oleh API konsultasi; UI tidak membagi lagi.
- ParkirKita: parkir sekitar berdasarkan koordinat cabang/radius 3 km, bukan parkiran resmi cabang. Kapasitas bukan jumlah slot kosong; okupansi `unknown` bukan kosong. Data demo penyedia tetap diberi label.
- Tidak ada fallback ulasan atau parkir karangan. Jika mitra tidak tersedia, panel menampilkan kesalahan dan tombol coba lagi. Saat verifikasi migrasi, SpillSpot berhasil, sedangkan ParkirKita kemudian kehilangan tunnel publik (Cloudflare 1033); ini dependensi eksternal, bukan data yang dapat dibuat oleh STB kita.

## Antarmuka mobile

Sebelas layar (Masuk, Daftar, Beranda, Belajar, Detail Modul, Kuis, Hasil Kuis, Progres, Profil, Cabang, Detail Cabang) memakai sistem visual bersama: latar hangat `#F7F6F2`, kartu putih, teks `#18262C`, dan aksi utama biru `#254FCC`. Konten berjarak 20 px dan dibatasi 720 px di web lebar; navigasi tetap lima tab bawah, tanpa sidebar desktop atau header ganda. Tombol utama minimal 52 px, chip/back minimal 44 px, filter membungkus, dan formulir berada dalam kontainer yang menyesuaikan keyboard.

- Beranda menampilkan nama akun, topik dari API, dan satu rekomendasi berikutnya dengan alasan dari API. Tidak ada statistik, streak, target harian, atau progres contoh.
- Daftar modul menyaring topik dan tingkat yang benar-benar terdapat pada data. Filter mata pelajaran/kelas contoh Figma tidak ditambahkan sebagai fitur. Detail hanya menampilkan deskripsi modul dan informasi kuis dengan batas kelulusan 70%; tidak ada pelajaran/video karangan.
- Kuis mempertahankan pilihan selama pengiriman gagal, menampilkan jumlah soal terjawab, dan menyajikan hasil yang dikembalikan API. Progres dan profil memakai nilai akun/API tanpa data pengganti.
- Informasi cabang tetap demonstrasi. Panel cabang, SpillSpot, dan ParkirKita dimuat secara independen; kegagalan penyedia tetap merupakan keadaan gagal dengan aksi coba lagi, bukan diganti ulasan/parkir contoh. Pesan UI penyedia tidak menampilkan dokumen HTML/Cloudflare mentah.
- UI tidak menambah booking, data tutor, kelas, jadwal, cache, atau kebijakan retry otomatis. API, isolasi token konsultasi, dan perilaku sesi tetap dipertahankan.

Komponen visual berada di `src/components/`, dengan token di `src/theme.js`. Tujuh ikon memakai geometri SVG [Lucide](https://lucide.dev/) melalui `react-native-svg`, bukan karakter emoji atau seluruh paket ikon. Lihat [lisensi ISC Lucide](https://github.com/lucide-icons/lucide/blob/main/LICENSE).

Verifikasi browser dilakukan pada lebar 360 dan 390 px: login, validasi daftar, filter modul, kuis tidak lengkap, pengiriman gagal dengan pilihan tetap tersimpan, hasil kuis aktual, progres, serta batal/konfirmasi keluar. Satu hasil kuis disimpan pada akun demo `uji@mail.com` selama smoke test. Status radio terpilih diverifikasi lewat `aria-checked`. Native iPhone/Android dan keyboard fisik belum diuji langsung.


## Konfigurasi

`src/config.js` memakai `https://pawm-tst-jaya.stei.site/api` untuk layanan belajar dan konsultasi. Token belajar tidak dikirim pada permintaan konsultasi; respons 401 konsultasi tidak mengakhiri sesi belajar. Timeout mencakup pembacaan body dan respons tidak valid menjadi kesalahan.

Override pengembangan opsional:

```dotenv
EXPO_PUBLIC_CONSULTATION_API_URL=https://alamat-server/api
```

Jangan masukkan kredensial ke variabel publik Expo. Konfigurasi `experiments.baseUrl=/api/app` menentukan prefix aset web produksi.

## Pengembangan

```sh
cd jalurbelajar-app
npm ci
npx expo start --tunnel --port 8083
```

Scan QR baru yang dicetak Expo jika ingin menjalankan aplikasi native. Ini mode pengembangan saja dan membutuhkan Mac/Expo aktif.

## Build dan deployment web

```sh
npx expo export --platform web --output-dir dist-stb
cp LUCIDE-LICENSE.txt dist-stb/
```

Salin ISI `dist-stb` ke `/root/jalurbelajar/web` di STB. Nginx pada `jalurbelajar-gateway-1` menyajikannya di `/api/app/`; bukan server pengembangan Metro. Build tidak dilakukan di STB. Aset memiliki nama ber-hash; jangan mengubah prefix subpath tanpa menyesuaikan konfigurasi Nginx dan Cloudflare.

## Struktur

- `src/services/ApiService.js`: akses belajar dan konsultasi melalui request bersama.
- `src/navigation/`: AuthStack, MainTabs (5 tab), LearnStack, ConsultationStack, RootNavigator.
- `src/screens/BranchesScreen.js`, `BranchDetailScreen.js`: daftar/detail cabang dan panel mitra.
- `src/components/`, `src/hooks/`, `src/utils/`: komponen, pengambilan data, format dan validasi bersama.
- Layanan konsultasi: direktori `consultation/` pada [repository backend](https://github.com/18224010-greg/jalurbelajar); deployment STB di `/root/jalurbelajar/consultation`.

## Verifikasi migrasi sebelumnya

```sh
npm test -- --runInBand __tests__/ApiService.test.js
```

Migrasi: 17 pengujian ApiService lulus, build web produksi berhasil, login dan navigasi cabang serta ulasan SpillSpot diuji melalui browser publik setelah API/tunnel Mac dihentikan. API belajar dan database lama tidak dibuat ulang atau dihapus. Tidak dilakukan reboot STB sebagai pengujian.

## Deployment redesign mobile — 10 Desember 2026

- 33 pengujian aplikasi lulus sebelum build produksi; build final juga memuat perbaikan aksesibilitas pilihan radio yang diperiksa lewat browser.
- UI baru aktif di `/api/app/`; API core dan konsultasi, database, dan volume tidak dibuat ulang. Versi desktop khusus dibatalkan; web lebar tetap memakai konten mobile yang dipusatkan, tanpa sidebar baru.
- Cadangan STB: `/root/jalurbelajar/web-backups/before-mobile-redesign-20261210.tgz`. Aset ber-hash disalin lebih dulu, lalu `index.html` diganti atomik. Bundle lama dipertahankan untuk sesi pengguna yang masih terbuka.
- Bundle JavaScript web sekitar 930 KB sebelum kompresi dibanding sebelumnya 855 KB. Ikon menggunakan hanya tujuh geometri SVG tanpa paket ikon besar. Ini ukuran build, bukan hasil pengukuran performa HP.
- Pemeriksaan publik setelah deploy: login, filter Python + Menengah menghasilkan Fungsi dan Modul, rating SpillSpot 4.8/5, tiga lokasi ParkirKita; kedua endpoint mitra mengembalikan HTTP 200. Status mitra dapat berubah di kemudian waktu.
- Panel mitra tetap menampilkan kegagalan nyata dan tombol coba lagi. Tombol terakhir dan label tab terbukti berada di dalam viewport, tidak tertutup tab bar; web lebar 1280 px tidak membuat body overflow horizontal.
- Lisensi geometri SVG ada di `LUCIDE-LICENSE.txt`; salin bersama hasil build ke root web.
