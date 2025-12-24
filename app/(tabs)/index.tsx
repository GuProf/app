import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Alert, Modal, TextInput, TouchableOpacity } from 'react-native';
import AlunoCard from '@/components/AlunoCard';
import { alunosAPI } from '@/services/api';

interface Aluno {
  id: number;
  numero_chamada: number;
  nome: string;
  status: string;
  saidas_hoje: number;
  tempo_total_fora: number;
}

// Lista de motivos pré-definidos
const MOTIVOS_PREDEFINIDOS = [
  'Banheiro',
  'Água', 
  'Coordenação/Direção',
  'Enfermaria',
  'Outros'
];

export default function TurmaScreen() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [alunoSelecionado, setAlunoSelecionado] = useState<Aluno | null>(null);
  const [motivoPersonalizado, setMotivoPersonalizado] = useState('');
  const [mostrarCampoPersonalizado, setMostrarCampoPersonalizado] = useState(false);

   // Carregar alunos da API REAL
  const carregarAlunos = async () => {
  try {
    setCarregando(true);
    console.log('🔄 Iniciando carregamento de alunos...');
    
    const dados = await alunosAPI.listar(1);
    console.log('✅ Dados recebidos do backend:', dados);
    console.log('📊 Tipo dos dados:', typeof dados);
    console.log('🔢 Quantidade de alunos:', dados.length);
    
    // Verifique a estrutura dos dados
    if (dados.length > 0) {
      console.log('📝 Estrutura do primeiro aluno:', {
        id: dados[0].id,
        numero_chamada: dados[0].numero_chamada,
        nome: dados[0].nome,
        status: dados[0].status
      });
    }
    
    setAlunos(dados);
    
  } catch (error) {
    console.error('❌ Erro ao carregar alunos:', error);
    Alert.alert('Erro', 'Falha ao carregar alunos');
  } finally {
    setCarregando(false);
  }
};

  useEffect(() => {
    carregarAlunos();
  }, []);

  // Abrir modal de motivos
  const handleAlunoPress = (aluno: Aluno) => {
    setAlunoSelecionado(aluno);
    setMotivoPersonalizado('');
    setMostrarCampoPersonalizado(false);
    setModalVisivel(true);
  };

  // Fechar modal
  const fecharModal = () => {
    setModalVisivel(false);
    setAlunoSelecionado(null);
    setMotivoPersonalizado('');
    setMostrarCampoPersonalizado(false);
  };

  // Selecionar motivo
  const selecionarMotivo = (motivo: string) => {
    if (motivo === 'Outros') {
      setMostrarCampoPersonalizado(true);
      return;
    }
    
    if (alunoSelecionado) {
      adicionarNaFila(alunoSelecionado.id, motivo);
      fecharModal();
    }
  };

  // Confirmar motivo personalizado
  const confirmarMotivoPersonalizado = () => {
    if (alunoSelecionado && motivoPersonalizado.trim()) {
      adicionarNaFila(alunoSelecionado.id, motivoPersonalizado.trim());
      fecharModal();
    } else {
      Alert.alert('Atenção', 'Digite um motivo');
    }
  };

  // Adicionar à fila - CHAMADA REAL
const adicionarNaFila = async (alunoId: number, motivo: string) => {
  try {
    await alunosAPI.adicionarFila(alunoId, motivo); // CHAMADA REAL
    console.log(`Aluno ${alunoId} adicionado à fila. Motivo: ${motivo}`);
    Alert.alert('Sucesso', 'Aluno adicionado à fila de espera');
    
    // Recarregar alunos para atualizar contador
    carregarAlunos();
  } catch (error) {
    Alert.alert('Erro', 'Falha ao adicionar aluno à fila');
    console.error('Erro ao adicionar na fila:', error);
  }
};

  if (carregando) {
    return (
      <View style={styles.container}>
        <Text style={styles.carregando}>Carregando alunos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Turma 1A</Text>
      <Text style={styles.subtitle}>Toque no aluno para adicionar à fila</Text>
      
      <FlatList
        data={alunos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <AlunoCard aluno={item} onPress={handleAlunoPress} />
        )}
        style={styles.list}
        showsVerticalScrollIndicator={false}
      />

      {/* Modal de Seleção de Motivo */}
      <Modal
        visible={modalVisivel}
        animationType="slide"
        transparent={true}
        onRequestClose={fecharModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Selecione o motivo da saída
            </Text>
            <Text style={styles.modalSubtitle}>
              {alunoSelecionado?.nome}
            </Text>

            {/* Lista de motivos pré-definidos */}
            {!mostrarCampoPersonalizado && MOTIVOS_PREDEFINIDOS.map((motivo, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.motivoButton,
                  motivo === 'Outros' && styles.motivoOutrosButton
                ]}
                onPress={() => selecionarMotivo(motivo)}
              >
                <Text style={styles.motivoText}>{motivo}</Text>
              </TouchableOpacity>
            ))}

            {/* Campo para motivo personalizado */}
            {mostrarCampoPersonalizado && (
              <View style={styles.personalizadoContainer}>
                <Text style={styles.personalizadoLabel}>Digite o motivo:</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Descreva o motivo da saída..."
                  value={motivoPersonalizado}
                  onChangeText={setMotivoPersonalizado}
                  multiline
                  numberOfLines={3}
                  autoFocus
                />
                <View style={styles.botoesContainer}>
                  <TouchableOpacity
                    style={[
                      styles.confirmarButton,
                      !motivoPersonalizado.trim() && styles.confirmarButtonDisabled
                    ]}
                    onPress={confirmarMotivoPersonalizado}
                    disabled={!motivoPersonalizado.trim()}
                  >
                    <Text style={styles.confirmarButtonText}>Confirmar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.voltarButton}
                    onPress={() => setMostrarCampoPersonalizado(false)}
                  >
                    <Text style={styles.voltarButtonText}>Voltar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {!mostrarCampoPersonalizado && (
              <TouchableOpacity style={styles.cancelarButton} onPress={fecharModal}>
                <Text style={styles.cancelarButtonText}>Cancelar</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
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
  list: {
    flex: 1,
  },
  carregando: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#666',
  },
  // Estilos do Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: '#333',
  },
  modalSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
    fontWeight: '600',
  },
  motivoButton: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  motivoOutrosButton: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196f3',
  },
  motivoText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#333',
  },
  personalizadoContainer: {
    marginTop: 10,
  },
  personalizadoLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: 'white',
    minHeight: 100,
    textAlignVertical: 'top',
    fontSize: 16,
  },
  botoesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    gap: 10,
  },
  confirmarButton: {
    backgroundColor: '#4caf50',
    padding: 15,
    borderRadius: 8,
    flex: 1,
  },
  confirmarButtonDisabled: {
    backgroundColor: '#cccccc',
  },
  confirmarButtonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16,
  },
  voltarButton: {
    backgroundColor: '#ff9800',
    padding: 15,
    borderRadius: 8,
    flex: 1,
  },
  voltarButtonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelarButton: {
    backgroundColor: '#f44336',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  cancelarButtonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16,
  },
});