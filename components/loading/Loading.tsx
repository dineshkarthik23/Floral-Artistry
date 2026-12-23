type LoaderProps = { className?: string };

const shimmer = "animate-pulse bg-[var(--blush)]";

export function InlineLoader({ label = "Loading" }: { label?: string }) {
  return <span className="inline-flex items-center gap-2" role="status" aria-label={label}><span className="h-3 w-3 animate-spin rounded-full border-2 border-[var(--gold-light)] border-t-[var(--brown)]" aria-hidden="true" />{label}</span>;
}

export function ButtonLoader({ label = "Please wait…" }: { label?: string }) {
  return <span className="inline-flex items-center justify-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" aria-hidden="true" />{label}</span>;
}

export function SkeletonLoader({ className = "h-4 w-full" }: LoaderProps) {
  return <div className={`${shimmer} rounded-xl ${className}`} aria-hidden="true" />;
}

export function SectionLoader({ className = "min-h-32" }: LoaderProps) {
  return <div className={`${shimmer} rounded-3xl ${className}`} role="status" aria-label="Loading section" />;
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading products">{Array.from({ length: count }, (_, index) => <div key={index}><SkeletonLoader className="aspect-[4/5] rounded-[2rem]" /><SkeletonLoader className="mt-4 h-5 w-2/3" /><SkeletonLoader className="mt-2 h-4 w-1/3" /></div>)}</div>;
}

export function ProfileSkeleton() {
  return <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-12 lg:py-20" role="status" aria-label="Loading your account"><div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]"><SectionLoader className="h-72" /><div className="space-y-6"><SkeletonLoader className="h-12 w-2/3" /><SkeletonLoader className="h-32" /><div className="grid gap-6 sm:grid-cols-2"><SkeletonLoader className="h-52" /><SkeletonLoader className="h-52" /></div></div></div></main>;
}

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return <div className="flex min-h-[45vh] items-center justify-center px-6" role="status"><div className="text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[var(--gold-light)] bg-[var(--blush)]"><span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--gold-light)] border-t-[var(--brown)]" aria-hidden="true" /></div><p className="mt-4 text-sm text-[var(--muted)]">{label}</p></div></div>;
}
