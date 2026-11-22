import axios from 'axios';
import * as SecureStore from 'expo-secure-store'; // Ou AsyncStorage, dependendo da sua preferência
import { router } from 'expo-router';

export const api = axios.create({
  baseURL: 'http://10.0.2.2:3000/api', 
});

// Interceptor para injetar o token JWT em todas as requisições protegidas
api.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync('user_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error('Erro ao buscar o token:', error);
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Interceptor para limpar o token JWT ao expirar e redirecionar o usuário para a página de login
api.interceptors.response,use(  
  (response) => response,
    async (error) => {
      const status = error?.response?.status;
      const requestUrl = error?.config?.url || '';

      // Evita interceptar o 401 da própria tela de login ("Credenciais inválidas")
      const isAuthRoute =
        requestUrl.includes('/login') || requestUrl.includes('/register');

      if (status === 401 && !isAuthRoute) {
        await SecureStore.deleteItemAsync('user_token');
        router.replace('/(auth)/login');
      }

      return Promise.reject(error);
});