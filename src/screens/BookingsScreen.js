import { useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Button from '../components/Button';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { Badge, Notice, PageHeader, SectionHeader, ui } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import ApiService from '../services/ApiService';
import useAsync from '../hooks/useAsync';
import useFocusReload from '../hooks/useFocusReload';
import { formatDate, formatRupiah } from '../utils/format';
import {
  bookingStatusMeta,
  openMidtransPayment,
  paymentStatusMeta,
} from '../utils/payments';
import { colors } from '../theme';

function BookingCard({
  booking,
  isMentor,
  busyId,
  onPay,
  onVerify,
  onCancel,
}) {
  const busy = busyId === booking.id;
  const statusInfo = bookingStatusMeta(booking.status);
  const payment = booking.payment;
  const paymentInfo = payment ? paymentStatusMeta(payment.status) : null;
  const canPay = !isMentor && (booking.status === 'pending_payment' || booking.status === 'expired');
  const canVerify = booking.status === 'pending_payment' && Boolean(payment);
  const canCancel = !isMentor && booking.status === 'pending_payment';

  return (
    <Card style={styles.card}>
      <View style={styles.badges}>
        <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
        {paymentInfo ? <Badge tone={paymentInfo.tone}>Pembayaran: {paymentInfo.label}</Badge> : null}
        {payment && !payment.is_production ? <Badge>Sandbox</Badge> : null}
      </View>

      <Text style={[ui.section, styles.title]}>{booking.location_name}</Text>
      <Text style={ui.meta}>{booking.location_address}</Text>

      <View style={styles.details}>
        <Text style={ui.body}>
          {isMentor ? `Siswa: ${booking.student_name}` : `Mentor: ${booking.mentor_name}`}
        </Text>
        <Text style={ui.body}>
          Jadwal: {booking.scheduled_date} · {booking.scheduled_time} WIB ({booking.duration_minutes} menit)
        </Text>
        <Text style={ui.body}>Topik: {booking.topic}</Text>
        {booking.notes ? <Text style={ui.meta}>Catatan: {booking.notes}</Text> : null}
        <Text style={styles.amount}>{formatRupiah(booking.amount)}</Text>
      </View>

      {payment ? (
        <View style={styles.paymentMeta}>
          <Text selectable style={ui.meta}>Order ID: {payment.order_id}</Text>
          {payment.payment_type ? (
            <Text style={ui.meta}>Metode: {payment.payment_type}</Text>
          ) : null}
          {booking.paid_at ? (
            <Text style={ui.meta}>Dibayar pada {formatDate(booking.paid_at)}</Text>
          ) : null}
        </View>
      ) : null}

      <View style={styles.actions}>
        {canPay ? (
          <Button
            title={booking.status === 'expired' ? 'Buat ulang pembayaran Midtrans' : 'Bayar via Midtrans'}
            loading={busy}
            disabled={busyId !== null}
            onPress={() => onPay(booking)}
          />
        ) : null}
        {canVerify ? (
          <Button
            title="Cek status pembayaran"
            variant="secondary"
            loading={busy}
            disabled={busyId !== null}
            onPress={() => onVerify(booking)}
          />
        ) : null}
        {canCancel ? (
          <Button
            title="Batalkan booking"
            variant="secondary"
            disabled={busyId !== null}
            onPress={() => onCancel(booking)}
          />
        ) : null}
      </View>
    </Card>
  );
}

export default function BookingsScreen({ navigation, route }) {
  const { user } = useAuth();
  const isMentor = user?.role === 'mentor';
  const highlightBookingId = route?.params?.highlightBookingId;
  const { data, loading, error, reload } = useAsync(
    () => (isMentor ? ApiService.getMentorBookings() : ApiService.getBookings()),
    [isMentor]
  );
  useFocusReload(reload);

  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const items = data?.items || [];

  async function handlePay(booking) {
    setBusyId(booking.id);
    setFeedback(null);
    try {
      const updated = await ApiService.payBooking(booking.id);
      const url = updated.payment?.redirect_url;
      if (url) {
        await openMidtransPayment(url);
        setFeedback({
          tone: 'default',
          text: 'Halaman pembayaran Midtrans dibuka. Setelah menyelesaikan transaksi, tekan "Cek status pembayaran".',
        });
      }
      await reload();
    } catch (err) {
      setFeedback({ tone: 'error', text: err.message || 'Gagal membuka pembayaran Midtrans.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleVerify(booking) {
    setBusyId(booking.id);
    setFeedback(null);
    try {
      const updated = await ApiService.verifyBookingPayment(booking.id);
      const statusInfo = bookingStatusMeta(updated.status);
      setFeedback({
        tone: updated.status === 'confirmed' ? 'success' : 'default',
        text: `Status booking #${updated.id}: ${statusInfo.label}.`,
      });
      await reload();
    } catch (err) {
      setFeedback({ tone: 'error', text: err.message || 'Gagal memeriksa status pembayaran.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(booking) {
    setBusyId(booking.id);
    setFeedback(null);
    try {
      const updated = await ApiService.cancelBooking(booking.id);
      setFeedback({
        tone: 'default',
        text: `Booking #${updated.id} berhasil dibatalkan.`,
      });
      await reload();
    } catch (err) {
      setFeedback({ tone: 'error', text: err.message || 'Booking tidak dapat dibatalkan.' });
      await reload();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={loading && Boolean(data)}
          onRefresh={reload}
          tintColor={colors.primary}
        />
      }
    >
      <PageHeader
        eyebrow={isMentor ? 'BOOKING MENTOR' : 'PEMESANAN KONSULTASI'}
        title={isMentor ? 'Booking masuk' : 'Booking saya'}
        subtitle={
          isMentor
            ? 'Daftar sesi konsultasi siswa di lokasi yang kamu terbitkan.'
            : 'Pantau jadwal konsultasi dan status pembayaran Midtrans kamu.'
        }
        backLabel="Kembali ke tempat belajar"
        onBack={() => navigation.goBack()}
      />

      {highlightBookingId && !feedback ? (
        <Notice tone="default">
          Booking #{highlightBookingId} dibuat. Selesaikan pembayaran di halaman Midtrans lalu tekan "Cek status pembayaran".
        </Notice>
      ) : null}

      {feedback ? <Notice tone={feedback.tone}>{feedback.text}</Notice> : null}

      <SectionHeader
        title={isMentor ? 'Daftar booking siswa' : 'Riwayat booking'}
        subtitle={`${items.length} booking`}
        action="Muat ulang"
        onPress={reload}
      />

      {loading && !data ? (
        <LoadingView message="Memuat daftar booking..." />
      ) : error ? (
        <ErrorView message={error} onRetry={reload} />
      ) : items.length === 0 ? (
        <EmptyView
          title={isMentor ? 'Belum ada booking masuk' : 'Belum ada booking konsultasi'}
          message={
            isMentor
              ? 'Pastikan lokasimu sudah diterbitkan agar siswa dapat memesan konsultasi.'
              : 'Pilih lokasi mitra mentor di direktori tempat belajar untuk membuat jadwal konsultasi.'
          }
        />
      ) : (
        items.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            isMentor={isMentor}
            busyId={busyId}
            onPay={handlePay}
            onVerify={handleVerify}
            onCancel={handleCancel}
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, marginBottom: 16, gap: 12 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  title: { fontWeight: '700' },
  details: { gap: 4 },
  amount: { fontSize: 18, lineHeight: 24, fontWeight: '700', color: colors.text, marginTop: 4 },
  paymentMeta: {
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingTop: 10,
    gap: 4,
  },
  actions: { gap: 10, marginTop: 4 },
});
