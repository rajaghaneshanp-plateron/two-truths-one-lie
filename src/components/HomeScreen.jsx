import { useState } from 'react';
import * as roomService from '../lib/roomService';

export default function HomeScreen({ navigate }) {
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [rounds, setRounds] = useState(3);
  const [joinCode, setJoinCode] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const { roomId, playerId } = await roomService.createRoom(rounds);
      sessionStorage.setItem(`player_${roomId}`, playerId);
      sessionStorage.setItem(`creator_${roomId}`, 'true');
      navigate(`room/${roomId}`);
    } catch {
      setCreating(false);
    }
  };

  const handleJoin = (e) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code) navigate(`room/${code}`);
  };

  return (
    <div className="home-screen">
      <h1 className="home-title">Two Truths, One Lie</h1>
      <p className="home-subtitle">Can you spot the lie?</p>

      <div className="home-buttons">
        <button className="home-btn home-btn-solo" onClick={() => navigate('solo')}>
          Play Solo
        </button>
        <button
          className="home-btn home-btn-multi"
          onClick={() => { setShowCreate(true); setShowJoin(false); }}
        >
          Play with Friends
        </button>
      </div>

      {showCreate && (
        <div className="home-panel">
          <h3 className="home-panel-title">Create a Room</h3>
          <label className="rounds-label">
            Rounds
            <select
              className="rounds-select"
              value={rounds}
              onChange={(e) => setRounds(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 7, 10].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <button
            className="generate-btn"
            onClick={handleCreate}
            disabled={creating}
          >
            {creating ? 'Creating...' : 'Create Room'}
          </button>
          <button
            className="home-link-btn"
            onClick={() => { setShowCreate(false); setShowJoin(true); }}
          >
            or join an existing room
          </button>
        </div>
      )}

      {showJoin && (
        <div className="home-panel">
          <h3 className="home-panel-title">Join a Room</h3>
          <form className="join-form" onSubmit={handleJoin}>
            <input
              className="topic-input"
              type="text"
              placeholder="Enter room code"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              maxLength={6}
              autoFocus
            />
            <button className="generate-btn" type="submit" disabled={!joinCode.trim()}>
              Join
            </button>
          </form>
          <button
            className="home-link-btn"
            onClick={() => { setShowJoin(false); setShowCreate(true); }}
          >
            or create a new room
          </button>
        </div>
      )}
    </div>
  );
}
