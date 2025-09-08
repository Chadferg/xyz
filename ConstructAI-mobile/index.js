import { registerRootComponent } from 'expo';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// Import web setup to fix native module issues
import './web-setup';

function ConstructAIApp() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>ConstructAI Mobile App</Text>
      <Text style={styles.subtitle}>Running in Expo Go Compatible Mode</Text>
      <Text style={styles.description}>
        This is a minimal version of the app that avoids native module conflicts.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

registerRootComponent(ConstructAIApp);
