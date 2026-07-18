import React from "react";
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { REJECTION_REASONS } from "../../constants/orderConstants";

interface Props {
  visible: boolean;
  selectedReason: string;
  customReason: string;
  isLoading: boolean;
  onSelectReason: (reason: string) => void;
  onChangeCustomReason: (text: string) => void;
  onReject: () => void;
  onCancel: () => void;
}

export function RejectOrderModal({ visible, selectedReason, customReason, isLoading, onSelectReason, onChangeCustomReason, onReject, onCancel }: Props) {
  const canSubmit = selectedReason !== "Lainnya" || customReason.trim().length > 0;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <Text style={styles.title}>Tolak Pesanan</Text>
          <Text style={styles.subtitle}>Pilih alasan penolakan. Pembeli akan menerima notifikasi.</Text>

          {/* Reason options */}
          <ScrollView showsVerticalScrollIndicator={false} style={styles.reasonList}>
            {REJECTION_REASONS.map((reason) => {
              const isSelected = selectedReason === reason;
              return (
                <TouchableOpacity key={reason} style={[styles.reasonOption, isSelected && styles.reasonOptionSelected]} onPress={() => onSelectReason(reason)}>
                  <View style={[styles.radio, isSelected && styles.radioSelected]}>{isSelected && <View style={styles.radioDot} />}</View>
                  <Text style={[styles.reasonText, isSelected && styles.reasonTextSelected]}>{reason}</Text>
                </TouchableOpacity>
              );
            })}

            {/* Custom reason input */}
            {selectedReason === "Lainnya" && (
              <TextInput style={styles.customInput} placeholder="Tuliskan alasan penolakan..." placeholderTextColor="#9CA3AF" value={customReason} onChangeText={onChangeCustomReason} multiline numberOfLines={3} textAlignVertical="top" />
            )}
          </ScrollView>

          {/* Warning */}
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>⚠️ Tindakan ini tidak dapat dibatalkan. Pastikan Anda yakin sebelum menolak pesanan.</Text>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} disabled={isLoading}>
              <Text style={styles.cancelText}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.rejectBtn, (!canSubmit || isLoading) && styles.disabledBtn]} onPress={onReject} disabled={!canSubmit || isLoading}>
              {isLoading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.rejectText}>✕ Tolak Pesanan</Text>}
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
    maxHeight: "85%",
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
    marginBottom: 16,
  },
  reasonList: {
    maxHeight: 280,
    marginBottom: 12,
  },
  reasonOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    marginBottom: 8,
    backgroundColor: "#FAFAFA",
  },
  reasonOptionSelected: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: "#EF4444",
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#EF4444",
  },
  reasonText: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "500",
  },
  reasonTextSelected: {
    color: "#DC2626",
    fontWeight: "600",
  },
  customInput: {
    borderWidth: 1.5,
    borderColor: "#EF4444",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: "#111827",
    marginTop: 4,
    marginBottom: 8,
    minHeight: 80,
    backgroundColor: "#FEF2F2",
  },
  warningBox: {
    backgroundColor: "#FFFBEB",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  warningText: {
    fontSize: 12,
    color: "#92400E",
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
  rejectBtn: {
    flex: 2,
    backgroundColor: "#EF4444",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  rejectText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
  disabledBtn: {
    opacity: 0.4,
  },
});
