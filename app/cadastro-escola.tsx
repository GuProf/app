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

type PlanoType = 'gratuito' | 'pago';

export default function CadastroEscolaScreen() {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    telefone: '',
    endereco: '',
  });
  const [planoSelecionado, setPlanoSelecionado] = useState<PlanoType>('gratuito');
  const [carregando, setCarregando] = useState(false);

  const handleChange = (campo: string, valor: string) => {
    setFormData(prev => ({
      ...prev,
      [campo]: valor
    }));
  };

  const validarFormulario = () => {
    if (!formData.nome.trim()) {
      Alert.alert('Erro', 'Nome da escola é obrigatório');
      return false;
    }
    if (!formData.email.trim()) {
      Alert.alert('Erro', 'Email é obrigatório');
      return false;
    }
    if (!formData.senha) {
      Alert.alert('Erro', 'Senha é obrigatória');
      return false;
    }
    if (formData.senha !== formData.confirmarSenha) {
      Alert.alert('Erro', 'Senhas não conferem');
      return false;
    }
    if (formData.senha.length < 6) {
      Alert.alert('Erro', 'Senha deve ter pelo menos 6 caracteres');
      return false;
    }
    return true;
  };

  const handleCadastrar = async () => {
    if (!validarFormulario()) return;

    setCarregando(true);
    
    try {
      // Mock - depois substituir por API real
      console.log('📝 Dados do cadastro:', {
        ...formData,
        plano: planoSelecionado
      });

      // Simular processamento
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Sucesso!', 
        'Escola cadastrada com sucesso!\nRedirecionando para login...',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/admin')
          }
        ]
      );
      
    } catch (error) {
      Alert.alert('Erro', 'Falha ao cadastrar escola');
      console.error('Erro no cadastro:', error);
    } finally {
      setCarregando(false);
    }
  };

  const Planos = {
    gratuito: {
      nome: 'Plano Gratuito',
      turmas: 'Até 3 turmas',
      usuarios: '1 usuário (Diretor)',
      recursos: 'Funcionalidades básicas',
      cor: '#4CAF50'
    },
    pago: {
      nome: 'Plano Premium', 
      turmas: 'Turmas ilimitadas',
      usuarios: 'Usuários ilimitados',
      recursos: 'Todos os recursos + Suporte',
      cor: '#2196F3'
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Cadastrar Nova Escola</Text>
        <Text style={styles.subtitle}>
          Preencha os dados da sua instituição de ensino
        </Text>

        <View style={styles.form}>
          {/* Nome da Escola */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nome da Escola *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Escola Municipal São Paulo"
              value={formData.nome}
              onChangeText={(text) => handleChange('nome', text)}
            />
          </View>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              placeholder="seu@email.com"
              value={formData.email}
              onChangeText={(text) => handleChange('email', text)}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Senha */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Senha *</Text>
            <TextInput
              style={styles.input}
              placeholder="Mínimo 6 caracteres"
              value={formData.senha}
              onChangeText={(text) => handleChange('senha', text)}
              secureTextEntry
            />
          </View>

          {/* Confirmar Senha */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Confirmar Senha *</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite novamente sua senha"
              value={formData.confirmarSenha}
              onChangeText={(text) => handleChange('confirmarSenha', text)}
              secureTextEntry
            />
          </View>

          {/* Telefone */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Telefone</Text>
            <TextInput
              style={styles.input}
              placeholder="(11) 99999-9999"
              value={formData.telefone}
              onChangeText={(text) => handleChange('telefone', text)}
              keyboardType="phone-pad"
            />
          </View>

          {/* Endereço */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Endereço</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Endereço completo da escola"
              value={formData.endereco}
              onChangeText={(text) => handleChange('endereco', text)}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Seleção de Plano */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Plano *</Text>
            <View style={styles.planosContainer}>
              {Object.entries(Planos).map(([key, plano]) => (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.planoCard,
                    planoSelecionado === key && styles.planoCardSelecionado,
                    { borderColor: plano.cor }
                  ]}
                  onPress={() => setPlanoSelecionado(key as PlanoType)}
                >
                  <View style={styles.planoHeader}>
                    <View style={[styles.radio, planoSelecionado === key && { backgroundColor: plano.cor }]}>
                      {planoSelecionado === key && <View style={styles.radioInner} />}
                    </View>
                    <Text style={styles.planoNome}>{plano.nome}</Text>
                  </View>
                  
                  <View style={styles.planoBeneficios}>
                    <Text style={styles.planoItem}>🏫 {plano.turmas}</Text>
                    <Text style={styles.planoItem}>👥 {plano.usuarios}</Text>
                    <Text style={styles.planoItem}>⚡ {plano.recursos}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Botão Cadastrar */}
          <TouchableOpacity 
            style={[
              styles.button,
              carregando && styles.buttonDisabled
            ]}
            onPress={handleCadastrar}
            disabled={carregando}
          >
            <Text style={styles.buttonText}>
              {carregando ? 'Cadastrando...' : 'Cadastrar Escola'}
            </Text>
          </TouchableOpacity>

          {/* Link para Login */}
          <TouchableOpacity 
            style={styles.loginLink}
            onPress={() => router.back()}
          >
            <Text style={styles.loginText}>
              Já tem conta? Fazer login
            </Text>
          </TouchableOpacity>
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
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#2c3e50',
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
    minHeight: 80,
    textAlignVertical: 'top',
  },
  planosContainer: {
    gap: 12,
  },
  planoCard: {
    borderWidth: 2,
    borderRadius: 8,
    padding: 15,
    backgroundColor: 'white',
  },
  planoCardSelecionado: {
    backgroundColor: '#f8f9fa',
  },
  planoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'white',
  },
  planoNome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  planoBeneficios: {
    marginLeft: 30,
  },
  planoItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  button: {
    backgroundColor: '#3498db',
    padding: 18,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginLink: {
    alignItems: 'center',
    marginTop: 20,
    padding: 10,
  },
  loginText: {
    color: '#3498db',
    fontSize: 16,
  },
});