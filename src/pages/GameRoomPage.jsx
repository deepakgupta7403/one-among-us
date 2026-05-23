import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Button from '../components/Button';
import GlowCard from '../components/GlowCard';
import PlayerCard from '../components/PlayerCard';
import VoteCard from '../components/VoteCard';
import CountdownTimer from '../components/CountdownTimer';
import RevealCard from '../components/RevealCard';
import Scoreboard from '../components/Scoreboard';
import ReactionBar from '../components/ReactionBar';
import LoadingScreen from '../components/LoadingScreen';
import DiscussionPanel from '../components/DiscussionPanel';
import MrWhiteGuessPanel from '../components/MrWhiteGuessPanel';
import TiebreakPanel from '../components/TiebreakPanel';
import RevengePanel from '../components/RevengePanel';
import VendorPanel from '../components/VendorPanel';
import LobbyPage from './LobbyPage';
import useAuth from '../hooks/useAuth';
import useRoom from '../hooks/useRoom';
import useCountdown from '../hooks/useCountdown';
import {
  advanceTurn,
  backToLobby,
  castVote,
  continueAfterReveal,
  leaveRoom,
  resolveVoting,
  startRound,
  startVoting,
  submitClue,
} from '../utils/gameLogic';
import { alivePlayers, isHost, playersArray } from '../utils/helpers';
import { sfx } from '../utils/sounds';
import { ROLE, SPECIAL, wordForPlayer } from '../utils/roles';

export default function GameRoomPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading, error: authError } = useAuth();
  const { room, loading: roomLoading } = useRoom(code);

  if (authLoading || roomLoading) return <LoadingScreen />;
  if (authError) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="text-5xl">😵‍💫</div>
        <p className="text-white">{authError}</p>
        <Button onClick={() => navigate('/')}>← Home</Button>
      </div>
    );
  }
  if (!room) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="text-5xl">🫥</div>
        <p className="text-white">Room not found</p>
        <Button onClick={() => navigate('/')}>← Home</Button>
      </div>
    );
  }

  if (room.phase === 'lobby' || room.status === 'lobby') {
    return <LobbyPage />;
  }
  return <ActiveGame code={code} room={room} user={user} />;
}

