/**
 * Circular anti-aliased AnkitVerse brand emblem rendered from optimized public/logo.webp (6.8 KB).
 */
export default function BrandMark({ size = 'md', className = '', alt = 'AnkitVerse logo' }) {
  const sizes = {
    xs: 'h-6 w-6',
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-14 w-14',
    xl: 'h-20 w-20',
  };

  return (
    <picture className="shrink-0">
      <source srcSet="/logo.webp" type="image/webp" />
      <img
        src="/logo.png"
        alt={alt}
        width={size === 'xl' ? 80 : size === 'lg' ? 56 : size === 'md' ? 36 : size === 'sm' ? 32 : 24}
        height={size === 'xl' ? 80 : size === 'lg' ? 56 : size === 'md' ? 36 : size === 'sm' ? 32 : 24}
        loading={size === 'xs' ? 'lazy' : 'eager'}
        decoding="async"
        className={`${sizes[size] || sizes.md} shrink-0 rounded-full object-cover ring-1 ring-slate-900/12 shadow-sm shadow-indigo-500/12 dark:ring-slate-400/25 ${className}`}
      />
    </picture>
  );
}
