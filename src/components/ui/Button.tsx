import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'light';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand-800 text-white hover:bg-brand-900 disabled:bg-brand-800/50',
  secondary: 'bg-brand-100 text-brand-800 hover:bg-brand-100/70',
  outline: 'border border-line bg-white text-ink hover:bg-brand-50',
  ghost: 'text-brand-800 hover:bg-brand-50',
  danger: 'bg-danger text-white hover:bg-danger/90',
  light: 'bg-white text-brand-800 hover:bg-brand-50',
};

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: Variant;
  icon?: ReactNode;
  block?: boolean;
  size?: 'md' | 'lg';
}

export function Button({ variant = 'primary', icon, block, size = 'md', className = '', children, type = 'button', ...rest }: ButtonProps) {
  const sizing = size === 'lg' ? 'min-h-14 px-5 text-[1.0625rem]' : 'min-h-12 px-4 text-base';
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-colors disabled:cursor-not-allowed ${sizing} ${VARIANTS[variant]} ${block ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon && <span aria-hidden="true" className="shrink-0 text-[1.25em]">{icon}</span>}
      {children}
    </button>
  );
}

/** Square icon-only button with a required accessible label (≥ 44×44 px). */
export function IconButton({
  label,
  children,
  className = '',
  badge,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; badge?: number }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`relative inline-flex h-11 min-w-11 items-center justify-center rounded-xl text-[1.35rem] text-ink hover:bg-brand-50 ${className}`}
      {...rest}
    >
      <span aria-hidden="true">{children}</span>
      {badge ? (
        <span aria-hidden="true" className="absolute end-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold leading-none text-white">
          {badge > 9 ? '9+' : badge}
        </span>
      ) : null}
    </button>
  );
}
