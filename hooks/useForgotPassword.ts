import bcrypt from "bcryptjs";
import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";
import { router } from "expo-router";
import { PhoneAuthProvider, signInWithCredential } from "firebase/auth";
import { get, getDatabase, ref, update } from "firebase/database";
import { useRef } from "react";
import { useDispatch } from "react-redux";
import { auth } from "../lib/firebase";
import type { RootState } from "../redux";
import { store } from "../redux";
import { clearResetState, setResetError, setResetPhone, setResetUserId, setResetVerificationId, setResettingPassword } from "../redux/slices/authSlices";

export const useForgotPassword = () => {
  const dispatch = useDispatch();
  const recaptchaVerifier = useRef<FirebaseRecaptchaVerifierModal>(null);

  // Step 1: Cek nomor HP di RTDB lalu kirim OTP
  const sendOtp = async (phoneNumber: string) => {
    try {
      dispatch(setResettingPassword(true));
      dispatch(setResetError(null));

      const formattedPhone = phoneNumber.startsWith("+") ? phoneNumber : `+62${phoneNumber.replace(/^0/, "")}`;

      // Cek nomor HP di Realtime Database: users/[userid]/noHP
      const db = getDatabase();
      const usersRef = ref(db, "users");
      const snapshot = await get(usersRef);

      if (!snapshot.exists()) {
        dispatch(setResetError("Nomor HP tidak terdaftar di sistem"));
        return;
      }

      // Cari user yang noHP-nya cocok
      let matchedUserId: string | null = null;
      snapshot.forEach((childSnapshot) => {
        const userData = childSnapshot.val();
        if (userData.noHP === formattedPhone) {
          matchedUserId = childSnapshot.key;
        }
      });

      if (!matchedUserId) {
        dispatch(setResetError("Nomor HP tidak terdaftar di sistem"));
        return;
      }

      // Simpan userId ke Redux untuk dipakai saat update password
      dispatch(setResetUserId(matchedUserId));

      // Kirim OTP via Firebase Phone Auth
      const provider = new PhoneAuthProvider(auth);
      const verificationId = await provider.verifyPhoneNumber(formattedPhone, recaptchaVerifier.current!);

      dispatch(setResetPhone(formattedPhone));
      dispatch(setResetVerificationId(verificationId));
      router.push("../(auth)/otp-verify");
    } catch (error: any) {
      dispatch(setResetError(error.message ?? "Gagal mengirim OTP"));
    } finally {
      dispatch(setResettingPassword(false));
    }
  };

  // Step 2: Verifikasi kode OTP
  const verifyOtp = async (verificationId: string, otpCode: string) => {
    try {
      dispatch(setResettingPassword(true));
      dispatch(setResetError(null));

      const credential = PhoneAuthProvider.credential(verificationId, otpCode);
      await signInWithCredential(auth, credential);

      router.push("../(auth)/new-password");
    } catch (error: any) {
      dispatch(setResetError("Kode OTP tidak valid atau sudah kedaluwarsa"));
      throw error;
    } finally {
      dispatch(setResettingPassword(false));
    }
  };

  // Step 3: Update password baru ke Realtime Database
  const updatePassword = async (newPassword: string) => {
    try {
      dispatch(setResettingPassword(true));
      dispatch(setResetError(null));

      // Ambil userId dari Redux
      const state = store.getState() as RootState;
      const userId = state.auth.resetUserId;

      if (!userId) {
        dispatch(setResetError("Sesi reset password tidak valid"));
        return;
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update ke Realtime Database: users/[userId]/password
      const db = getDatabase();
      await update(ref(db, `users/${userId}`), {
        password: hashedPassword,
        updatedAt: new Date().toISOString(),
      });

      dispatch(clearResetState());
      router.replace("/signin");
    } catch (error: any) {
      dispatch(setResetError("Gagal memperbarui password"));
      throw error;
    } finally {
      dispatch(setResettingPassword(false));
    }
  };

  return { sendOtp, verifyOtp, updatePassword, recaptchaVerifier };
};
