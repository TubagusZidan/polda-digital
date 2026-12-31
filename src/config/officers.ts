import type { OfficerProfile } from '../types/archive';

function computeInitials(name: string): string {
  const cleaned = name
    .split(',')[0]
    .replace(
      /\b(KOMPOL|AKBP|KOMBES|BRIGJEN|IRJEN|AKP|IPTU|IPDA|AIPTU|AIPDA|BRIPKA|BRIGPOL|BRIPTU|BRIPDA|BHARAKA|BHARATU|BHARADA)\b/gi,
      ''
    )
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const officer1Name = import.meta.env.VITE_OFFICER_1_NAME?.trim() || 'Admin Bagbinopsnal';

/**
 * Daftar EKSKLUSIF HANYA 1 akun polisi resmi yang memegang arsip
 * ruangan BINOPS Ditreskrimum Polda Banten.
 *
 * Pastikan alamat email ini juga dicantumkan sama persis pada
 * file `firestore.rules` dan `storage.rules` di Firebase Console.
 */
export const AUTHORIZED_OFFICERS: readonly [OfficerProfile] = [
  {
    id: 'officer-1',
    slotNumber: 1,
    email: (
      import.meta.env.VITE_OFFICER_1_EMAIL?.trim() || 'binopskrimumbanten@gmail.com'
    ).toLowerCase(),
    name: officer1Name,
    nrp: import.meta.env.VITE_OFFICER_1_NRP?.trim() || '-',
    rank: import.meta.env.VITE_OFFICER_1_RANK?.trim() || 'Admin Bagbinopsnal',
    role: import.meta.env.VITE_OFFICER_1_ROLE?.trim() || 'Pemegang Arsip Bagbinopsnal / Admin',
    unit: 'Bagbinopsnal — Ditreskrimum Polda Banten',
    initials: computeInitials(officer1Name),
  },
];

export const ALLOWED_LOGIN_EMAILS: readonly string[] = [AUTHORIZED_OFFICERS[0].email];

/**
 * Memeriksa apakah alamat email termasuk akun resmi pemegang arsip
 * (Email/Password maupun Akun Google).
 */
export function findAuthorizedOfficer(email?: string | null): OfficerProfile | null {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  if (!ALLOWED_LOGIN_EMAILS.includes(normalized)) return null;
  return {
    ...AUTHORIZED_OFFICERS[0],
    email: normalized,
  };
}

/**
 * Kata sandi demo HANYA digunakan saat aplikasi berjalan dalam Mode Simulasi Lokal
 * (ketika kredensial Firebase belum diisi). Pada mode Firebase produksi,
 * autentikasi sepenuhnya diverifikasi oleh Firebase Authentication.
 */
export const DEMO_ACCESS_PASSWORDS: Record<string, string> = {
  [AUTHORIZED_OFFICERS[0].email]: 'Binopsn4l@',
};
