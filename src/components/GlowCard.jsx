import { motion } from 'framer-motion';
import clsx from '../utils/clsx';

// Reusable glassmorphism card with a soft glow.
export default function GlowCard({ children, className, animated, ...rest }) {
  const Comp = animated ? motion.div : 'div';
  const animProps = animated
    ? {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { type: 'spring', stiffness: 220, damping: 22 },
      }
    : {};
  return (
    <Comp
      {...animProps}
      className={clsx(
        'rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 shadow-card',
        className,
      )}
      {...rest}
    >
      {children}
    </Comp>
  );
}
