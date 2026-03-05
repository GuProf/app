// services/api.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// URL base - ajuste conforme necessário
const BASE_URL = Platform.select({
  ios: 'http://localhost:3000/api',
  android: 'http://10.0.2.2:3000/api', // Para Android emulador
  web: 'http://localhost:3000/api',     // PARA EXPO WEB - ADICIONEI ESTA LINHA!
  default: 'http://localhost:3000/api'
});

// Interface para opções da requisição (específica para RN)
interface RequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}

export const api = {
  // Método genérico para requisições
  async request(endpoint: string, options: RequestOptions = {}) {
    let token;
    
    try {
      token = await AsyncStorage.getItem('token');
    } catch (storageError) {
      // Se AsyncStorage falhar (navegador), tenta sessionStorage
      console.log('⚠️ AsyncStorage não disponível, tentando sessionStorage');
      token = sessionStorage.getItem('token');
    }
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const url = `${BASE_URL}${endpoint}`;
    
    try {
      console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`);
      
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include', // ADICIONADO - importante para CORS no navegador
      });

      // Verifica se a resposta tem conteúdo antes de tentar parsear JSON
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.warn('Resposta não-JSON recebida:', text.substring(0, 100));
        data = { text };
      }

      console.log(`✅ API Response: ${response.status}`, 
        data.success ? 'SUCESSO' : 'ERRO', 
        data.message || '');

      if (!response.ok) {
        throw new Error(data.error || data.message || `Erro ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('❌ API Error:', error);
      
      // Melhor mensagem de erro para usuário
      if (error instanceof TypeError) {
        if (error.message.includes('Network request failed') || 
            error.message.includes('Failed to fetch')) {
          throw new Error(`Não foi possível conectar ao servidor em ${BASE_URL}. 
Verifique:
1. O backend está rodando? (npm run dev no backend)
2. CORS está configurado para aceitar requisições do navegador?
3. A porta 3000 está acessível?`);
        }
      }
      
      throw error;
    }
  },

  // Métodos HTTP específicos
  get(endpoint: string) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint: string, body: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  put(endpoint: string, body: any) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  delete(endpoint: string) {
    return this.request(endpoint, { method: 'DELETE' });
  },
};

// Serviços específicos
export const authService = {
  async login(email: string, senha: string) {
    try {
      console.log('🔐 Tentando login para:', email);
      const data = await api.post('/auth/login', { email, senha });
      
      if (data.token) {
        try {
          await AsyncStorage.setItem('token', data.token);
          await AsyncStorage.setItem('user', JSON.stringify(data.usuario));
        } catch (storageError) {
          // Fallback para navegador
          sessionStorage.setItem('token', data.token);
          sessionStorage.setItem('user', JSON.stringify(data.usuario));
        }
        console.log('✅ Login bem-sucedido, token salvo');
      }
      
      return data;
    } catch (error) {
      console.error('❌ Erro no login:', error);
      throw error;
    }
  },

  async register(dadosEscola: any) {
    try {
      console.log('📝 Tentando cadastro para:', dadosEscola.email);
      const data = await api.post('/auth/register', dadosEscola);
      
      if (data.token) {
        try {
          await AsyncStorage.setItem('token', data.token);
          await AsyncStorage.setItem('user', JSON.stringify(data.usuario));
        } catch (storageError) {
          sessionStorage.setItem('token', data.token);
          sessionStorage.setItem('user', JSON.stringify(data.usuario));
        }
        console.log('✅ Cadastro bem-sucedido, token salvo');
      }
      
      return data;
    } catch (error) {
      console.error('❌ Erro no cadastro:', error);
      throw error;
    }
  },

  async logout() {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    } catch {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
    }
    console.log('👋 Logout realizado');
  },

  async getCurrentUser() {
    try {
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) return JSON.parse(userStr);
      
      // Fallback para sessionStorage
      const sessionUser = sessionStorage.getItem('user');
      return sessionUser ? JSON.parse(sessionUser) : null;
    } catch {
      const sessionUser = sessionStorage.getItem('user');
      return sessionUser ? JSON.parse(sessionUser) : null;
    }
  },

  async isAuthenticated() {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) return true;
      
      return !!sessionStorage.getItem('token');
    } catch {
      return !!sessionStorage.getItem('token');
    }
  },

  async verifyToken() {
    try {
      const token = await this.getToken(); // Método auxiliar
      if (!token) return { valid: false };
      
      const response = await fetch(`${BASE_URL}/auth/verify`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return { valid: false };
    }
  },

  // Método auxiliar para obter token de qualquer storage
  async getToken() {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) return token;
    } catch {}
    return sessionStorage.getItem('token');
  }
};

// O RESTO DO SEU CÓDIGO PERMANECE IGUAL! (turmaService, alunoService)
export const turmaService = {
  listarTurmas: () => api.get('/turmas'),
  criarTurma: (turmaData: any) => api.post('/turmas', turmaData),
  obterTurma: (id: number) => api.get(`/turmas/${id}`),
  atualizarTurma: (id: number, turmaData: any) => api.put(`/turmas/${id}`, turmaData),
  excluirTurma: (id: number) => api.delete(`/turmas/${id}`),
};

export const alunoService = {
  listarAlunosTurma: (turmaId: number) => api.get(`/alunos/turma/${turmaId}`),
  cadastrarAlunosLote: (turmaId: number, alunos: any[]) => 
    api.post('/alunos/batch', { turma_id: turmaId, alunos }),
  atualizarAluno: (id: number, alunoData: any) => api.put(`/alunos/${id}`, alunoData),
  excluirAluno: (id: number) => api.delete(`/alunos/${id}`),
  
  // Sistema de Fila
  adicionarAFila: async (alunoId: number, motivo: string) => {
    console.log(`🚶 Adicionando aluno ${alunoId} à fila, motivo: ${motivo}`);
    return api.post(`/alunos/${alunoId}/fila`, { motivo });
  },
  listarFilaTurma: (turmaId: number) => {
    console.log(`📋 Listando fila da turma ${turmaId}`);
    return api.get(`/alunos/fila/turma/${turmaId}`);
  },
  liberarAluno: (filaId: number) => {
    console.log(`🚪 Liberando aluno da fila ID ${filaId}`);
    return api.put(`/alunos/fila/${filaId}/liberar`);
  },
  registrarRetorno: (filaId: number) => {
    console.log(`🔙 Registrando retorno da fila ID ${filaId}`);
    return api.put(`/alunos/fila/${filaId}/retornar`);
  },
  removerDaFila: (filaId: number) => {
    console.log(`🗑️ Removendo item ${filaId} da fila`);
    return api.delete(`/alunos/fila/${filaId}`);
  },
};

// Exportando tudo
export default {
  api,
  authService,
  turmaService,
  alunoService,
};