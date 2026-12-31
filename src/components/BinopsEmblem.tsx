import React from 'react';

interface BinopsEmblemProps {
  className?: string;
  padded?: boolean;
}

/**
 * Logo resmi Polisi Bersama Masyarakat yang digunakan pada seluruh antarmuka
 * SIP-ARSIP BINOPS Ditreskrimum Polda Banten.
 */
export const BinopsEmblem: React.FC<BinopsEmblemProps> = ({
  className = 'w-11 h-11',
  padded = true,
}) => {
  return (
    <div
      className={`rounded-2xl bg-[#0B1930]/80 ring-1 ring-[#C59B27]/50 shadow-lg shadow-black/25 overflow-hidden flex items-center justify-center shrink-0 ${
        padded ? 'p-1' : ''
      } ${className}`}
    >
      <img
        src="/logo-polisi.png"
        alt="Logo Reserse — Sidik Sakti Indera Waspada"
        className="w-full h-full object-contain"
        draggable={false}
      />
    </div>
  );
};

interface PoliceShieldWatermarkProps {
  className?: string;
}

/**
 * Watermark perisai kepolisian (Tribrata) monokrom yang halus untuk latar belakang.
 */
export const PoliceShieldWatermark: React.FC<PoliceShieldWatermarkProps> = ({
  className = 'w-[420px] h-[480px] text-[#0F1F38] opacity-[0.035]',
}) => {
  return (
    <svg viewBox="0 0 240 280" className={`select-none ${className}`} fill="none">
      <path
        d="M120 14L214 48V128C214 191 174 239 120 264C66 239 26 191 26 128V48L120 14Z"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        d="M120 28L200 57V127C200 182 165 224 120 247C75 224 40 182 40 127V57L120 28Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      <circle cx="120" cy="76" r="8" fill="currentColor" />
      <circle cx="92" cy="96" r="6" fill="currentColor" />
      <circle cx="148" cy="96" r="6" fill="currentColor" />
      <path
        d="M120 108V216M74 138H166M86 168H154"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
};
