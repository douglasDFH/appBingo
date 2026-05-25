import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, ScrollView, Alert,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BASE_URL } from '../services/api';
import type { RootStackParamList } from '../types/navigation';

type SubirPDFScreenProps = NativeStackScreenProps<RootStackParamList, 'SubirPDF'>;

type Resultado = {
  ok: boolean;
  nombre: string;
  total: number;
  cartones_creados: number;
  errores: number;
};

export default function SubirPDFScreen({ navigation }: SubirPDFScreenProps) {
  const [archivo, setArchivo] = useState<any>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  const seleccionarPDF = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (!res.canceled && res.assets?.[0]) {
        setArchivo(res.assets[0]);
        setResultado(null);
      }
    } catch {
      Alert.alert('Error', 'No se pudo abrir el selector de archivos.');
    }
  };

  const subirPDF = async () => {
    if (!archivo) return;
    setSubiendo(true);
    setResultado(null);

    try {
      const form = new FormData();
      form.append('pdf', {
        uri: archivo.uri,
        name: archivo.name,
        type: 'application/pdf',
      } as any);

      const res = await fetch(`${BASE_URL}/subir-pdf`, {
        method: 'POST',
        body: form,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al subir');

      setResultado(data);
      setArchivo(null);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'No se pudo procesar el PDF.');
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

      {/* Selector */}
      <TouchableOpacity style={styles.selectorBox} onPress={seleccionarPDF} activeOpacity={0.8}>
        <Text style={styles.selectorIcon}>📂</Text>
        <Text style={styles.selectorTitle}>
          {archivo ? archivo.name : 'Seleccionar PDF'}
        </Text>
        <Text style={styles.selectorSub}>
          {archivo
            ? `${(archivo.size / 1024 / 1024).toFixed(2)} MB`
            : 'Toca para elegir un archivo PDF'}
        </Text>
      </TouchableOpacity>

      {/* Botón subir */}
      {archivo && (
        <TouchableOpacity
          style={[styles.subirBtn, subiendo && styles.subirBtnDisabled]}
          onPress={subirPDF}
          disabled={subiendo}
          activeOpacity={0.8}
        >
          {subiendo ? (
            <View style={styles.row}>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={styles.subirBtnText}>Procesando...</Text>
            </View>
          ) : (
            <Text style={styles.subirBtnText}>⬆ Subir y Procesar PDF</Text>
          )}
        </TouchableOpacity>
      )}

      {subiendo && (
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Extrayendo cartones del PDF...{'\n'}Esto puede tardar según el tamaño.
          </Text>
        </View>
      )}

      {/* Resultado */}
      {resultado && (
        <View style={styles.resultCard}>
          <Text style={styles.resultIcon}>✅</Text>
          <Text style={styles.resultTitle}>PDF procesado</Text>
          <Text style={styles.resultNombre}>{resultado.nombre}</Text>

          <View style={styles.resultGrid}>
            <StatItem label="Total páginas"   value={resultado.total} />
            <StatItem label="Cartones nuevos" value={resultado.cartones_creados} color="#22C55E" />
            <StatItem label="Errores"         value={resultado.errores} color={resultado.errores > 0 ? '#EF4444' : '#6B7280'} />
          </View>

          <TouchableOpacity
            style={styles.verBtn}
            onPress={() => navigation.navigate('Cartones')}
          >
            <Text style={styles.verBtnText}>Ver cartones →</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Info */}
      <View style={styles.ayudaCard}>
        <Text style={styles.ayudaTitle}>¿Cómo funciona?</Text>
        <Text style={styles.ayudaItem}>1. Elige el PDF con los cartones de bingo</Text>
        <Text style={styles.ayudaItem}>2. La app lo envía al servidor</Text>
        <Text style={styles.ayudaItem}>3. Se extrae el número de cada página</Text>
        <Text style={styles.ayudaItem}>4. Se genera una imagen por cartón</Text>
        <Text style={styles.ayudaItem}>5. Los cartones quedan disponibles para vender</Text>
      </View>

    </ScrollView>
  );
}

function StatItem({ label, value, color = '#1E1B4B' }: { label: string; value: number; color?: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F5F6FA' },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },

  selectorBox: {
    backgroundColor: '#fff', borderRadius: 20, padding: 32,
    alignItems: 'center', gap: 8,
    borderWidth: 2, borderColor: '#E5E7EB', borderStyle: 'dashed',
  },
  selectorIcon: { fontSize: 48 },
  selectorTitle: { fontSize: 16, fontWeight: '700', color: '#1E1B4B', textAlign: 'center' },
  selectorSub: { fontSize: 13, color: '#9CA3AF', textAlign: 'center' },

  subirBtn: {
    backgroundColor: '#6C63FF', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  subirBtnDisabled: { backgroundColor: '#A5B4FC' },
  subirBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  infoCard: { backgroundColor: '#EEF0FF', borderRadius: 12, padding: 16 },
  infoText: { color: '#6C63FF', fontSize: 13, textAlign: 'center', lineHeight: 20 },

  resultCard: {
    backgroundColor: '#F0FDF4', borderRadius: 20, padding: 24,
    alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: '#BBF7D0',
  },
  resultIcon: { fontSize: 40 },
  resultTitle: { fontSize: 18, fontWeight: '800', color: '#15803D' },
  resultNombre: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  resultGrid: { flexDirection: 'row', gap: 16, marginVertical: 8 },
  statItem: { alignItems: 'center', gap: 2 },
  statValue: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 11, color: '#6B7280', fontWeight: '600' },
  verBtn: {
    marginTop: 8, backgroundColor: '#22C55E',
    paddingHorizontal: 24, paddingVertical: 12, borderRadius: 50,
  },
  verBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },

  ayudaCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, gap: 8 },
  ayudaTitle: { fontSize: 14, fontWeight: '700', color: '#1E1B4B', marginBottom: 4 },
  ayudaItem: { fontSize: 13, color: '#6B7280', lineHeight: 20 },
});
