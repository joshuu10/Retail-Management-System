export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`relative overflow-hidden rounded-xl bg-[hsl(var(--muted))] ${className}`}><span className='absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer dark:via-white/10' /></div>;
}


