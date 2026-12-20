# JalurBelajar

Aplikasi React Native/Expo untuk belajar, kuis, progres, dan direktori tempat belajar. Siswa memakai alur belajar; mentor dapat mendaftar, masuk, dan menerbitkan lokasi milik sendiri. Backend belajar, API konsultasi, dan web produksi berada di STB; Mac dipakai untuk pengembangan/build, bukan menjalankan layanan publik.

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

Masuk/Daftar menyediakan pilihan **Saya siswa** (bawaan) dan **Saya mentor**. Akun siswa tetap memiliki Beranda, Belajar, Tempat belajar, Progres, dan Profil. Akun mentor memiliki beranda pengelolaan lokasi, direktori Tempat belajar, dan Profil dengan aksi keluar. Peran workspace mengikuti `user.role` dari server, bukan pilihan formulir; login siswa yang mengembalikan akun mentor tetap membuka workspace mentor.

Direktori publik menggabungkan lokasi mentor yang sudah diterbitkan dan tiga lokasi demo berlabel. Lokasi mentor diterbitkan sendiri dan belum diverifikasi. Siswa dapat mendaftar ke lokasi mentor (dengan pesan opsional) dan memantau/membatalkan pendaftarannya di “Pendaftaranku”; mentor menerima atau menolak lewat tab “Pendaftar”. Status: menunggu → diterima/ditolak, atau dibatalkan siswa. Belum ada pembayaran, chat, tutor, atau jadwal konsultasi operasional. Detail tempat memuat ulasan dan parkir secara independen; kegagalan satu penyedia tidak menghapus panel lain.

## Akun mentor, lokasi, dan privasi

- Pendaftaran mentor: `POST /auth/mentor/register` dengan `{name,email,password}`; masuk: `POST /auth/mentor/login` dengan `{email,password}`. Pendaftaran/masuk siswa tetap memakai `/auth/register` dan `/auth/login`. `GET /auth/me` memulihkan identitas dan peran server (`student` atau `mentor`).
- Pengelolaan memakai API core dengan token Bearer sesi: `GET /mentor/locations` mengembalikan `{items,total}`, `POST /mentor/locations` membuat lokasi, `PUT /mentor/locations/{id}` mengganti seluruh data lokasi, dan `DELETE /mentor/locations/{id}` menghapusnya (204). Server membatasi lokasi ke pemilik akun mentor; UI hanya menawarkan ID dari daftar milik akun tersebut. ID lokasi mentor mulai dari 1000000, terpisah dari demo.
- Data lokasi: `{name,address,description,latitude,longitude,published}`. Deskripsi boleh kosong; lintang harus angka finite -90 sampai 90 dan bujur -180 sampai 180. Formulir tidak mengunggah berkas atau menggunakan SDK peta.
- Lokasi baru dimulai dengan `published:false`. Menyalakan **Terbitkan ke publik** dan menyimpan membuat nama mentor, nama lokasi, alamat lengkap, deskripsi, serta koordinat dapat dilihat publik melalui direktori/API. Jangan menerbitkan alamat pribadi atau informasi lokasi yang tidak boleh dibagikan. Publikasi bukan verifikasi, rekomendasi resmi, atau jaminan layanan.
- Edit menggunakan ID lokasi yang dipilih. Untuk menarik lokasi, matikan publikasi lalu simpan; untuk menghapus permanen, konfirmasikan dialog hapus. Publikasi maupun penarikan mengirim seluruh data melalui PUT, bukan hanya status.
- Lokasi tersimpan di database server, bukan memori browser atau data contoh aplikasi, sehingga tetap ada setelah keluar/masuk. Draf tidak tampil di direktori publik. Isian formulir yang belum disimpan hanya ada selama layar/sesi aktif; kegagalan simpan atau muat ulang daftar tidak mengosongkannya. Muat ulang halaman/keluar dapat membuang isian yang belum disimpan.

- SpillSpot: cabang 1/2/3 memakai ID mitra 1/2/3 untuk demonstrasi. Ini bukan bukti bahwa ulasan memang membahas cabang nyata. Rating 0–50 dinormalisasi menjadi 0–5 oleh API konsultasi; UI tidak membagi lagi.
- ParkirKita: parkir sekitar berdasarkan koordinat cabang/radius 3 km, bukan parkiran resmi cabang. Kapasitas bukan jumlah slot kosong; okupansi `unknown` bukan kosong. Data demo penyedia tetap diberi label.
- Lokasi mentor tidak dipetakan ke SpillSpot, sehingga panel menjelaskan belum ada pemetaan dan tidak memakai ulasan contoh. Tidak ada fallback ulasan atau parkir karangan. Jika penyedia tidak tersedia, panel menampilkan kesalahan dan tombol coba lagi. Parkir mengikuti koordinat lokasi dan label `demo_data` respons penyedia secara independen, bukan otomatis mengikuti status demo lokasi.

## Antarmuka mobile

