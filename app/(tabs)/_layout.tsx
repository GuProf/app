import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import { router } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: true }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Turma',
          headerTitle: 'Controle de Saída - Turma',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
          headerRight: () => (
  <TouchableOpacity onPress={() => router.replace('/login')} style={{ marginRight: 15 }}>
    <Ionicons name="log-out" size={24} color="#666" />
  </TouchableOpacity>
)
        }}
        
      />
      <Tabs.Screen
        name="fila"
        options={{
          title: 'Fila',
          headerTitle: 'Fila de Espera',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="list" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}