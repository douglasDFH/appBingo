import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, ActivityIndicator, Image, Alert, Modal,
} from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api, BASE_URL } from '../services/api';
import type { RootStackParamList } from '../types/navigation';

type CartonDetalleScreenProps = NativeStackScreenProps<RootStackParamList, 'CartonDetalle'>;

const PURPLE = '#6C63FF';
const ESTADO_COLOR: Record<string, string> = {
  disponible: '#22C55E',
  vendido:    '#EF4444',
  reservado:  '#F59E0B',
};

export default function CartonDetalleScreen({ navigation, route }: CartonDetalleScreenProps) {
  const { id } = route.params;
  const [carton, setCarton] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [modalVender, setModalVender] = useState(false);
  const [modalReservar, setModalReservar] = useState(false);
  const [comprador, setComprador] = useState('');
  const [telefono, setTelefono] = useState('');
  const [precio, setPrecio] = useState('');
  const [notas, setNotas] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const data = await api.cartonDetalle(id);
      setCarton(data);
      navigation.setOptions({ title: `Cartón #${data.numero}` });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { cargar(); }, [cargar]);

  const accionVender = async () => {
    setGuardando(true);
    try {
      await api.vender(id, { comprador, telefono, precio: precio ? Number(precio) : null, notas });
      setModalVender(false);
      cargar();
    } catch {
      Alert.alert('Error', 'No se pudo marcar como vendido.');
    } finally {
      setGuardando(false);
    }
  };

  const accionReservar = async () => {
    setGuardando(true);
    try {
      await api.reservar(id, { comprador, telefono });
      setModalReservar(false);
      cargar();
    } catch {
      Alert.alert('Error', 'No se pudo reservar.');
    } finally {
      setGuardando(false);
    }
  };

  const descargarImagen = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      const url = `${BASE_URL.replace('/api', '')}/cartones/${id}/imagen`;

      const cacheDir = new Directory(Paths.cache);
      const output = await File.downloadFileAsync(url, cacheDir);
      const uri = output.uri;

      if (status === 'granted') {
        await MediaLibrary.saveToLibraryAsync(uri);
        Alert.alert('✅ Guardado', `Cartón #${carton.numero} guardado en tu galería.`);
      } else {
        await Sharing.shareAsync(uri, { mimeType: 'image/jpeg' });
      }
    } catch {
      Alert.alert('Error', 'No se pudo descargar la imagen.');
    }
  };

  const accionLiberar = () => {
    Alert.alert('Liberar cartón', '¿Marcar como disponible?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Liberar', style: 'destructive',
        onPress: async () => {
          await api.liberar(id);
          cargar();
        },
      },
    ]);
  };

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" color={PURPLE} /></View>;
  }
  if (!carton) return null;

  const color = ESTADO_COLOR[carton.estado] || '#6B7280';

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      {/* Imagen del cartón */}
      <View style={styles.imagenContainer}>
        {imageError ? (
          <View style={styles.imagenPlaceholder}>
            <Text style={styles.imagenPlaceholderIcon}>🎴</Text>
            <Text style={styles.imagenPlaceholderText}>No se pudo cargar la imagen</Text>
          </View>
        ) : (
          <Image
            source={{ uri: `${BASE_URL.replace('/api', '')}/cartones/${id}/imagen` }}
            style={styles.imagen}
            resizeMode="contain"
            onError={() => setImageError(true)}
          />
        )}
      </View>

      {/* Info principal */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.numero}>Cartón #{carton.numero}</Text>
          <View style={[styles.badge, { backgroundColor: color + '22' }]}>
            <Text style={[styles.badgeText, { color }]}>{carton.estado}</Text>
          </View>
        </View>

        {carton.comprador ? (
          <>
            <InfoRow label="Comprador" value={carton.comprador} />
            {carton.telefono_comprador ? <InfoRow label="Teléfono" value={carton.telefono_comprador} /> : null}
            {carton.precio ? <InfoRow label="Precio" value={`$${Number(carton.precio).toFixed(2)}`} /> : null}
            {carton.notas ? <InfoRow label="Notas" value={carton.notas} /> : null}
            {carton.fecha_venta ? (
              <InfoRow label="Fecha venta" value={new Date(carton.fecha_venta).toLocaleDateString()} />
            ) : null}
          </>
        ) : null}
      </View>

      {/* Descargar */}
      <TouchableOpacity style={styles.descargarBtn} onPress={descargarImagen} activeOpacity={0.8}>
        <Text style={styles.descargarBtnText}>⬇ Descargar imagen del cartón</Text>
      </TouchableOpacity>

      {/* Acciones */}
      <View style={styles.acciones}>
        {carton.estado === 'disponible' && (
          <>
            <ActionBtn label="Vender" color="#EF4444" onPress={() => { setComprador(''); setTelefono(''); setPrecio(''); setNotas(''); setModalVender(true); }} />
            <ActionBtn label="Reservar" color="#F59E0B" onPress={() => { setComprador(''); setTelefono(''); setModalReservar(true); }} />
          </>
        )}
        {carton.estado === 'reservado' && (
          <>
            <ActionBtn label="Vender" color="#EF4444" onPress={() => { setComprador(carton.comprador || ''); setTelefono(carton.telefono_comprador || ''); setPrecio(''); setNotas(''); setModalVender(true); }} />
            <ActionBtn label="Liberar" color="#6B7280" onPress={accionLiberar} />
          </>
        )}
        {carton.estado === 'vendido' && (
          <ActionBtn label="Liberar (devolver)" color="#6B7280" onPress={accionLiberar} />
        )}
      </View>

      {/* Modal Vender */}
      <Modal visible={modalVender} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Vender Cartón #{carton.numero}</Text>
            <Field label="Comprador *" value={comprador} onChange={setComprador} placeholder="Nombre del comprador" />
            <Field label="Teléfono" value={telefono} onChange={setTelefono} placeholder="Número de teléfono" keyboardType="phone-pad" />
            <Field label="Precio" value={precio} onChange={setPrecio} placeholder="0.00" keyboardType="decimal-pad" />
            <Field label="Notas" value={notas} onChange={setNotas} placeholder="Notas opcionales" multiline />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVender(false)}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: '#EF4444' }]}
                onPress={accionVender}
                disabled={guardando || !comprador}
              >
                <Text style={styles.confirmText}>{guardando ? '...' : 'Vender'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Reservar */}
      <Modal visible={modalReservar} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Reservar Cartón #{carton.numero}</Text>
            <Field label="Comprador" value={comprador} onChange={setComprador} placeholder="Nombre (opcional)" />
            <Field label="Teléfono" value={telefono} onChange={setTelefono} placeholder="Teléfono (opcional)" keyboardType="phone-pad" />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalReservar(false)}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: '#F59E0B' }]}
                onPress={accionReservar}
                disabled={guardando}
              >
                <Text style={styles.confirmText}>{guardando ? '...' : 'Reservar'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function ActionBtn({ label, color, onPress }: { label: string; color: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: color }]} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.actionBtnText}>{label}</Text>
    </TouchableOpacity>
  );
}

