import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Button from '../components/Button';
import Chip from '../components/Chip';
import TextField from '../components/TextField';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { Badge, Notice, PageHeader, SectionHeader, ui } from '../components/UI';
import RegistrationPanel from '../components/RegistrationPanel';
import { useAuth } from '../context/AuthContext';
import ApiService from '../services/ApiService';
import useAsync from '../hooks/useAsync';
import { formatRupiah } from '../utils/format';
import {
  DEFAULT_PACKAGES,
  QUICK_TIME_SLOTS,
  bookingStatusMeta,
  defaultBookingDate,
  openMidtransPayment,
  paymentStatusMeta,
  todayIsoDate,
} from '../utils/payments';
import { BOOKING_FIELD_LIMITS, validateBookingForm } from '../utils/validators';
import { colors } from '../theme';

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

function formatFee(value) {
  if (value === null || value === undefined || value === '') return 'Tarif belum tersedia';
  const amount = Number(value);
  return Number.isFinite(amount) ? rupiah.format(amount) : String(value);
}

function formatDistance(value) {
  if (value === null || value === undefined || value === '') return 'Jarak belum tersedia';
  const distance = Number(value);
  return Number.isFinite(distance)
    ? `${distance.toLocaleString('id-ID', { maximumFractionDigits: 2 })} km dari tempat belajar`
    : 'Jarak belum tersedia';
}

function formatVehicle(value) {
  const labels = {
    car: 'Mobil',
    mobil: 'Mobil',
    motorcycle: 'Motor',
    motor: 'Motor',
    all: 'Mobil dan motor',
    both: 'Mobil dan motor',
  };
  return labels[value] || (value ? String(value).replace(/_/g, ' ') : 'Belum tersedia');
}

function formatRating(value) {
  return typeof value === 'number' && Number.isFinite(value) ? `${value.toFixed(1)}/5` : 'Belum ada rating';
}

function Provenance({ children }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={styles.provenance}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((previous) => !previous)}
        style={({ pressed }) => [styles.provenanceToggle, pressed && styles.pressed]}
      >
        <Text style={styles.provenanceLabel}>{expanded ? 'Tutup sumber dan catatan' : 'Lihat sumber dan catatan'}</Text>
      </Pressable>
      {expanded ? <View style={styles.provenanceContent}>{children}</View> : null}
    </View>
  );
}

function ReviewsPanel({ branchId, demo, mentor }) {
  const { data, loading, error, reload } = useAsync(
    () => ApiService.getBranchReviews(branchId),
    [branchId],
  );
  const mapped = !mentor && data?.spillspot_place_id != null;

  return (
    <View style={styles.section}>
      <SectionHeader title="Ulasan pengunjung" />
      <Card style={styles.panel}>
        <View style={styles.panelIntro}>
          <Badge tone={demo ? 'warn' : 'default'}>{demo ? 'Demo · SpillSpot' : 'SpillSpot'}</Badge>
          <Text style={ui.meta}>{demo ? 'Ulasan mitra untuk demonstrasi, bukan ulasan tentang lokasi sebenarnya.' : 'Ulasan hanya tersedia jika lokasi memiliki pemetaan ke SpillSpot.'}</Text>
        </View>
        {loading ? <LoadingView message="Memuat ulasan SpillSpot..." /> : error ? (
          <ErrorView message="Ulasan SpillSpot belum dapat dimuat. Coba lagi sebentar lagi." onRetry={reload} />
        ) : data ? (
          <>
            {!mapped ? (
              <EmptyView title="Belum ada pemetaan ulasan" message="Lokasi ini belum dipetakan ke SpillSpot. Tidak ada ulasan yang dapat dikaitkan dengan tempat ini." />
            ) : (
              <>
                <View style={styles.ratingSummary}>
                  <Text style={styles.rating}>{formatRating(data.rating)}</Text>
                  <Text style={ui.meta}>{data.total} ulasan</Text>
                </View>
                {data.items.length === 0 ? (
                  <EmptyView title="Belum ada ulasan" message={demo ? 'SpillSpot belum mengembalikan ulasan untuk tempat demo ini.' : 'SpillSpot belum mengembalikan ulasan untuk lokasi ini.'} />
                ) : data.items.map((item, index) => (
                  <View key={`${item.name}-${index}`} style={styles.item}>
                    <View style={styles.reviewHeading}>
                      <Text style={[ui.body, styles.itemTitle, styles.grow]}>{item.name}</Text>
                      <Badge>{formatRating(item.rating)}</Badge>
                    </View>
                    <Text style={[ui.body, styles.itemTitle]}>{item.title}</Text>
                    <Text style={ui.body}>{item.description}</Text>
                  </View>
                ))}
              </>
            )}
            <Provenance>
              <Text style={ui.meta}>{mapped ? `Sumber: SpillSpot · tempat #${data.spillspot_place_id}.${demo ? ' Pemetaan ke lokasi ini hanya untuk demo.' : ''}` : 'Sumber: SpillSpot · tidak ada pemetaan untuk lokasi ini.'}</Text>
              {data.note ? <Text style={ui.meta}>{data.note}</Text> : null}
            </Provenance>
            <Button title="Muat ulang ulasan" variant="secondary" onPress={reload} style={styles.reload} />
          </>
        ) : null}
      </Card>
    </View>
  );
}

