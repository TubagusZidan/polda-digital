import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileArchive,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { INSTITUTION } from '../config/constants';
import { AUTHORIZED_OFFICERS, DEMO_ACCESS_PASSWORDS } from '../config/officers';
import { useAuth } from '../context/AuthContext';
import { BinopsEmblem, PoliceShieldWatermark } from './BinopsEmblem';

export const LoginPortal: React.FC = () => {
  const { login, loginWithGoogle, isDemoMode, sendResetLink } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetNotice(null);
    if (!email.trim() || !password) {
      setError('Mohon masukkan email dinas dan kata sandi terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error || 'Akses ditolak.');
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setResetNotice(null);
    setGoogleSubmitting(true);
    const result = await loginWithGoogle();
    setGoogleSubmitting(false);
    if (!result.ok) {
      setError(result.error || 'Login Google gagal.');
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setResetNotice(null);
    if (!email.trim()) {
      setError('Masukkan alamat email petugas resmi Anda terlebih dahulu untuk reset kata sandi.');
      return;
    }
    const res = await sendResetLink(email);
    setResetNotice(res);
  };

  const fillDemoOfficer = (index: 0 = 0) => {
    const target = AUTHORIZED_OFFICERS[index];
    setEmail(target.email);
    setPassword(DEMO_ACCESS_PASSWORDS[target.email] || '');
    setError(null);
    setResetNotice(null);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#081221]">
      {/* Left Institutional Brand Panel */}
      <div className="relative lg:w-[54%] bg-gradient-to-br from-[#060E1A] via-[#0B1930] to-[#112647] text-white overflow-hidden flex flex-col justify-between p-8 sm:p-12 lg:p-14">
        <div className="absolute inset-0 bg-police-grid pointer-events-none" aria-hidden="true" />
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <PoliceShieldWatermark className="w-[380px] h-[440px] text-[#E8CF78] opacity-[0.05]" />
        </div>
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#C59B27]/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

        {/* Header crest */}
        <div className="relative z-10 flex items-center gap-4">
          <BinopsEmblem className="w-16 h-16 sm:w-20 sm:h-20" />
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#D9B441] uppercase">
              {INSTITUTION.agency}
            </p>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
              {INSTITUTION.polda} • {INSTITUTION.directorate}
            </h2>
            <p className="text-xs text-slate-300/90 mt-0.5">
              Polisi Bersama Masyarakat — Melindungi, Mengayomi dan Melayani
            </p>
          </div>
        </div>

        {/* Main message */}
        <div className="relative z-10 my-10 lg:my-0 max-w-xl rounded-2xl bg-[#060E1A]/55 backdrop-blur-[3px] border border-white/10 p-6 sm:p-7 shadow-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/35 bg-[#C59B27]/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#E8CF78] uppercase mb-6">
            <Lock className="w-3.5 h-3.5" />
            Portal Terbatas • Ruangan {INSTITUTION.subUnit}
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold leading-[1.2] tracking-tight text-white">
            Elektronik Management Arsip{' '}
            <span className="text-[#D9B441]">Bagbinopsnal Ditreskrimum Polda Banten</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
            Sistem Informasi Pengarsipan Digital terpadu untuk penyimpanan dokumen resmi, berkas
            perkara, foto dokumentasi, serta rekaman video ruangan{' '}
            <span className="text-white font-semibold">BINOPS Ditreskrimum Polda Banten</span>.
          </p>

          {/* Key institutional pillars */}
          <div className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <Users className="w-5 h-5 text-[#D9B441] mb-2.5" />
              <p className="text-sm font-semibold text-white">Hanya 1 Pemegang</p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Akses dikunci ketat khusus 1 akun polisi pemegang arsip resmi.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <FileArchive className="w-5 h-5 text-[#D9B441] mb-2.5" />
              <p className="text-sm font-semibold text-white">Multi-Format</p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Arsip PDF, Word, Excel, ZIP, foto resolusi tinggi, &amp; video.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <Database className="w-5 h-5 text-[#D9B441] mb-2.5" />
              <p className="text-sm font-semibold text-white">Basis Firebase</p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Tersimpan di Cloud Firestore &amp; Storage dengan audit trail.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom classification footer */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <span>
              {isDemoMode
                ? 'Status: Mode Simulasi Lokal (Menunggu Koneksi Firebase)'
                : 'Status: Terhubung Firebase Cloud Security'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-400 uppercase tracking-wider">
            {INSTITUTION.location}
          </span>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="relative flex-1 bg-[#F4F6FA] flex items-center justify-center p-6 sm:p-10 lg:p-14 overflow-hidden">
        <div className="absolute inset-0 bg-police-grid-light pointer-events-none" aria-hidden="true" />
        <div className="relative z-10 w-full max-w-md animate-fade-in-up">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xl shadow-slate-900/10 p-7 sm:p-9">
            {/* Form header */}
            <div className="mb-7">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-2.5 py-1 text-[11px] font-semibold text-[#E8CF78]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  OTORISASI TERBATAS
                </div>
                <span className="font-mono text-[11px] font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
                  1 / 1 AKUN RESMI
                </span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                Masuk Portal Arsip
              </h2>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                Hanya 1 akun pemegang arsip resmi yang diizinkan masuk. Registrasi mandiri ditutup
                demi keamanan dokumen.
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span className="leading-relaxed font-medium">{error}</span>
              </div>
            )}

            {resetNotice && (
              <div
                className={`mb-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs ${
                  resetNotice.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
              >
                {resetNotice.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                )}
                <span className="leading-relaxed font-medium">{resetNotice.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Email Dinas Petugas
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="petugas1.binops@poldabanten.polri.go.id"
                    className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/30 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] font-semibold text-[#1E3A64] hover:text-[#A67C14] transition-colors"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi akun resmi"
                    className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-11 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/30 transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || googleSubmitting}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A1628] hover:bg-[#142847] text-white font-semibold text-sm py-3 px-4 shadow-md shadow-navy-900/15 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Lock className="w-4 h-4 text-[#D9B441]" />
                {submitting ? 'Memverifikasi Otorisasi...' : 'Masuk ke Ruang Arsip'}
              </button>
            </form>

            {!isDemoMode && (
              <div className="mt-5">
                <div className="relative flex items-center justify-center mb-4">
                  <div className="border-t border-slate-200 w-full" />
                  <span className="bg-white px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider shrink-0">
                    atau
                  </span>
                  <div className="border-t border-slate-200 w-full" />
                </div>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={submitting || googleSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm py-2.5 px-4 shadow-xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  {googleSubmitting ? 'Menghubungkan Akun Google...' : 'Masuk dengan Akun Google'}
                </button>
                <p className="text-[11px] text-slate-500 text-center mt-2 leading-relaxed">
                  Verifikasi 2 langkah / kode OTP ditangani otomatis oleh keamanan Akun Google Anda.
                </p>
              </div>
            )}

            {/* Demo-mode quick selector — automatically hidden when real Firebase .env is configured */}
            {isDemoMode && (
              <div className="mt-6 pt-5 border-t border-slate-200">
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    Mode Simulasi Lokal — Pilih Akun Demo
                  </p>
                </div>
                <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
                  Kredensial Firebase belum dihubungkan. Klik akun pemegang arsip di bawah untuk
                  menguji portal (panel ini hilang otomatis saat terhubung ke Firebase asli):
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {AUTHORIZED_OFFICERS.map((off) => (
                    <button
                      key={off.id}
                      type="button"
                      onClick={() => fillDemoOfficer(0)}
                      className="flex items-center gap-3 w-full text-left rounded-xl border border-slate-200 hover:border-[#C59B27] hover:bg-amber-50/40 bg-slate-50/70 px-3 py-2.5 transition cursor-pointer group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#0A1628] text-[#D9B441] text-xs font-bold flex items-center justify-center shrink-0">
                        {off.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          Pemegang Arsip: {off.name}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono truncate">
                          {off.email}
                        </p>
                      </div>
                      <UserCheck className="w-4 h-4 text-slate-400 group-hover:text-[#A67C14] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="text-center text-[11px] text-slate-500 mt-5 leading-relaxed">
            Seluruh aktivitas masuk, unggah, unduh, perubahan, dan penghapusan arsip tercatat secara
            otomatis dalam <span className="font-semibold text-slate-700">Log Audit Internal</span>.
          </p>
        </div>
      </div>
    </div>
  );
};
