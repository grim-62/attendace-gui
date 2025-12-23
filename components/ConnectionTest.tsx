// components/ConnectionTest.tsx
// Add this to your login screen to test the connection

import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { testConnection } from '../services/api';

export function ConnectionTest() {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<string>('');

  const handleTest = async () => {
    setTesting(true);
    setResult('Testing...');
    
    try {
      const response = await testConnection();
      setResult(`✅ Connected! Server time: ${response.message}`);

      Alert.alert('Success', 'API connection is working! '+ response.data.user);
    } catch (error: any) {
      setResult(`❌ Failed: ${error.message}`);
      Alert.alert('Connection Error', error.message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.button} 
        onPress={handleTest}
        disabled={testing}
      >
        <Text style={styles.buttonText}>
          {testing ? 'Testing...' : 'Test API Connection'}
        </Text>
      </TouchableOpacity>
      {result ? <Text style={styles.result}>{result}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  button: {
    backgroundColor: '#10b981',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  result: {
    marginTop: 12,
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
});