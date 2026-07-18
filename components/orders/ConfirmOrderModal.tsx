import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import { ActivityIndicator, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  visible: boolean;
  estimatedShipping: Date;
  isLoading: boolean;
  onChangeDate: (date: Date) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmOrderModal({ visible, estimatedShipping, isLoading, onChangeDate, onConfirm, onCancel }: Props) {
  const [showPicker, setShowPicker] = useState(false);

  const formattedDate = estimatedShipping.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Handle */}
          <View style={styles.handle} />

          <Text style={styles.title}>Konfirmasi Pesanan</Text>
          <Text style={styles.subtitle}>Tentukan estimasi pengiriman untuk pembeli</Text>

          {/* Date Picker */}
          <Text style={styles.label}>Estimasi Tanggal Pengiriman</Text>
          <TouchableOpacity style={styles.dateButton} onPress={() => setShowPicker(true)}>
            <Text style={styles.dateIcon}>📅</Text>
            <Text style={styles.dateText}>{formattedDate}</Text>
          </TouchableOpacity>

          {showPicker && (
            <DateTimePicker
              value={estimatedShipping}
              mode="date"
              minimumDate={new Date()}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(_, selectedDate) => {
                setShowPicker(Platform.OS === "ios");
                if (selectedDate) onChangeDate(selectedDate);
              }}
            />
          )}

          {/* Info box */}
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>💡 Pembeli akan menerima notifikasi konfirmasi beserta estimasi pengiriman ini.</Text>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} disabled={isLoading}>
              <Text style={styles.cancelText}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.confirmBtn, isLoading && styles.disabledBtn]} onPress={onConfirm} disabled={isLoading}>
              {isLoading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.confirmText}>✓ Terima Pesanan</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderColor: "#22C55E",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    backgroundColor: "#F0FDF4",
  },
  dateIcon: {
    fontSize: 18,
  },
  dateText: {
    fontSize: 14,
    color: "#166534",
    fontWeight: "600",
  },
  infoBox: {
    backgroundColor: "#EFF6FF",
    borderRadius: 10,
    padding: 12,
    marginBottom: 24,
  },
  infoText: {
    fontSize: 12,
    color: "#1D4ED8",
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
  confirmBtn: {
    flex: 2,
    backgroundColor: "#22C55E",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  confirmText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
  disabledBtn: {
    opacity: 0.6,
  },
});
