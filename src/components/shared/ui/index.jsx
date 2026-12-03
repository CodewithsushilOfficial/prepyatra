'use client';

export function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          {title}
        </h1>
        {description && <p className="text-sm text-[var(--mute)] mt-1">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-[var(--line)] bg-[var(--panel)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ children, variant = 'default', className = '' }) {
  const styles = {
    default: 'bg-[var(--bg-secondary)] text-[var(--mute)] border-[var(--line)]',
    primary: 'bg-[var(--pri)]/15 text-[var(--pri-t)] border-[var(--pri)]/30',
    warning: 'bg-[var(--sun)]/15 text-[var(--sun)] border-[var(--sun)]/30',
    danger: 'bg-[var(--danger)]/15 text-[var(--danger)] border-[var(--danger)]/30',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles[variant] || styles.default} ${className}`}
    >
      {children}
    </span>
  );
}

export function ProgressBar({ value = 0, className = '' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={`h-2 w-full rounded-full bg-[var(--bg-secondary)] overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full bg-[var(--pri)] transition-all duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-10 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="h-11 w-11 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mb-3">
          <Icon className="h-5 w-5 text-[var(--mute)]" />
        </div>
      )}
      <p className="text-sm font-semibold text-[var(--ink)]">{title}</p>
      {description && <p className="text-xs text-[var(--mute)] mt-1 max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-36 rounded-xl border border-[var(--line)] bg-[var(--panel)]" />
      ))}
    </div>
  );
}
