import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Button from '../components/Button';
import GlowCard from '../components/GlowCard';
import useAuth from '../hooks/useAuth';
import { useGameStore } from '../store/gameStore';
import { createRoom, joinRoom } from '../utils/gameLogic';
import { randomNickname } from '../data/funMessages';
import { sfx } from '../utils/sounds';

export default function HomePage() {
  const { user, loading, error } = useAuth();
  const { nickname, setNickname } = useGameStore();
  const navigate = useNavigate();
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);

  function ensureNickname() {
    const n = (nickname || '').trim();
    if (!n) {
      const fallback = randomNickname();
      setNickname(fallback);
      return fallback;
    }
    return n;
  }

  async function handleCreate() {
    if (!user) return toast.error(error || 'Auth not ready');
    setBusy(true);
    try {
      const name = ensureNickname();
      const code = await createRoom({ user, nickname: name, settings: { pack: 'bollywood' } });
      sfx.join();
      navigate(`/room/${code}`);
    } catch (err) {
      toast.error(err.message || 'Could not create room');
    } finally {
      setBusy(false);
    }
  }

  async function handleJoin() {
    if (!user) return toast.error(error || 'Auth not ready');
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) return toast.error('Enter a valid code');
    setBusy(true);
    try {
      const name = ensureNickname();
      await joinRoom({ code, user, nickname: name });
      sfx.join();
      navigate(`/room/${code}`);
    } catch (err) {
      toast.error(err.message || 'Could not join');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 flex flex-col items-center justify-center px-safe py-8 xs:py-10 sm:py-14 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-2xl lg:max-w-3xl xl:max-w-4xl mb-6 sm:mb-8 lg:mb-12"
        >
          <motion.div
            animate={{ rotate: [0, -6, 6, -3, 0] }}
            transition={{ repeat: Infinity, duration: 6 }}
            className="text-5xl xs:text-6xl sm:text-7xl lg:text-8xl mb-3"
          >
            🕵️
          </motion.div>
          <h1 className="font-display font-extrabold text-fluid-hero leading-none">
            <span className="bg-desi-grad bg-clip-text text-transparent">One</span>{' '}
            <span className="text-white">Among</span>{' '}
            <span className="bg-cyber-grad bg-clip-text text-transparent">Us</span>
          </h1>
          <p className="mt-4 text-base xs:text-lg sm:text-xl lg:text-2xl text-white/80 font-poppins">
            Blend in. Don't get exposed.
          </p>
          <p className="mt-2 text-sm lg:text-base text-white/60 max-w-md lg:max-w-xl mx-auto">
            A desi social deduction party game. Get a secret word, give clues, vote out the
            imposter — or be the imposter and bluff your way through.
          </p>
        </motion.div>

        <GlowCard animated className="w-full max-w-md sm:max-w-lg lg:max-w-xl p-5 xs:p-6 sm:p-8 space-y-5">
          <div>
            <label className="text-xs uppercase tracking-widest text-white/60">Your nickname</label>
            <div className="mt-1 flex gap-2">
              <input
                value={nickname}
                onChange={(e) => setNickname(e.target.value.slice(0, 16))}
                placeholder="e.g. FilmyBoss42"
                maxLength={16}
                className="flex-1 bg-ink-800 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-white/30 focus:border-neon-purple focus:outline-none focus:ring-2 focus:ring-neon-purple/40"
              />
              <button
                type="button"
                onClick={() => setNickname(randomNickname())}
                className="px-3 rounded-2xl bg-white/5 border border-white/10 text-white/80 hover:bg-white/10"
                title="Random nickname"
              >
                🎲
              </button>
            </div>
          </div>

          <Button
            fullWidth
            size="lg"
            onClick={handleCreate}
            loading={busy || loading}
            disabled={!!error}
          >
            🚀 Create Room
          </Button>

          <div className="relative text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <span className="relative bg-ink-900 px-3 text-xs uppercase tracking-widest text-white/40">
              or
            </span>
          </div>

          <div>
            <label className="text-xs uppercase tracking-widest text-white/60">Join with code</label>
            <div className="mt-1 flex gap-2">
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
                placeholder="ABCDE"
                maxLength={6}
                inputMode="text"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-ink-800 border border-white/10 rounded-2xl px-3 py-3 text-white text-center tracking-[0.2em] xs:tracking-[0.3em] font-display font-bold text-lg xs:text-xl placeholder-white/20 focus:border-neon-orange focus:outline-none focus:ring-2 focus:ring-neon-orange/40"
              />
              <Button onClick={handleJoin} loading={busy} variant="ghost" size="md">
                Join →
              </Button>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-300 bg-red-500/10 border border-red-400/30 rounded-xl p-3">
              {error}
            </div>
          )}
        </GlowCard>

        <div className="mt-6 sm:mt-8 lg:mt-12 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl lg:max-w-5xl text-center">
          {[
            { icon: '🎭', t: 'Pick a vibe', d: 'Bollywood, IPL, Memes, Food & more.' },
            { icon: '🎤', t: 'Give a clue', d: "One word. Don't be obvious." },
            { icon: '🗳️', t: 'Vote it out', d: 'Pakdo imposter ko before he wins.' },
          ].map((b) => (
            <GlowCard key={b.t} className="p-4 lg:p-5">
              <div className="text-3xl lg:text-4xl mb-1">{b.icon}</div>
              <div className="font-display font-bold text-white lg:text-lg">{b.t}</div>
              <div className="text-sm lg:text-base text-white/60">{b.d}</div>
            </GlowCard>
          ))}
        </div>

        <p className="mt-8 lg:mt-12 text-xs lg:text-sm text-white/40 text-center">
          Best played with 3–20 friends. Mobile-first. Built with ❤️ for desi parties.
        </p>
      </main>
    </div>
  );
}
