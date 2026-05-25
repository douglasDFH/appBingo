import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api } from '../services/api';
import type { RootStackParamList } from '../types/navigation';

type DashboardScreenProps = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

const PURPLE = '#6C63FF';

type Stats = {
  total_pdfs: number;
  total_cartones: number;
  disponibles: number;
  vendidos: number;
  reservados: number;
  ingresos: number;
};

export default function DashboardScreen({ navigation }: DashboardScreenProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      setError('');
      const data = await api.dashboard();
      setStats(data);
    } catch {
      setError('No se pudo conectar al servidor.\nAsegurate de que Flask esté corriendo.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const onRefresh = () => { setRefreshing(true); cargar(); };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={PURPLE} />
        <Text style={styles.loadingText}>Conectando al servidor...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PURPLE} />}
    >
      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={cargar}>
            <Text style={styles.retryText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {stats && (
        <>
          <Text style={styles.seccion}>Estadísticas</Text>
          <View style={styles.grid}>
            <StatCard label="Total Cartones" value={stats.total_cartones} color="#6C63FF" bg="#EEF0FF" />
            <StatCard label="Disponibles"    value={stats.disponibles}    color="#22C55E" bg="#F0FDF4" />
            <StatCard label="Vendidos"       value={stats.vendidos}       color="#EF4444" bg="#FEF2F2" />
            <StatCard label="Reservados"     value={stats.reservados}     color="#F59E0B" bg="#FFFBEB" />
            <StatCard label="PDFs cargados"  value={stats.total_pdfs}     color="#3B82F6" bg="#EFF6FF" />
            <StatCard label="Ingresos"       value={`$${stats.ingresos.toFixed(2)}`} color="#10B981" bg="#ECFDF5" />
          </View>

          <Text style={styles.seccion}>Acciones rápidas</Text>
          <View style={styles.accionesGrid}>
            <AccionBtn icon="📄" label="Subir PDF"      color="#6C63FF" onPress={() => navigation.navigate('SubirPDF')} />
            <AccionBtn icon="🎴" label="Ver Cartones"   color="#22C55E" onPress={() => navigation.navigate('Cartones')} />
            <AccionBtn icon="🔍" label="Buscar Cartón"  color="#3B82F6" onPress={() => navigation.navigate('Cartones', { openSearch: true })} />
            <AccionBtn icon="✅" label="Disponibles"    color="#22C55E" onPress={() => navigation.navigate('Cartones', { estado: 'disponible' })} />
            <AccionBtn icon="🛒" label="Vendidos"       color="#EF4444" onPress={() => navigation.navigate('Cartones', { estado: 'vendido' })} />
          </View>
        </>
      )}
    </ScrollView>
  );
}

function StatCard({ label, value, color, bg }: { label: string; value: string | number; color: string; bg: string }) {
  return (
    <View style={[styles.statCard, { backgroundColor: bg }]}>
      <Text style={[styles.statValor, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function AccionBtn({ icon, label, color, onPress }: { icon: string; label: string; color: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.accionBtn, { borderColor: color }]} onPress={onPress} activeOpacity={0.75}>
      <Text style={styles.accionIcon}>{icon}</Text>
      <Text style={[styles.accionLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F5F6FA', paddingHorizontal: 16 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#6B7280', fontSize: 14 },
  seccion: { fontSize: 15, fontWeight: '700', color: '#1E1B4B', marginTop: 20, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '47%', borderRadius: 16, padding: 16 },
  statValor: { fontSize: 28, fontWeight: '800' },
  statLabel: { fontSize: 12, color: '#6B7280', marginTop: 4, fontWeight: '500' },
  accionesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 32 },
  accionBtn: { width: '47%', borderRadius: 16, borderWidth: 2, backgroundColor: '#fff', paddingVertical: 18, alignItems: 'center', gap: 8 },
  accionIcon: { fontSize: 28 },
  accionLabel: { fontSize: 13, fontWeight: '700' },
  errorCard: { backgroundColor: '#FEF2F2', borderRadius: 16, padding: 20, marginTop: 20, alignItems: 'center', gap: 8 },
  errorIcon: { fontSize: 32 },
  errorText: { color: '#DC2626', fontSize: 13, textAlign: 'center', lineHeight: 20 },
  retryBtn: { marginTop: 8, backgroundColor: '#EF4444', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 50 },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
