import { Navigate, useParams } from 'react-router-dom';

// Friendly URL: /join/CODE -> /room/CODE
export default function JoinRedirectPage() {
  const { code } = useParams();
  return <Navigate to={`/room/${(code || '').toUpperCase()}`} replace />;
}
