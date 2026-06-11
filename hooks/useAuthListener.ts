import { onAuthStateChanged } from "firebase/auth";
import { get, ref } from "firebase/database";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { auth, db } from "../lib/firebase";
import { setUser } from "../redux/slices/authSlices";

export default function useAuthListener() {
  const dispatch = useDispatch();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Fetch nama dari Realtime Database
        const snapshot = await get(ref(db, `users/${user.uid}`));
        const userData = snapshot.val();

        dispatch(
          setUser({
            uid: user.uid,
            email: user.email,
            namaLengkap: userData?.namaLengkap ?? null, // sesuaikan field name di database Anda
            saldo: userData?.saldo ?? 0, // default saldo 0 jika tidak ada
          }),
        );
      } else {
        dispatch(setUser(null));
      }
    });

    return unsubscribe;
  }, []);
}
