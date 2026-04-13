import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { useForgotPassword } from "../../hooks/useForgotPassword";
import type { RootState } from "../../redux";

export default function OtpVerifyScreen() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef<TextInput[]>([]);

  const { verifyOtp, sendOtp } = useForgotPassword();
  const { isResettingPassword, resetError, resetVerificationId, resetPhone } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6 || !resetVerificationId) return;
    await verifyOtp(resetVerificationId, code);
  };

  const handleResend = async () => {
    if (!resetPhone) return;
    setOtp(["", "", "", "", "", ""]);
    setCountdown(60);
    await sendOtp(resetPhone);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verifikasi OTP</Text>
      <Text style={styles.subtitle}>Kode dikirim ke {resetPhone}</Text>

      <View style={styles.otpRow}>
        {otp.map((digit, i) => (
          <TextInput
            key={i}
            ref={(el) => {
              if (el) inputRefs.current[i] = el;
            }}
            style={[styles.otpInput, digit ? styles.otpFilled : null]}
            value={digit}
            onChangeText={(v) => handleOtpChange(v.slice(-1), i)}
            onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
            keyboardType="number-pad"
            maxLength={1}
            textAlign="center"
          />
        ))}
      </View>

      {resetError && <Text style={styles.errorText}>{resetError}</Text>}

      <TouchableOpacity style={[styles.button, isResettingPassword && styles.buttonDisabled]} onPress={handleVerify} disabled={isResettingPassword || otp.join("").length !== 6}>
        {isResettingPassword ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verifikasi</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={handleResend} disabled={countdown > 0} style={styles.resendButton}>
        <Text style={[styles.resendText, countdown > 0 && styles.resendDisabled]}>{countdown > 0 ? `Kirim ulang (${countdown}s)` : "Kirim ulang OTP"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: "center", backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "700", color: "#1a1a1a", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#666", marginBottom: 32 },
  otpRow: { flexDirection: "row", gap: 10, justifyContent: "center", marginBottom: 24 },
  otpInput: {
    width: 46,
    height: 56,
    borderWidth: 1.5,
    borderColor: "#ddd",
    borderRadius: 10,
    fontSize: 22,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  otpFilled: { borderColor: "#4F46E5", backgroundColor: "#F0EFFE" },
  button: {
    backgroundColor: "#4F46E5",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  errorText: { color: "#E24B4A", fontSize: 13, marginBottom: 12 },
  resendButton: { marginTop: 20, alignItems: "center" },
  resendText: { color: "#4F46E5", fontSize: 14, fontWeight: "500" },
  resendDisabled: { color: "#aaa" },
});
