import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";
import { setItemDetail } from "@/redux/slices/goobarSlice";

// ============================================================================
// TYPES
// ============================================================================

interface PackageType {
  id: string;
  name: string;
  maxWeight: number | null;
  icon: string;
  description: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const PACKAGE_TYPES: PackageType[] = [
  {
    id: "small",
    name: "Paket Kecil",
    maxWeight: 5,
    icon: "cube-outline",
    description: "Maks 5 kg",
  },
  {
    id: "medium",
    name: "Paket Sedang",
    maxWeight: 20,
    icon: "cube-outline",
    description: "Maks 20 kg",
  },
  {
    id: "large",
    name: "Paket Besar",
    maxWeight: 100,
    icon: "cube-outline",
    description: "Maks 100 kg",
  },
  {
    id: "custom",
    name: "Kustom",
    maxWeight: null,
    icon: "construct-outline",
    description: "Berat bebas",
  },
];

// ============================================================================
// COLORS
// ============================================================================

const Colors = {
  primary: "#6366F1",
  primaryDark: "#4F46E5",
  primaryLight: "#E0E7FF",
  primaryMuted: "#EEF2FF",
  white: "#FFFFFF",
  background: "#F8FAFC",
  text: "#1E293B",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  success: "#10B981",
  successLight: "#D1FAE5",
  warning: "#EAB308",
  warningLight: "#FEF9C3",
  danger: "#EF4444",
  cardBg: "#FFFFFF",
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function EditItemDetailScreen() {
  const router = useRouter();
  const dispatch = useDispatch();

  // Local state
  const [itemName, setItemName] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [customWeight, setCustomWeight] = useState("");
  const [weightError, setWeightError] = useState("");

  // Handle package selection
  const handlePackageSelect = (packageId: string) => {
    setSelectedPackage(packageId);
    setWeightError("");

    // Reset custom weight if not custom package
    if (packageId !== "custom") {
      setCustomWeight("");
    }
  };

  // Validate and get weight value
  const getWeightValue = (): number | null => {
    const selectedPkg = PACKAGE_TYPES.find((p) => p.id === selectedPackage);
    if (!selectedPkg) return null;

    if (selectedPkg.id === "custom") {
      const weight = parseFloat(customWeight);
      if (isNaN(weight) || weight <= 0) {
        setWeightError("Masukkan berat yang valid");
        return null;
      }
      setWeightError("");
      return weight;
    }

    return selectedPkg.maxWeight;
  };

  // Handle save
  const handleSave = () => {
    const weight = getWeightValue();

    if (!itemName.trim()) {
      return;
    }

    if (!selectedPackage) {
      return;
    }

    if (weight === null) {
      return;
    }

    const selectedPkg = PACKAGE_TYPES.find((p) => p.id === selectedPackage);
    const packageName = selectedPkg?.name || "";

    // Save to Redux store
    dispatch(
      setItemDetail({
        itemName: itemName.trim(),
        itemWeight: weight.toString(),
        packageName,
      })
    );

    // Navigate back
    router.back();
  };

  // Check if save button should be enabled
  const isSaveEnabled = itemName.trim().length > 0 && selectedPackage !== null;

  // Check if custom weight input should show
  const showCustomWeightInput = selectedPackage === "custom";

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={24} color={Colors.text} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Edit Detail Barang</Text>
              <View style={styles.headerRight} />
            </View>

            {/* Form Content */}
            <View style={styles.form}>
              {/* Item Name Input */}
              <View style={styles.inputSection}>
                <Text style={styles.inputLabel}>Nama Barang</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="pricetag-outline" size={20} color={Colors.textSecondary} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Masukkan nama barang"
                    placeholderTextColor={Colors.textMuted}
                    value={itemName}
                    onChangeText={setItemName}
                    returnKeyType="next"
                  />
                  {itemName.length > 0 && (
                    <TouchableOpacity onPress={() => setItemName("")}>
                      <Ionicons name="close-circle" size={20} color={Colors.textMuted} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* Package Selection */}
              <View style={styles.inputSection}>
                <Text style={styles.inputLabel}>Paket</Text>
                <View style={styles.packageGrid}>
                  {PACKAGE_TYPES.map((pkg) => (
                    <TouchableOpacity
                      key={pkg.id}
                      style={[
                        styles.packageBtn,
                        selectedPackage === pkg.id && styles.packageBtnSelected,
                      ]}
                      onPress={() => handlePackageSelect(pkg.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={pkg.icon as any}
                        size={24}
                        color={
                          selectedPackage === pkg.id
                            ? Colors.primary
                            : Colors.textSecondary
                        }
                      />
                      <Text
                        style={[
                          styles.packageName,
                          selectedPackage === pkg.id && styles.packageNameSelected,
                        ]}
                      >
                        {pkg.name}
                      </Text>
                      <Text
                        style={[
                          styles.packageDesc,
                          selectedPackage === pkg.id && styles.packageDescSelected,
                        ]}
                      >
                        {pkg.description}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Custom Weight Input - Shows only when Custom is selected */}
              {showCustomWeightInput && (
                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Berat (kg)</Text>
                  <View style={[styles.inputWrapper, weightError ? styles.inputError : null]}>
                    <Ionicons name="scale-outline" size={20} color={Colors.textSecondary} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="Masukkan berat dalam kg"
                      placeholderTextColor={Colors.textMuted}
                      value={customWeight}
                      onChangeText={setCustomWeight}
                      keyboardType="decimal-pad"
                      returnKeyType="done"
                    />
                    <Text style={styles.unitText}>kg</Text>
                  </View>
                  {weightError ? (
                    <Text style={styles.errorText}>{weightError}</Text>
                  ) : null}
                </View>
              )}

              {/* Selected Weight Display */}
              {selectedPackage && !showCustomWeightInput && (
                <View style={styles.selectedWeightDisplay}>
                  <View style={styles.selectedWeightRow}>
                    <Ionicons name="scale-outline" size={20} color={Colors.success} />
                    <Text style={styles.selectedWeightText}>
                      Berat:{" "}
                      {PACKAGE_TYPES.find((p) => p.id === selectedPackage)?.maxWeight} kg
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Bottom Save Button */}
            <View style={styles.bottomAction}>
              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  !isSaveEnabled && styles.saveBtnDisabled,
                ]}
                onPress={handleSave}
                disabled={!isSaveEnabled}
                activeOpacity={0.8}
              >
                <Ionicons name="checkmark" size={22} color={Colors.white} />
                <Text style={styles.saveBtnText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
  },

  // ─── Header ────────────────────────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  headerRight: {
    width: 40,
  },

  // ─── Form ─────────────────────────────────────────────────────────────────
  form: {
    flex: 1,
    padding: 16,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    marginLeft: 10,
    padding: 0,
  },
  unitText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  errorText: {
    fontSize: 12,
    color: Colors.danger,
    marginTop: 4,
    marginLeft: 4,
  },

  // ─── Package Grid ───────────────────────────────────────────────────────────
  packageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
  },
  packageBtn: {
    width: "46%",
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    margin: 6,
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.border,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  packageBtnSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryMuted,
  },
  packageName: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    marginTop: 8,
  },
  packageNameSelected: {
    color: Colors.primary,
  },
  packageDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  packageDescSelected: {
    color: Colors.primaryDark,
  },

  // ─── Selected Weight Display ────────────────────────────────────────────────
  selectedWeightDisplay: {
    backgroundColor: Colors.successLight,
    borderRadius: 12,
    padding: 16,
    marginTop: -8,
  },
  selectedWeightRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  selectedWeightText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.success,
    marginLeft: 10,
  },

  // ─── Bottom Action ─────────────────────────────────────────────────────────
  bottomAction: {
    padding: 16,
    backgroundColor: Colors.white,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  saveBtnDisabled: {
    backgroundColor: Colors.textMuted,
    ...Platform.select({
      ios: {
        shadowColor: "transparent",
      },
      android: {
        elevation: 0,
      },
    }),
  },
  saveBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },
});
