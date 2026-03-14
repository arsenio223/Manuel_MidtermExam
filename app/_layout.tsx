import { initializeData } from '@/utils/storage';
import { Stack } from 'expo-router';
import { useEffect } from 'react';

export default function RootLayout() {
  useEffect(() => {
    initializeData();
  }, []);

  return (
    <Stack>
      <Stack.Screen 
        name="(tabs)" 
        options={{ 
          headerShown: false,
          title: 'CD Borrowing System'
        }} 
      />
    </Stack>
  );
}