function ActiveGame({ code, room, user }) {
  const navigate = useNavigate();
  const youAreHost = isHost(room, user?.uid);
  const players = useMemo(() => playersArray(room), [room]);
  const you = room.players?.[user?.uid];
  const yourRole = you?.role;
  const yourWord = wordForPlayer({ role: yourRole, words: room.words });
  const isYouMrMeme = room.mrMemeUid === user?.uid;
  const yourSpecials = you?.specials || [];

  async function handleLeave() {
    await leaveRoom(code, user.uid);
    navigate('/');
  }

  return (
    <div className="min-h-screen px-safe py-4 xs:py-5 sm:py-8 lg:py-10 max-w-3xl lg:max-w-5xl xl:max-w-6xl mx-auto pb-28 lg:pb-32">
      <div className="flex items-center justify-between mb-4 gap-2 min-w-0">
        <button
          onClick={handleLeave}
          className="shrink-0 text-xs xs:text-sm text-white/60 hover:text-white px-2.5 xs:px-3 py-1.5 rounded-full bg-white/5 border border-white/10"
        >
          ← Leave
        </button>
        <div className="text-[10px] xs:text-xs uppercase tracking-widest text-white/40 text-right truncate min-w-0">
          Round {room.round} • {room.settings?.pack}
        </div>
      </div>

      <YourRoleCard
        role={yourRole}
        word={yourWord}
        packName={room.words?.packName}
        specials={yourSpecials}
        isMrMeme={isYouMrMeme}
      />

      <AnimatePresence mode="wait">
        {room.phase === 'vendor_pick' && (
          <motion.div key="vendor" initial={fadeIn.from} animate={fadeIn.to} exit={fadeIn.exit}>
            <VendorPanel code={code} room={room} user={user} />
          </motion.div>
        )}
        {room.phase === 'clues' && (
          <motion.div key="clues" initial={fadeIn.from} animate={fadeIn.to} exit={fadeIn.exit}>
            <CluePhase
              code={code}
              room={room}
              user={user}
              players={players}
              youAreHost={youAreHost}
            />
          </motion.div>
        )}
        {room.phase === 'discussion' && (
          <motion.div key="disc" initial={fadeIn.from} animate={fadeIn.to} exit={fadeIn.exit}>
            <DiscussionPanel code={code} room={room} user={user} />
            <DiscussionAutoAdvance code={code} room={room} youAreHost={youAreHost} />
          </motion.div>
        )}
        {room.phase === 'voting' && (
          <motion.div key="voting" initial={fadeIn.from} animate={fadeIn.to} exit={fadeIn.exit}>
            <VotingPhase
              code={code}
              room={room}
              user={user}
              players={players}
              youAreHost={youAreHost}
            />
          </motion.div>
        )}
        {room.phase === 'tiebreak' && (
          <motion.div key="tie" initial={fadeIn.from} animate={fadeIn.to} exit={fadeIn.exit}>
            <TiebreakPanel code={code} room={room} user={user} />
          </motion.div>
        )}
        {room.phase === 'mrwhite_guess' && (
          <motion.div key="mw" initial={fadeIn.from} animate={fadeIn.to} exit={fadeIn.exit}>
            <MrWhiteGuessPanel code={code} room={room} user={user} />
          </motion.div>
        )}
        {room.phase === 'revenge' && (
          <motion.div key="rev" initial={fadeIn.from} animate={fadeIn.to} exit={fadeIn.exit}>
            <RevengePanel code={code} room={room} user={user} />
          </motion.div>
        )}
        {room.phase === 'reveal' && (
          <motion.div
            key="reveal"
            initial={fadeIn.from}
            animate={fadeIn.to}
            exit={fadeIn.exit}
            className="space-y-4"
          >
            <RevealCard
              result={room.lastResult}
              words={room.words}
              yourRole={yourRole}
              players={room.players}
            />
            <Scoreboard room={room} youId={user.uid} />
            {youAreHost && (
              <div className="flex flex-col sm:flex-row gap-2">
                {room.lastResult?.winner ? (
                  <>
                    <Button fullWidth size="lg" onClick={() => startRound(code)}>
                      ▶️ Next round
                    </Button>
                    <Button
                      fullWidth
                      size="lg"
                      variant="ghost"
                      onClick={() => backToLobby(code)}
                    >
                      🏁 End & back to lobby
                    </Button>
                  </>
                ) : (
                  <Button fullWidth size="lg" onClick={() => continueAfterReveal(code)}>
                    ⏭ Continue → next clue round
                  </Button>
                )}
              </div>
            )}
            {!youAreHost && (
              <p className="text-center text-white/60 text-sm">Waiting for host...</p>
            )}
          </motion.div>
        )}
        {room.phase === 'scoreboard' && (
          <motion.div key="score" initial={fadeIn.from} animate={fadeIn.to} exit={fadeIn.exit}>
            <Scoreboard room={room} youId={user.uid} />
            {youAreHost && (
              <div className="flex flex-col sm:flex-row gap-2 mt-4">
                <Button fullWidth size="lg" onClick={() => backToLobby(code)}>
                  🔄 Play again (same room)
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-3 inset-x-0 px-4 pb-safe pointer-events-none">
        <div className="max-w-2xl lg:max-w-3xl mx-auto pointer-events-auto">
          <ReactionBar code={code} uid={user?.uid} />
        </div>
      </div>

      <FloatingReactions room={room} />
    </div>
  );
}

const fadeIn = {
  from: { opacity: 0, y: 10 },
  to: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

// Player's role + word card — flipped face-down by default, tap to reveal.
function YourRoleCard({ role, word, packName, specials, isMrMeme }) {
  const [revealed, setRevealed] = useState(false);
  const isMW = role === ROLE.MRWHITE;
  const isUC = role === ROLE.UNDERCOVER;
  const roleLabel = isMW ? '🎭 Mr. White' : isUC ? '🥷 Undercover' : '🙂 Civilian';
  const roleColor = isMW
    ? 'text-purple-300'
    : isUC
    ? 'text-pink-300'
    : 'text-emerald-300';

  return (
    <GlowCard className="p-4 xs:p-5 sm:p-6 mb-4 text-center overflow-hidden" animated>
      <div className="text-[10px] xs:text-xs uppercase tracking-widest text-white/60 mb-2 truncate">
        {packName ? `${packName} • ` : ''}Your role
      </div>
      <button
        onClick={() => setRevealed((r) => !r)}
        className="relative w-full min-h-[80px] xs:min-h-[90px] flex items-center justify-center"
      >
        <AnimatePresence mode="wait">
          {revealed ? (
            <motion.div
              key="word"
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: -90, opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col items-center gap-1 w-full px-2"
            >
              <div className={`text-xs xs:text-sm font-display font-bold ${roleColor}`}>
                {roleLabel}
              </div>
              {isMW ? (
                <div className="font-display font-extrabold text-2xl xs:text-3xl sm:text-4xl text-white/70 italic break-words">
                  no word — bluff it 🥷
                </div>
              ) : (
                <div className="font-display font-extrabold text-3xl xs:text-4xl sm:text-5xl bg-desi-grad bg-clip-text text-transparent break-words leading-tight max-w-full">
                  {word}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="hidden"
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: -90, opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="font-display font-bold text-lg xs:text-xl sm:text-2xl text-white/70 px-2"
            >
              👁️ Tap to reveal your role
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      {revealed && (
        <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
          {isMrMeme && (
            <Badge color="orange">🤡 You are Mr. Meme this round — gestures only!</Badge>
          )}
          {(specials || []).includes(SPECIAL.GODDESS) && (
            <Badge color="blue">⚖️ Goddess of Justice</Badge>
          )}
          {(specials || []).includes(SPECIAL.LOVERS) && <Badge color="pink">💞 Lover</Badge>}
          {(specials || []).includes(SPECIAL.REVENGER) && (
            <Badge color="red">🗡️ Revenger</Badge>
          )}
          {(specials || []).includes(SPECIAL.DUELISTS) && (
            <Badge color="orange">⚔️ Duelist</Badge>
          )}
          {(specials || []).includes(SPECIAL.GHOST) && <Badge color="purple">👻 Ghost</Badge>}
          {(specials || []).includes(SPECIAL.VENDOR) && (
            <Badge color="orange">🌯 Vendor</Badge>
          )}
          {(specials || []).includes(SPECIAL.BOOMERANG) && (
            <Badge color="blue">🪃 Boomerang</Badge>
          )}
          {(specials || []).includes(SPECIAL.JOYFOOL) && (
            <Badge color="orange">🃏 Joy Fool</Badge>
          )}
        </div>
      )}
    </GlowCard>
  );
}

function Badge({ color, children }) {
  const colors = {
    orange: 'bg-neon-orange/15 text-neon-orange border-neon-orange/30',
    blue: 'bg-neon-blue/15 text-neon-blue border-neon-blue/30',
    pink: 'bg-pink-500/15 text-pink-300 border-pink-400/30',
    purple: 'bg-purple-500/15 text-purple-300 border-purple-400/30',
    red: 'bg-red-500/15 text-red-300 border-red-400/30',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border ${colors[color]}`}>{children}</span>
  );
}

// Host-only effect: auto-jumps from discussion to voting when timer expires.
function DiscussionAutoAdvance({ code, room, youAreHost }) {
  const { done } = useCountdown(room.phaseEndsAt);
  const lockRef = useRef(false);
  useEffect(() => {
    if (!youAreHost || !done || lockRef.current) return;
    lockRef.current = true;
    startVoting(code).finally(() => {
      lockRef.current = false;
    });
  }, [done, youAreHost, code]);
  return null;
}

function CluePhase({ code, room, user, players, youAreHost }) {
  const order = room.turnOrder || [];
  const currentId = order[room.turnIndex || 0];
  const current = room.players?.[currentId];
  const isYourTurn = currentId === user?.uid;
  const youSubmitted = !!room.clues?.[user?.uid];
  const [text, setText] = useState('');
  const { done } = useCountdown(room.phaseEndsAt);

  const advancingRef = useRef(false);
  useEffect(() => {
    if (!youAreHost) return;
    const currentClue = room.clues?.[currentId];
    if ((done || currentClue) && !advancingRef.current) {
      advancingRef.current = true;
      setTimeout(
        () => {
          advanceTurn(code).finally(() => {
            advancingRef.current = false;
          });
        },
        currentClue ? 700 : 0,
      );
    }
  }, [done, room.clues, currentId, code, youAreHost]);

  async function send() {
    const t = text.trim();
    if (!t) return;
    await submitClue(code, user.uid, t);
    setText('');
    sfx.vote();
  }

  const isMW = room.players?.[user?.uid]?.role === ROLE.MRWHITE;
  const isMeme = room.mrMemeUid === currentId;

  return (
    <div className="space-y-4">
      <GlowCard className="p-3 xs:p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3 min-w-0">
          <div className="min-w-0 flex-1 text-sm text-white/70">
            <span className="text-[10px] xs:text-xs uppercase tracking-widest text-white/40 block truncate">
              Speaking now {isMeme && '🤡'}
            </span>
            <span className="font-display font-bold text-white text-base xs:text-lg block truncate">
              {current?.emoji} {current?.name || '...'}
            </span>
          </div>
          <CountdownTimer
            deadline={room.phaseEndsAt}
            label="Clue"
            total={room.settings?.clueSeconds || 20}
          />
        </div>

        {isYourTurn && !youSubmitted && (
          <div className="flex flex-col xs:flex-row gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 40))}
              placeholder={
                isMW
                  ? 'Bluff something plausible...'
                  : isMeme
                  ? 'Gesture description... 🤡'
                  : 'One-word clue...'
              }
              maxLength={40}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              className="min-w-0 flex-1 bg-ink-800 border border-white/10 rounded-2xl px-3 sm:px-4 py-3 text-white placeholder-white/30 focus:border-neon-orange focus:outline-none focus:ring-2 focus:ring-neon-orange/40"
              autoFocus
            />
            <Button onClick={send} disabled={!text.trim()} className="shrink-0">
              Send →
            </Button>
          </div>
        )}
        {isYourTurn && youSubmitted && (
          <div className="text-center text-emerald-300 text-sm">
            ✓ Clue submitted. Passing turn...
          </div>
        )}
        {!isYourTurn && (
          <div className="text-center text-white/60 text-sm py-2">
            {current?.name || 'They'} are giving a clue...
          </div>
        )}
      </GlowCard>

      <div>
        <div className="text-xs uppercase tracking-widest text-white/40 mb-2">Clues so far</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-2">
          {players.map((p) => (
            <PlayerCard
              key={p.id}
              player={p}
              isHost={p.id === room.hostId}
              isYou={p.id === user?.uid}
              isCurrentTurn={p.id === currentId}
              isMrMeme={p.id === room.mrMemeUid}
              reactionEmoji={room.reactions?.[p.id]?.emoji}
            />
          ))}
        </div>
        <div className="mt-3 space-y-2">
          {players
            .filter((p) => room.clues?.[p.id])
            .map((p) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 px-3 py-2 rounded-2xl bg-white/5 border border-white/10"
              >
                <span className="text-xl">{p.emoji}</span>
                <span className="font-semibold text-white">{p.name}:</span>
                <span className="text-white/80 italic">"{room.clues?.[p.id]?.text}"</span>
              </motion.div>
            ))}
        </div>
      </div>
    </div>
  );
}

function VotingPhase({ code, room, user, players, youAreHost }) {
  const alive = alivePlayers(room);
  const yourVote = room.votes?.[user?.uid];
  const you = room.players?.[user?.uid];
  const youAreGhost = you?.eliminated && (you?.specials || []).includes(SPECIAL.GHOST);
  const youCanVote = !you?.eliminated || youAreGhost;
  const { done } = useCountdown(room.phaseEndsAt);

  // Voters = alive + ghosts.
  const voters = Object.entries(room.players || {})
    .filter(([, p]) => !p.eliminated || (p.specials || []).includes(SPECIAL.GHOST))
    .map(([id]) => id);

  const resolvingRef = useRef(false);
  useEffect(() => {
    if (!youAreHost) return;
    const allVoted = voters.every((id) => room.votes?.[id]);
    if ((done || allVoted) && !resolvingRef.current) {
      resolvingRef.current = true;
      setTimeout(() => {
        resolveVoting(code).finally(() => {
          resolvingRef.current = false;
        });
      }, 500);
    }
  }, [done, room.votes, voters, code, youAreHost]);

  async function vote(targetId) {
    if (!youCanVote) return toast.error("You're out, can't vote");
    await castVote(code, user.uid, targetId);
    sfx.vote();
  }

  return (
    <div className="space-y-4">
      <GlowCard className="p-3 xs:p-4 flex items-center justify-between gap-2 min-w-0">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] xs:text-xs uppercase tracking-widest text-white/40">
            Voting time
          </div>
          <div className="font-display font-bold text-white text-sm xs:text-base truncate">
            Who's the infiltrator?
          </div>
        </div>
        <CountdownTimer
          deadline={room.phaseEndsAt}
          label="Vote"
          total={room.settings?.voteSeconds || 30}
        />
      </GlowCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-2">
        {alive.map((p) => {
          const isYou = p.id === user?.uid;
          const votes = room.votes
            ? Object.values(room.votes).filter((t) => t === p.id).length
            : 0;
          return (
            <VoteCard
              key={p.id}
              player={p}
              clue={room.clues?.[p.id]?.text}
              selected={yourVote === p.id}
              votes={votes}
              disabled={isYou || !youCanVote}
              onClick={() => vote(p.id)}
            />
          );
        })}
      </div>

      {yourVote && (
        <p className="text-center text-emerald-300 text-sm">✓ Vote locked. Tap another to change.</p>
      )}
      {!youCanVote && (
        <p className="text-center text-white/50 text-sm">You're out. Watch the chaos 👀</p>
      )}
      {youAreGhost && (
        <p className="text-center text-purple-300 text-sm">👻 Ghost mode — your vote still counts.</p>
      )}
    </div>
  );
}

function FloatingReactions({ room }) {
  const reactions = room.reactions || {};
  return (
    <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden">
      <AnimatePresence>
        {Object.entries(reactions).map(([uid, r]) => (
          <motion.div
            key={`${uid}-${r.ts}`}
            initial={{ opacity: 0, y: 0, scale: 0.5 }}
            animate={{ opacity: 1, y: -80, scale: 1.2 }}
            exit={{ opacity: 0, y: -140 }}
            transition={{ duration: 1.6 }}
            style={{
              // Clamp to a safe 20–80% band so emojis don't clip the edge on narrow phones.
              left: `${20 + (uid.charCodeAt(0) % 60)}%`,
              bottom: '22%',
              position: 'absolute',
              transform: 'translateX(-50%)',
            }}
            className="text-3xl xs:text-4xl"
          >
            {r.emoji}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
