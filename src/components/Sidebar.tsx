import React from 'react';
import {
  BookOpen,
  FileText,
  Film,
  FolderArchive,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { ViewRoute } from '../types/archive';
import { BinopsEmblem } from './BinopsEmblem';

interface SidebarProps {
  activeRoute: ViewRoute;
  onNavigate: (route: ViewRoute) => void;
  onOpenUpload: () => void;
  counts: {
    all: number;
    dokumen: number;
    foto: number;
    video: number;
    rahasia: number;
    register: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  onOpenUpload,
  counts,
  mobileOpen,
  onCloseMobile,
}) => {
  const { officer, logout, isDemoMode } = useAuth();

  const mainNav: Array<{
    id: ViewRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    highlight?: boolean;
  }> = [
    { id: 'dashboard', label: 'Dashboard Ringkasan', icon: LayoutDashboard },
    { id: 'register', label: 'Buku Register (B.01–B.19)', icon: BookOpen, count: counts.register },
    { id: 'all', label: 'Semua Arsip', icon: FolderArchive, count: counts.all },
    { id: 'dokumen', label: 'Dokumen & Surat', icon: FileText, count: counts.dokumen },
    { id: 'foto', label: 'Foto Dokumentasi', icon: ImageIcon, count: counts.foto },
    { id: 'video', label: 'Video Rekaman', icon: Film, count: counts.video },
    {
      id: 'rahasia',
      label: 'Arsip Rahasia',
      icon: ShieldAlert,
      count: counts.rahasia,
      highlight: true,
    },
  ];

  const systemNav: Array<{
    id: ViewRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'audit', label: 'Log Audit Aktivitas', icon: History },
    { id: 'settings', label: 'Akun & Firebase', icon: Settings },
  ];

  const handleSelect = (route: ViewRoute) => {
    onNavigate(route);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0A1628] text-slate-200 border-r border-white/[0.06]">
      {/* Brand header */}
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-4 border-b border-white/[0.08]">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left cursor-pointer group"
        >
          <BinopsEmblem className="w-10 h-10 shrink-0 transition-transform group-hover:scale-[1.03]" />
          <div className="min-w-0">
            <span className="block text-xs font-extrabold tracking-tight text-white leading-snug">
              Elektronik Management Arsip
            </span>
            <p className="text-[10.5px] font-semibold text-[#E8CF78] leading-tight mt-0.5">
              Bagbinopsnal Ditreskrimum Polda Banten
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          aria-label="Tutup menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary upload button */}
      <div className="px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => {
            onOpenUpload();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#D9B441] hover:from-[#B58C1F] hover:to-[#C9A433] text-[#07111F] font-bold text-sm py-2.5 px-4 shadow-md shadow-black/25 transition cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Unggah Arsip Baru
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto dark-scroll px-3 py-3 space-y-6">
        <div>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            Ruang Arsip Digital
          </p>
          <ul className="space-y-1">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const active = activeRoute === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
                      active
                        ? 'bg-[#142847] text-white shadow-inner border border-[#C59B27]/35'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active
                            ? 'text-[#D9B441]'
                            : item.highlight
                              ? 'text-rose-400'
                              : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span
                        className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md ${
                          active
                            ? 'bg-[#C59B27]/20 text-[#E8CF78]'
                            : item.highlight && item.count > 0
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-white/[0.07] text-slate-400'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            Pengawasan &amp; Sistem
          </p>
          <ul className="space-y-1">
            {systemNav.map((item) => {
              const Icon = item.icon;
              const active = activeRoute === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
                      active
                        ? 'bg-[#142847] text-white border border-[#C59B27]/35'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#D9B441]' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Status box */}
        <div className="mx-1 rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isDemoMode ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
            />
            <span className="text-[11px] font-semibold text-white">
              {isDemoMode ? 'Mode Simulasi Lokal' : 'Firebase Terhubung'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            {isDemoMode
              ? 'Data tersimpan di browser. Hubungkan Firebase di menu Akun & Firebase.'
              : 'Sinkronisasi real-time Firestore & Storage aktif (1 pemegang arsip).'}
          </p>
        </div>
      </nav>

      {/* Active Officer Profile Footer */}
      {officer && (
        <div className="p-3.5 border-t border-white/[0.08] bg-[#07111F]">
          <div className="flex items-center gap-3 mb-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#C59B27] to-[#9A7210] text-[#07111F] font-extrabold text-xs flex items-center justify-center shrink-0">
              {officer.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{officer.name}</p>
              <p className="text-[10px] font-mono text-[#E8CF78] truncate">
                Pemegang Arsip Bagbinopsnal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-white/10 hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200 text-slate-300 text-xs font-semibold py-2 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar dari Portal
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-68 xl:w-72 shrink-0 h-screen sticky top-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] animate-fade-in"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
