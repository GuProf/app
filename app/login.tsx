import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { authService } from '@/services/api'; // Alterei de authAPI para authService
import AsyncStorage from '@react-native-async-storage/async-storage';



export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false); // Novo estado para cadastro

  // Verificar se já está logado ao abrir a tela
React.useEffect(() => {
    console.log('🔍 Verificando configuração da API...');
    console.log('Testando no ambiente:', typeof window !== 'undefined' ? 'Web' : 'Nativo');
    
    const verificarLogin = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          console.log('Token encontrado, redirecionando...');
          router.replace('/(tabs)');
        }
      } catch (error) {
        console.error('Erro ao verificar token:', error);
      }
    };
    
    verificarLogin();
  }, []);

  const handleSubmit = async () => {
    if (!email || !senha) {
      Alert.alert('Erro', 'Por favor, preencha email e senha');
      return;
    }

    if (senha.length < 6) {
      Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setCarregando(true);

    try {
      let resultado;
      
      if (isRegistering) {
        // CADASTRO DE NOVA ESCOLA
        resultado = await authService.register({
          nome: email.split('@')[0] || 'Minha Escola', // Pega nome do email
          email,
          senha,
          plano: 'gratuito'
        });
        
        if (resultado.token) {
          Alert.alert('Sucesso', 'Escola cadastrada com sucesso!');
          router.replace('/(tabs)');
        }
            } else {
        resultado = await authService.login(email, senha);
        
        if (resultado.token) {
          Alert.alert('Sucesso', 'Login realizado com sucesso!', [
            { text: 'OK', onPress: () => router.replace('/(tabs)') }
          ]);
        } else {
          throw new Error(resultado.error || 'Erro no login');
        }
      }
      
    } catch (error: any) {
      let mensagemErro = 'Erro na conexão com o servidor';
      
      if (error.message.includes('Credenciais inválidas')) {
        mensagemErro = 'Email ou senha incorretos';
      } else if (error.message.includes('Email já cadastrado')) {
        mensagemErro = 'Este email já está cadastrado';
      } else if (error.message.includes('Network request failed')) {
        mensagemErro = 'Não foi possível conectar ao servidor. Verifique se o backend está rodando em http://localhost:3000';
      } else if (error.message) {
        mensagemErro = error.message;
      }
      
      Alert.alert('Erro', mensagemErro);
      console.error('Erro detalhado:', error);
    } finally {
      setCarregando(false);
    }
  };

  const handleTestLogin = async () => {
    // Login rápido para testes (usando as credenciais que criamos)
    setEmail('teste1@escola.com');
    setSenha('123456');
    
    // Aguarda um pouco para mostrar o preenchimento
    setTimeout(() => {
      handleSubmit();
    }, 500);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Controle de Saída</Text>
      <Text style={styles.subtitle}>
        {isRegistering ? 'Cadastro de Nova Escola' : 'Sistema de Gestão Escolar'}
      </Text>
      
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!carregando}
          autoComplete="email"
        />
        
        <TextInput
          style={styles.input}
          placeholder="Senha"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
          editable={!carregando}
          autoComplete="password"
        />
        
        <TouchableOpacity 
          style={[styles.button, carregando && styles.buttonDisabled]} 
          onPress={handleSubmit}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>
              {isRegistering ? 'Cadastrar Escola' : 'Entrar'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Botão de login rápido para testes */}
        <TouchableOpacity 
          style={[styles.testButton, carregando && styles.buttonDisabled]} 
          onPress={handleTestLogin}
          disabled={carregando}
        >
          <Text style={styles.testButtonText}>
            Testar com credenciais pré-cadastradas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.switchButton}
          onPress={() => {
            setIsRegistering(!isRegistering);
            setEmail('');
            setSenha('');
          }}
          disabled={carregando}
        >
          <Text style={styles.switchButtonText}>
            {isRegistering 
              ? 'Já tenho uma conta. Fazer login' 
              : 'Não tem conta? Cadastre sua escola'}
          </Text>
        </TouchableOpacity>

        {/* Link para tela de cadastro detalhado (mantido para compatibilidade) */}
        {!isRegistering && (
          <TouchableOpacity 
            style={styles.registerLink}
            onPress={() => router.push('/cadastro-escola')}
          >
            <Text style={styles.registerText}>
              Cadastro detalhado da escola
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Informações de debug - pode remover depois */}
      <View style={styles.debugInfo}>
        <Text style={styles.debugText}>Backend: http://localhost:3000</Text>
        <Text style={styles.debugText}>Use: teste1@escola.com / 123456</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 30,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#2c3e50',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 50,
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
  input: {
    height: 50,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: 'white',
    fontSize: 16,
  },
  button: {
    height: 50,
    backgroundColor: '#3498db',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  testButton: {
    height: 40,
    backgroundColor: '#2ecc71',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  testButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  switchButton: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  switchButtonText: {
    color: '#3498db',
    fontSize: 14,
    fontWeight: '600',
  },
  registerLink: {
    alignItems: 'center',
    marginTop: 10,
  },
  registerText: {
    color: '#95a5a6',
    fontSize: 12,
  },
  debugInfo: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#ecf0f1',
    borderRadius: 8,
    alignItems: 'center',
  },
  debugText: {
    color: '#7f8c8d',
    fontSize: 12,
    marginBottom: 5,
  },
});