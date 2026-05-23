import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../components/Button';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <motion.div
        animate={{ rotate: [0, -10, 10, -5, 0] }}
        transition={{ repeat: Infinity, duration: 5 }}
        className="text-8xl mb-3"
      >
        🫥
      </motion.div>
      <h1 className="font-display font-extrabold text-5xl bg-desi-grad bg-clip-text text-transparent">
        404
      </h1>
      <p className="mt-2 text-white/70 text-lg">Yeh page bhi imposter nikla 😅</p>
      <Button className="mt-6" onClick={() => navigate('/')}>
        🏠 Back to home
      </Button>
    </div>
  );
}
