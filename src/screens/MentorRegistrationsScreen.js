import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import Chip from '../components/Chip';
import RegistrationCard from '../components/RegistrationCard';
import { Notice, PageHeader, ui } from '../components/UI';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import ApiService from '../services/ApiService';
import useAsync from '../hooks/useAsync';
import useFocusReload from '../hooks/useFocusReload';
import { confirmAction } from '../utils/confirm';
import { MENTOR_REGISTRATION_FILTERS } from '../utils/registration';
import { colors } from '../theme';

export default function MentorRegistrationsScreen() {
  const [filter, setFilter] = useState('menunggu');
  const list = useAsync(() => ApiService.getMentorRegistrations(filter), [filter]);
  useFocusReload(list.reload);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const decide = async (registration, action) => {
    if (busyId !== null) return;
    setBusyId(registration.id);
    setError(null);
    setMessage(null);
    try {
      if (action === 'accept') await ApiService.acceptRegistration(registration.id);
      else await ApiService.rejectRegistration(registration.id);
      setMessage(action === 'accept' ? `${registration.student_name} diterima.` : `Pendaftaran ${registration.student_name} ditolak.`);
      await list.reload();
    } catch (e) {
      setError(e.message);
      await list.reload();
    } finally {
      setBusyId(null);
    }
  };

  const items = list.data?.items || [];
  return (
    <Screen refreshControl={<RefreshControl refreshing={list.loading && Boolean(list.data)} onRefresh={list.reload} tintColor={colors.primary} />}>
      <PageHeader eyebrow="RUANG MENTOR" title="Pendaftar" subtitle="Siswa yang mendaftar di lokasi milikmu. Terima atau tolak setiap pendaftaran." />
      <View style={[ui.chips, styles.filters]}>
        {MENTOR_REGISTRATION_FILTERS.map((option) => (
          <Chip key={String(option.key)} label={option.label} selected={filter === option.key} onPress={() => { setFilter(option.key); setMessage(null); setError(null); }} />
        ))}
      </View>
      {message ? <Notice tone="success">{message}</Notice> : null}
      {error ? <Notice tone="error">{error}</Notice> : null}
      {list.loading && !list.data ? <LoadingView message="Memuat pendaftar..." /> : list.error ? (
        <ErrorView message={list.error} onRetry={list.reload} />
      ) : !items.length ? (
        <EmptyView title="Tidak ada pendaftar" message={filter === 'menunggu' ? 'Belum ada pendaftaran yang menunggu keputusanmu.' : 'Tidak ada pendaftaran dengan status ini.'} />
      ) : items.map((registration) => (
        <RegistrationCard key={registration.id} registration={registration} perspective="mentor">
          {registration.status === 'menunggu' ? (
            <View style={ui.stack}>
              <Button
                title="Terima"
                loading={busyId === registration.id}
                disabled={busyId !== null && busyId !== registration.id}
                onPress={() => decide(registration, 'accept')}
              />
              <Button
                title="Tolak"
                variant="secondary"
                disabled={busyId !== null}
                onPress={() => confirmAction({
                  title: 'Tolak pendaftaran?',
                  message: `Pendaftaran ${registration.student_name} akan ditolak.`,
                  confirmLabel: 'Tolak',
                  onConfirm: () => decide(registration, 'reject'),
                })}
              />
            </View>
          ) : null}
        </RegistrationCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { marginBottom: 16 },
});
