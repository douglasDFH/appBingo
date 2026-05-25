import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api } from '../services/api';
import type { RootStackParamList } from '../types/navigation';

type CartonesScreenProps = NativeStackScreenProps<RootStackParamList, 'Cartones'>;

const PURPLE = '#6C63FF';

const ESTADOS = [
  { key: '', label: 'Todos' },
  { key: 'disponible', label: 'Disponibles' },
  { key: 'vendido',    label: 'Vendidos' },
  { key: 'reservado',  label: 'Reservados' },
];

const ESTADO_COLOR: Record<string, string> = {
  disponible: '#22C55E',
  vendido:    '#EF4444',
  reservado:  '#F59E0B',
};

export default function CartonesScreen({ navigation, route }: CartonesScreenProps) {
  const [cartones, setCartones] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState(route.params?.estado ?? '');
  const [page, setPage] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async (p = 1, reset = false) => {
    try {
      setError('');
      const data = await api.cartones({ estado, q: busqueda, page: p });
      setCartones(prev => {
        if (reset) return data.cartones;
        const existingIds = new Set(prev.map((c: any) => c.id));
        const nuevos = data.cartones.filter((c: any) => !existingIds.has(c.id));
        return [...prev, ...nuevos];
      });
      setTotalPaginas(data.total_paginas);
      setTotal(data.total);
      setPage(p);
    } catch {
      setError('No se pudo conectar al servidor.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [estado, busqueda]);

  useEffect(() => {
    setLoading(true);
    setCartones([]);
    cargar(1, true);
  }, [cargar]);

  useEffect(() => {
    if (route.params?.estado) setEstado(route.params.estado);
  }, [route.params?.estado]);

  const cargarMas = () => {
    if (page < totalPaginas) cargar(page + 1);
  };

  const onRefresh = () => { setRefreshing(true); cargar(1, true); };

  return (
    <View style={styles.container}>
      {/* Buscador */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por número o comprador..."
          placeholderTextColor="#9CA3AF"
          value={busqueda}
          onChangeText={setBusqueda}
        />
        {busqueda ? (
          <TouchableOpacity onPress={() => setBusqueda('')}>
            <Text style={styles.clearBtn}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filtros de estado */}
      <View style={styles.filtros}>
        {ESTADOS.map(e => (
          <TouchableOpacity
            key={e.key}
            style={[styles.filtroBtn, estado === e.key && styles.filtroBtnActivo]}
            onPress={() => setEstado(e.key)}
          >
            <Text style={[styles.filtroText, estado === e.key && styles.filtroTextActivo]}>
              {e.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.totalText}>{total} cartones</Text>

      {/* Error */}
      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => { setLoading(true); cargar(1, true); }}>
            <Text style={styles.retryText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {loading ? (
        <ActivityIndicator size="large" color={PURPLE} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={cartones}
          keyExtractor={item => String(item.id)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.lista}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PURPLE} />}
          onEndReached={cargarMas}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('CartonDetalle', { id: item.id, numero: item.numero })}
            >
              <View style={[styles.estadoBadge, { backgroundColor: ESTADO_COLOR[item.estado] + '22' }]}>
                <Text style={[styles.estadoText, { color: ESTADO_COLOR[item.estado] }]}>
                  {item.estado}
                </Text>
              </View>
              <Text style={styles.cardNumero}>#{item.numero}</Text>
              {item.comprador ? (
                <Text style={styles.cardComprador} numberOfLines={1}>{item.comprador}</Text>
              ) : null}
              {item.precio ? (
                <Text style={styles.cardPrecio}>${Number(item.precio).toFixed(2)}</Text>
              ) : null}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🎴</Text>
              <Text style={styles.emptyText}>No se encontraron cartones</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', margin: 12, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontSize: 14, color: '#1F2937' },
  clearBtn: { color: '#9CA3AF', fontSize: 16, paddingHorizontal: 4 },
  filtros: { flexDirection: 'row', paddingHorizontal: 12, gap: 8, marginBottom: 8 },
  filtroBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: '#E5E7EB' },
  filtroBtnActivo: { backgroundColor: '#6C63FF' },
  filtroText: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  filtroTextActivo: { color: '#fff' },
  totalText: { fontSize: 12, color: '#9CA3AF', marginHorizontal: 16, marginBottom: 8 },
  errorCard: { backgroundColor: '#FEF2F2', borderRadius: 12, padding: 16, marginHorizontal: 12, marginBottom: 8, alignItems: 'center', gap: 8 },
  errorText: { color: '#DC2626', fontSize: 13, textAlign: 'center' },
  retryBtn: { backgroundColor: '#EF4444', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  lista: { paddingHorizontal: 12, paddingBottom: 32 },
  row: { gap: 10, marginBottom: 10 },
  card: { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 14, gap: 6 },
  estadoBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  estadoText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  cardNumero: { fontSize: 22, fontWeight: '800', color: '#1E1B4B' },
  cardComprador: { fontSize: 12, color: '#6B7280' },
  cardPrecio: { fontSize: 13, fontWeight: '700', color: '#10B981' },
  empty: { alignItems: 'center', marginTop: 60, gap: 12 },
  emptyIcon: { fontSize: 48 },
  emptyText: { color: '#9CA3AF', fontSize: 15 },
});
