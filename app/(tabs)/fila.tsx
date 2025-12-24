import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { alunosAPI, filaAPI } from '@/services/api';

interface AlunoFila {
  id: number;
  aluno_id: number;
  ordem: number;
  nome: string;
  motivo: string;
  horario_saida: string | null;
  horario_retorno: string | null;
  tempo_fora: number;
  status: 'na_fila' | 'liberado' | 'retornado';
}

export default function FilaScreen() {
  const [fila, setFila] = useState<AlunoFila[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Carregar fila da API REAL
const carregarFila = async () => {
  try {
    setCarregando(true);
    const dados = await filaAPI.listar(1); // ID da turma 1
    setFila(dados);
  } catch (error) {
    Alert.alert('Erro', 'Falha ao carregar fila de espera');
    // Fallback para dados mockados
    const dadosMock: AlunoFila[] = [];
    setFila(dadosMock);
  } finally {
    setCarregando(false);
  }
};

 // Recarregar automaticamente
useEffect(() => {
  carregarFila();
  const interval = setInterval(carregarFila, 3000); // Atualiza a cada 3 segundos
  return () => clearInterval(interval);
}, []);

  // Liberar aluno (registrar saída)
const handleLiberar = async (item: AlunoFila) => {
  try {
    await alunosAPI.liberar(item.id); // CHAMADA REAL
    Alert.alert('Sucesso', `${item.nome} liberado para saída`);
    carregarFila(); // Recarregar para ver atualização
  } catch (error) {
    Alert.alert('Erro', 'Falha ao liberar aluno');
  }
};

  // Registrar retorno do aluno
  const handleRetornar = async (item: AlunoFila) => {
    try {
      // TODO: Descomente quando backend estiver pronto
      // await alunosAPI.retornar(item.id);
      
      console.log(`Aluno ${item.nome} retornou`);
      Alert.alert('Sucesso', `${item.nome} retornou à sala`);
      
      // Calcular tempo fora (simulação)
      const tempoFora = Math.floor(Math.random() * 20) + 1; // 1-20 minutos
      
      // Atualizar localmente e remover da fila
      setFila(prev => prev.filter(aluno => aluno.id !== item.id));
      
      // Aqui você atualizaria as estatísticas do aluno no estado global
    } catch (error) {
      Alert.alert('Erro', 'Falha ao registrar retorno');
      console.error('Erro ao registrar retorno:', error);
    }
  };

  // Remover aluno da fila (sem registrar saída)
  const handleRemover = async (item: AlunoFila) => {
    try {
      Alert.alert(
        'Remover da Fila',
        `Remover ${item.nome} da fila de espera?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Remover', 
            style: 'destructive',
            onPress: async () => {
              // TODO: Descomente quando backend estiver pronto
              // await alunosAPI.removerFila(item.id);
              
              console.log(`Aluno ${item.nome} removido da fila`);
              setFila(prev => prev.filter(aluno => aluno.id !== item.id));
            }
          },
        ]
      );
    } catch (error) {
      Alert.alert('Erro', 'Falha ao remover aluno da fila');
      console.error('Erro ao remover da fila:', error);
    }
  };

  // Calcular tempo decorrido em minutos
  const calcularTempoDecorrido = (horarioSaida: string | null) => {
    if (!horarioSaida) return 0;
    
    const saida = new Date(horarioSaida);
    const agora = new Date();
    const diffMs = agora.getTime() - saida.getTime();
    return Math.floor(diffMs / (1000 * 60)); // Converter para minutos
  };

  // Formatar tempo para exibição
  const formatarTempo = (minutos: number) => {
    if (minutos < 60) {
      return `${minutos} min`;
    } else {
      const horas = Math.floor(minutos / 60);
      const mins = minutos % 60;
      return `${horas}h ${mins}m`;
    }
  };

  if (carregando) {
    return (
      <View style={styles.container}>
        <Text style={styles.carregando}>Carregando fila de espera...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fila de Espera</Text>
      <Text style={styles.subtitle}>
        {fila.length} aluno(s) na fila
      </Text>
      
      {fila.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Nenhum aluno na fila</Text>
          <Text style={styles.emptySubtext}>
            Toque nos alunos na aba "Turma" para adicionar à fila
          </Text>
        </View>
      ) : (
        <FlatList
          data={fila}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={[
              styles.card,
              item.status === 'liberado' && styles.cardLiberado
            ]}>
              <View style={styles.cardHeader}>
                <Text style={styles.ordem}>#{item.ordem}</Text>
                <Text style={[
                  styles.status,
                  item.status === 'liberado' ? styles.statusLiberado : styles.statusNaFila
                ]}>
                  {item.status === 'na_fila' ? 'Na Fila' : 
                   item.status === 'liberado' ? 'Fora da Sala' : 'Retornado'}
                </Text>
              </View>
              
              <Text style={styles.nome}>{item.nome}</Text>
              <Text style={styles.motivo}>Motivo: {item.motivo}</Text>
              
              {item.status === 'liberado' && item.horario_saida && (
                <Text style={styles.tempo}>
                  Tempo fora: {formatarTempo(calcularTempoDecorrido(item.horario_saida))}
                </Text>
              )}
              
              <View style={styles.buttons}>
                {item.status === 'na_fila' ? (
                  <>
                    <TouchableOpacity 
                      style={[styles.button, styles.liberarButton]}
                      onPress={() => handleLiberar(item)}
                    >
                      <Text style={styles.buttonText}>LIBERAR</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={[styles.button, styles.removerButton]}
                      onPress={() => handleRemover(item)}
                    >
                      <Text style={styles.buttonText}>REMOVER</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <TouchableOpacity 
                    style={[styles.button, styles.retornarButton]}
                    onPress={() => handleRetornar(item)}
                  >
                    <Text style={styles.buttonText}>RETORNAR</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
          style={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  subtitle: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
  },
  carregando: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#666',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 10,
  },
  emptySubtext: {
    textAlign: 'center',
    color: '#999',
    paddingHorizontal: 40,
  },
  list: {
    flex: 1,
  },
  card: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3',
  },
  cardLiberado: {
    borderLeftColor: '#ff9800',
    backgroundColor: '#fff3e0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  ordem: {
    fontWeight: 'bold',
    color: '#2196f3',
    fontSize: 14,
  },
  status: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusNaFila: {
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
  },
  statusLiberado: {
    backgroundColor: '#fff3e0',
    color: '#f57c00',
  },
  nome: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  motivo: {
    color: '#666',
    marginBottom: 5,
  },
  tempo: {
    color: '#f57c00',
    fontWeight: '600',
    marginBottom: 10,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  liberarButton: {
    backgroundColor: '#4caf50',
  },
  retornarButton: {
    backgroundColor: '#2196f3',
  },
  removerButton: {
    backgroundColor: '#ff9800',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
});