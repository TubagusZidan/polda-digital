import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Database,
  Edit3,
  FileSpreadsheet,
  FileText,
  Filter,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { exportRegistersToExcel, exportRegistersToPdf } from '../utils/exportData';
import {
  JENIS_KASUS_OPTIONS,
  REGISTER_BOOKS,
  SUBDIT_OPTIONS,
  UNIT_SUGGESTIONS,
} from '../config/constants';
import { getBookSchema, isGroupedSpBook } from '../config/registerSchemas';
import { useAuth } from '../context/AuthContext';
import type {
  CreateRegisterInput,
  RegisterBookCode,
  RegisterEntry,
  UpdateRegisterInput,
} from '../types/archive';

interface RegisterBookViewProps {
  entries: RegisterEntry[];
  onCreate: (input: CreateRegisterInput) => Promise<void>;
  onUpdate: (id: string, input: UpdateRegisterInput) => Promise<void>;
  onDelete: (entry: RegisterEntry) => Promise<void>;
}

const EMPTY_FORM = (bookCode: RegisterBookCode = 'B.01'): CreateRegisterInput => ({
  bookCode,
  nomorLp: '',
  terlapor: '',
  pelapor: '',
  penyidik: '',
  subdit: SUBDIT_OPTIONS[1] || 'Subdit I (Kamneg)',
  unit: UNIT_SUGGESTIONS[0] || 'Unit I',
  tanggal: new Date().toISOString().slice(0, 10),
  pasal: '',
  jenisKasus: JENIS_KASUS_OPTIONS[0],
  keterangan: '',
  extraFields: {},
});

