import axios from 'axios';

// Configuração base da API
const API_BASE_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para logs (debug)
api.interceptors.request.use(
  (config) => {
    console.log(`🔄 Fazendo request para: ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Erro no request:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log(`✅ Response de: ${response.config.url}`, response.status, response.data);
    return response;
  },
  (error) => {
    console.error('❌ Erro na response:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    return Promise.reject(error);
  }
);

// Serviços de Autenticação
export const authAPI = {
  login: async (email: string, senha: string) => {
    const response = await api.post('/auth/login', { email, senha });
    return response.data;
  },

  register: async (dados: any) => {
    const response = await api.post('/auth/register', dados);
    return response.data;
  },
};

// Serviços de Turmas
export const turmasAPI = {
  listar: async () => {
    const response = await api.get('/turmas');
    return response.data;
  },

  buscarPorId: async (id: number) => {
    const response = await api.get(`/turmas/${id}`);
    return response.data;
  },

  criar: async (dados: any) => {
    const response = await api.post('/turmas', dados);
    return response.data;
  },
};

// Serviços de Alunos - ATUALIZADO com endpoints reais
export const alunosAPI = {
  listar: async (turmaId: number) => {
    const response = await api.get(`/alunos/turma/${turmaId}`);
    return response.data;
  },

  adicionarFila: async (alunoId: number, motivo: string) => {
    const response = await api.post(`/alunos/${alunoId}/fila`, { motivo });
    return response.data;
  },

  liberar: async (filaId: number) => {
    const response = await api.put(`/alunos/fila/${filaId}/liberar`);
    return response.data;
  },

  retornar: async (filaId: number) => {
    const response = await api.put(`/alunos/fila/${filaId}/retornar`);
    return response.data;
  },

  removerFila: async (filaId: number) => {
    const response = await api.delete(`/alunos/fila/${filaId}`);
    return response.data;
  },
};

// Serviços da Fila - ATUALIZADO com endpoints reais
export const filaAPI = {
  listar: async (turmaId: number) => {
    const response = await api.get(`/alunos/fila/turma/${turmaId}`);
    return response.data;
  },

  estatisticas: async (alunoId: number) => {
    const response = await api.get(`/alunos/${alunoId}/estatisticas`);
    return response.data;
  },
};

export default api;