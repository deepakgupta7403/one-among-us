import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Button from '../components/Button';
import GlowCard from '../components/GlowCard';
import PlayerCard from '../components/PlayerCard';
import RoomCodeDisplay from '../components/RoomCodeDisplay';
import LoadingScreen from '../components/LoadingScreen';
import useAuth from '../hooks/useAuth';
import useRoom from '../hooks/useRoom';
import { useGameStore } from '../store/gameStore';
import { isHost, playersArray } from '../utils/helpers';
import { joinRoom, leaveRoom, startRound, updateSettings } from '../utils/gameLogic';
import { PACK_LIST } from '../data/wordPacks';
import { randomNickname } from '../data/funMessages';
import { SPECIAL, SPECIAL_META, suggestRoleCounts } from '../utils/roles';

export default function LobbyPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading, error: authError } = useAuth();
  const { room, loading: roomLoading } = useRoom(code);
  const { nickname, setNickname } = useGameStore();
  const [joining, setJoining] = useState(false);
  const [busy, setBusy] = useState(false);

  // Auto-join when user lands here via deep link.
  useEffect(() => {
    if (!user || !room || joining) return;
    if (room.players?.[user.uid]) return;
    if (room.status !== 'lobby') {
      toast.error('Game already started — wait for next round');
      navigate('/');
      return;
    }
    setJoining(true);
    const name = (nickname || '').trim() || randomNickname();
    if (!nickname) setNickname(name);
    joinRoom({ code, user, nickname: name })
      .catch((err) => {
        toast.error(err.message || 'Could not join');
        navigate('/');
      })
      .finally(() => setJoining(false));
  }, [user, room, joining, code, nickname, setNickname, navigate]);

  if (authLoading || roomLoading) return <LoadingScreen />;
  if (authError) return <ErrorBox message={authError} />;
  if (!room) return <ErrorBox message="Room not found bhai 🫥" backTo="/" />;

  const players = playersArray(room);
  const youAreHost = isHost(room, user?.uid);
  const canStart = players.length >= 3;
  const suggested = suggestRoleCounts(players.length);
  const settings = room.settings || {};
  const uc = settings.undercoverCount ?? suggested.undercover;
  const mw = settings.mrWhiteCount ?? suggested.mrwhite;
  const civilians = Math.max(0, players.length - uc - mw);

  async function handleStart() {
    if (uc + mw >= players.length) {
      return toast.error('Need at least 1 civilian, bhai');
    }
    setBusy(true);
    try {
      await startRound(code);
    } catch (err) {
      toast.error(err.message || 'Could not start');
    } finally {
      setBusy(false);
    }
  }

  async function handleLeave() {
    if (!user) return;
    await leaveRoom(code, user.uid);
    navigate('/');
  }

  async function setPack(packId) {
    if (!youAreHost) return;
    await updateSettings(code, { pack: packId });
  }

  async function toggleSpecial(key) {
    if (!youAreHost) return;
    const current = !!settings.specialRoles?.[key];
    await updateSettings(code, { specialRoles: { [key]: !current } });
  }

  return (
    <div className="min-h-screen px-safe py-5 xs:py-6 sm:py-8 lg:py-10 max-w-3xl lg:max-w-5xl xl:max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-5 sm:mb-6 gap-2">
        <button
          onClick={handleLeave}
          className="shrink-0 text-xs xs:text-sm text-white/60 hover:text-white px-2.5 xs:px-3 py-1.5 rounded-full bg-white/5 border border-white/10"
        >
          ← Leave
        </button>
        <div className="text-[10px] xs:text-xs uppercase tracking-widest text-white/40">Lobby</div>
      </div>

      <GlowCard animated className="p-6 sm:p-8 mb-5">
        <RoomCodeDisplay code={code} />
      </GlowCard>

      <GlowCard animated className="p-5 sm:p-6 mb-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-xl text-white">
            Players <span className="text-white/40 text-sm">({players.length}/20)</span>
          </h2>
          {youAreHost && (
            <span className="text-[10px] uppercase tracking-wider bg-neon-orange/20 text-neon-orange px-2 py-0.5 rounded">
              You're host
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-2 sm:gap-3">
          <AnimatePresence>
            {players.map((p) => (
              <PlayerCard
                key={p.id}
                player={p}
                isHost={p.id === room.hostId}
                isYou={p.id === user?.uid}
              />
            ))}
          </AnimatePresence>
        </div>
        {players.length < 3 && (
          <p className="mt-4 text-sm text-yellow-300/80 text-center">
            Need at least 3 players to start. Share the code 👆
          </p>
        )}
      </GlowCard>

      <GlowCard animated className="p-5 sm:p-6 mb-5">
        <h3 className="font-display font-bold text-lg text-white mb-3">Word pack</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 2xl:grid-cols-8 gap-2">
          {PACK_LIST.map((pack) => {
            const active = (settings.pack || 'bollywood') === pack.id;
            return (
              <button
                key={pack.id}
                disabled={!youAreHost}
                onClick={() => setPack(pack.id)}
                className={`relative p-3 rounded-2xl border-2 text-left transition-all ${
                  active
                    ? 'border-neon-purple bg-neon-purple/15 shadow-glow'
                    : 'border-white/10 bg-white/5'
                } ${!youAreHost ? 'opacity-60 cursor-not-allowed' : 'hover:bg-white/10'}`}
              >
                <div className="text-2xl">{pack.emoji}</div>
                <div className="text-sm font-display font-bold text-white">{pack.name}</div>
                <div className="text-[11px] text-white/50 leading-tight">{pack.tagline}</div>
              </button>
            );
          })}
        </div>
      </GlowCard>

      <GlowCard animated className="p-5 sm:p-6 mb-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold text-lg text-white">Role distribution</h3>
          {youAreHost && (
            <button
              onClick={() =>
                updateSettings(code, {
                  undercoverCount: suggested.undercover,
                  mrWhiteCount: suggested.mrwhite,
                })
              }
              className="text-xs px-2 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 hover:bg-white/10"
            >
              ↺ Auto-suggest
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 mb-2">
          <RoleTile label="Civilians" value={civilians} color="emerald" icon="🙂" />
          <CounterTile
            label="Undercover"
            value={uc}
            color="pink"
            icon="🥷"
            min={0}
            max={Math.max(0, players.length - 1 - mw)}
            disabled={!youAreHost}
            onChange={(v) => updateSettings(code, { undercoverCount: v })}
          />
          <CounterTile
            label="Mr. White"
            value={mw}
            color="purple"
            icon="🎭"
            min={0}
            max={Math.max(0, players.length - 1 - uc)}
            disabled={!youAreHost}
            onChange={(v) => updateSettings(code, { mrWhiteCount: v })}
          />
        </div>
        <p className="text-xs text-white/40">
          Suggested for {players.length} players: {suggested.undercover} undercover,{' '}
          {suggested.mrwhite} Mr. White
        </p>
      </GlowCard>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3 mb-5">
        <SettingTile
          label="Clue secs"
          value={settings.clueSeconds || 20}
          disabled={!youAreHost}
          onChange={(v) => updateSettings(code, { clueSeconds: v })}
          min={10}
          max={45}
          step={5}
        />
        <SettingTile
          label="Discuss secs"
          value={settings.discussionSeconds || 45}
          disabled={!youAreHost}
          onChange={(v) => updateSettings(code, { discussionSeconds: v })}
          min={0}
          max={120}
          step={15}
        />
        <SettingTile
          label="Vote secs"
          value={settings.voteSeconds || 30}
          disabled={!youAreHost}
          onChange={(v) => updateSettings(code, { voteSeconds: v })}
          min={15}
          max={60}
          step={5}
        />
        <SettingTile
          label="Clue rounds"
          value={settings.clueRounds || 2}
          disabled={!youAreHost}
          onChange={(v) => updateSettings(code, { clueRounds: v })}
          min={1}
          max={3}
          step={1}
        />
      </div>

      <GlowCard animated className="p-5 sm:p-6 mb-5">
        <h3 className="font-display font-bold text-lg text-white mb-1">Special roles</h3>
        <p className="text-xs text-white/50 mb-3">
          Optional — toggles add extra chaos. Some need a minimum player count.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3 gap-2">
          {Object.values(SPECIAL).map((key) => {
            const meta = SPECIAL_META[key];
            const active = !!settings.specialRoles?.[key];
            const locked = players.length < (meta?.minPlayers || 0);
            return (
              <button
                key={key}
                disabled={!youAreHost || locked}
                onClick={() => toggleSpecial(key)}
                className={`text-left p-3 rounded-2xl border-2 transition-all ${
                  active
                    ? 'border-neon-orange bg-neon-orange/10 shadow-glow-orange'
                    : 'border-white/10 bg-white/5'
                } ${
                  !youAreHost || locked
                    ? 'opacity-60 cursor-not-allowed'
                    : 'hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xl shrink-0">{meta.emoji}</span>
                    <span className="font-display font-bold text-white text-xs xs:text-sm truncate">
                      {meta.label}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
                      active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {active ? 'on' : 'off'}
                  </span>
                </div>
                <p className="text-[11px] text-white/60 leading-snug mt-1 break-words">
                  {meta.desc}
                </p>
                {locked && (
                  <p className="text-[10px] text-yellow-300/70 mt-1">
                    Needs {meta.minPlayers}+ players
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </GlowCard>

      {youAreHost ? (
        <Button fullWidth size="xl" onClick={handleStart} loading={busy} disabled={!canStart}>
          🎬 Start Game
        </Button>
      ) : (
        <div className="text-center text-white/60 text-sm py-4">
          Waiting for{' '}
          <span className="text-white font-bold">
            {room.players?.[room.hostId]?.name || 'host'}
          </span>{' '}
          to start...
        </div>
      )}
    </div>
  );
}

function RoleTile({ label, value, color, icon }) {
  const colors = {
    emerald: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
    pink: 'border-pink-400/30 bg-pink-500/10 text-pink-300',
    purple: 'border-purple-400/30 bg-purple-500/10 text-purple-300',
  };
  return (
    <div className={`rounded-2xl p-2.5 xs:p-3 border-2 min-w-0 ${colors[color]}`}>
      <div className="text-lg xs:text-xl">{icon}</div>
      <div className="text-[9px] xs:text-[10px] uppercase tracking-wider opacity-80 truncate">
        {label}
      </div>
      <div className="font-display font-extrabold text-xl xs:text-2xl text-white">{value}</div>
    </div>
  );
}

function CounterTile({ label, value, color, icon, min, max, step = 1, disabled, onChange }) {
  const colors = {
    pink: 'border-pink-400/30 bg-pink-500/10',
    purple: 'border-purple-400/30 bg-purple-500/10',
  };
  return (
    <div className={`relative rounded-2xl p-2.5 xs:p-3 border-2 min-w-0 ${colors[color]}`}>
      <div className="text-lg xs:text-xl">{icon}</div>
      <div className="text-[9px] xs:text-[10px] uppercase tracking-wider text-white/70 truncate">
        {label}
      </div>
      <div className="flex items-end justify-between gap-1">
        <div className="font-display font-extrabold text-xl xs:text-2xl text-white">{value}</div>
        <div className="flex flex-col gap-0.5 shrink-0">
          <button
            disabled={disabled || value >= max}
            onClick={() => onChange(Math.min(max, value + step))}
            className="text-xs px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white/80 disabled:opacity-20 leading-none"
            aria-label={`Increase ${label}`}
          >
            ▲
          </button>
          <button
            disabled={disabled || value <= min}
            onClick={() => onChange(Math.max(min, value - step))}
            className="text-xs px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white/80 disabled:opacity-20 leading-none"
            aria-label={`Decrease ${label}`}
          >
            ▼
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingTile({ label, value, onChange, disabled, min, max, step }) {
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5 xs:p-3 flex items-center justify-between gap-2 min-w-0">
      <div className="min-w-0 flex-1">
        <div className="text-[9px] xs:text-[10px] uppercase tracking-wider text-white/50 truncate">
          {label}
        </div>
        <div className="font-display font-bold text-lg xs:text-xl text-white">{value}</div>
      </div>
      <div className="flex flex-col gap-1 shrink-0">
        <button
          disabled={disabled || value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
          className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 disabled:opacity-30 leading-none"
          aria-label={`Increase ${label}`}
        >
          ▲
        </button>
        <button
          disabled={disabled || value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
          className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 disabled:opacity-30 leading-none"
          aria-label={`Decrease ${label}`}
        >
          ▼
        </button>
      </div>
    </div>
  );
}

function ErrorBox({ message, backTo }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="text-5xl">😵‍💫</div>
      <p className="text-white text-lg">{message}</p>
      {backTo && <Button onClick={() => navigate(backTo)}>← Back home</Button>}
    </div>
  );
}
