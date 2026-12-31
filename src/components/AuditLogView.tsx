import React, { useMemo, useState } from 'react';
import { History, ShieldCheck } from 'lucide-react';
import { AUTHORIZED_OFFICERS } from '../config/officers';
import type { AuditAction, AuditLog } from '../types/archive';
import { formatDateTimeID } from '../utils/format';

interface AuditLogViewProps {
  logs: AuditLog[];
}

const ACTION_BADGE: Record<AuditAction, { label: string; cls: string }> = {
  LOGIN: { label: 'LOGIN', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  LOGOUT: { label: 'LOGOUT', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  UPLOAD: { label: 'UPLOAD', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  UPDATE: { label: 'EDIT', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  DELETE: { label: 'HAPUS', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  DOWNLOAD: { label: 'UNDUH', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  VIEW: { label: 'LIHAT', cls: 'bg-teal-50 text-teal-700 border-teal-200' },
};

export const AuditLogView: React.FC<AuditLogViewProps> = ({ logs }) => {
  const [actionFilter, setActionFilter] = useState<'ALL' | AuditAction>('ALL');
  const [actorFilter, setActorFilter] = useState<string>('ALL');

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
      if (actorFilter !== 'ALL' && log.actorEmail.toLowerCase() !== actorFilter) return false;
      return true;
    });
  }, [logs, actionFilter, actorFilter]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-slate-600">
          <div className="w-8 h-8 rounded-lg bg-[#0A1628] text-[#D9B441] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-slate-900">Rekam Jejak Tidak Dapat Diubah (Immutable)</p>
            <p className="text-[11px] text-slate-500">
              Pada aturan Firestore produksi, log audit hanya dapat ditambah, tidak bisa diubah atau
              dihapus oleh siapa pun.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value as 'ALL' | AuditAction)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:border-[#0A1628] focus:outline-none cursor-pointer"
          >
            <option value="ALL">Semua Aktivitas</option>
            <option value="LOGIN">Login</option>
            <option value="LOGOUT">Logout</option>
            <option value="UPLOAD">Unggah Arsip</option>
            <option value="UPDATE">Edit Metadata</option>
            <option value="VIEW">Lihat Arsip</option>
            <option value="DOWNLOAD">Unduh Arsip</option>
            <option value="DELETE">Hapus Arsip</option>
          </select>

          <select
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:border-[#0A1628] focus:outline-none cursor-pointer"
          >
            <option value="ALL">Semua Aktivitas Pemegang</option>
            {AUTHORIZED_OFFICERS.map((off) => (
              <option key={off.id} value={off.email}>
                {off.name} ({off.nrp})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <History className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">Belum ada catatan aktivitas</p>
            <p className="text-xs mt-1">Setiap tindakan petugas akan otomatis muncul di sini.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-3">Aksi</th>
                  <th className="py-3 px-3">Petugas</th>
                  <th className="py-3 px-4">Rincian Aktivitas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((log) => {
                  const badge = ACTION_BADGE[log.action];
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {formatDateTimeID(log.timestamp)}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wider ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <p className="font-semibold text-slate-900">{log.actorName}</p>
                        <p className="font-mono text-[10px] text-slate-500">NRP {log.actorNrp}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-slate-800 font-medium">{log.detail}</p>
                        {(log.targetTitle || log.targetNumber) && (
                          <p className="text-[11px] text-slate-500 mt-0.5 font-mono truncate max-w-md">
                            {log.targetNumber ? `[${log.targetNumber}] ` : ''}
                            {log.targetTitle || ''}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
