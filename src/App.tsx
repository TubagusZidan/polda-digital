import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  deleteArchiveItem,
  recordAuditLog,
  resolveArchiveFileUrl,
  subscribeArchives,
  subscribeAuditLogs,
  updateArchiveMetadata,
} from './services/archiveService';
import {
  createRegisterEntry,
  deleteRegisterEntry,
  subscribeRegisterEntries,
  updateRegisterEntry,
} from './services/registerService';
import type {
  ArchiveItem,
  AuditLog,
  CreateRegisterInput,
  MediaType,
  RegisterEntry,
  UpdateArchiveInput,
  UpdateRegisterInput,
  ViewRoute,
} from './types/archive';
import { exportArchivesToExcel, exportArchivesToPdf } from './utils/exportData';
import { ArchiveChatbot } from './components/ArchiveChatbot';
import { ArchiveExplorerView } from './components/ArchiveExplorerView';
import { AuditLogView } from './components/AuditLogView';
import { BinopsEmblem, PoliceShieldWatermark } from './components/BinopsEmblem';
import { DashboardView } from './components/DashboardView';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { EditMetadataModal } from './components/EditMetadataModal';
import { LoginPortal } from './components/LoginPortal';
import { OfficersSettingsView } from './components/OfficersSettingsView';
import { PreviewModal } from './components/PreviewModal';
import { RegisterBookView } from './components/RegisterBookView';
import { Sidebar } from './components/Sidebar';
import { ToastContainer, type ToastItem } from './components/ToastContainer';
import { Topbar } from './components/Topbar';
import { UploadModal } from './components/UploadModal';

