import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CalendarDays,
  FileSearch,
  Filter,
  FolderOpen,
  Hash,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  UserSearch,
  X,
} from 'lucide-react';
import { ARCHIVE_CATEGORIES, SUBDIT_OPTIONS, UNIT_SUGGESTIONS } from '../config/constants';
import { AUTHORIZED_OFFICERS } from '../config/officers';
import type { ArchiveItem, ClassificationLevel, MediaType, ViewRoute } from '../types/archive';
import { formatDateID } from '../utils/format';
import { ArchiveCard } from './ArchiveCard';
import { ArchiveTable } from './ArchiveTable';

interface ArchiveExplorerViewProps {
  route: Extract<ViewRoute, 'all' | 'dokumen' | 'foto' | 'video' | 'rahasia'>;
  archives: ArchiveItem[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenUpload: (defaultType?: MediaType) => void;
  onPreview: (item: ArchiveItem) => void;
  onEdit: (item: ArchiveItem) => void;
  onDelete: (item: ArchiveItem) => void;
  onDownload: (item: ArchiveItem) => void;
}

type SortOption = 'newest' | 'oldest' | 'title_asc' | 'size_desc';

export const ArchiveExplorerView: React.FC<ArchiveExplorerViewProps> = ({
  route,
  archives,
  searchQuery,
  onSearchChange,
  onOpenUpload,
  onPreview,
  onEdit,
  onDelete,
  onDownload,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [lpNumberQuery, setLpNumberQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [yearFilter, setYearFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [subditFilter, setSubditFilter] = useState<string>('ALL');
  const [unitFilter, setUnitFilter] = useState<string>('');
  const [partyQuery, setPartyQuery] = useState<string>('');
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [officerFilter, setOfficerFilter] = useState<string>('ALL');
  const [mediaTab, setMediaTab] = useState<'ALL' | MediaType>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const effectiveMediaFilter: 'ALL' | MediaType =
    route === 'dokumen' || route === 'foto' || route === 'video' ? route : mediaTab;

  // Dynamic list of years from stored archives + current/recent years for convenience
  const availableYears = useMemo(() => {
    const yearSet = new Set<string>();
    const currentYear = new Date().getFullYear();
    for (let y = currentYear; y >= currentYear - 3; y--) {
      yearSet.add(String(y));
    }
    archives.forEach((item) => {
      const docYear = item.documentDate?.slice(0, 4);
      if (docYear && /^\d{4}$/.test(docYear)) yearSet.add(docYear);
      const upYear = item.uploadedAt?.slice(0, 4);
      if (upYear && /^\d{4}$/.test(upYear)) yearSet.add(upYear);
    });
    return Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
  }, [archives]);

  const isDokumenView = route === 'dokumen';

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const lpQ = lpNumberQuery.trim().toLowerCase();
    const unitQ = unitFilter.trim().toLowerCase();
    const partyQ = partyQuery.trim().toLowerCase();

    return archives
      .filter((item) => {
        if (route === 'rahasia' && item.classification !== 'RAHASIA') return false;
        if (effectiveMediaFilter !== 'ALL' && item.mediaType !== effectiveMediaFilter) return false;
        if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false;
        if (route !== 'rahasia' && classFilter !== 'ALL' && item.classification !== classFilter) {
          return false;
        }
        if (officerFilter !== 'ALL' && item.uploadedByEmail.toLowerCase() !== officerFilter) {
          return false;
        }
        if (yearFilter !== 'ALL') {
          const itemYear = item.documentDate?.slice(0, 4) || item.uploadedAt?.slice(0, 4);
          if (itemYear !== yearFilter) return false;
        }
        if (dateFilter) {
          if (item.documentDate !== dateFilter) return false;
        }
        if (lpQ) {
          const numMatch = (item.archiveNumber || '').toLowerCase().includes(lpQ);
          if (!numMatch) return false;
        }
        if (isDokumenView) {
          if (subditFilter !== 'ALL' && (item.subdit || '') !== subditFilter) return false;
          if (unitQ && !(item.unit || '').toLowerCase().includes(unitQ)) return false;
          if (partyQ) {
            const partyHay = `${item.pelapor || ''} ${item.tersangka || ''}`.toLowerCase();
            if (!partyHay.includes(partyQ)) return false;
          }
        }
        if (q) {
          const hay = [
            item.title,
            item.archiveNumber,
            item.category,
            item.description,
            item.fileName,
            item.documentDate,
            item.subdit || '',
            item.unit || '',
            item.pelapor || '',
            item.tersangka || '',
            item.uploadedByName,
            item.uploadedByNrp,
            ...(item.tags || []),
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'oldest':
            return new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime();
          case 'title_asc':
            return a.title.localeCompare(b.title, 'id');
          case 'size_desc':
            return b.fileSize - a.fileSize;
          case 'newest':
          default:
            return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
        }
      });
  }, [
    archives,
    route,
    isDokumenView,
    effectiveMediaFilter,
    categoryFilter,
    yearFilter,
    dateFilter,
    subditFilter,
    unitFilter,
    partyQuery,
    classFilter,
    officerFilter,
    lpNumberQuery,
    searchQuery,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    Boolean(lpNumberQuery.trim()) ||
    categoryFilter !== 'ALL' ||
    yearFilter !== 'ALL' ||
    Boolean(dateFilter) ||
    (isDokumenView && (subditFilter !== 'ALL' || Boolean(unitFilter.trim()) || Boolean(partyQuery.trim()))) ||
    (route !== 'rahasia' && classFilter !== 'ALL') ||
    officerFilter !== 'ALL' ||
    (route === 'all' && mediaTab !== 'ALL');

  const resetFilters = () => {
    onSearchChange('');
    setLpNumberQuery('');
    setCategoryFilter('ALL');
    setYearFilter('ALL');
    setDateFilter('');
    setSubditFilter('ALL');
    setUnitFilter('');
    setPartyQuery('');
    setClassFilter('ALL');
    setOfficerFilter('ALL');
    setMediaTab('ALL');
    setSortBy('newest');
  };

  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (searchQuery.trim()) {
    activeChips.push({
      key: 'q',
      label: `Kata kunci: "${searchQuery.trim()}"`,
      onRemove: () => onSearchChange(''),
    });
  }
  if (lpNumberQuery.trim()) {
    activeChips.push({
      key: 'lp',
      label: `No. LP/Surat: "${lpNumberQuery.trim()}"`,
      onRemove: () => setLpNumberQuery(''),
    });
  }
  if (categoryFilter !== 'ALL') {
    activeChips.push({
      key: 'cat',
      label: `Kategori: ${categoryFilter}`,
      onRemove: () => setCategoryFilter('ALL'),
    });
  }
  if (yearFilter !== 'ALL') {
    activeChips.push({
      key: 'year',
      label: `Tahun: ${yearFilter}`,
      onRemove: () => setYearFilter('ALL'),
    });
  }
  if (dateFilter) {
    activeChips.push({
      key: 'date',
      label: `Tanggal: ${formatDateID(dateFilter)}`,
      onRemove: () => setDateFilter(''),
    });
  }
  if (isDokumenView && subditFilter !== 'ALL') {
    activeChips.push({
      key: 'subdit',
      label: `Subdit: ${subditFilter}`,
      onRemove: () => setSubditFilter('ALL'),
    });
  }
  if (isDokumenView && unitFilter.trim()) {
    activeChips.push({
      key: 'unit',
      label: `Unit: "${unitFilter.trim()}"`,
      onRemove: () => setUnitFilter(''),
    });
  }
  if (isDokumenView && partyQuery.trim()) {
    activeChips.push({
      key: 'party',
      label: `Pelapor/Tsk: "${partyQuery.trim()}"`,
      onRemove: () => setPartyQuery(''),
    });
  }
  if (route !== 'rahasia' && classFilter !== 'ALL') {
    activeChips.push({
      key: 'class',
      label: `Klasifikasi: ${classFilter}`,
      onRemove: () => setClassFilter('ALL'),
    });
  }
  if (officerFilter !== 'ALL') {
    const matched = AUTHORIZED_OFFICERS.find((o) => o.email === officerFilter);
    activeChips.push({
      key: 'off',
      label: `Petugas: ${matched ? matched.rank : officerFilter}`,
      onRemove: () => setOfficerFilter('ALL'),
    });
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {route === 'rahasia' && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs text-rose-900 leading-relaxed">
            <strong className="font-bold">Zona Arsip Klasifikasi RAHASIA:</strong> Seluruh dokumen
            dan dokumentasi di halaman ini hanya dapat dibuka oleh 1 pemegang arsip resmi ruangan
            BINOPS Ditreskrimum Polda Banten. Setiap pratinjau &amp; unduhan tercatat otomatis di Log
            Audit.
          </div>
        </div>
      )}

      {/* Enhanced Search & Filter Panel (Kategori, Tahun, Tanggal, No. LP / Surat) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs">
        {/* Top Row: Media tabs + Sort + Grid/Table toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {route === 'all' || route === 'rahasia' ? (
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(
                [
                  { id: 'ALL', label: 'Semua' },
                  { id: 'dokumen', label: 'Dokumen' },
                  { id: 'foto', label: 'Foto' },
                  { id: 'video', label: 'Video' },
                  { id: 'file', label: 'File Lain' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMediaTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${mediaTab === tab.id
                    ? 'bg-[#0A1628] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <FileSearch className="w-4 h-4 text-[#C59B27]" />
              <span>
                Pencarian Arsip —{' '}
                <span className="font-mono text-[#0A1628]">{filtered.length}</span> ditemukan
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#0A1628] focus:outline-none cursor-pointer"
              aria-label="Urutkan arsip"
            >
              <option value="newest">Terbaru Diunggah</option>
              <option value="oldest">Terlama Diunggah</option>
              <option value="title_asc">Judul A → Z</option>
              <option value="size_desc">Ukuran Terbesar</option>
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition cursor-pointer ${viewMode === 'grid'
                  ? 'bg-white text-[#0A1628] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
                  }`}
                title="Tampilan Grid"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition cursor-pointer ${viewMode === 'table'
                  ? 'bg-white text-[#0A1628] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
                  }`}
                title="Tampilan Tabel Register"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Dedicated Primary Search Fields: Kata Kunci & No. LP / Surat */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Kata Kunci (Judul / Isi / Tag / Nama File)
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Ketik judul dokumen, foto, video, atau kata kunci..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              No. LP / No. Surat / No. Arsip
            </label>
            <div className="relative">
              <Hash className="w-4 h-4 text-[#C59B27] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={lpNumberQuery}
                onChange={(e) => setLpNumberQuery(e.target.value)}
                placeholder="Contoh: LP/B/142, B/248, ST/412, DOK/087..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 pl-9 pr-3 py-2 text-xs font-mono text-slate-900 placeholder:text-slate-400 placeholder:font-sans focus:bg-white focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25 transition"
              />
            </div>
          </div>
        </div>

        {/* Dedicated Filter Row: Kategori, Tahun, Tanggal, Klasifikasi, Petugas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="flex items-center gap-1 text-[11px] font-bold text-slate-600 mb-1">
              <Filter className="w-3 h-3 text-slate-400" /> Kategori
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25 cursor-pointer"
            >
              <option value="ALL">Semua Kategori</option>
              {ARCHIVE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1 text-[11px] font-bold text-slate-600 mb-1">
              <Calendar className="w-3 h-3 text-slate-400" /> Tahun
            </label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-800 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25 cursor-pointer"
            >
              <option value="ALL" className="font-sans">
                Semua Tahun
              </option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="flex items-center gap-1 text-[11px] font-bold text-slate-600">
                <CalendarDays className="w-3 h-3 text-slate-400" /> Tanggal Dokumen
              </label>
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  className="text-[10px] font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  Hapus
                </button>
              )}
            </div>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                const val = e.target.value;
                setDateFilter(val);
                if (val) setYearFilter(val.slice(0, 4));
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-800 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
              aria-label="Filter tanggal dokumen"
            />
          </div>

          {route !== 'rahasia' ? (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Klasifikasi
              </label>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value as 'ALL' | ClassificationLevel)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25 cursor-pointer"
              >
                <option value="ALL">Semua Klasifikasi</option>
                <option value="BIASA">BIASA</option>
                <option value="TERBATAS">TERBATAS</option>
                <option value="RAHASIA">RAHASIA</option>
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Klasifikasi
              </label>
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                RAHASIA (Terkunci)
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Pemegang Arsip
            </label>
            <select
              value={officerFilter}
              onChange={(e) => setOfficerFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25 cursor-pointer"
            >
              <option value="ALL">Pemegang Resmi</option>
              {AUTHORIZED_OFFICERS.map((off) => (
                <option key={off.id} value={off.email}>
                  {off.rank} ({off.nrp})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dedicated Extra Filters ONLY for Surat & Dokumen view */}
        {isDokumenView && (
          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-3.5 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-900">
              Filter Khusus Surat &amp; Dokumen
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="flex items-center gap-1 text-[11px] font-bold text-slate-700 mb-1">
                  <Building2 className="w-3 h-3 text-blue-700" /> Subdit
                </label>
                <select
                  value={subditFilter}
                  onChange={(e) => setSubditFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25 cursor-pointer"
                >
                  <option value="ALL">Semua Subdit</option>
                  {SUBDIT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1 text-[11px] font-bold text-slate-700 mb-1">
                  <Filter className="w-3 h-3 text-blue-700" /> Unit
                </label>
                <input
                  type="search"
                  list="filter-unit-suggestions"
                  value={unitFilter}
                  onChange={(e) => setUnitFilter(e.target.value)}
                  placeholder="Contoh: Unit I, Unit II, Opsnal..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
                />
                <datalist id="filter-unit-suggestions">
                  {UNIT_SUGGESTIONS.map((u) => (
                    <option key={u} value={u} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="flex items-center gap-1 text-[11px] font-bold text-slate-700 mb-1">
                  <UserSearch className="w-3 h-3 text-blue-700" /> Pelapor / Tersangka
                </label>
                <input
                  type="search"
                  value={partyQuery}
                  onChange={(e) => setPartyQuery(e.target.value)}
                  placeholder="Cari nama pelapor atau tersangka..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
                />
              </div>
            </div>
          </div>
        )}

        {/* Active filter summary & chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {activeChips.length > 0 ? (
              <>
                <span className="text-[11px] font-semibold text-slate-500 mr-1">Filter aktif:</span>
                {activeChips.map((chip) => (
                  <span
                    key={chip.key}
                    className="inline-flex items-center gap-1 rounded-full bg-[#0A1628]/8 border border-[#0A1628]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#0A1628]"
                  >
                    {chip.label}
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      className="text-slate-500 hover:text-rose-600 cursor-pointer"
                      aria-label={`Hapus ${chip.label}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </>
            ) : (
              <span className="text-[11px] text-slate-500">
                Gunakan kolom <strong>No. LP / Surat</strong>, <strong>Kategori</strong>,{' '}
                <strong>Tahun</strong>, atau <strong>Tanggal</strong> untuk menemukan arsip lebih
                cepat.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3 py-1.5 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Semua
              </button>
            )}
            <span className="text-xs text-slate-500 font-medium">
              <strong className="text-slate-900 font-mono">{filtered.length}</strong> hasil
            </span>
          </div>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <FolderOpen className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Tidak ada arsip ditemukan</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {hasActiveFilters
              ? 'Coba ubah No. LP/Surat, kategori, tahun, atau tanggal filter untuk melihat arsip lainnya.'
              : 'Belum ada berkas di kategori ini. Unggah arsip baru untuk mulai menyimpan.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-4 py-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filter
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onOpenUpload(
                  route === 'dokumen' || route === 'foto' || route === 'video' ? route : undefined
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] hover:bg-[#142847] text-white text-xs font-semibold px-4 py-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#D9B441]" />
              Unggah Arsip Baru
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <ArchiveCard
              key={item.id}
              item={item}
              onPreview={onPreview}
              onEdit={onEdit}
              onDelete={onDelete}
              onDownload={onDownload}
            />
          ))}
        </div>
      ) : (
        <ArchiveTable
          items={filtered}
          onPreview={onPreview}
          onEdit={onEdit}
          onDelete={onDelete}
          onDownload={onDownload}
        />
      )}
    </div>
  );
};