export const RegisterBookView: React.FC<RegisterBookViewProps> = ({
  entries,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const { isDemoMode } = useAuth();

  const [selectedBook, setSelectedBook] = useState<'ALL' | RegisterBookCode>('ALL');
  const [search, setSearch] = useState('');
  const [filterSubdit, setFilterSubdit] = useState('ALL');
  const [filterUnit, setFilterUnit] = useState('ALL');
  const [filterJenisKasus, setFilterJenisKasus] = useState('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<RegisterEntry | null>(null);
  const [form, setForm] = useState<CreateRegisterInput>(EMPTY_FORM('B.01'));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<RegisterEntry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const countsByBook = useMemo(() => {
    const map: Record<string, number> = {};
    REGISTER_BOOKS.forEach((b) => {
      map[b.code] = 0;
    });
    entries.forEach((e) => {
      map[e.bookCode] = (map[e.bookCode] || 0) + 1;
    });
    return map;
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((item) => {
      if (selectedBook !== 'ALL' && item.bookCode !== selectedBook) return false;
      if (filterSubdit !== 'ALL' && item.subdit !== filterSubdit) return false;
      if (filterUnit !== 'ALL' && item.unit !== filterUnit) return false;
      if (filterJenisKasus !== 'ALL' && item.jenisKasus !== filterJenisKasus) return false;
      if (!q) return true;
      const hay = [
        item.bookCode,
        item.nomorLp,
        item.pelapor,
        item.terlapor,
        item.penyidik,
        item.subdit,
        item.unit,
        item.pasal,
        item.jenisKasus,
        item.keterangan,
        ...Object.values(item.extraFields || {}),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [entries, selectedBook, filterSubdit, filterUnit, filterJenisKasus, search]);

  const activeTableSchema = useMemo(
    () => (selectedBook === 'ALL' ? null : getBookSchema(selectedBook)),
    [selectedBook]
  );

  const formSchema = useMemo(() => getBookSchema(form.bookCode), [form.bookCode]);

  const activeBookMeta = useMemo(
    () => REGISTER_BOOKS.find((b) => b.code === selectedBook) || null,
    [selectedBook]
  );

  const openCreateModal = () => {
    setEditingEntry(null);
    setForm(EMPTY_FORM(selectedBook === 'ALL' ? 'B.01' : selectedBook));
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (entry: RegisterEntry) => {
    setEditingEntry(entry);
    setForm({
      bookCode: entry.bookCode,
      nomorLp: entry.nomorLp,
      terlapor: entry.terlapor,
      pelapor: entry.pelapor,
      penyidik: entry.penyidik,
      subdit: entry.subdit,
      unit: entry.unit,
      tanggal: entry.tanggal,
      pasal: entry.pasal,
      jenisKasus: entry.jenisKasus,
      keterangan: entry.keterangan,
      extraFields: { ...(entry.extraFields || {}) },
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CreateRegisterInput = { ...form };
    if (formSchema) {
      const reqField = formSchema.find((f) => f.required);
      const reqVal = reqField ? (form.extraFields?.[reqField.key] || '').trim() : '';
      if (reqField && !reqVal) {
        setFormError(`${reqField.label} wajib diisi.`);
        return;
      }
      // Sinkronkan nomorLp, penyidik & keterangan agar pencarian & validasi Firestore tetap konsisten
      const primaryField =
        formSchema.find(
          (f) =>
            f.key === 'nomorLp' ||
            f.key === 'noDanTanggal' ||
            f.key === 'dasarPenangkapan' ||
            f.key === 'spdp' ||
            f.key === 'noTglStp' ||
            f.key === 'pelaporNoTglLp' ||
            f.key === 'nomorTglLp' ||
            f.key === 'nomorTglBpPpns' ||
            f.key === 'nomorTglBerkasPerkara' ||
            f.key === 'laporanInfoLp'
        ) ||
        reqField ||
        formSchema[0];
      const primaryVal = (form.extraFields?.[primaryField.key] || '').trim();
      payload.nomorLp =
        primaryVal ||
        (reqField ? (form.extraFields?.[reqField.key] || '').trim() : '') ||
        payload.tanggal ||
        '-';
      if (form.extraFields?.penyidik !== undefined) {
        payload.penyidik = form.extraFields.penyidik;
      }
      if (form.extraFields?.keterangan !== undefined) {
        payload.keterangan = form.extraFields.keterangan;
      }
    } else if (!payload.nomorLp.trim()) {
      setFormError('Nomor LP wajib diisi.');
      return;
    }
    if (!payload.tanggal) {
      setFormError('Tanggal wajib diisi.');
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      if (editingEntry) {
        await onUpdate(editingEntry.id, payload);
      } else {
        await onCreate(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menyimpan data ke database.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDelete(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleExportExcel = () => {
    if (filteredEntries.length === 0) return;
    exportRegistersToExcel(filteredEntries, selectedBook);
  };

  const handleExportPdf = () => {
    if (filteredEntries.length === 0) return;
    exportRegistersToPdf(filteredEntries, selectedBook);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#0A1628] text-[#D9B441] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                Buku Register Perkara (B.01 – B.19)
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                  isDemoMode
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                {isDemoMode ? (
                  <>
                    <Database className="w-3 h-3" /> Simulasi Lokal
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3 h-3" /> Sinkron Otomatis Firebase
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {activeBookMeta
                ? `${activeBookMeta.code} — ${activeBookMeta.title}`
                : 'Menampilkan seluruh buku register B.01 sampai dengan B.19 Ditreskrimum Polda Banten'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={filteredEntries.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 disabled:opacity-50 text-emerald-800 text-xs font-semibold px-3.5 py-2.5 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Unduh Excel
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={filteredEntries.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 disabled:opacity-50 text-rose-800 text-xs font-semibold px-3.5 py-2.5 transition cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            Unduh PDF
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] hover:bg-[#142847] text-white text-xs font-bold px-4 py-2.5 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#D9B441]" />
            Tambah Entri Register
          </button>
        </div>
      </div>

      {/* B.01 - B.19 Book Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Pilih Buku Register (B.01 – B.19)
          </span>
          <span className="text-xs font-mono text-slate-500">
            Total: <strong className="text-slate-900">{entries.length}</strong> entri
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedBook('ALL')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
              selectedBook === 'ALL'
                ? 'bg-[#0A1628] text-[#E8CF78] border-[#0A1628]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span>Semua</span>
            <span className="font-mono text-[10px] opacity-80">({entries.length})</span>
          </button>
          {REGISTER_BOOKS.map((book) => {
            const active = selectedBook === book.code;
            const count = countsByBook[book.code] || 0;
            return (
              <button
                key={book.code}
                type="button"
                title={book.title}
                onClick={() => setSelectedBook(book.code)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-[#0A1628] text-[#E8CF78] border-[#0A1628]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span className="font-mono">{book.code}</span>
                {count > 0 && (
                  <span
                    className={`font-mono text-[10px] px-1 rounded ${
                      active ? 'bg-[#C59B27]/25 text-[#E8CF78]' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Category Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari Nomor LP, pelapor, terlapor, penyidik, pasal..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0A1628] focus:outline-none"
            />
          </div>

          <div className="relative">
            <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filterSubdit}
              onChange={(e) => setFilterSubdit(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-2 text-xs text-slate-800 focus:bg-white focus:border-[#0A1628] focus:outline-none"
            >
              <option value="ALL">Semua Subdit</option>
              {SUBDIT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <select
            value={filterUnit}
            onChange={(e) => setFilterUnit(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:border-[#0A1628] focus:outline-none"
          >
            <option value="ALL">Semua Unit</option>
            {UNIT_SUGGESTIONS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>

          <select
            value={filterJenisKasus}
            onChange={(e) => setFilterJenisKasus(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:border-[#0A1628] focus:outline-none"
          >
            <option value="ALL">Semua Jenis Kasus</option>
            {JENIS_KASUS_OPTIONS.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Register Data Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {filteredEntries.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-800">
              Belum ada data pada Buku Register {selectedBook === 'ALL' ? '' : selectedBook}
            </p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Klik tombol &ldquo;Tambah Entri Register&rdquo; untuk mencatat data baru ke database.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] text-white text-xs font-bold px-4 py-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#D9B441]" />
              Tambah Entri Sekarang
            </button>
          </div>
        ) : activeTableSchema ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                {selectedBook === 'B.01' ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-12">
                        No
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        LAPORAN POLISI
                      </th>
                      <th colSpan={4} className="py-2 px-4 border-r border-slate-200 text-center">
                        PELAPOR
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[210px]">
                        Uraian Singkat Kejadian
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Pasal Yang Dilanggar
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Tersangka
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Keterangan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">No. L.P</th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[120px]">Tanggal</th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[150px]">Nama</th>
                      <th className="py-2 px-3 border-r border-slate-200 text-center w-16">Lk/Pr</th>
                      <th className="py-2 px-3 border-r border-slate-200 text-center w-16">Umur</th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">Alamat</th>
                    </tr>
                  </>
                ) : selectedBook === 'B.03' ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-14">
                        No. Urut
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 whitespace-nowrap">
                        Tanggal
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[210px]">
                        Uraian singkat tindak pidana dari pasal pidana yang dipersangkakan
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        No. Pol
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        TERSANGKA
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[200px]">
                        Dasar Penyidikan / Penghentian Penyidikan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Keterangan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[160px]">SPDP</th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[150px]">SPPP</th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[170px]">
                        Identitas Tersangka
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[150px]">
                        Penasehat Hukum
                      </th>
                    </tr>
                  </>
                ) : selectedBook === 'B.06' ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-12">
                        No
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 whitespace-nowrap">
                        Tanggal
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        Nomor &amp; Tanggal
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        Petugas yang melaksanakan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[190px]">
                        Nama Tempat / Alamat Yang digeledah
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        Dasar Penggeledahan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Keterangan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">
                        Surat Permintaan Izin Penggeledahan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">
                        Surat Permintaan Penggeledahan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">
                        Nomor Laporan Polisi
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">
                        Nomor Surat Penetapan Izin Penggeledahan
                      </th>
                    </tr>
                  </>
                ) : selectedBook === 'B.07' ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-12">
                        No
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 whitespace-nowrap">
                        Tanggal
                      </th>
                      <th colSpan={3} className="py-2 px-4 border-r border-slate-200 text-center">
                        Nomor &amp; Tanggal
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        Petugas yang melaksanakan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[190px]">
                        Nama Tempat / Alamat Penyitaan
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        Dasar Penyitaan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Keterangan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">
                        Surat Permintaan Izin / Izin Khusus Penyitaan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[170px]">
                        Surat Perintah Permintaan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[170px]">
                        Surat Tanda Permintaan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">
                        Nomor Laporan Polisi
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">
                        Nomor Surat Penetapan Izin Penyitaan
                      </th>
                    </tr>
                  </>
                ) : isGroupedSpBook(selectedBook) ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-12">
                        No
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        Nomor &amp; Tanggal
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        NAMA, PANGKAT, &amp; NRP
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        KEPERLUAN
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 whitespace-nowrap">
                        LAMANYA BERTUGAS
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        KETERANGAN
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[190px]">
                        {selectedBook === 'B.08'
                          ? 'Surat Perintah Penyidikan'
                          : 'Surat Perintah Penyelidikan'}
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[190px]">
                        Surat Perintah Tugas
                      </th>
                    </tr>
                  </>
                ) : selectedBook === 'B.09' ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-12">
                        No
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Nama
                      </th>
                      <th colSpan={2} className="py-2 px-3 border-r border-slate-200 text-center">
                        Umur
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        Perkara dan Pasal Yang Dilanggar
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        Alamat
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        Nomor Laporan Polisi (No. LP)
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        Nomor Surat Perintah Penahanan (No. SSP)
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        Perpanjangan Penahanan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[170px]">
                        Surat Perintah Penangguhan Penahanan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        No. Surat Perintah Pengalihan Jenis Penahanan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        No. Surat Perintah Pembantaran Tahanan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[170px]">
                        Nomor Surat Pengeluaran Tahanan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[190px]">
                        Tindak Pidana dan Pasal yang dipersangkakan
                      </th>
                      <th colSpan={2} className="py-2 px-3 border-r border-slate-200 text-center">
                        Tanggal
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[140px]">
                        Rumus Sidik Jari
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Keterangan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-3 border-r border-slate-200 text-center w-16">Lk</th>
                      <th className="py-2 px-3 border-r border-slate-200 text-center w-16">Pr</th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">
                        No. Surat Permintaan Perpanjangan Penahanan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">
                        No. Surat Perintah Perpanjangan Penahanan
                      </th>
                      <th className="py-2 px-3 border-r border-slate-200 text-center min-w-[110px]">
                        Masuk
                      </th>
                      <th className="py-2 px-3 border-r border-slate-200 text-center min-w-[110px]">
                        Keluar
                      </th>
                    </tr>
                  </>
                ) : selectedBook === 'B.10' ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-12">
                        No
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[150px]">
                        Tanggal Berkas Perkara
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[190px]">
                        Nomor &amp; Tanggal Laporan Polisi
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[220px]">
                        Uraian singkat peristiwa dan Pasal yang dilanggar
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        Nama, Tgl. Lahir / Umur, Pekerjaan dan Alamat
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[180px]">
                        Penyidik / Penyidik Pembantu
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[190px]">
                        Korban / Saksi
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[190px]">
                        Tersangka
                      </th>
                    </tr>
                  </>
                ) : selectedBook === 'B.13' ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-12">
                        No
                      </th>
                      <th colSpan={4} className="py-2 px-4 border-r border-slate-200 text-center">
                        Penerimaan
                      </th>
                      <th colSpan={4} className="py-2 px-4 border-r border-slate-200 text-center">
                        Penitipan / Penyimpanan
                      </th>
                      <th colSpan={4} className="py-2 px-4 border-r border-slate-200 text-center">
                        Pengiriman
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Keterangan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[190px]">
                        Jenis &amp; Jumlah Barang Bukti
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[180px]">
                        No. &amp; Tanggal Surat Tanda Penerimaan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[150px]">
                        Nama Tersangka
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[150px]">
                        Nama Pemilik
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[120px]">
                        Tanggal
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[170px]">
                        Yang Menerima Penitipan Penyimpanan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[170px]">
                        Dasar Penitipan / Penyimpanan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[150px]">
                        Yang Menitipkan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[150px]">
                        Kepada Siapa
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[150px]">
                        Yang Menitipkan
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[120px]">
                        Tanggal
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[150px]">
                        Oleh Siapa
                      </th>
                    </tr>
                  </>
                ) : selectedBook === 'B.15' ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-12">
                        No
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[200px]">
                        Pelapor No. &amp; Tanggal Lapor Polisi
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[220px]">
                        Uraian Singkat Kejadian
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Pasal Yang Dilanggar
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        Ciri - ciri Identitas
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Keterangan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[190px]">
                        Orang yang Dicari
                      </th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[190px]">
                        Barang yang Dicari
                      </th>
                    </tr>
                  </>
                ) : selectedBook === 'B.16' ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-12">
                        No
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Tanggal Surat Permintaan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[190px]">
                        Identitas Korban
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[170px]">
                        No. dan Tanggal
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[210px]">
                        Uraian Singkat Kejadian
                      </th>
                      <th colSpan={3} className="py-2 px-4 border-r border-slate-200 text-center">
                        Permintaan Pemeriksaan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Keterangan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-3 border-r border-slate-200 text-center min-w-[100px]">
                        Luka
                      </th>
                      <th className="py-2 px-3 border-r border-slate-200 text-center min-w-[150px]">
                        Korban Perkosaan / Zinah
                      </th>
                      <th className="py-2 px-3 border-r border-slate-200 text-center min-w-[100px]">
                        Mayat
                      </th>
                    </tr>
                  </>
                ) : selectedBook === 'B.17' ? (
                  <>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-12">
                        No
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Tanggal Surat Permintaan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[200px]">
                        Identitas Tersangka / Saksi
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[170px]">
                        No dan Tanggal
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[210px]">
                        Uraian Singkat Kejadian
                      </th>
                      <th colSpan={2} className="py-2 px-4 border-r border-slate-200 text-center">
                        Penerimaan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 border-r border-slate-200 min-w-[160px]">
                        Keterangan
                      </th>
                      <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[130px]">No.</th>
                      <th className="py-2 px-4 border-r border-slate-200 min-w-[130px]">Tgl. Surat</th>
                    </tr>
                  </>
                ) : (
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <th className="py-3 px-3 text-center w-12">No</th>
                    {activeTableSchema.map((col) => (
                      <th key={col.key} className="py-3 px-4 whitespace-nowrap">
                        {col.label}
                      </th>
                    ))}
                    <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEntries.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-3 align-top text-center font-mono text-slate-500 border-r border-slate-100">
                      {idx + 1}
                    </td>
                    {activeTableSchema.map((col) => {
                      const val =
                        item.extraFields?.[col.key] ??
                        (col.key === 'tanggal' ||
                        col.key === 'tanggalSuratPermintaan' ||
                        col.key === 'tanggalBerkasPerkara' ||
                        col.key === 'tanggalPenerimaanBp' ||
                        col.key === 'tanggalLp'
                          ? item.tanggal
                          : col.key === 'pelaporNama'
                            ? item.pelapor
                            : col.key === 'tersangka'
                              ? item.terlapor
                              : col.key === 'pasalYangDilanggar'
                                ? item.pasal
                                : col.key === 'penyidik'
                                  ? item.penyidik
                            : col.key === 'keterangan'
                              ? item.keterangan
                              : col.key === 'spSidik' ||
                                  col.key === 'spLidik' ||
                                  col.key === 'dasarPanggilan' ||
                                  col.key === 'dasarPenangkapan' ||
                                  col.key === 'nomorLp' ||
                                  col.key === 'noDanTanggal' ||
                                  col.key === 'spdp' ||
                                  col.key === 'noTglStp' ||
                                  col.key === 'pelaporNoTglLp' ||
                                  col.key === 'nomorTglLp' ||
                                  col.key === 'nomorTglBpPpns' ||
                                  col.key === 'nomorTglBerkasPerkara' ||
                                  col.key === 'laporanInfoLp'
                                ? item.nomorLp
                                : '');
                      return (
                        <td
                          key={col.key}
                          className="py-3 px-4 align-top text-slate-800 whitespace-pre-line border-r border-slate-100"
                        >
                          {val || '-'}
                        </td>
                      );
                    })}
                    <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          title="Edit entri"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#0A1628] hover:bg-slate-100 transition cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          title="Hapus entri"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Buku</th>
                  <th className="py-3 px-4 whitespace-nowrap">Nomor LP &amp; Tanggal</th>
                  <th className="py-3 px-4 whitespace-nowrap">Pelapor</th>
                  <th className="py-3 px-4 whitespace-nowrap">Terlapor</th>
                  <th className="py-3 px-4 whitespace-nowrap">Penyidik</th>
                  <th className="py-3 px-4 whitespace-nowrap">Subdit / Unit</th>
                  <th className="py-3 px-4 whitespace-nowrap">Pasal &amp; Jenis Kasus</th>
                  <th className="py-3 px-4 min-w-[180px]">Keterangan</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEntries.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <span className="inline-flex items-center rounded-md bg-[#0A1628] text-[#E8CF78] font-mono text-[11px] font-bold px-2 py-0.5">
                        {item.bookCode}
                      </span>
                    </td>
                    <td className="py-3 px-4 align-top">
                      <p className="font-mono font-semibold text-slate-900">{item.nomorLp}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {item.tanggal}
                      </p>
                    </td>
                    <td className="py-3 px-4 align-top text-slate-800">{item.pelapor || '-'}</td>
                    <td className="py-3 px-4 align-top text-slate-800">{item.terlapor || '-'}</td>
                    <td className="py-3 px-4 align-top text-slate-800 font-medium">
                      {item.penyidik || '-'}
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <p className="font-semibold text-slate-800">{item.subdit || '-'}</p>
                      <p className="text-[11px] text-slate-500">{item.unit || '-'}</p>
                    </td>
                    <td className="py-3 px-4 align-top">
                      <p className="font-semibold text-slate-900">{item.pasal || '-'}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.jenisKasus || '-'}</p>
                    </td>
                    <td className="py-3 px-4 align-top text-slate-600 leading-relaxed">
                      {item.keterangan || '-'}
                    </td>
                    <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          title="Edit entri"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#0A1628] hover:bg-slate-100 transition cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          title="Hapus entri"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in-up">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingEntry ? `Edit Entri Buku ${editingEntry.bookCode}` : 'Tambah Entri Buku Register'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Data otomatis tersimpan ke koleksi <code className="font-mono">register_books</code>{' '}
                  Firebase Firestore.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              {formError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-3.5 py-2.5 font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Buku Register (B.01 – B.19) *
                  </label>
                  <select
                    value={form.bookCode}
                    onChange={(e) =>
                      setForm({ ...form, bookCode: e.target.value as RegisterBookCode })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                  >
                    {REGISTER_BOOKS.map((b) => (
                      <option key={b.code} value={b.code}>
                        {b.code} — {b.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal *</label>
                  <input
                    type="date"
                    required
                    value={form.tanggal}
                    onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
              </div>

              {formSchema ? (
                <div className="space-y-4">
                  {formSchema
                    .filter((field) => field.key !== 'tanggal')
                    .map((field) => {
                    const value =
                      form.extraFields?.[field.key] ??
                      (field.key === 'keterangan' ? form.keterangan : '');
                    const updateField = (val: string) =>
                      setForm({
                        ...form,
                        extraFields: { ...(form.extraFields || {}), [field.key]: val },
                      });
                    return (
                      <div key={field.key}>
                        <label className="block font-semibold text-slate-700 mb-1">
                          {field.group ? `${field.group} — ${field.label}` : field.label}
                          {field.required ? ' *' : ''}
                        </label>
                        {field.multiline ? (
                          <textarea
                            rows={3}
                            required={field.required}
                            value={value}
                            onChange={(e) => updateField(e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                          />
                        ) : (
                          <input
                            type="text"
                            required={field.required}
                            value={value}
                            onChange={(e) => updateField(e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Nomor LP *</label>
                    <input
                      type="text"
                      required
                      value={form.nomorLp}
                      onChange={(e) => setForm({ ...form, nomorLp: e.target.value })}
                      placeholder="Contoh: LP/B/112/XII/2026/SPKT.DITRESKRIMUM/POLDA BANTEN"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Pelapor</label>
                      <input
                        type="text"
                        value={form.pelapor}
                        onChange={(e) => setForm({ ...form, pelapor: e.target.value })}
                        placeholder="Nama pelapor / institusi"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Terlapor</label>
                      <input
                        type="text"
                        value={form.terlapor}
                        onChange={(e) => setForm({ ...form, terlapor: e.target.value })}
                        placeholder="Nama terlapor / dalam lidik"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Penyidik</label>
                      <input
                        type="text"
                        value={form.penyidik}
                        onChange={(e) => setForm({ ...form, penyidik: e.target.value })}
                        placeholder="Nama & pangkat penyidik"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Subdit</label>
                      <select
                        value={form.subdit}
                        onChange={(e) => setForm({ ...form, subdit: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                      >
                        {SUBDIT_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Unit</label>
                      <input
                        list="register-unit-options"
                        value={form.unit}
                        onChange={(e) => setForm({ ...form, unit: e.target.value })}
                        placeholder="Pilih / ketik Unit"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                      />
                      <datalist id="register-unit-options">
                        {UNIT_SUGGESTIONS.map((u) => (
                          <option key={u} value={u} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Pasal</label>
                      <input
                        type="text"
                        value={form.pasal}
                        onChange={(e) => setForm({ ...form, pasal: e.target.value })}
                        placeholder="Contoh: Pasal 363 KUHP"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Jenis Kasus</label>
                      <input
                        list="register-kasus-options"
                        value={form.jenisKasus}
                        onChange={(e) => setForm({ ...form, jenisKasus: e.target.value })}
                        placeholder="Pilih / ketik jenis kasus"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                      />
                      <datalist id="register-kasus-options">
                        {JENIS_KASUS_OPTIONS.map((k) => (
                          <option key={k} value={k} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Keterangan</label>
                    <textarea
                      rows={3}
                      value={form.keterangan}
                      onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                      placeholder="Catatan perkembangan perkara, status berkas, atau keterangan tambahan..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-[#0A1628] focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold px-4 py-2.5 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0A1628] hover:bg-[#142847] disabled:opacity-60 text-white font-bold px-5 py-2.5 cursor-pointer"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingEntry ? 'Simpan Perubahan' : 'Simpan ke Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 animate-fade-in-up">
            <h3 className="text-base font-bold text-slate-900">Hapus Entri Buku Register?</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Anda yakin ingin menghapus entri{' '}
              <strong className="font-mono text-slate-900">
                {deleteTarget.bookCode} ({deleteTarget.nomorLp})
              </strong>{' '}
              dari database? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-4 py-2 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2 cursor-pointer"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
