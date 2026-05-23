import { motion } from 'framer-motion';
import { useState } from 'react';
import { copyToClipboard, buildShareLink, buildWhatsappShare } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function RoomCodeDisplay({ code }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await copyToClipboard(code);
      setCopied(true);
      toast.success('Code copied bhai 📋');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Copy nahi hua, try manually');
    }
  }

  async function handleCopyLink() {
    try {
      await copyToClipboard(buildShareLink(code));
      toast.success('Link copied 🔗');
    } catch {
      toast.error('Copy nahi hua');
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <span className="text-[10px] xs:text-xs uppercase tracking-[0.3em] text-white/60">Room Code</span>
      <motion.button
        onClick={handleCopy}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="relative font-display font-extrabold text-4xl xs:text-5xl sm:text-6xl tracking-[0.15em] xs:tracking-[0.2em] sm:tracking-[0.3em] bg-desi-grad bg-clip-text text-transparent select-all px-2 sm:px-4 py-2 max-w-full break-words"
        style={{ filter: 'drop-shadow(0 0 20px rgba(168,85,247,0.6))' }}
      >
        {code}
        <motion.span
          aria-hidden
          className="absolute -inset-1 rounded-2xl pointer-events-none"
          animate={{
            boxShadow: [
              '0 0 20px rgba(168,85,247,0.0)',
              '0 0 30px rgba(168,85,247,0.4)',
              '0 0 20px rgba(168,85,247,0.0)',
            ],
          }}
          transition={{ repeat: Infinity, duration: 2.5 }}
        />
      </motion.button>
      <div className="flex gap-2 flex-wrap justify-center">
        <button
          onClick={handleCopy}
          className="text-sm px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/80"
        >
          {copied ? '✓ Copied' : '📋 Copy code'}
        </button>
        <button
          onClick={handleCopyLink}
          className="text-sm px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/80"
        >
          🔗 Copy link
        </button>
        <a
          href={buildWhatsappShare(code)}
          target="_blank"
          rel="noreferrer"
          className="text-sm px-3 py-1.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-300"
        >
          💬 WhatsApp
        </a>
      </div>
    </div>
  );
}
