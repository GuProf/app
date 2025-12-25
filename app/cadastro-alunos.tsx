import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Modal
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

type AlunoInput = {
  id: string;
  nome: string;
  numero?: string;
};

type Turma = {
  id: number;
  nome: string;
  serie: string;
  turno: string;
  quantidadeAlunos: number;
};

export default function CadastroAlunosScreen() {
  // Turmas mockadas (depois do backend)
  const [turmas, setTurmas] = useState<Turma[]>([
    { id: 1, nome: '1º Ano A', serie: '1º Ano', turno: 'manha', quantidadeAlunos: 24 },
    { id: 2, nome: '2º Ano B', serie: '2º Ano', turno: 'tarde', quantidadeAlunos: 18 },
    { id: 3, nome: '3º Ano C', serie: '3º Ano', turno: 'manha', quantidadeAlunos: 22 },
  ]);

  const [turmaSelecionada, setTurmaSelecionada] = useState<Turma | null>(null);
  const [alunos, setAlunos] = useState<AlunoInput[]>([
    { id: '1', nome: '', numero: '' },
    { id: '2', nome: '', numero: '' },
    { id: '3', nome: '', numero: '' },
  ]);
  const [carregando, setCarregando] = useState(false);
  const [modalTurmas, setModalTurmas] = useState(false);
  const [modalConfirmacao, setModalConfirmacao] = useState(false);

  // Adicionar novo campo de aluno
  const adicionarCampoAluno = () => {
    const novoId = (alunos.length + 1).toString();
    setAlunos([...alunos, { id: novoId, nome: '', numero: '' }]);
  };

  // Remover campo de aluno
  const removerCampoAluno = (id: string) => {
    if (alunos.length <= 1) {
      Alert.alert('Aviso', 'É necessário pelo menos um aluno');
      return;
    }
    setAlunos(alunos.filter(aluno => aluno.id !== id));
  };

  // Atualizar dados de um aluno
  const atualizarAluno = (id: string, campo: keyof AlunoInput, valor: string) => {
    setAlunos(alunos.map(aluno => 
      aluno.id === id ? { ...aluno, [campo]: valor } : aluno
    ));
  };

  // Validar formulário
  const validarFormulario = () => {
    if (!turmaSelecionada) {
      Alert.alert('Erro', 'Selecione uma turma');
      return false;
    }

    const alunosValidos = alunos.filter(a => a.nome.trim());
    if (alunosValidos.length === 0) {
      Alert.alert('Erro', 'Adicione pelo menos um aluno');
      return false;
    }

    // Verificar nomes duplicados
    const nomes = alunosValidos.map(a => a.nome.trim().toLowerCase());
    const nomesUnicos = new Set(nomes);
    if (nomes.length !== nomesUnicos.size) {
      Alert.alert('Erro', 'Existem nomes duplicados');
      return false;
    }

    return true;
  };

  // Gerar números automáticos
  const gerarNumerosAutomaticos = () => {
    if (!turmaSelecionada) return;
    
    const alunosComNome = alunos.filter(a => a.nome.trim());
    const alunosAtualizados = alunos.map((aluno, index) => {
      if (aluno.nome.trim()) {
        const numeroBase = turmaSelecionada.quantidadeAlunos + index + 1;
        return { ...aluno, numero: numeroBase.toString() };
      }
      return aluno;
    });
    
    setAlunos(alunosAtualizados);
    Alert.alert('Sucesso', 'Números gerados automaticamente');
  };

  // Limpar todos os campos
  const limparCampos = () => {
    setAlunos([
      { id: '1', nome: '', numero: '' },
      { id: '2', nome: '', numero: '' },
      { id: '3', nome: '', numero: '' },
    ]);
  };

  // Cadastrar alunos
  const handleCadastrar = () => {
    if (!validarFormulario()) return;

    setCarregando(true);

    setTimeout(() => {
      setCarregando(false);
      setModalConfirmacao(true);
    }, 1500);
  };

  // Confirmar cadastro (após modal)
  const confirmarCadastro = () => {
    setModalConfirmacao(false);
    
    // Log dos dados (depois será API)
    const alunosValidos = alunos
      .filter(a => a.nome.trim())
      .map((aluno, index) => ({
        nome: aluno.nome.trim(),
        numero_chamada: aluno.numero || (turmaSelecionada!.quantidadeAlunos + index + 1).toString(),
        turma_id: turmaSelecionada!.id,
        status: 'Em Sala',
        saidas_hoje: 0,
        tempo_total_fora: 0
      }));

    console.log('📝 Alunos cadastrados:', {
      turma: turmaSelecionada!.nome,
      quantidade: alunosValidos.length,
      alunos: alunosValidos
    });

    Alert.alert(
      'Sucesso!',
      `${alunosValidos.length} aluno(s) cadastrado(s) na turma ${turmaSelecionada!.nome}`,
      [
        {
          text: 'Continuar Cadastrando',
          onPress: () => {
            limparCampos();
            // Adiciona novos campos vazios
            setAlunos(prev => [
              ...prev,
              { id: (prev.length + 1).toString(), nome: '', numero: '' },
              { id: (prev.length + 2).toString(), nome: '', numero: '' }
            ]);
          }
        },
        {
          text: 'Voltar ao Dashboard',
          onPress: () => router.back()
        }
      ]
    );
  };

  // Contar alunos válidos
  const alunosValidos = alunos.filter(a => a.nome.trim()).length;

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Cadastrar Alunos</Text>
        <Text style={styles.subtitle}>
          Adicione alunos à turma selecionada
        </Text>

        <View style={styles.form}>
          {/* Seleção de Turma */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Selecionar Turma *</Text>
            
            <TouchableOpacity 
              style={[
                styles.turmaSelector,
                !turmaSelecionada && styles.turmaSelectorVazio
              ]}
              onPress={() => setModalTurmas(true)}
            >
              {turmaSelecionada ? (
                <View style={styles.turmaSelecionadaInfo}>
                  <View style={styles.turmaHeader}>
                    <Text style={styles.turmaNome}>{turmaSelecionada.nome}</Text>
                    <View style={styles.turmaBadge}>
                      <Text style={styles.turmaBadgeText}>
                        {turmaSelecionada.quantidadeAlunos} alunos
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.turmaDetalhes}>
                    {turmaSelecionada.serie} • {turmaSelecionada.turno === 'manha' ? 'Manhã' : 'Tarde'}
                  </Text>
                </View>
              ) : (
                <Text style={styles.turmaPlaceholder}>
                  Toque para selecionar uma turma
                </Text>
              )}
              
              <Ionicons name="chevron-down" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Ações Rápidas */}
          {turmaSelecionada && (
            <View style={styles.acoesRapidas}>
              <TouchableOpacity 
                style={styles.acaoButton}
                onPress={gerarNumerosAutomaticos}
                disabled={alunosValidos === 0}
              >
                <Ionicons name="refresh" size={20} color="#3498db" />
                <Text style={styles.acaoButtonText}>Gerar Números</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.acaoButton}
                onPress={adicionarCampoAluno}
              >
                <Ionicons name="add" size={20} color="#4CAF50" />
                <Text style={styles.acaoButtonText}>Adicionar Campo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.acaoButton}
                onPress={limparCampos}
              >
                <Ionicons name="trash" size={20} color="#e74c3c" />
                <Text style={styles.acaoButtonText}>Limpar Tudo</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Lista de Alunos */}
          {turmaSelecionada && (
            <View style={styles.listaAlunosContainer}>
              <View style={styles.listaHeader}>
                <Text style={styles.sectionTitle}>
                  Alunos ({alunosValidos} adicionados)
                </Text>
                <Text style={styles.sectionSubtitle}>
                  Preencha nome e número de chamada (opcional)
                </Text>
              </View>

              {alunos.map((aluno, index) => (
                <View key={aluno.id} style={styles.alunoRow}>
                  <View style={styles.alunoIndex}>
                    <Text style={styles.alunoIndexText}>{index + 1}</Text>
                  </View>
                  
                  <View style={styles.alunoInputs}>
                    <TextInput
                      style={styles.input}
                      placeholder="Nome completo do aluno"
                      value={aluno.nome}
                      onChangeText={(text) => atualizarAluno(aluno.id, 'nome', text)}
                    />
                    
                    <TextInput
                      style={[styles.input, styles.inputNumero]}
                      placeholder="Nº (opcional)"
                      value={aluno.numero}
                      onChangeText={(text) => atualizarAluno(aluno.id, 'numero', text.replace(/[^0-9]/g, ''))}
                      keyboardType="number-pad"
                      maxLength={3}
                    />
                  </View>
                  
                  {alunos.length > 1 && (
                    <TouchableOpacity 
                      style={styles.removerButton}
                      onPress={() => removerCampoAluno(aluno.id)}
                    >
                      <Ionicons name="close-circle" size={24} color="#e74c3c" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              {/* Botão para adicionar mais campos */}
              <TouchableOpacity 
                style={styles.adicionarMaisButton}
                onPress={adicionarCampoAluno}
              >
                <Ionicons name="add-circle" size={24} color="#4CAF50" />
                <Text style={styles.adicionarMaisText}>Adicionar mais alunos</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Botões de Ação */}
          <View style={styles.buttonsContainer}>
            <TouchableOpacity 
              style={[
                styles.button,
                styles.buttonPrimary,
                (!turmaSelecionada || carregando) && styles.buttonDisabled
              ]}
              onPress={handleCadastrar}
              disabled={!turmaSelecionada || carregando}
            >
              <Text style={styles.buttonText}>
                {carregando ? 'Cadastrando...' : `Cadastrar ${alunosValidos} Aluno(s)`}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.button, styles.buttonSecondary]}
              onPress={() => router.back()}
            >
              <Text style={styles.buttonSecondaryText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Modal de Seleção de Turma */}
      <Modal
        visible={modalTurmas}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecionar Turma</Text>
              <TouchableOpacity onPress={() => setModalTurmas(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={turmas}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.turmaOption,
                    turmaSelecionada?.id === item.id && styles.turmaOptionSelecionada
                  ]}
                  onPress={() => {
                    setTurmaSelecionada(item);
                    setModalTurmas(false);
                  }}
                >
                  <View style={styles.turmaOptionContent}>
                    <Text style={styles.turmaOptionNome}>{item.nome}</Text>
                    <Text style={styles.turmaOptionDetalhes}>
                      {item.serie} • {item.turno === 'manha' ? 'Manhã' : 'Tarde'} • {item.quantidadeAlunos} alunos
                    </Text>
                  </View>
                  
                  {turmaSelecionada?.id === item.id && (
                    <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                  )}
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          </View>
        </View>
      </Modal>

      {/* Modal de Confirmação */}
      <Modal
        visible={modalConfirmacao}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.confirmacaoIcon}>
              <Ionicons name="checkmark-circle" size={60} color="#4CAF50" />
            </View>
            
            <Text style={styles.modalTitle}>Confirmar Cadastro</Text>
            <Text style={styles.modalText}>
              Deseja cadastrar {alunosValidos} aluno(s) na turma {turmaSelecionada?.nome}?
            </Text>
            
            <View style={styles.modalInfo}>
              <Text style={styles.modalInfoText}>
                📋 Os alunos serão adicionados à turma selecionada
              </Text>
              <Text style={styles.modalInfoText}>
                🔢 Números serão gerados automaticamente se não informados
              </Text>
              <Text style={styles.modalInfoText}>
                ✅ Status inicial: "Em Sala"
              </Text>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setModalConfirmacao(false)}
              >
                <Text style={styles.modalButtonCancelText}>Revisar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={confirmarCadastro}
              >
                <Text style={styles.modalButtonConfirmText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#2c3e50',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#7f8c8d',
  },
  form: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#2c3e50',
  },
  turmaSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: '#3498db',
    borderRadius: 8,
    padding: 15,
    backgroundColor: '#f0f8ff',
  },
  turmaSelectorVazio: {
    borderColor: '#ddd',
    backgroundColor: 'white',
  },
  turmaSelecionadaInfo: {
    flex: 1,
  },
  turmaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  turmaNome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  turmaBadge: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  turmaBadgeText: {
    fontSize: 12,
    color: '#1976d2',
    fontWeight: '500',
  },
  turmaDetalhes: {
    fontSize: 14,
    color: '#666',
  },
  turmaPlaceholder: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
  },
  acoesRapidas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
    gap: 10,
  },
  acaoButton: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    gap: 8,
  },
  acaoButtonText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  listaAlunosContainer: {
    marginBottom: 25,
  },
  listaHeader: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  alunoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10,
  },
  alunoIndex: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alunoIndexText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  alunoInputs: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  inputNumero: {
    flex: 0.3,
    textAlign: 'center',
  },
  removerButton: {
    padding: 5,
  },
  adicionarMaisButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    backgroundColor: '#f0f9f0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#c8e6c9',
    gap: 10,
    marginTop: 10,
  },
  adicionarMaisText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '500',
  },
  buttonsContainer: {
    gap: 12,
  },
  button: {
    padding: 18,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#4CAF50',
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonSecondaryText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  // Estilos dos Modais
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 25,
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  confirmacaoIcon: {
    alignItems: 'center',
    marginBottom: 20,
  },
  turmaOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },
  turmaOptionSelecionada: {
    backgroundColor: '#e8f5e9',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  turmaOptionContent: {
    flex: 1,
  },
  turmaOptionNome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
  },
  turmaOptionDetalhes: {
    fontSize: 14,
    color: '#666',
  },
  separator: {
    height: 10,
  },
  modalText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  modalInfo: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 25,
  },
  modalInfoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  modalButtonCancelText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  modalButtonConfirm: {
    backgroundColor: '#4CAF50',
  },
  modalButtonConfirmText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});