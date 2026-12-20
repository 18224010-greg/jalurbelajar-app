import { useState } from 'react';
import { RefreshControl } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import RegistrationCard from '../components/RegistrationCard';
import { Notice, PageHeader } from '../components/UI';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import ApiService from '../services/ApiService';
import useAsync from '../hooks/useAsync';
import useFocusReload from '../hooks/useFocusReload';
import { confirmAction } from '../utils/confirm';
import { isActiveRegistration } from '../utils/registration';
import { colors } from '../theme';

export default function MyRegistrationsScreen({ navigation }) {
  const list = useAsync(() => ApiService.getMyRegistrations(), []);
  useFocusReload(list.reload);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const cancel = async (registration) => {
    if (busyId !== null) return;
    setBusyId(registration.id);
    setError(null);
    try {
      await ApiService.cancelRegistration(registration.id);
      await list.reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const items = list.data?.items || [];
  return (
    <Screen refreshControl={<RefreshControl refreshing={list.loading && Boolean(list.data)} onRefresh={list.reload} tintColor={colors.primary} />}>
      <PageHeader
        eyebrow="SISWA"
        title="Pendaftaranku"
        subtitle="Pantau status pendaftaranmu di tempat belajar mentor."
        backLabel="Kembali ke tempat belajar"
        onBack={() => navigation.goBack()}
      />
      {error ? <Notice tone="error">{error}</Notice> : null}
      {list.loading && !list.data ? <LoadingView message="Memuat pendaftaranmu..." /> : list.error ? (
        <ErrorView message={list.error} onRetry={list.reload} />
      ) : !items.length ? (
        <EmptyView title="Belum ada pendaftaran" message="Buka tempat belajar milik mentor lalu pilih Daftar di tempat ini." />
      ) : items.map((registration) => (
        <RegistrationCard
          key={registration.id}
          registration={registration}
          perspective="student"
          onPress={() => navigation.navigate('BranchDetail', { branchId: registration.location_id })}
        >
          {registration.status === 'diterima' ? <Notice tone="success">Mentor menerima pendaftaranmu. Pembayaran belum tersedia di aplikasi ini.</Notice> : null}
          {isActiveRegistration(registration) ? (
            <Button
              title="Batalkan pendaftaran"
              variant="secondary"
              loading={busyId === registration.id}
              disabled={busyId !== null && busyId !== registration.id}
              onPress={() => confirmAction({
                title: 'Batalkan pendaftaran?',
                message: `Pendaftaranmu di “${registration.location_name}” akan dibatalkan.`,
                confirmLabel: 'Batalkan pendaftaran',
                onConfirm: () => cancel(registration),
              })}
            />
          ) : null}
        </RegistrationCard>
      ))}
    </Screen>
  );
}
