import { useEffect } from 'react';
import './index.css';
import useHashRouter from './hooks/useHashRouter';
import HomeScreen from './components/HomeScreen';
import SoloGame from './components/SoloGame';
import MultiplayerRoom from './components/MultiplayerRoom';

function App() {
  const { route, navigate } = useHashRouter();

  // Handle ?room=XXXX query param for shareable links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomCode = params.get('room');
    if (roomCode) {
      window.history.replaceState({}, '', window.location.pathname);
      navigate(`room/${roomCode.toUpperCase()}`);
    }
  }, [navigate]);

  return (
    <div className="app">
      <header className="app-header">
        <span
          className="app-title"
          onClick={() => navigate('')}
          style={{ cursor: 'pointer' }}
        >
          Two Truths, One Lie
        </span>
        {route.page === 'solo' && <span />}
      </header>

      {route.page === 'home' && (
        <div className="app-body">
          <HomeScreen navigate={navigate} />
        </div>
      )}

      {route.page === 'solo' && <SoloGame />}

      {route.page === 'room' && (
        <div className="app-body">
          <MultiplayerRoom roomCode={route.code} navigate={navigate} />
        </div>
      )}
    </div>
  );
}

export default App;
