import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { LoadingView } from '../components/StateViews';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import { colors } from '../theme';

const navigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: colors.primary, background: colors.bg, card: colors.card, text: colors.text, border: colors.border },
};

// Pengguna belum login -> AuthStack; sudah login -> MainTabs.
export default function RootNavigator() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.bg, padding: 20 }}>
        <LoadingView message="Menyiapkan aplikasi..." />
      </View>
    );
  }

  return <NavigationContainer theme={navigationTheme}>{user ? <MainTabs /> : <AuthStack />}</NavigationContainer>;
}
