import { motion } from 'framer-motion';
import clsx from '../utils/clsx';

const VARIANTS = {
  primary:
    'bg-desi-grad text-white shadow-glow hover:shadow-glow-orange focus:ring-neon-pink',
  ghost:
    'bg-white/5 backdrop-blur border border-white/10 text-white hover:bg-white/10 focus:ring-white/30',
  outline:
    'border-2 border-neon-purple text-neon-purple hover:bg-neon-purple/10 focus:ring-neon-purple',
  danger:
    'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-glow focus:ring-red-400',
  success:
    'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-glow-blue focus:ring-emerald-400',
};

const SIZES = {
  sm: 'px-3 py-2 text-sm rounded-xl',
  md: 'px-5 py-3 text-base rounded-2xl',
  lg: 'px-7 py-4 text-lg rounded-2xl',
  xl: 'px-9 py-5 text-xl rounded-3xl',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  fullWidth,
  loading,
  disabled,
  type = 'button',
  ...rest
}) {
  return (
    <motion.button
      whileHover={!disabled && !loading ? { scale: 1.03 } : undefined}
      whileTap={!disabled && !loading ? { scale: 0.97 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
      type={type}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-semibold tracking-wide',
        'transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-ink-950',
        'disabled:opacity-50 disabled:cursor-not-allowed select-none',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? (
        <span className="inline-block h-5 w-5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
      ) : (
        children
      )}
    </motion.button>
  );
}
