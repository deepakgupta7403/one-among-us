import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import AnimatedBackground from './components/AnimatedBackground';
import ToastNotification from './components/ToastNotification';
import LoadingScreen from './components/LoadingScreen';

// Lazy-load page bundles so the landing page boots fast on mobile.
const HomePage = lazy(() => import('./pages/HomePage'));
const GameRoomPage = lazy(() => import('./pages/GameRoomPage'));
const ResultsPage = lazy(() => import('./pages/ResultsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const JoinRedirectPage = lazy(() => import('./pages/JoinRedirectPage'));

// Using HashRouter so we don't need extra GitHub Pages routing tricks.
export default function App() {
  return (
    <HashRouter>
      <AnimatedBackground />
      <ToastNotification />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/room/:code" element={<GameRoomPage />} />
          <Route path="/join/:code" element={<JoinRedirectPage />} />
          <Route path="/results/:code" element={<ResultsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
