import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from 'expo-router';
import { api } from '../../services/api';

interface KeyItem {
  _id: string;
  hashKey: string;
  encryptedMessage: string;
  usado: boolean;
  createdAt: string;
}

export default function HistoryScreen() {
  const [keys, setKeys] = useState<KeyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Recarrega o histórico sempre que a aba ganha foco
  useFocusEffect(
    useCallback(() => {
      fetchKeys();
    }, [])
  );

  async function fetchKeys() {
    try {
      setLoading(true);
      const response = await api.get('/history');
      setKeys(response.data);
    } catch (error: any) {
      const backendMessage =
        error?.response?.data?.error || error?.response?.data?.message;
      Alert.alert('Erro', backendMessage || 'Não foi possível carregar o histórico.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function handleRefresh() {
    setRefreshing(true);
    fetchKeys();
  }

  async function copyToClipboard(text: string) {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copiado!', 'Chave copiada para a área de transferência.');
  }

  function renderItem({ item }: { item: KeyItem }) {
    const formattedDate = new Date(item.createdAt).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.dateText}>{formattedDate}</Text>
          <View
            style={[
              styles.badge,
              item.usado ? styles.badgeUsed : styles.badgeActive,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                item.usado ? styles.badgeTextUsed : styles.badgeTextActive,
              ]}
            >
              {item.usado ? 'Utilizada' : 'Disponível'}
            </Text>
          </View>
        </View>

        <Text style={styles.label}>Mensagem Criptografada:</Text>
        <Text style={styles.encryptedText} numberOfLines={2}>
          {item.encryptedMessage}
        </Text>

        <Text style={styles.label}>Chave Privada:</Text>
        <TouchableOpacity onPress={() => copyToClipboard(item.hashKey)}>
          <Text style={styles.hashText}>
            {item.hashKey} 📋 (Toque para copiar)
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Minhas Chaves</Text>
      <Text style={styles.subtitle}>
        Histórico de operações e status de uso único
      </Text>

      {loading && !refreshing ? (
        <ActivityIndicator size="large" color="#00B37E" style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={keys}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl // Permite puxar a lista para baixo para atualizar manualmente
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#00B37E"
            />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Nenhuma chave gerada até o momento.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121214',
    paddingHorizontal: 20,
    paddingTop: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#E1E1E6',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#82828E',
    marginBottom: 20,
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#202024',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#29292E',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateText: {
    color: '#82828E',
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeActive: {
    backgroundColor: '#015F43',
  },
  badgeUsed: {
    backgroundColor: '#7A1921',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  badgeTextActive: {
    color: '#00B37E',
  },
  badgeTextUsed: {
    color: '#FBAE17',
  },
  label: {
    color: '#82828E',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  encryptedText: {
    color: '#E1E1E6',
    fontSize: 14,
    marginBottom: 8,
  },
  hashText: {
    color: '#00B37E',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
  },
  emptyText: {
    color: '#82828E',
    textAlign: 'center',
    marginTop: 32,
    fontSize: 14,
  },
});