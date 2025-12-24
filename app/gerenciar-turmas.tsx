import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Modal,
  TextInput
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

type Turma = {
  id: number;
  nome: string;
  serie: string;
  turno: 'manha' | 'tarde' | 'noite';
  quantidadeAlunos: number;
  saidasHoje: number;
  tempoMedioFora: string;
  descricao?: string;
};

export default function GerenciarTurmasScreen() {
  const [turmas, setTurmas] = useState<Turma[]>([
    {
      id: 1,
      nome: '1º Ano A',
      serie: '1º Ano',
      turno: 'manha',
      quantidadeAlunos: 24,
      saidasHoje: 8,
      tempoMedioFora: '5 min',
      descricao: 'Turma do período matutino'
    },
    {
      id: 2,
      nome: '2º Ano B',
      serie: '2º Ano',
      turno: 'tarde',
      quantidadeAlunos: 18,
      saidasHoje: 5,
      tempoMedioFora: '7 min',
      descricao: 'Turma do período vespertino'
    },
    {
      id: 3,
      nome: '3º Ano C',
      serie: '3º Ano',
      turno: 'manha',
      quantidadeAlunos: 22,
      saidasHoje: 3,
      tempoMedioFora: '4 min',
      descricao: 'Turma avançada'
    }
  ]);

  const [filtroSerie, setFiltroSerie] = useState<string>('todas');
  const [filtroTurno, setFiltroTurno] = useState<string>('todos');
  const [modalExcluir, setModalExcluir] = useState<number | null>(null);
  const [modalEditar, setModalEditar] = useState<Turma | null>(null);
  const [editandoNome, setEditandoNome] = useState('');

  // Filtrar turmas
  const turmasFiltradas = turmas.filter(turma => {
    if (filtroSerie !== 'todas' && turma.serie !== filtroSerie) return false;
    if (filtroTurno !== 'todos' && turma.turno !== filtroTurno) return false;
    return true;
  });

  // Obter séries únicas para filtro
  const seriesUnicas = ['todas', ...new Set(turmas.map(t => t.serie))];

  // Funções de ação
  const handleVerAlunos = (turmaId: number) => {
    Alert.alert('Em desenvolvimento', 'Módulo de alunos em breve!');
    // router.push(`/turma/${turmaId}/alunos`);
  };

  const handleEditar = (turma: Turma) => {
    setModalEditar(turma);
    setEditandoNome(turma.nome);
  };

  const handleSalvarEdicao = () => {
    if (!modalEditar || !editandoNome.trim()) return;
    
    setTurmas(prev => prev.map(t => 
      t.id === modalEditar.id ? { ...t, nome: editandoNome } : t
    ));
    
    Alert.alert('Sucesso!', 'Turma atualizada com sucesso');
    setModalEditar(null);
  };

  const handleExcluir = (turmaId: number) => {
    setModalExcluir(turmaId);
  };

  const confirmarExclusao = () => {
    if (!modalExcluir) return;
    
    setTurmas(prev => prev.filter(t => t.id !== modalExcluir));
    Alert.alert('Sucesso!', 'Turma excluída com sucesso');
    setModalExcluir(null);
  };

  const getTurnoIcon = (turno: string) => {
    switch(turno) {
      case 'manha': return '☀️';
      case 'tarde': return '⛅';
      case 'noite': return '🌙';
      default: return '🏫';
    }
  };

  const getTurnoColor = (turno: string) => {
    switch(turno) {
      case 'manha': return '#FFC107';
      case 'tarde': return '#FF9800';
      case 'noite': return '#2196F3';
      default: return '#9E9E9E';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Gerenciar Turmas</Text>
          <Text style={styles.subtitle}>
            {turmasFiltradas.length} turma(s) encontrada(s)
          </Text>
        </View>

        {/* Filtros */}
        <View style={styles.filtrosContainer}>
          <Text style={styles.sectionTitle}>Filtrar Turmas</Text>
          
          <View style={styles.filtrosRow}>
            {/* Filtro por Série */}
            <View style={styles.filtroGroup}>
              <Text style={styles.filtroLabel}>Série:</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.filtroScroll}
              >
                {seriesUnicas.map((serie) => (
                  <TouchableOpacity
                    key={serie}
                    style={[
                      styles.filtroChip,
                      filtroSerie === serie && styles.filtroChipAtivo
                    ]}
                    onPress={() => setFiltroSerie(serie)}
                  >
                    <Text style={[
                      styles.filtroChipText,
                      filtroSerie === serie && styles.filtroChipTextAtivo
                    ]}>
                      {serie === 'todas' ? 'Todas' : serie}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Filtro por Turno */}
            <View style={styles.filtroGroup}>
              <Text style={styles.filtroLabel}>Turno:</Text>
              <View style={styles.filtroTurnos}>
                {['todos', 'manha', 'tarde', 'noite'].map((turno) => (
                  <TouchableOpacity
                    key={turno}
                    style={[
                      styles.filtroChip,
                      filtroTurno === turno && styles.filtroChipAtivo
                    ]}
                    onPress={() => setFiltroTurno(turno)}
                  >
                    <Text style={[
                      styles.filtroChipText,
                      filtroTurno === turno && styles.filtroChipTextAtivo
                    ]}>
                      {turno === 'todos' ? 'Todos' : 
                       turno === 'manha' ? 'Manhã' :
                       turno === 'tarde' ? 'Tarde' : 'Noite'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Lista de Turmas */}
        <View style={styles.turmasContainer}>
          <View style={styles.turmasHeader}>
            <Text style={styles.sectionTitle}>Turmas Cadastradas</Text>
            <TouchableOpacity 
              style={styles.novaTurmaButton}
              onPress={() => router.push('/cadastro-turma')}
            >
              <Ionicons name="add" size={20} color="white" />
              <Text style={styles.novaTurmaText}>Nova Turma</Text>
            </TouchableOpacity>
          </View>

          {turmasFiltradas.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="school-outline" size={60} color="#ddd" />
              <Text style={styles.emptyText}>Nenhuma turma encontrada</Text>
              <Text style={styles.emptySubtext}>
                Tente alterar os filtros ou cadastre uma nova turma
              </Text>
              <TouchableOpacity 
                style={styles.emptyButton}
                onPress={() => router.push('/cadastro-turma')}
              >
                <Text style={styles.emptyButtonText}>Cadastrar Turma</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.turmasList}>
              {turmasFiltradas.map((turma) => (
                <View key={turma.id} style={styles.turmaCard}>
                  {/* Header do Card */}
                  <View style={styles.cardHeader}>
                    <View style={styles.cardTitleContainer}>
                      <Text style={styles.turmaIcon}>
                        {getTurnoIcon(turma.turno)}
                      </Text>
                      <View>
                        <Text style={styles.turmaNome}>{turma.nome}</Text>
                        <View style={styles.turmaInfo}>
                          <Text style={styles.turmaSerie}>{turma.serie}</Text>
                          <Text style={[
                            styles.turmaTurno,
                            { color: getTurnoColor(turma.turno) }
                          ]}>
                            • {turma.turno === 'manha' ? 'Manhã' : 
                               turma.turno === 'tarde' ? 'Tarde' : 'Noite'}
                          </Text>
                        </View>
                      </View>
                    </View>
                    
                    <View style={styles.cardActions}>
                      <TouchableOpacity 
                        style={styles.actionButton}
                        onPress={() => handleEditar(turma)}
                      >
                        <Ionicons name="create-outline" size={20} color="#3498db" />
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.actionButton}
                        onPress={() => handleExcluir(turma.id)}
                      >
                        <Ionicons name="trash-outline" size={20} color="#e74c3c" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Descrição */}
                  {turma.descricao && (
                    <Text style={styles.turmaDescricao}>{turma.descricao}</Text>
                  )}

                  {/* Estatísticas */}
                  <View style={styles.estatisticas}>
                    <View style={styles.estatistica}>
                      <Ionicons name="people" size={20} color="#666" />
                      <Text style={styles.estatisticaNumero}>
                        {turma.quantidadeAlunos}
                      </Text>
                      <Text style={styles.estatisticaLabel}>Alunos</Text>
                    </View>
                    
                    <View style={styles.estatistica}>
                      <Ionicons name="exit-outline" size={20} color="#666" />
                      <Text style={styles.estatisticaNumero}>
                        {turma.saidasHoje}
                      </Text>
                      <Text style={styles.estatisticaLabel}>Saídas Hoje</Text>
                    </View>
                    
                    <View style={styles.estatistica}>
                      <Ionicons name="time-outline" size={20} color="#666" />
                      <Text style={styles.estatisticaNumero}>
                        {turma.tempoMedioFora}
                      </Text>
                      <Text style={styles.estatisticaLabel}>Tempo Médio</Text>
                    </View>
                  </View>

                  {/* Botão Ver Alunos */}
                  <TouchableOpacity 
                    style={styles.verAlunosButton}
                    onPress={() => handleVerAlunos(turma.id)}
                  >
                    <Text style={styles.verAlunosText}>Ver Alunos</Text>
                    <Ionicons name="chevron-forward" size={20} color="#3498db" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Ações Rápidas */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#3498db" />
            <Text style={styles.quickActionText}>Voltar ao Dashboard</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal de Edição */}
      <Modal
        visible={!!modalEditar}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalEditar(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Editar Turma</Text>
            
            <View style={styles.modalInputGroup}>
              <Text style={styles.modalLabel}>Nome da Turma:</Text>
              <TextInput
                style={styles.modalInput}
                value={editandoNome}
                onChangeText={setEditandoNome}
                placeholder="Digite o novo nome"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setModalEditar(null)}
              >
                <Text style={styles.modalButtonCancelText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleSalvarEdicao}
              >
                <Text style={styles.modalButtonConfirmText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Exclusão */}
      <Modal
        visible={!!modalExcluir}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalExcluir(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalWarningIcon}>
              <Ionicons name="warning" size={40} color="#e74c3c" />
            </View>
            
            <Text style={styles.modalTitle}>Excluir Turma</Text>
            <Text style={styles.modalText}>
              Tem certeza que deseja excluir esta turma?
            </Text>
            <Text style={styles.modalSubtext}>
              Esta ação não pode ser desfeita. Todos os alunos da turma serão removidos.
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setModalExcluir(null)}
              >
                <Text style={styles.modalButtonCancelText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonDelete]}
                onPress={confirmarExclusao}
              >
                <Text style={styles.modalButtonDeleteText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  filtrosContainer: {
    backgroundColor: 'white',
    padding: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  filtrosRow: {
    gap: 20,
  },
  filtroGroup: {
    gap: 10,
  },
  filtroLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  filtroScroll: {
    maxHeight: 40,
  },
  filtroTurnos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filtroChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  filtroChipAtivo: {
    backgroundColor: '#3498db',
    borderColor: '#3498db',
  },
  filtroChipText: {
    fontSize: 14,
    color: '#666',
  },
  filtroChipTextAtivo: {
    color: 'white',
    fontWeight: 'bold',
  },
  turmasContainer: {
    padding: 20,
    backgroundColor: 'white',
    marginTop: 10,
    flex: 1,
  },
  turmasHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  novaTurmaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  novaTurmaText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 25,
  },
  emptyButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  turmasList: {
    gap: 15,
  },
  turmaCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#eee',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  turmaIcon: {
    fontSize: 30,
  },
  turmaNome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
  },
  turmaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  turmaSerie: {
    fontSize: 14,
    color: '#666',
  },
  turmaTurno: {
    fontSize: 14,
    fontWeight: '500',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    padding: 8,
  },
  turmaDescricao: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  estatisticas: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  estatistica: {
    alignItems: 'center',
  },
  estatisticaNumero: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 4,
    marginBottom: 2,
  },
  estatisticaLabel: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  verAlunosButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#3498db',
    borderRadius: 8,
    gap: 8,
  },
  verAlunosText: {
    color: '#3498db',
    fontSize: 16,
    fontWeight: 'bold',
  },
  quickActions: {
    padding: 20,
    backgroundColor: 'white',
    marginTop: 10,
    marginBottom: 30,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 15,
  },
  quickActionText: {
    color: '#3498db',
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
    maxWidth: 400,
  },
  modalWarningIcon: {
    alignItems: 'center',
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  modalSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 25,
    fontStyle: 'italic',
  },
  modalInputGroup: {
    marginBottom: 25,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    backgroundColor: 'white',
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
  modalButtonDelete: {
    backgroundColor: '#e74c3c',
  },
  modalButtonDeleteText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});