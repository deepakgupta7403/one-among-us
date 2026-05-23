import { useState } from 'react';
import { motion } from 'framer-motion';
import Button from './Button';
import GlowCard from './GlowCard';
import CountdownTimer from './CountdownTimer';
import { submitVendorPick } from '../utils/gameLogic';
import { playersArray } from '../utils/helpers';

export default function VendorPanel({ code, room, user }) {
  const pending = room.pending;
  const isYou = pending?.who === user?.uid;
  const vendor = room.players?.[pending?.who];
  const [shieldId, setShieldId] = useState(null);
  const [curseId, setCurseId] = useState(null);

  const others = playersArray(room).filter((p) => p.id !== pending?.who);

  async function submit() {
    await submitVendorPick(code, user.uid, { shieldId, curseId });
  }

  if (!isYou) {
    return (
      <GlowCard animated className="p-5 text-center">
        <div className="text-5xl mb-2">🌯</div>
        <h3 className="font-display font-bold text-xl text-white">
          {vendor?.name || 'The Vendor'} is preparing the falafels...
        </h3>
        <div className="flex justify-center mt-3">
          <CountdownTimer deadline={room.phaseEndsAt} label="Wait" total={20} />
        </div>
      </GlowCard>
    );
  }

  return (
    <GlowCard animated className="p-5 sm:p-6">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="text-5xl text-center mb-2"
      >
        🌯
      </motion.div>
      <h3 className="font-display font-extrabold text-xl text-white text-center mb-1">
        Vendor's choice
      </h3>
      <p className="text-white/70 text-center text-sm mb-3">
        Pick one player to Shield (immune to one elimination) and one to Curse (vote won't count
        this round).
      </p>
      <div className="flex justify-center mb-4">
        <CountdownTimer deadline={room.phaseEndsAt} label="Decide" total={20} />
      </div>

      <PickRow
        label="🛡️ Shield (protect)"
        players={others.filter((p) => p.id !== curseId)}
        selected={shieldId}
        onSelect={setShieldId}
      />
      <PickRow
        label="🌶️ Curse (silence vote)"
        players={others.filter((p) => p.id !== shieldId)}
        selected={curseId}
        onSelect={setCurseId}
      />

      <Button
        fullWidth
        size="lg"
        className="mt-4"
        onClick={submit}
        disabled={!shieldId && !curseId}
      >
        ✓ Confirm
      </Button>
    </GlowCard>
  );
}

function PickRow({ label, players, selected, onSelect }) {
  return (
    <div className="mb-3">
      <div className="text-xs uppercase tracking-widest text-white/60 mb-1">{label}</div>
      <div className="flex gap-2 flex-wrap">
        {players.map((p) => {
          const active = p.id === selected;
          return (
            <button
              key={p.id}
              onClick={() => onSelect(active ? null : p.id)}
              className={`px-3 py-1.5 rounded-full text-sm border ${
                active
                  ? 'border-neon-orange bg-neon-orange/15 text-white'
                  : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
              }`}
            >
              <span className="mr-1">{p.emoji}</span>
              {p.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
