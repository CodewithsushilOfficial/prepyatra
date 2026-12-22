'use client';

import { useState } from 'react';

export default function LeaderboardAvatar({ name, url, size = 'md', ringClass = '' }) {
  const [imgError, setImgError] = useState(false);
  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-xs',
    lg: 'w-14 h-14 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  const initials = (name || 'ST')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div
      className={`${sizeMap[size] || sizeMap.md} ${ringClass} rounded-full border border-[var(--line)] bg-[var(--brand-light)] text-[var(--brand)] flex items-center justify-center font-bold shrink-0 overflow-hidden select-none`}
    >
      {url && !imgError ? (
        <img
          src={url}
          alt={name || 'Student'}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials || 'ST'}</span>
      )}
    </div>
  );
}
