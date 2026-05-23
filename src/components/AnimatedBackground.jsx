import { motion } from 'framer-motion';

// Decorative blobs + grid. Pointer-events-none so it never blocks UI.
export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-noir pointer-events-none">
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <motion.div
        className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-neon-purple/40 blur-3xl"
        animate={{ x: [0, 80, 0], y: [0, 60, 0] }}
        transition={{ repeat: Infinity, duration: 14, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-32 -right-32 w-[480px] h-[480px] rounded-full bg-neon-orange/30 blur-3xl"
        animate={{ x: [0, -60, 0], y: [0, -40, 0] }}
        transition={{ repeat: Infinity, duration: 16, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/3 left-1/2 w-[360px] h-[360px] rounded-full bg-neon-blue/25 blur-3xl"
        animate={{ x: [-40, 40, -40], y: [-30, 50, -30] }}
        transition={{ repeat: Infinity, duration: 18, ease: 'easeInOut' }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 0%, rgba(8,2,15,0.6) 70%, rgba(8,2,15,0.95) 100%)',
        }}
      />
    </div>
  );
}
