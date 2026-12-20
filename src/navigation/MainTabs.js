import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeScreen from '../screens/HomeScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MentorLocationsScreen from '../screens/MentorLocationsScreen';
import MentorRegistrationsScreen from '../screens/MentorRegistrationsScreen';
import { useAuth } from '../context/AuthContext';
import LearnStack from './LearnStack';
import ConsultationStack from './ConsultationStack';
import Icon from '../components/Icon';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();
const tabIcon = (name) => ({ color }) => <Icon name={name} color={color} size={23} />;
export default function MainTabs() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const mentor = user?.role === 'mentor';
  return (
    <Tab.Navigator screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.muted,
      tabBarHideOnKeyboard: true,
      tabBarLabelPosition: 'below-icon',
      tabBarLabelStyle: { fontSize: 11, lineHeight: 16, fontWeight: '600', marginTop: 4 },
      tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, height: 72 + insets.bottom, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 8), elevation: 0, shadowOpacity: 0 },
      tabBarItemStyle: { minHeight: 48 },
    }}>
      <Tab.Screen name="Beranda" component={mentor ? MentorLocationsScreen : HomeScreen} options={{ tabBarIcon: tabIcon('house') }} />
      {mentor ? <Tab.Screen name="Pendaftar" component={MentorRegistrationsScreen} options={{ tabBarIcon: tabIcon('users') }} /> : null}
      {!mentor ? <Tab.Screen name="Belajar" component={LearnStack} options={{ tabBarIcon: tabIcon('book-open') }} /> : null}
      <Tab.Screen name="Konsultasi" component={ConsultationStack} options={{ title: 'Tempat belajar', tabBarIcon: tabIcon('messages-square') }} />
      {!mentor ? <Tab.Screen name="Progres" component={ProgressScreen} options={{ tabBarIcon: tabIcon('chart-no-axes-column') }} /> : null}
      <Tab.Screen name="Profil" component={ProfileScreen} options={{ tabBarIcon: tabIcon('user-round') }} />
    </Tab.Navigator>
  );
}
