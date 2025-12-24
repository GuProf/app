import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { router } from 'expo-router';
import { Picker } from '@react-native-picker/picker';

type TurnoType = 'manha' | 'tarde' | 'noite';

export default function CadastroTurmaScreen() {
  const [formData, setFormData] = useState({
    nome: '',
    serie: '',
    descricao: '',
  });
  const [turno, setTurno] = useState<TurnoType>('manha');
  const [carregando, setCarregando] = useState(false);

  const handleChange = (campo: string, valor: string) => {
    setFormData(prev => ({
      ...prev,
      [campo]: valor
    }));
  };

  const validarFormulario = () => {
    if (!formData.nome.trim()) {
      Alert.alert('Erro', 'Nome da turma é obrigatório');
      return false;
    }
    if (!formData.serie.trim()) {
      Alert.alert('Erro', 'Série/Ano é obrigatório');
      return false;
    }
    return true;
  };

  const handleCadastrar = async () => {
    if (!validarFormulario()) return;

    setCarregando(true);
    
    try {
      // Mock - depois substituir por API real
      console.log('📝 Dados da turma:', {
        ...formData,
        turno,
        escola_id: 1, // Mock - depois pegar da autenticação
        criado_por: 'admin' // Mock - depois pegar do usuário logado
      });

      // Simular processamento
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      Alert.alert(
        'Sucesso!', 
        'Turma cadastrada com sucesso!',
        [
          {
            text: 'Cadastrar Alunos',
            onPress: () => router.push('/cadastro-alunos')
          },
          {
            text: 'Voltar ao Dashboard',
            onPress: () => router.back()
          }
        ]
      );
      
    } catch (error) {
      Alert.alert('Erro', 'Falha ao cadastrar turma');
      console.error('Erro no cadastro:', error);
    } finally {
      setCarregando(false);
    }
  };

  const seriesSugeridas = [
    '1º Ano',
    '2º Ano', 
    '3º Ano',
    '4º Ano',
    '5º Ano',
    '6º Ano',
    '7º Ano',
    '8º Ano',
    '9º Ano',
    '1º Ano EM',
    '2º Ano EM',
    '3º Ano EM'
  ];

  const turnos = [
    { value: 'manha', label: 'Manhã', icon: '☀️' },
    { value: 'tarde', label: 'Tarde', icon: '⛅' },
    { value: 'noite', label: 'Noite', icon: '🌙' }
  ];

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Cadastrar Nova Turma</Text>
        <Text style={styles.subtitle}>
          Preencha os dados da turma
        </Text>

        <View style={styles.form}>
          {/* Nome da Turma */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nome da Turma *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 1º Ano A, 2º B, Turma 101"
              value={formData.nome}
              onChangeText={(text) => handleChange('nome', text)}
            />
            <Text style={styles.hint}>
              Nome que aparecerá no sistema
            </Text>
          </View>

          {/* Série/Ano */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Série/Ano *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.serie}
                onValueChange={(itemValue) => handleChange('serie', itemValue)}
                style={styles.picker}
              >
                <Picker.Item label="Selecione a série..." value="" />
                {seriesSugeridas.map((serie) => (
                  <Picker.Item key={serie} label={serie} value={serie} />
                ))}
                <Picker.Item label="Outra..." value="outra" />
              </Picker>
            </View>
            
            {formData.serie === 'outra' && (
              <TextInput
                style={[styles.input, { marginTop: 10 }]}
                placeholder="Digite a série/ano"
                value={formData.serie}
                onChangeText={(text) => handleChange('serie', text)}
              />
            )}
          </View>

          {/* Turno */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Turno *</Text>
            <View style={styles.turnosContainer}>
              {turnos.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.turnoButton,
                    turno === item.value && styles.turnoButtonSelecionado,
                    { borderColor: turno === item.value ? '#4CAF50' : '#ddd' }
                  ]}
                  onPress={() => setTurno(item.value as TurnoType)}
                >
                  <Text style={styles.turnoIcon}>{item.icon}</Text>
                  <Text style={[
                    styles.turnoText,
                    turno === item.value && styles.turnoTextSelecionado
                  ]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Descrição */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Descrição (Opcional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Observações sobre a turma, professor responsável, etc."
              value={formData.descricao}
              onChangeText={(text) => handleChange('descricao', text)}
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Informações da Escola */}
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Informações da Escola</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Escola:</Text>
              <Text style={styles.infoValue}>Escola Teste</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Responsável:</Text>
              <Text style={styles.infoValue}>Administrador</Text>
            </View>
            <Text style={styles.infoNote}>
              Esta turma será associada à sua escola automaticamente.
            </Text>
          </View>

          {/* Botões */}
          <View style={styles.buttonsContainer}>
            <TouchableOpacity 
              style={[
                styles.button,
                styles.buttonPrimary,
                carregando && styles.buttonDisabled
              ]}
              onPress={handleCadastrar}
              disabled={carregando}
            >
              <Text style={styles.buttonText}>
                {carregando ? 'Cadastrando...' : 'Cadastrar Turma'}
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
    marginBottom: 8,
    color: '#2c3e50',
  },
  hint: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    backgroundColor: 'white',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  turnosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  turnoButton: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  turnoButtonSelecionado: {
    backgroundColor: '#f0f9f0',
  },
  turnoIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  turnoText: {
    fontSize: 14,
    color: '#666',
  },
  turnoTextSelecionado: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 8,
    marginBottom: 25,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#7f8c8d',
    width: 100,
  },
  infoValue: {
    fontSize: 14,
    color: '#2c3e50',
    fontWeight: '500',
    flex: 1,
  },
  infoNote: {
    fontSize: 12,
    color: '#95a5a6',
    fontStyle: 'italic',
    marginTop: 10,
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
});