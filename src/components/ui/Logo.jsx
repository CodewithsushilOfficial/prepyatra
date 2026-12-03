import Link from 'next/link';

export default function Logo({ href = '/', size = 'md', subtitle = null }) {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 40 : 32;

  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 72 72"
        role="img"
        aria-label="PrepYatra logo"
        className="shrink-0 transition-transform duration-150 group-hover:scale-105"
      >
        <rect width="72" height="72" rx="18" fill="#22C55E" />
        <path
          d="M24 52V20h14a11 11 0 0 1 0 22H24"
          stroke="#050505"
          strokeWidth="6.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="52" cy="52" r="5" fill="#F59E0B" />
      </svg>
      <div className="flex flex-col">
        <span className="font-display text-lg font-extrabold tracking-tight text-[var(--ink)] leading-none">
          PrepYatra
        </span>
        {subtitle && (
          <span className="text-[11px] font-medium text-[var(--mute)] mt-0.5">
            {subtitle}
          </span>
        )}
      </div>
    </Link>
  );
}
