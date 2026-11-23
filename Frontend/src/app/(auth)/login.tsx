import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View, 
  KeyboardAvoidingView, 
  Platform, 
  Alert,
  Image
} from 'react-native';
import { Link, router } from 'expo-router';
import { api } from '../../services/api';
import * as SecureStore from 'expo-secure-store';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

async function handleLogin() {
    // 1. Valida primeiro se os campos estão preenchidos
    if (!email || !password) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    try {
      setLoading(true);

      // 2. Faz a requisição para o backend depois que a validação passou
      const response = await api.post('/login', { email, password });

      // 3. Salva o token JWT de forma segura
      await SecureStore.setItemAsync('user_token', response.data.token);

      // 4. Redireciona para as abas de criptografia
      router.replace('/(tabs)/encrypt');
    } catch (error: any) {
      const backendMessage = 
        error.response?.data?.error || error?.response?.data?.message; // prioriza a mensagem de erro do backend, se disponível

      Alert.alert(
        'Erro no Login',
        backendMessage || 'Credenciais inválidas ou erro no servidor.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.formContainer}>
        <Image
          source={require('../../../assets/images/cesar.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>Cifra de César</Text>
        <Text style={styles.subtitle}>Faça login para continuar</Text>

        <TextInput
          style={styles.input}
          placeholder="E-mail ou Usuário"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor="#888"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Entrando...' : 'Entrar'}
          </Text>
        </TouchableOpacity>

        <Link href="/(auth)/register" style={styles.link}>
          <Text style={styles.linkText}>Não tem uma conta? <Text style={styles.linkBold}>Cadastre-se</Text></Text>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121214',
    justifyContent: 'center',
    padding: 24,
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  logo: {
    width: 130,
    height: 130,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#E1E1E6',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#82828E',
    marginBottom: 32,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#202024',
    height: 56,
    borderRadius: 8,
    paddingHorizontal: 16,
    color: '#E1E1E6',
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#29292E',
  },
  button: {
    backgroundColor: '#00875F',
    height: 56,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    marginTop: 24,
    alignItems: 'center',
  },
  linkText: {
    color: '#82828E',
    fontSize: 14,
    textAlign: 'center',
  },
  linkBold: {
    color: '#00B37E',
    fontWeight: 'bold',
  },
});