function ParkingPanel({ branchId, demo }) {
  const { data, loading, error, reload } = useAsync(
    () => ApiService.getBranchParking(branchId),
    [branchId],
  );

  return (
    <View style={styles.section}>
      <SectionHeader title="Parkir sekitar" />
      <Card style={styles.panel}>
        <View style={styles.panelIntro}>
          <Text style={[ui.meta, styles.provider]}>ParkirKita · radius 3 km dari {demo ? 'lokasi demo' : 'tempat belajar'}</Text>
          <Notice>Kapasitas adalah daya tampung, bukan tempat kosong. Kondisi dari laporan pengguna tidak menjamin ketersediaan.</Notice>
        </View>
        {loading ? <LoadingView message="Memuat parkir ParkirKita..." /> : error ? (
          <ErrorView message="Informasi parkir ParkirKita belum dapat dimuat. Coba lagi sebentar lagi." onRetry={reload} />
        ) : data ? (
          <>
            <View style={styles.parkingSummary}>
              <Text style={ui.meta}>{data.total} lokasi parkir</Text>
              {data.demo_data ? <Badge tone="warn">Data parkir demo</Badge> : null}
            </View>
            {data.items.length === 0 ? (
              <EmptyView title="Tidak ada parkir di sekitar" message="ParkirKita tidak menemukan lokasi dalam radius 3 km." />
            ) : data.items.map((item) => {
              const occupancy = item.occupancy;
              const unknown = !occupancy?.status || occupancy.status === 'unknown' || !occupancy.status_label;
              return (
                <View key={String(item.id)} style={styles.item}>
                  <Text style={[ui.body, styles.itemTitle]}>{item.name}</Text>
                  <Text style={ui.meta}>{formatDistance(item.distance_km)}</Text>
                  <Text style={styles.fee}>{formatFee(item.official_fee)}</Text>
                  <Text style={ui.meta}>Tarif resmi · IDR</Text>
                  <View style={styles.occupancy}>
                    <Text style={[ui.meta, styles.condition]}>
                      {unknown ? 'Kondisi parkir belum diketahui' : `Perkiraan kondisi: ${occupancy.status_label}`}
                    </Text>
                    <Text style={ui.meta}>
                      {item.capacity == null ? 'Daya tampung belum tersedia' : `Daya tampung: ${item.capacity} kendaraan`}
                    </Text>
                  </View>
                  <Text style={ui.meta}>Kendaraan: {formatVehicle(item.vehicle_type)}</Text>
                  <Text style={ui.meta}>Jam operasional: {item.operating_hours || 'Belum tersedia'}</Text>
                </View>
              );
            })}
            <Provenance>
              <Text style={ui.meta}>Sumber: ParkirKita. Kondisi parkir merupakan perkiraan berdasarkan laporan pengguna.</Text>
              {data.note ? <Text style={ui.meta}>{data.note}</Text> : null}
              {data.items.map((item) => (
                <View key={String(item.id)} style={styles.sourceItem}>
                  <Text style={[ui.meta, styles.itemTitle]}>{item.name}</Text>
                  {item.data_source ? <Text style={ui.meta}>Sumber data: {item.data_source}</Text> : null}
                  {item.occupancy?.reports_considered != null ? (
                    <Text style={ui.meta}>{item.occupancy.reports_considered} laporan dipertimbangkan</Text>
                  ) : null}
                </View>
              ))}
            </Provenance>
            <Button title="Muat ulang parkir" variant="secondary" onPress={reload} style={styles.reload} />
          </>
        ) : null}
      </Card>
    </View>
  );
}