const WorkspaceShell: React.FC = () => {
  const { officer, loading } = useAuth();

  const [activeRoute, setActiveRoute] = useState<ViewRoute>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [archives, setArchives] = useState<ArchiveItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [registerEntries, setRegisterEntries] = useState<RegisterEntry[]>([]);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadDefaultType, setUploadDefaultType] = useState<MediaType | undefined>(undefined);
  const [previewItem, setPreviewItem] = useState<ArchiveItem | null>(null);
  const [editItem, setEditItem] = useState<ArchiveItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<ArchiveItem | null>(null);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback(
    (type: ToastItem['type'], title: string, message?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Subscribe to Firestore / Demo archives & audit logs while officer is authenticated
  useEffect(() => {
    if (!officer) {
      setArchives([]);
      setAuditLogs([]);
      setRegisterEntries([]);
      return;
    }

    const unsubArchives = subscribeArchives(
      (items) => setArchives(items),
      () =>
        notify(
          'error',
          'Gagal Memuat Arsip',
          'Periksa aturan keamanan Firestore (firestore.rules) & koneksi Anda.'
        )
    );
    const unsubLogs = subscribeAuditLogs((logs) => setAuditLogs(logs));
    const unsubRegister = subscribeRegisterEntries(
      (entries) => setRegisterEntries(entries),
      () =>
        notify(
          'error',
          'Gagal Memuat Buku Register',
          'Periksa aturan keamanan Firestore untuk koleksi register_books.'
        )
    );

    return () => {
      unsubArchives();
      unsubLogs();
      unsubRegister();
    };
  }, [officer, notify]);

  const counts = useMemo(
    () => ({
      all: archives.length,
      dokumen: archives.filter((a) => a.mediaType === 'dokumen').length,
      foto: archives.filter((a) => a.mediaType === 'foto').length,
      video: archives.filter((a) => a.mediaType === 'video').length,
      rahasia: archives.filter((a) => a.classification === 'RAHASIA').length,
      register: registerEntries.length,
    }),
    [archives, registerEntries]
  );

  const handleOpenUpload = useCallback((defaultType?: MediaType) => {
    setUploadDefaultType(defaultType);
    setUploadOpen(true);
  }, []);

  const handleSearchChange = useCallback(
    (q: string) => {
      setSearchQuery(q);
      if (q.trim() && (activeRoute === 'dashboard' || activeRoute === 'audit' || activeRoute === 'settings')) {
        setActiveRoute('all');
      }
    },
    [activeRoute]
  );

  const handlePreview = useCallback(
    (item: ArchiveItem) => {
      setPreviewItem(item);
      if (officer) {
        recordAuditLog({
          actor: officer,
          action: 'VIEW',
          targetId: item.id,
          targetTitle: item.title,
          targetNumber: item.archiveNumber,
          detail: `Membuka pratinjau ${item.mediaType} (${item.classification})`,
        }).catch(() => {});
      }
    },
    [officer]
  );

  const handleDownload = useCallback(
    async (item: ArchiveItem, preResolvedUrl?: string) => {
      try {
        const url = preResolvedUrl || (await resolveArchiveFileUrl(item));
        // Unduh sebagai Blob biner asli agar tidak ada data/format file yang berubah
        try {
          const response = await fetch(url);
          if (!response.ok) throw new Error('Fetch failed');
          const blob = await response.blob();
          const objectUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = objectUrl;
          link.download = item.fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
        } catch {
          const link = document.createElement('a');
          link.href = url;
          link.download = item.fileName;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }

        if (officer) {
          recordAuditLog({
            actor: officer,
            action: 'DOWNLOAD',
            targetId: item.id,
            targetTitle: item.title,
            targetNumber: item.archiveNumber,
            detail: `Mengunduh file asli ${item.fileName}`,
          }).catch(() => {});
        }
        notify('info', 'Mengunduh Berkas Asli', item.fileName);
      } catch {
        notify('error', 'Gagal Mengunduh', 'Berkas tidak dapat diakses saat ini.');
      }
    },
    [officer, notify]
  );

  const handleSaveEdit = useCallback(
    async (item: ArchiveItem, updates: UpdateArchiveInput) => {
      if (!officer) return;
      try {
        const updated = await updateArchiveMetadata(item, updates, officer);
        if (previewItem?.id === item.id) {
          setPreviewItem(updated);
        }
        notify('success', 'Metadata Diperbarui', updates.title);
      } catch (err) {
        notify(
          'error',
          'Gagal Memperbarui',
          err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan perubahan.'
        );
      }
    },
    [officer, previewItem, notify]
  );

  const handleConfirmDelete = useCallback(
    async (item: ArchiveItem) => {
      if (!officer) return;
      try {
        await deleteArchiveItem(item, officer);
        if (previewItem?.id === item.id) setPreviewItem(null);
        notify('success', 'Arsip Dihapus', `${item.title} telah dihapus.`);
      } catch (err) {
        notify(
          'error',
          'Gagal Menghapus',
          err instanceof Error ? err.message : 'Terjadi kesalahan saat menghapus arsip.'
        );
      }
    },
    [officer, previewItem, notify]
  );

  const handleCreateRegister = useCallback(
    async (input: CreateRegisterInput) => {
      if (!officer) return;
      const created = await createRegisterEntry(input, officer);
      notify('success', `Buku ${created.bookCode} Tersimpan`, created.nomorLp);
    },
    [officer, notify]
  );

  const handleUpdateRegister = useCallback(
    async (id: string, input: UpdateRegisterInput) => {
      if (!officer) return;
      await updateRegisterEntry(id, input, officer);
      notify('success', `Buku ${input.bookCode} Diperbarui`, input.nomorLp);
    },
    [officer, notify]
  );

  const handleDeleteRegister = useCallback(
    async (entry: RegisterEntry) => {
      if (!officer) return;
      await deleteRegisterEntry(entry, officer);
      notify('success', 'Entri Register Dihapus', `${entry.bookCode} — ${entry.nomorLp}`);
    },
    [officer, notify]
  );

  const handleExportExcel = useCallback(() => {
    if (archives.length === 0) {
      notify('info', 'Data Kosong', 'Belum ada arsip untuk diunduh ke Excel.');
      return;
    }
    exportArchivesToExcel(archives);
    notify('success', 'File Excel (.xlsx) Diunduh', `${archives.length} arsip diekspor tanpa perubahan data.`);
  }, [archives, notify]);

  const handleExportPdf = useCallback(() => {
    if (archives.length === 0) {
      notify('info', 'Data Kosong', 'Belum ada arsip untuk diunduh ke PDF.');
      return;
    }
    exportArchivesToPdf(archives);
    notify('success', 'File PDF (.pdf) Diunduh', `${archives.length} arsip diekspor tanpa perubahan data.`);
  }, [archives, notify]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#081221] flex flex-col items-center justify-center text-white gap-4">
        <BinopsEmblem className="w-16 h-16 animate-pulse" />
        <p className="text-xs font-mono tracking-widest text-[#E8CF78] uppercase">
          Memverifikasi Otorisasi BINOPS...
        </p>
      </div>
    );
  }

  if (!officer) {
    return <LoginPortal />;
  }

  return (
    <div className="min-h-screen flex bg-[#F4F6FA] relative">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        onOpenUpload={() => handleOpenUpload()}
        counts={counts}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="relative flex-1 min-w-0 flex flex-col">
        {/* Subtle police-themed institutional background */}
        <div
          className="pointer-events-none fixed inset-0 lg:left-68 xl:left-72 z-0 overflow-hidden bg-gradient-to-br from-[#F2F5FA] via-[#F6F8FC] to-[#ECEFF6]"
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-police-grid-light" />
          <div className="absolute -top-40 -right-32 w-[460px] h-[460px] rounded-full bg-[#0B1930]/[0.035] blur-3xl" />
          <div className="absolute -bottom-40 -left-24 w-[420px] h-[420px] rounded-full bg-[#C59B27]/[0.04] blur-3xl" />
          <div className="absolute inset-0 flex items-center justify-center">
            <PoliceShieldWatermark className="w-[420px] h-[480px] sm:w-[480px] sm:h-[540px] text-[#0F1F38] opacity-[0.035]" />
          </div>
        </div>

        <Topbar
          activeRoute={activeRoute}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenUpload={() => handleOpenUpload()}
          onOpenSettings={() => setActiveRoute('settings')}
          onExportExcel={handleExportExcel}
          onExportPdf={handleExportPdf}
        />

        <main className="workspace-canvas relative z-[1] flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1600px] w-full mx-auto">
          {activeRoute === 'dashboard' && (
            <DashboardView
              archives={archives}
              auditLogs={auditLogs}
              onNavigate={setActiveRoute}
              onOpenUpload={() => handleOpenUpload()}
              onPreviewArchive={handlePreview}
            />
          )}

          {activeRoute === 'register' && (
            <RegisterBookView
              entries={registerEntries}
              onCreate={handleCreateRegister}
              onUpdate={handleUpdateRegister}
              onDelete={handleDeleteRegister}
            />
          )}

          {(activeRoute === 'all' ||
            activeRoute === 'dokumen' ||
            activeRoute === 'foto' ||
            activeRoute === 'video' ||
            activeRoute === 'rahasia') && (
            <ArchiveExplorerView
              route={activeRoute}
              archives={archives}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenUpload={handleOpenUpload}
              onPreview={handlePreview}
              onEdit={(item) => setEditItem(item)}
              onDelete={(item) => setDeleteItem(item)}
              onDownload={(item) => handleDownload(item)}
            />
          )}

          {activeRoute === 'audit' && <AuditLogView logs={auditLogs} />}

          {activeRoute === 'settings' && <OfficersSettingsView onNotify={notify} />}
        </main>

        <footer className="relative z-[1] px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200/80 bg-white/80 backdrop-blur-sm text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Elektronik Management Arsip</strong> — Bagbinopsnal Ditreskrimum Polda Banten
          </span>
          <span className="font-mono">Akses Terbatas • Eksklusif 1 Pemegang Arsip</span>
        </footer>
      </div>

      {/* Modals */}
      <UploadModal
        open={uploadOpen}
        defaultMediaType={uploadDefaultType}
        onClose={() => setUploadOpen(false)}
        onSuccess={(title) => notify('success', 'Arsip Berhasil Disimpan', title)}
        onError={(msg) => notify('error', 'Gagal Mengunggah Arsip', msg)}
      />

      <PreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onEdit={(item) => setEditItem(item)}
        onDelete={(item) => setDeleteItem(item)}
        onDownload={(item, url) => handleDownload(item, url)}
      />

      <EditMetadataModal
        item={editItem}
        onClose={() => setEditItem(null)}
        onSave={handleSaveEdit}
      />

      <DeleteConfirmModal
        item={deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleConfirmDelete}
      />

      <ArchiveChatbot
        archives={archives}
        auditLogs={auditLogs}
        officer={officer}
        onPreviewArchive={handlePreview}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <WorkspaceShell />
    </AuthProvider>
  );
}

export default App;
