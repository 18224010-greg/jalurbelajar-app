import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BranchesScreen from '../screens/BranchesScreen';
import BranchDetailScreen from '../screens/BranchDetailScreen';
import MyRegistrationsScreen from '../screens/MyRegistrationsScreen';

const Stack = createNativeStackNavigator();

export default function ConsultationStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Branches" component={BranchesScreen} />
      <Stack.Screen name="BranchDetail" component={BranchDetailScreen} />
      <Stack.Screen name="MyRegistrations" component={MyRegistrationsScreen} />
    </Stack.Navigator>
  );
}
