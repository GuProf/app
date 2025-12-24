import { useEffect } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { View } from 'react-native';

export default function Index() {
  useFocusEffect(() => {
    // Redireciona quando a tela ganha foco
    const timer = setTimeout(() => {
      router.replace('/login');
    }, 100);

    return () => clearTimeout(timer);
  });

  return <View />;
}