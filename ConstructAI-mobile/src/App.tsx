import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { supabase } from './services/supabase';
import { storeData, getData, storeSecureData, getSecureData } from './services/storage';

function ConstructAIApp() {
  const [data, setData] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const value = await getData('testKey');
      setData(value);
    };
    fetchData();
  }, []);

  const handleStoreData = async () => {
    await storeData('testKey', 'Hello, Expo Go!');
    const value = await getData('testKey');
    setData(value);
  };

  const handleStoreSecureData = async () => {
    await storeSecureData('secureKey', 'This is a secure value');
    const value = await getSecureData('secureKey');
    setData(value);
  };

  return (
    <View>
      <Text>ConstructAI Mobile App</Text>
      {data && <Text>Stored data: {data}</Text>}
      <Text onPress={handleStoreData}>Store Data</Text>
      <Text onPress={handleStoreSecureData}>Store Secure Data</Text>
    </View>
  );
}

export default ConstructAIApp;