function Field({ label, value, onChange, placeholder, keyboardType, multiline }: any) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.fieldInput, multiline && { height: 70, textAlignVertical: 'top' }]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F5F6FA' },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  imagenContainer: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', height: 220 },
  imagen: { width: '100%', height: '100%' },
  imagenPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  imagenPlaceholderIcon: { fontSize: 48 },
  imagenPlaceholderText: { fontSize: 13, color: '#9CA3AF' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  numero: { fontSize: 22, fontWeight: '800', color: '#1E1B4B' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 8 },
  infoLabel: { fontSize: 13, color: '#9CA3AF', fontWeight: '600' },
  infoValue: { fontSize: 13, color: '#1F2937', fontWeight: '500', maxWidth: '65%', textAlign: 'right' },
  acciones: { gap: 10 },
  actionBtn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  actionBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  descargarBtn: { backgroundColor: '#3B82F6', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  descargarBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#1E1B4B', marginBottom: 4 },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center', backgroundColor: '#F3F4F6' },
  cancelText: { color: '#6B7280', fontWeight: '700', fontSize: 15 },
  confirmBtn: { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  confirmText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  fieldWrap: { gap: 4 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#6B7280' },
  fieldInput: { backgroundColor: '#F9FAFB', borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB', padding: 12, fontSize: 14, color: '#1F2937' },
});
