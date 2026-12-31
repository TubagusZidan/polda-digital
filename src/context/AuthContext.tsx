import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';
import { DEMO_ACCESS_PASSWORDS, findAuthorizedOfficer } from '../config/officers';
import { recordAuditLog } from '../services/archiveService';
import type { OfficerProfile } from '../types/archive';

const DEMO_SESSION_KEY = 'binops_polda_banten_session_v1';

interface AuthContextValue {
  officer: OfficerProfile | null;
  loading: boolean;
  isDemoMode: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  sendResetLink: (email: string) => Promise<{ ok: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function translateFirebaseAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi dinas tidak sesuai. Periksa kembali kredensial Anda.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan login gagal. Akun dikunci sementara demi keamanan, coba lagi beberapa saat.';
    case 'auth/network-request-failed':
      return 'Koneksi ke server Firebase gagal. Pastikan jaringan internet Anda aktif.';
    case 'auth/user-disabled':
      return 'Akun petugas ini sedang dinonaktifkan oleh administrator Firebase.';
    case 'auth/popup-closed-by-user':
      return 'Jendela login Google ditutup sebelum proses selesai.';
    case 'auth/popup-blocked':
      return 'Pop-up login Google diblokir oleh browser. Izinkan pop-up untuk situs ini lalu coba lagi.';
    case 'auth/unauthorized-domain':
      return 'Domain ini belum diizinkan di Firebase Authentication (Settings -> Authorized domains).';
    default:
      return 'Gagal memverifikasi akses. Silakan periksa kembali email dan kata sandi Anda.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [officer, setOfficer] = useState<OfficerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const firebaseAuth = auth;
      const unsub = onAuthStateChanged(firebaseAuth, async (user) => {
        if (!user) {
          setOfficer(null);
          setLoading(false);
          return;
        }
        const matched = findAuthorizedOfficer(user.email);
        if (!matched) {
          // Strict enforcement: force sign-out if email is not one of the 2 authorized officers
          await signOut(firebaseAuth).catch(() => {});
          setOfficer(null);
          setLoading(false);
          return;
        }
        setOfficer(matched);
        setLoading(false);
      });
      return unsub;
    }

    // Demo Mode: restore active officer from sessionStorage
    const savedEmail = sessionStorage.getItem(DEMO_SESSION_KEY);
    const matched = findAuthorizedOfficer(savedEmail);
    setOfficer(matched);
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matchedOfficer = findAuthorizedOfficer(normalizedEmail);

    if (!matchedOfficer) {
      return {
        ok: false,
        error:
          'Akses Ditolak. Email ini bukan akun resmi pemegang arsip ruangan BINOPS Ditreskrimum Polda Banten.',
      };
    }

    if (isFirebaseConfigured && auth) {
      try {
        const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
        const verified = findAuthorizedOfficer(cred.user.email);
        if (!verified) {
          await signOut(auth);
          return {
            ok: false,
            error: 'Akun tidak memiliki otorisasi ruangan BINOPS Ditreskrimum Polda Banten.',
          };
        }
        setOfficer(verified);
        await recordAuditLog({
          actor: verified,
          action: 'LOGIN',
          detail: `Berhasil masuk ke portal arsip BINOPS (Slot Petugas #${verified.slotNumber})`,
        });
        return { ok: true };
      } catch (err) {
        const code = typeof err === 'object' && err && 'code' in err ? String(err.code) : '';
        return { ok: false, error: translateFirebaseAuthError(code) };
      }
    }

    // Demo Mode authentication
    await new Promise((r) => setTimeout(r, 380));
    const expected = DEMO_ACCESS_PASSWORDS[normalizedEmail];
    if (!expected || password !== expected) {
      return {
        ok: false,
        error: 'Kata sandi simulasi tidak sesuai. Gunakan kredensial demo yang tertera di bawah.',
      };
    }

    sessionStorage.setItem(DEMO_SESSION_KEY, normalizedEmail);
    setOfficer(matchedOfficer);
    await recordAuditLog({
      actor: matchedOfficer,
      action: 'LOGIN',
      detail: `Masuk ke portal arsip BINOPS dalam Mode Simulasi (Slot Petugas #${matchedOfficer.slotNumber})`,
    });
    return { ok: true };
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth) {
      return {
        ok: false,
        error:
          'Login Google aktif setelah Firebase dihubungkan dan provider Google diaktifkan di Firebase Console.',
      };
    }

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const verified = findAuthorizedOfficer(cred.user.email);

      if (!verified) {
        const attemptedEmail = cred.user.email || '(tidak diketahui)';
        await signOut(auth).catch(() => {});
        return {
          ok: false,
          error: `Akses Ditolak. Akun Google (${attemptedEmail}) bukan email resmi pemegang arsip ruangan BINOPS Ditreskrimum Polda Banten.`,
        };
      }

      setOfficer(verified);
      await recordAuditLog({
        actor: verified,
        action: 'LOGIN',
        detail: `Berhasil masuk via Akun Google (${verified.email})`,
      });
      return { ok: true };
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String(err.code) : '';
      return { ok: false, error: translateFirebaseAuthError(code) };
    }
  }, []);

  const logout = useCallback(async () => {
    if (officer) {
      await recordAuditLog({
        actor: officer,
        action: 'LOGOUT',
        detail: `Keluar dari sesi portal arsip BINOPS (Slot Petugas #${officer.slotNumber})`,
      }).catch(() => {});
    }

    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    } else {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
    }
    setOfficer(null);
  }, [officer]);

  const sendResetLink = useCallback(async (email: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = findAuthorizedOfficer(normalizedEmail);
    if (!matched) {
      return {
        ok: false,
        message: 'Email tidak terdaftar sebagai akun resmi pemegang arsip ruangan BINOPS.',
      };
    }
    if (!isFirebaseConfigured || !auth) {
      return {
        ok: false,
        message:
          'Reset kata sandi melalui email aktif setelah Firebase dihubungkan melalui file .env.',
      };
    }
    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
      return {
        ok: true,
        message: `Tautan atur ulang kata sandi telah dikirim ke ${normalizedEmail}.`,
      };
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String(err.code) : '';
      return { ok: false, message: translateFirebaseAuthError(code) };
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        officer,
        loading,
        isDemoMode: !isFirebaseConfigured,
        login,
        loginWithGoogle,
        logout,
        sendResetLink,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
}