function BookingPanel({ branch, navigation }) {
  const { user } = useAuth();
  const isMentor = user?.role === 'mentor';
  const { data: config, loading: configLoading, error: configError, reload: reloadConfig } = useAsync(
    () => (isMentor ? Promise.resolve(null) : ApiService.getPaymentConfig()),
    [isMentor]
  );
  const [scheduledDate, setScheduledDate] = useState(() => defaultBookingDate());
  const [scheduledTime, setScheduledTime] = useState('10:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [activeBooking, setActiveBooking] = useState(null);

  const packages = config?.packages?.length ? config.packages : DEFAULT_PACKAGES;
  const selectedPkg = packages.find((p) => p.duration_minutes === durationMinutes) || packages[1] || packages[0];

  async function handleCreateBooking() {
    const errors = validateBookingForm({
      scheduledDate,
      scheduledTime,
      durationMinutes,
      topic,
      notes,
      todayIso: todayIsoDate(),
    });
    setFieldErrors(errors);
    setSubmitError(null);
    setFeedback(null);
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    try {
      const created = await ApiService.createBooking({
        location_id: branch.id,
        scheduled_date: scheduledDate.trim(),
        scheduled_time: scheduledTime.trim(),
        duration_minutes: durationMinutes,
        topic: topic.trim(),
        notes: notes.trim(),
      });
      setActiveBooking(created);
      const redirectUrl = created.payment?.redirect_url;
      if (redirectUrl) {
        try {
          await openMidtransPayment(redirectUrl);
          setFeedback({
            tone: 'default',
            text: 'Halaman Midtrans dibuka. Setelah bayar, tekan "Cek status pembayaran" untuk memperbarui status.',
          });
        } catch {
          setFeedback({
            tone: 'warn',
            text: 'Booking berhasil dibuat. Tekan "Buka halaman Midtrans" di bawah untuk melanjutkan pembayaran.',
          });
        }
      }
    } catch (err) {
      setSubmitError(err.message || 'Gagal membuat booking konsultasi.');
    } finally {
      setBusy(false);
    }
  }

  async function handleOpenSnap() {
    if (!activeBooking) return;
    setBusy(true);
    setSubmitError(null);
    try {
      const latest = await ApiService.payBooking(activeBooking.id);
      setActiveBooking(latest);
      if (latest.payment?.redirect_url) {
        await openMidtransPayment(latest.payment.redirect_url);
      }
    } catch (err) {
      setSubmitError(err.message || 'Gagal membuka halaman pembayaran Midtrans.');
    } finally {
      setBusy(false);
    }
  }

  async function handleVerify() {
    if (!activeBooking) return;
    setBusy(true);
    setSubmitError(null);
    try {
      const updated = await ApiService.verifyBookingPayment(activeBooking.id);
      setActiveBooking(updated);
      const statusInfo = bookingStatusMeta(updated.status);
      setFeedback({
        tone: updated.status === 'confirmed' ? 'success' : 'default',
        text: `Status terbaru: ${statusInfo.label}.`,
      });
    } catch (err) {
      setSubmitError(err.message || 'Gagal memeriksa status pembayaran.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.section}>
      <SectionHeader
        title="Pesan konsultasi tatap muka"
        subtitle="Pembayaran aman via Midtrans Snap"
        action={isMentor ? 'Booking masuk' : 'Booking saya'}
        onPress={() => navigation.navigate('Bookings')}
      />
      <Card style={styles.panel}>
        {isMentor ? (
          <View style={styles.bookingBody}>
            <Notice>Akun mentor tidak memesan lokasi. Pantau booking siswa di daftar booking masuk.</Notice>
            <Button title="Lihat booking masuk" variant="secondary" onPress={() => navigation.navigate('Bookings')} />
          </View>
        ) : (
          <View style={styles.bookingBody}>
            <View style={styles.reviewHeading}>
              <Badge tone={config?.is_production ? 'success' : 'default'}>
                {config?.is_production ? 'Midtrans Live' : 'Midtrans Sandbox'}
              </Badge>
              {selectedPkg ? <Badge>{formatRupiah(selectedPkg.amount)}</Badge> : null}
            </View>

            {configLoading ? <LoadingView message="Memeriksa layanan pembayaran..." /> : null}
            {configError ? (
              <ErrorView message={configError} onRetry={reloadConfig} />
            ) : null}
            {config && !config.configured ? (
              <Notice tone="warn">
                Pembayaran Midtrans belum dikonfigurasi di server. Hubungi pengelola untuk mengaktifkan transaksi.
              </Notice>
            ) : null}

            {activeBooking ? (
              <View style={styles.bookingCreated}>
                <View style={styles.reviewHeading}>
                  <Badge tone={bookingStatusMeta(activeBooking.status).tone}>
                    {bookingStatusMeta(activeBooking.status).label}
                  </Badge>
                  {activeBooking.payment ? (
                    <Badge tone={paymentStatusMeta(activeBooking.payment.status).tone}>
                      Pembayaran: {paymentStatusMeta(activeBooking.payment.status).label}
                    </Badge>
                  ) : null}
                </View>
                <Text style={[ui.body, styles.itemTitle]}>
                  Booking #{activeBooking.id} · {formatRupiah(activeBooking.amount)}
                </Text>
                <Text style={ui.meta}>
                  {activeBooking.scheduled_date} · {activeBooking.scheduled_time} WIB ({activeBooking.duration_minutes} menit)
                </Text>
                {activeBooking.payment?.order_id ? (
                  <Text selectable style={ui.meta}>Order ID: {activeBooking.payment.order_id}</Text>
                ) : null}
                {feedback ? <Notice tone={feedback.tone}>{feedback.text}</Notice> : null}
                {submitError ? <Notice tone="error">{submitError}</Notice> : null}
                {activeBooking.status !== 'confirmed' && activeBooking.status !== 'cancelled' ? (
                  <Button title="Buka halaman Midtrans" loading={busy} onPress={handleOpenSnap} />
                ) : null}
                {activeBooking.status === 'pending_payment' ? (
                  <Button title="Cek status pembayaran" variant="secondary" loading={busy} onPress={handleVerify} />
                ) : null}
                <Button
                  title="Lihat semua booking saya"
                  variant="secondary"
                  onPress={() => navigation.navigate('Bookings', { highlightBookingId: activeBooking.id })}
                />
              </View>
            ) : (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={[ui.meta, styles.groupLabel]}>Pilih durasi sesi</Text>
                  <View style={ui.chips}>
                    {packages.map((pkg) => (
                      <Chip
                        key={pkg.duration_minutes}
                        label={`${pkg.duration_minutes} mnt · ${formatRupiah(pkg.amount)}`}
                        selected={durationMinutes === pkg.duration_minutes}
                        onPress={() => setDurationMinutes(pkg.duration_minutes)}
                      />
                    ))}
                  </View>
                </View>

                <TextField
                  label="Tanggal konsultasi (YYYY-MM-DD)"
                  value={scheduledDate}
                  onChangeText={setScheduledDate}
                  placeholder="2026-12-25"
                  error={fieldErrors.scheduledDate}
                />

                <View style={styles.fieldGroup}>
                  <Text style={[ui.meta, styles.groupLabel]}>Jam konsultasi (WIB)</Text>
                  <View style={ui.chips}>
                    {QUICK_TIME_SLOTS.map((slot) => (
                      <Chip
                        key={slot}
                        label={slot}
                        selected={scheduledTime === slot}
                        onPress={() => setScheduledTime(slot)}
                      />
                    ))}
                  </View>
                </View>

                <TextField
                  label="Atau ketik jam lain (07:00 - 21:00)"
                  value={scheduledTime}
                  onChangeText={setScheduledTime}
                  placeholder="10:00"
                  error={fieldErrors.scheduledTime}
                />

                <TextField
                  label="Topik konsultasi"
                  value={topic}
                  onChangeText={setTopic}
                  placeholder="Contoh: Review fungsi Python & latihan kuis"
                  maxLength={BOOKING_FIELD_LIMITS.topic}
                  error={fieldErrors.topic}
                />

                <TextField
                  label="Catatan untuk mentor (opsional)"
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Opsional: materi atau pertanyaan khusus"
                  maxLength={BOOKING_FIELD_LIMITS.notes}
                  multiline
                  error={fieldErrors.notes}
                />

                {submitError ? <Notice tone="error">{submitError}</Notice> : null}

                <Button
                  title={`Pesan & Bayar ${selectedPkg ? formatRupiah(selectedPkg.amount) : ''}`}
                  loading={busy}
                  disabled={Boolean(config && !config.configured)}
                  onPress={handleCreateBooking}
                />
              </>
            )}
          </View>
        )}
      </Card>
    </View>
  );
}

export default function BranchDetailScreen({ route, navigation }) {
  const { branchId, branch: listedBranch } = route.params;
  const { data, loading, error, reload } = useAsync(() => ApiService.getBranch(branchId), [branchId]);
  const branch = data || listedBranch;
  const mentor = branch?.data_source === 'mentor';
  const demo = branch?.data_source === 'demo' || Boolean(branch?.demo_data);

  return (
    <Screen>
      <PageHeader
        eyebrow={mentor ? 'MITRA BELAJAR' : demo ? 'LOKASI DEMO' : 'TEMPAT BELAJAR'}
        title={branch?.name || 'Detail tempat belajar'}
        subtitle={branch?.area}
        backLabel="Kembali ke tempat belajar"
        onBack={() => navigation.goBack()}
      />
      <Card style={styles.summary}>
        {branch ? (
          <View style={styles.summaryContent}>
            <Text style={[ui.meta, styles.provider]}>ALAMAT TEMPAT BELAJAR</Text>
            <Text style={ui.body}>{branch.address}</Text>
            {branch.mentor_name ? <Text style={ui.meta}>Diterbitkan oleh mentor: {branch.mentor_name}</Text> : null}
            {branch.description ? <Text style={ui.body}>{branch.description}</Text> : null}
            {mentor ? <Text selectable style={ui.meta}>Koordinat: {branch.latitude}, {branch.longitude}</Text> : null}
          </View>
        ) : null}
        <Notice tone={mentor || demo ? 'warn' : 'default'}>{mentor ? (branch?.booking_available ? 'Lokasi diterbitkan sendiri oleh mentor dan belum diverifikasi. Kamu dapat mendaftar atau memesan sesi konsultasi tatap muka dengan pembayaran Midtrans di bawah.' : 'Lokasi diterbitkan sendiri oleh mentor dan belum diverifikasi. Informasi bukan jaminan layanan.') : demo ? 'Informasi lokasi demo untuk eksplorasi, bukan lokasi konsultasi operasional dan tidak menerima pendaftaran atau pemesanan.' : 'Informasi tempat belajar. Aplikasi ini tidak menyediakan pemesanan.'}</Notice>
        {loading ? <LoadingView message="Memuat detail tempat belajar..." /> : error ? (
          <ErrorView message="Detail tempat belajar belum dapat dimuat. Coba lagi sebentar lagi." onRetry={reload} />
        ) : null}
        {branch?.note ? <Provenance><Text style={ui.meta}>{branch.note}</Text></Provenance> : null}
      </Card>
      {mentor ? <RegistrationPanel key={`registration-${branchId}`} locationId={branchId} /> : null}
      {mentor && branch?.booking_available ? <BookingPanel branch={branch} navigation={navigation} /> : null}
      <ReviewsPanel key={`reviews-${branchId}`} branchId={branchId} demo={demo} mentor={mentor} />
      <ParkingPanel key={`parking-${branchId}`} branchId={branchId} demo={demo} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { padding: 16, marginBottom: 32, gap: 16 },
  summaryContent: { gap: 8 },
  section: { marginBottom: 24 },
  panel: { padding: 16, marginBottom: 0 },
  panelIntro: { alignItems: 'flex-start', gap: 12 },
  provider: { fontWeight: '700' },
  ratingSummary: { marginTop: 24, gap: 4 },
  rating: { fontSize: 28, lineHeight: 34, fontWeight: '800', color: colors.text },
  item: { borderTopWidth: 1, borderColor: colors.border, paddingTop: 16, marginTop: 16, gap: 8 },
  itemTitle: { fontWeight: '700', color: colors.text },
  reviewHeading: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  grow: { flex: 1 },
  parkingSummary: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 24 },
  fee: { fontSize: 20, lineHeight: 28, color: colors.text, fontWeight: '700', marginTop: 4 },
  occupancy: { backgroundColor: colors.bg, borderRadius: 12, padding: 12, gap: 4, marginVertical: 4 },
  condition: { fontWeight: '600', color: colors.text },
  provenance: { borderTopWidth: 1, borderColor: colors.border, marginTop: 16 },
  provenanceToggle: { minHeight: 48, justifyContent: 'center', paddingVertical: 12 },
  provenanceLabel: { color: colors.primary, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  provenanceContent: { gap: 12, paddingBottom: 8 },
  sourceItem: { gap: 4 },
  reload: { marginTop: 16 },
  bookingBody: { gap: 12 },
  bookingCreated: { gap: 12 },
  fieldGroup: { gap: 8, marginBottom: 4 },
  groupLabel: { fontWeight: '600', color: colors.text },
  pressed: { opacity: 0.8 },
});
