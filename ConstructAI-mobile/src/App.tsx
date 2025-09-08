import React, { useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import store from './store';
import { initDatabase } from './services/database';
import { loadIncidentsFromDB, loadHazardsFromDB } from './store/slices/safetySlice';
import SafetyDashboard from './screens/safety/SafetyDashboardScreen';
import IncidentReportScreen from './screens/safety/IncidentReportScreen';
import IncidentDetailScreen from './screens/safety/IncidentDetailScreen';
import HazardReportScreen from './screens/safety/HazardReportScreen';
import SafetySettingsScreen from './screens/settings/SafetySettingsScreen';
import AIDocumentTools from './components/AIDocumentTools';

const Stack = createStackNavigator();

function AppContent() {
  const dispatch = useDispatch();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize database
        await initDatabase();

        // Load data from database
        dispatch(loadIncidentsFromDB());
        dispatch(loadHazardsFromDB());
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initializeApp();
  }, [dispatch]);

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="SafetyDashboard"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen
          name="SafetyDashboard"
          component={SafetyDashboard}
          options={{ title: 'ConstructAI Safety' }}
        />
        <Stack.Screen
          name="IncidentReport"
          component={IncidentReportScreen}
          options={{ title: 'Report Incident' }}
        />
        <Stack.Screen
          name="IncidentDetail"
          component={IncidentDetailScreen}
          options={{ title: 'Incident Details' }}
        />
        <Stack.Screen
          name="HazardReport"
          component={HazardReportScreen}
          options={{ title: 'Report Hazard' }}
        />
        <Stack.Screen
          name="SafetySettings"
          component={SafetySettingsScreen}
          options={{ title: 'Settings' }}
        />
        <Stack.Screen
          name="AIDocumentTools"
          component={AIDocumentTools}
          options={{ title: 'AI Document Tools' }}
        />
      </Stack.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}
