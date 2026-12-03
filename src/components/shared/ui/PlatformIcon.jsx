'use client';

import { ExternalLink } from 'lucide-react';

export function PlatformIcon({ url = '', className = 'h-4 w-4' }) {
  const lower = String(url || '').toLowerCase();

  if (lower.includes('leetcode.com')) {
    return (
      <img
        src="https://assets.leetcode.com/static_assets/public/icons/favicon-96x96.png"
        alt="LeetCode"
        className={`${className} object-contain rounded-xs`}
      />
    );
  }

  if (lower.includes('geeksforgeeks.org')) {
    return (
      <img
        src="https://www.google.com/s2/favicons?domain=geeksforgeeks.org&sz=64"
        alt="GeeksforGeeks"
        className={`${className} object-contain rounded-xs`}
      />
    );
  }

  if (lower.includes('youtube.com') || lower.includes('youtu.be')) {
    return (
      <img
        src="https://www.google.com/s2/favicons?domain=youtube.com&sz=64"
        alt="YouTube"
        className={`${className} object-contain rounded-xs`}
      />
    );
  }

  return <ExternalLink className={className} />;
}
