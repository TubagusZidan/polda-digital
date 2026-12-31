import React, { useState } from 'react';
import {
  Check,
  Copy,
  Database,
  KeyRound,
  Lock,
  PlugZap,
  RotateCcw,
  ShieldCheck,
  Unplug,
  UserCheck,
} from 'lucide-react';
import {
  clearRuntimeFirebaseConfig,
  firebaseConfigSource,
  firebaseProjectInfo,
  isFirebaseConfigured,
  parseFirebaseConfigInput,
  saveRuntimeFirebaseConfig,
} from '../config/firebase';
import { AUTHORIZED_OFFICERS } from '../config/officers';
import { useAuth } from '../context/AuthContext';
import { resetDemoData } from '../services/archiveService';

interface OfficersSettingsViewProps {
  onNotify: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

const ENV_TEMPLATE = `VITE_FIREBASE_API_KEY=isi_api_key_anda
VITE_FIREBASE_AUTH_DOMAIN=nama-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=nama-project
VITE_FIREBASE_STORAGE_BUCKET=nama-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef

VITE_OFFICER_1_EMAIL=${AUTHORIZED_OFFICERS[0].email}
VITE_OFFICER_1_NAME=${AUTHORIZED_OFFICERS[0].name}
VITE_OFFICER_1_NRP=${AUTHORIZED_OFFICERS[0].nrp}
VITE_OFFICER_1_RANK=${AUTHORIZED_OFFICERS[0].rank}
VITE_OFFICER_1_ROLE=${AUTHORIZED_OFFICERS[0].role}`;

export const OfficersSettingsView: React.FC<OfficersSettingsViewProps> = ({ onNotify }) => {
  const { officer, isDemoMode, sendResetLink } = useAuth();
  const [copied, setCopied] = useState(false);
  const [rawConfigInput, setRawConfigInput] = useState('');

  const handleCopyEnv = async () => {
    try {
      await navigator.clipboard.writeText(ENV_TEMPLATE);
      setCopied(true);
      onNotify('success', 'Template .env disalin', 'Tempelkan ke file .env di root proyek Anda.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('error', 'Gagal menyalin', 'Silakan salin teks secara manual.');
    }
  };

  const handleResetPassword = async (email: string) => {
    const res = await sendResetLink(email);
    onNotify(
      res.ok ? 'success' : 'info',
      res.ok ? 'Email Reset Terkirim' : 'Info Reset Sandi',
      res.message
    );
  };

  const handleResetDemo = () => {
    resetDemoData();
    onNotify('success', 'Data Simulasi Direset', 'Daftar arsip & log contoh telah dikembalikan.');
  };

  const handleQuickConnectFirebase = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFirebaseConfigInput(rawConfigInput);
    if (!parsed) {
      onNotify(
        'error',
        'Format firebaseConfig Tidak Valid',
        'Pastikan Anda menempelkan kode firebaseConfig lengkap dari Firebase Console (apiKey, authDomain, projectId, storageBucket, appId).'
      );
      return;
    }
    saveRuntimeFirebaseConfig(parsed);
    onNotify(
      'success',
      'Firebase Terhubung!',
      `Menghubungkan ke project ${parsed.projectId}. Memuat ulang aplikasi...`
    );
    setTimeout(() => window.location.reload(), 900);
  };

  const handleDisconnectRuntimeFirebase = () => {
    clearRuntimeFirebaseConfig();
    onNotify('info', 'Koneksi Runtime Dihapus', 'Kembali ke Mode Simulasi Lokal...');
    setTimeout(() => window.location.reload(), 700);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Strict 1 Officer Card */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A1628] text-[#D9B441] flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Akun Resmi Pemegang Arsip (Eksklusif 1 Akun)
              </h2>
              <p className="text-xs text-slate-500">
                Sistem dikunci ketat hanya untuk 1 akun polisi ini agar pengelolaan arsip terpusat
                dan aman.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-800">
            <Lock className="w-3.5 h-3.5" />
            1 / 1 AKUN TERKUNCI
          </span>
        </div>

        <div className="p-6 max-w-xl">
          {AUTHORIZED_OFFICERS.map((off) => {
            const isCurrent = officer?.email === off.email;
            return (
              <div
                key={off.id}
                className={`rounded-2xl border p-5 transition ${
                  isCurrent
                    ? 'border-[#C59B27] bg-amber-50/40 shadow-sm'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#0A1628] text-[#D9B441] font-extrabold text-sm flex items-center justify-center shrink-0">
                      {off.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#A67C14] bg-amber-100/80 px-2 py-0.5 rounded">
                          Pemegang Arsip Tunggal
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                            Sedang Aktif
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-1 truncate">{off.name}</h3>
                      <p className="text-xs text-slate-500 truncate">{off.role}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Jabatan</span>
                    <span className="font-semibold text-slate-900">{off.rank}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Email Login</span>
                    <span className="font-mono text-[11px] font-medium text-slate-800 truncate">
                      {off.email}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleResetPassword(off.email)}
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2 transition cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Kirim Tautan Reset Sandi
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Firebase Connection Status & Quick-Connect */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isFirebaseConfigured
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Status Database Firebase</h2>
              <p className="text-xs text-slate-500">
                {isFirebaseConfigured
                  ? 'Terhubung aktif ke Cloud Firestore, Firebase Storage, & Authentication'
                  : 'Saat ini berjalan pada Mode Simulasi Lokal (IndexedDB browser)'}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${
              isFirebaseConfigured
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isFirebaseConfigured ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {isFirebaseConfigured ? 'ONLINE — FIREBASE' : 'DEMO LOKAL'}
          </span>
        </div>

        <div className="p-6 space-y-5 text-xs text-slate-700">
          {isFirebaseConfigured ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <p className="text-[11px] text-slate-500">Project ID</p>
                  <p className="font-mono font-bold text-slate-900 mt-1 truncate">
                    {firebaseProjectInfo.projectId}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <p className="text-[11px] text-slate-500">Auth Domain</p>
                  <p className="font-mono font-bold text-slate-900 mt-1 truncate">
                    {firebaseProjectInfo.authDomain}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <p className="text-[11px] text-slate-500">Storage Bucket</p>
                  <p className="font-mono font-bold text-slate-900 mt-1 truncate">
                    {firebaseProjectInfo.storageBucket}
                  </p>
                </div>
              </div>

              {firebaseConfigSource === 'runtime' && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-xs text-slate-600">
                    Terhubung menggunakan <strong>Koneksi Cepat Browser</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={handleDisconnectRuntimeFirebase}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold px-3 py-1.5 cursor-pointer"
                  >
                    <Unplug className="w-3.5 h-3.5" />
                    Putuskan Koneksi
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Quick Paste Firebase Config */}
              <form
                onSubmit={handleQuickConnectFirebase}
                className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center gap-2 text-blue-950 font-bold text-sm">
                  <PlugZap className="w-4 h-4 text-[#C59B27]" />
                  Hubungkan Otomatis ke Firebase (Tempel <code className="font-mono">firebaseConfig</code>)
                </div>
                <p className="text-xs text-blue-900 leading-relaxed">
                  Salin blok <code className="font-mono bg-white/80 px-1 rounded">const firebaseConfig = {'{ ... }'}</code>{' '}
                  dari <strong>Firebase Console → Project Settings → Web app</strong> lalu tempel di
                  bawah ini. Sistem akan langsung menghubungkan Authentication, Firestore &amp;
                  Storage secara otomatis!
                </p>
                <textarea
                  rows={5}
                  value={rawConfigInput}
                  onChange={(e) => setRawConfigInput(e.target.value)}
                  placeholder={`const firebaseConfig = {\n  apiKey: "AIzaSy...",\n  authDomain: "project-anda.firebaseapp.com",\n  projectId: "project-anda",\n  storageBucket: "project-anda.firebasestorage.app",\n  messagingSenderId: "123456789",\n  appId: "1:123456789:web:abc123"\n};`}
                  className="w-full rounded-xl border border-blue-200 bg-white p-3 font-mono text-[11px] text-slate-900 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!rawConfigInput.trim()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0A1628] hover:bg-[#142847] text-white text-xs font-bold px-4 py-2.5 shadow-sm transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <PlugZap className="w-4 h-4 text-[#D9B441]" />
                    Hubungkan ke Firebase Sekarang
                  </button>
                </div>
              </form>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-2 leading-relaxed">
                <p className="font-bold text-amber-900">
                  Persiapan di Firebase Console (Cukup 1x):
                </p>
                <ol className="list-decimal list-inside space-y-1 text-amber-950">
                  <li>
                    Buat project baru di <strong>console.firebase.google.com</strong> (misal:{' '}
                    <code className="font-mono bg-white/70 px-1 rounded">
                      arsip-binops-poldabanten
                    </code>
                    ).
                  </li>
                  <li>
                    Aktifkan <strong>Authentication (Email/Password)</strong> lalu tambahkan{' '}
                    <strong>TEPAT 1 akun email polisi</strong> pemegang arsip.
                  </li>
                  <li>
                    Aktifkan <strong>Cloud Firestore</strong> dan <strong>Firebase Storage</strong>.
                  </li>
                  <li>
                    Salin isi file{' '}
                    <code className="font-mono bg-white/70 px-1 rounded">firestore.rules</code> dan{' '}
                    <code className="font-mono bg-white/70 px-1 rounded">storage.rules</code>, lalu
                    sesuaikan email resmi pemegang arsipnya.
                  </li>
                </ol>
              </div>
            </>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#C59B27]" />
                Atau Gunakan File <code className="font-mono bg-slate-100 px-1.5 rounded">.env</code>
              </span>
              <button
                type="button"
                onClick={handleCopyEnv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied ? 'Tersalin' : 'Salin Template'}
              </button>
            </div>
            <pre className="rounded-xl bg-[#0A1628] text-slate-200 font-mono text-[11px] p-4 overflow-x-auto leading-relaxed">
              {ENV_TEMPLATE}
            </pre>
          </div>

          {isDemoMode && (
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-slate-900">Reset Data Contoh (Mode Simulasi)</p>
                <p className="text-[11px] text-slate-500">
                  Kembalikan daftar arsip contoh dan log audit awal di browser ini.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Data Demo
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
