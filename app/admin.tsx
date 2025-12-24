import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  SafeAreaView 
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

type CardItem = {
  id: number;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: string;
  disabled?: boolean;
};

export default function AdminDashboard() {
  const cards: CardItem[] = [
    {
      id: 1,
      title: 'Cadastrar Turma',
      description: 'Crie uma nova turma para sua escola',
      icon: 'school-outline',
      color: '#4CAF50',
      route: '/cadastro-turma'
    },
    {
      id: 2,
      title: 'Cadastrar Alunos',
      description: 'Adicione alunos às turmas',
      icon: 'people-outline',
      color: '#2196F3',
      route: '/cadastro-alunos'
    },
    {
      id: 3,
      title: 'Gerenciar Turmas',
      description: 'Veja e edite todas as turmas',
      icon: 'list-outline',
      color: '#FF9800',
      route: '/gerenciar-turmas'
    },
    {
      id: 4,
      title: 'Relatórios',
      description: 'Acompanhe estatísticas e relatórios',
      icon: 'stats-chart-outline',
      color: '#9C27B0',
      route: '/relatorios',
      disabled: true
    },
    {
      id: 5,
      title: 'Configurações',
      description: 'Configure sua conta e escola',
      icon: 'settings-outline',
      color: '#607D8B',
      route: '/configuracoes',
      disabled: true
    },
  ];

  const handleCardPress = (card: CardItem) => {
    if (card.disabled) {
      alert(`${card.title} estará disponível em breve!`);
      return;
    }
    router.push(card.route);
  };

  // Estatísticas mockadas (depois virão do backend)
  const estatisticas = {
    turmas: 2,
    alunos: 24,
    saidasHoje: 8,
    tempoMedioFora: '5 min'
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Olá, Administrador!</Text>
          <Text style={styles.subtitle}>
            Gerencie sua escola de forma fácil e rápida
          </Text>
        </View>

        {/* Estatísticas Rápidas */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Visão Geral</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="school" size={24} color="#4CAF50" />
              <Text style={styles.statNumber}>{estatisticas.turmas}</Text>
              <Text style={styles.statLabel}>Turmas</Text>
            </View>
            
            <View style={styles.statCard}>
              <Ionicons name="people" size={24} color="#2196F3" />
              <Text style={styles.statNumber}>{estatisticas.alunos}</Text>
              <Text style={styles.statLabel}>Alunos</Text>
            </View>
            
            <View style={styles.statCard}>
              <Ionicons name="exit-outline" size={24} color="#FF9800" />
              <Text style={styles.statNumber}>{estatisticas.saidasHoje}</Text>
              <Text style={styles.statLabel}>Saídas Hoje</Text>
            </View>
            
            <View style={styles.statCard}>
              <Ionicons name="time-outline" size={24} color="#9C27B0" />
              <Text style={styles.statNumber}>{estatisticas.tempoMedioFora}</Text>
              <Text style={styles.statLabel}>Tempo Médio</Text>
            </View>
          </View>
        </View>

        {/* Cards de Navegação */}
        <View style={styles.cardsContainer}>
          <Text style={styles.sectionTitle}>Módulos Administrativos</Text>
          <View style={styles.cardsGrid}>
            {cards.map((card) => (
              <TouchableOpacity
                key={card.id}
                style={[
                  styles.card,
                  card.disabled && styles.cardDisabled
                ]}
                onPress={() => handleCardPress(card)}
                activeOpacity={0.7}
              >
                <View style={[styles.cardIcon, { backgroundColor: card.color + '20' }]}>
                  <Ionicons 
                    name={card.icon} 
                    size={32} 
                    color={card.color} 
                  />
                </View>
                
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardDescription}>{card.description}</Text>
                
                {card.disabled && (
                  <View style={styles.disabledBadge}>
                    <Text style={styles.disabledText}>Em breve</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Ações Rápidas */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Ações Rápidas</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/(tabs)')}
            >
              <Ionicons name="home-outline" size={20} color="#3498db" />
              <Text style={styles.actionText}>Painel Principal</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/login')}
            >
              <Ionicons name="log-out-outline" size={20} color="#e74c3c" />
              <Text style={styles.actionText}>Sair</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    paddingTop: 30,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  statsContainer: {
    padding: 20,
    backgroundColor: 'white',
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#7f8c8d',
    textAlign: 'center',
  },
  cardsContainer: {
    padding: 20,
    marginTop: 10,
  },
  cardsGrid: {
    gap: 15,
  },
  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardDisabled: {
    opacity: 0.7,
  },
  cardIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
  },
  cardDescription: {
    fontSize: 14,
    color: '#7f8c8d',
    lineHeight: 20,
  },
  disabledBadge: {
    position: 'absolute',
    top: 15,
    right: 15,
    backgroundColor: '#f39c12',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  disabledText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  quickActions: {
    padding: 20,
    backgroundColor: 'white',
    marginTop: 10,
    marginBottom: 30,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    padding: 15,
    minWidth: 120,
  },
  actionText: {
    marginTop: 8,
    color: '#2c3e50',
    fontSize: 14,
    fontWeight: '500',
  },
});