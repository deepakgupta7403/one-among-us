import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button';
import Scoreboard from '../components/Scoreboard';
import LoadingScreen from '../components/LoadingScreen';
import useAuth from '../hooks/useAuth';
import useRoom from '../hooks/useRoom';
import { backToLobby } from '../utils/gameLogic';
import { isHost } from '../utils/helpers';

// Standalone scoreboard view — useful for sharing a final game screen.
export default function ResultsPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user, loading: aLoad } = useAuth();
  const { room, loading: rLoad } = useRoom(code);

  if (aLoad || rLoad) return <LoadingScreen />;
  if (!room) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-white">Room not found</p>
        <Button onClick={() => navigate('/')}>Home</Button>
      </div>
    );
  }

  const youAreHost = isHost(room, user?.uid);

  return (
    <div className="min-h-screen px-4 py-8 max-w-2xl mx-auto">
      <h1 className="font-display font-extrabold text-3xl text-center text-white mb-6">
        Final Scoreboard
      </h1>
      <Scoreboard room={room} youId={user?.uid} />
      <div className="mt-6 flex flex-col sm:flex-row gap-2">
        {youAreHost && (
          <Button fullWidth size="lg" onClick={() => backToLobby(code)}>
            🔄 Play again
          </Button>
        )}
        <Button fullWidth size="lg" variant="ghost" onClick={() => navigate('/')}>
          🏠 Home
        </Button>
      </div>
    </div>
  );
}
