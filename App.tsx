import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from './src/screens/DashboardScreen';
import CartonesScreen from './src/screens/CartonesScreen';
import CartonDetalleScreen from './src/screens/CartonDetalleScreen';
import SubirPDFScreen from './src/screens/SubirPDFScreen';
import { RootStackParamList } from './src/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();
const PURPLE = '#6C63FF';

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: PURPLE },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '800' },
          contentStyle: { backgroundColor: '#F5F6FA' },
        }}
      >
        <Stack.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ title: '🎱 Bingo Imperial' }}
        />
        <Stack.Screen
          name="Cartones"
          component={CartonesScreen}
          options={{ title: 'Cartones' }}
        />
        <Stack.Screen
          name="CartonDetalle"
          component={CartonDetalleScreen}
          options={{ title: 'Detalle' }}
        />
        <Stack.Screen
          name="SubirPDF"
          component={SubirPDFScreen}
          options={{ title: 'Subir PDF' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
