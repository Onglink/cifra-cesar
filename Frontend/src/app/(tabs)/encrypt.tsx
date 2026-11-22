import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View, 
  ScrollView, 
  Alert, 
  Clipboard 
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { api } from '../../services/api';

export default function EncryptScreen() {
  const [message, setMessage] = useState('');
  const [shift, setShift] = useState('');
  const [encryptedMessage, setEncryptedMessage] = useState('');
  const [hashKey, setHashKey] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleEncrypt() {
    // Limpar espaços vazios na mensagem
    const trimmedMessage = message.trim();
    // Garantir que o número de passos (shift) seja um número inteiro e não esteja vazio
    const parsedShift = Number(shift);

    if (!trimmedMessage || shift.trim() === '') {
      Alert.alert('Atenção', 'Preencha a mensagem e o valor do passo.');
    }

    if (!Number.isInteger(parsedShift)) {
      Alert.alert('Atenção', 'O passo deve ser um número inteiro (ex: 3 ou -2).');
      return;
    }

    try {
      setLoading(true);

      const response = await api.post('/encrypt', { 
        message: trimmedMessage, 
        shift: parsedShift,
      });

      setEncryptedMessage(response.data.encryptedMessage);
      setHashKey(response.data.hashKey);

    } catch (error: any) { // Tratamento de erro detalhado usando mensagem do próprio backend
      const backendMessage =
        error?.response?.data?.error || error?.response?.data?.message;
      Alert.alert(
        'Erro',
        backendMessage || 'Não foi possível realizar a criptografia.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyToClipboard(text: string, label: string) {
    if (!text) return;
    await Clipboard.setStringAsync(text);
    Alert.alert('Copiado!', 'Chave copiada para a área de transferência.');
  }

  // Função para limpar campos
  function handleClear() {
    setMessage('');
    setShift('');
    setEncryptedMessage('');
    setHashKey('');
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Criptografar</Text>
        <Text style={styles.subtitle}>Aplique a Cifra de César e gere sua chave</Text>

        <Text style={styles.label}>Mensagem original</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite o texto aqui..."
          placeholderTextColor="#888"
          value={message}
          onChangeText={setMessage}
          multiline
        />

        <Text style={styles.label}>Passo (Número de deslocamentos)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 3 ou -2"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={shift}
          onChangeText={setShift}
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={handleEncrypt}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Criptografando...' : 'Criptografar Mensagem'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clearButton}
          onPress={handleClear}
          disabled={loading}
        >
          <Text style={styles.clearButtonText}>Limpar Campos</Text>
        </TouchableOpacity>

        {encryptedMessage ? (
          <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>Mensagem Criptografada:</Text>
            <TouchableOpacity
              onPress={() => 
                copyToClipboard(encryptedMessage, 'Texto criptografado')
              }>
              <Text style={styles.resultText}>
                {encryptedMessage} 📋 (Toque para copiar)
              </Text>
            </TouchableOpacity>

            <Text style={styles.resultTitle}>Hash (Chave Privada Única):</Text>
            <TouchableOpacity onPress={() => copyToClipboard(hashKey, 'Chave')}>
              <Text style={styles.hashText}>{hashKey} 📋 (Toque para copiar)</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#121214',
    padding: 24,
    justifyContent: 'center',
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#E1E1E6',
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#82828E',
    marginBottom: 24,
    textAlign: 'center',
  },
  label: {
    color: '#C4C4CC',
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#202024',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#E1E1E6',
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#29292E',
    minHeight: 56,
  },
  button: {
    backgroundColor: '#00875F',
    height: 56,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  clearButton: {
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#29292E',
    marginBottom: 16,
  },
  clearButtonText: {
    color: '#C4C4CC',
    fontSize: 14,
    fontWeight: '600',
  },
  resultContainer: {
    backgroundColor: '#202024',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00B37E',
    marginTop: 16,
  },
  resultTitle: {
    color: '#82828E',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  resultText: {
    color: '#E1E1E6',
    fontSize: 16,
    marginBottom: 12,
  },
  hashText: {
    color: '#00B37E',
    fontSize: 15,
    fontWeight: 'bold',
  },
});