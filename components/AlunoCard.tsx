import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface Aluno {
  id: number;
  numero_chamada: number;
  nome: string;
  status: string;
  saidas_hoje: number;
  tempo_total_fora: number;
}

interface AlunoCardProps {
  aluno: Aluno;
  onPress: (aluno: Aluno) => void;
}

export default function AlunoCard({ aluno, onPress }: AlunoCardProps) {
  const getCardColor = () => {
    return aluno.status === 'Em Sala' ? '#4CAF50' : '#F44336';
  };

  return (
    <TouchableOpacity 
      style={[styles.card, { borderLeftColor: getCardColor() }]}
      onPress={() => onPress(aluno)}
    >
      <View style={styles.header}>
        <Text style={styles.numero}>#{aluno.numero_chamada || aluno.id}</Text>
        <Text style={[styles.status, { color: getCardColor() }]}>
          {aluno.status}
        </Text>
      </View>
      
      <Text style={styles.nome}>{aluno.nome}</Text>
      
      <View style={styles.footer}>
        <Text style={styles.info}>Saídas hoje: {aluno.saidas_hoje}</Text>
         <Text style={styles.info}>Tempo total: {aluno.tempo_total_fora}min</Text>
      </View>

    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  numero: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  status: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  nome: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  info: {
    fontSize: 12,
    color: '#666',
  },
});