Layar siswa, autentikasi pilihan peran, dan workspace mentor memakai sistem visual bersama: latar hangat `#F7F6F2`, kartu putih, teks `#18262C`, dan aksi utama biru `#254FCC`. Konten berjarak 20 px dan dibatasi 720 px di web lebar; siswa memiliki lima tab bawah dan mentor tiga tab, tanpa sidebar desktop atau header ganda. Tombol utama minimal 52 px, chip/back minimal 44 px, filter membungkus, dan formulir berada dalam kontainer yang menyesuaikan keyboard.

- Beranda menampilkan nama akun, topik dari API, dan satu rekomendasi berikutnya dengan alasan dari API. Tidak ada statistik, streak, target harian, atau progres contoh.
- Daftar modul menyaring topik dan tingkat yang benar-benar terdapat pada data. Filter mata pelajaran/kelas contoh Figma tidak ditambahkan sebagai fitur. Detail hanya menampilkan deskripsi modul dan informasi kuis dengan batas kelulusan 70%; tidak ada pelajaran/video karangan.
- Kuis mempertahankan pilihan selama pengiriman gagal, menampilkan jumlah soal terjawab, dan menyajikan hasil yang dikembalikan API. Progres dan profil memakai nilai akun/API tanpa data pengganti.
- Tempat belajar membedakan informasi mentor dan demo per lokasi. Panel detail, SpillSpot, dan ParkirKita dimuat independen; kegagalan penyedia tetap merupakan keadaan gagal dengan aksi coba lagi, bukan diganti ulasan/parkir contoh. Pesan UI penyedia tidak menampilkan dokumen HTML/Cloudflare mentah.
- UI pendaftaran tidak menambah pembayaran, chat, harga, kontak, verifikasi mentor, kelas, jadwal, cache, atau kebijakan retry otomatis. Isolasi token konsultasi dan perilaku sesi tetap dipertahankan.

Komponen visual berada di `src/components/`, dengan token di `src/theme.js`. Tujuh ikon memakai geometri SVG [Lucide](https://lucide.dev/) melalui `react-native-svg`, bukan karakter emoji atau seluruh paket ikon. Lihat [lisensi ISC Lucide](https://github.com/lucide-icons/lucide/blob/main/LICENSE).

Verifikasi browser dilakukan pada lebar 360 dan 390 px: login, validasi daftar, filter modul, kuis tidak lengkap, pengiriman gagal dengan pilihan tetap tersimpan, hasil kuis aktual, progres, serta batal/konfirmasi keluar. Satu hasil kuis disimpan pada akun demo `uji@mail.com` selama smoke test. Status radio terpilih diverifikasi lewat `aria-checked`. Native iPhone/Android dan keyboard fisik belum diuji langsung.


## Konfigurasi

`src/config.js` memakai `https://pawm-tst-jaya.stei.site/api` untuk layanan belajar dan konsultasi. Token sesi siswa/mentor hanya dikirim ke API core yang memerlukannya, termasuk `/mentor/locations`, bukan ke permintaan direktori/ulasan/parkir konsultasi; respons 401 konsultasi tidak mengakhiri sesi. Timeout mencakup pembacaan body dan respons tidak valid menjadi kesalahan.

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
- `src/navigation/`: AuthStack, MainTabs (5 tab siswa / 3 tab mentor), LearnStack, ConsultationStack, RootNavigator.
- `src/screens/MentorLocationsScreen.js`: daftar milik mentor serta formulir draf/publikasi, edit, dan hapus.
- `src/screens/BranchesScreen.js`, `BranchDetailScreen.js`: direktori tempat belajar dan panel mitra.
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

## Verifikasi dan deployment mentor — 10 Desember 2026

- Setelah implementasi: 64 tes aplikasi, 10 tes backend core, dan 20 tes konsultasi lulus. Build produksi web berhasil (bundle sekitar 945 KB sebelum kompresi).
- Pengujian browser lebar 360/390 px: daftar/login mentor, validasi formulir kosong, simpan draft, publikasi ke direktori, edit koordinat, tarik publikasi, serta batal/konfirmasi hapus. Lokasi dan akun uji sementara sudah dihapus; tidak ada tempat contoh yang diklaim sebagai mentor nyata.
- Setelah deployment: login mentor dan login siswa lama berhasil di domain publik, daftar lokasi mentor publik kosong, tiga lokasi demo tetap diberi label. Lokasi mentor tanpa pemetaan SpillSpot menampilkan keadaan belum dipetakan, bukan ulasan demo.
- Database dan sumber/web dicadangkan di direktori privat `/root/jalurbelajar-backups/before-mentor-*`. Hanya dua tabel baru ditambahkan; tabel pengguna/kuis lama dan volume PostgreSQL dipertahankan.
- Core dan konsultasi dibangun/dibuat ulang; keduanya sehat. Gateway diuji dengan `nginx -t` dan di-reload untuk resolusi upstream baru, tanpa mengubah aturan rate limit. Native iPhone/Android belum diuji langsung.
