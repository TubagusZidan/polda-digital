import React from 'react';
import { Lock, Shield, ShieldAlert } from 'lucide-react';
import { CLASSIFICATION_META, MEDIA_TYPE_META } from '../config/constants';
import type { ClassificationLevel, MediaType } from '../types/archive';

export const ClassificationBadge: React.FC<{
  level: ClassificationLevel;
  size?: 'sm' | 'md';
}> = ({ level, size = 'sm' }) => {
  const meta = CLASSIFICATION_META[level];
  const Icon = level === 'RAHASIA' ? ShieldAlert : level === 'TERBATAS' ? Lock : Shield;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border font-semibold tracking-wide whitespace-nowrap ${
        meta.bgClass
      } ${meta.textClass} ${meta.borderClass} ${
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
      }`}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      {meta.label}
    </span>
  );
};

export const MediaTypeBadge: React.FC<{ type: MediaType }> = ({ type }) => {
  const meta = MEDIA_TYPE_META[type];
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
};
