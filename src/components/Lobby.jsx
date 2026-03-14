import { useState } from 'react';

export default function Lobby({ room, players, isCreator, joined, onJoin, onStart, myPlayerId }) {
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);

  const shareLink = `${window.location.origin}?room=${room.id}`;

  const copyLink = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleJoin = (e) => {
    e.preventDefault();
    if (name.trim()) onJoin(name.trim());
  };

  return (
    <div className="lobby-container">
      <div className="lobby-code-section">
        <p className="lobby-label">Room Code</p>
        <p className="lobby-code">{room.id}</p>
        <button className="copy-link-btn" onClick={copyLink}>
          {copied ? 'Copied!' : 'Copy Invite Link'}
        </button>
      </div>

      <div className="lobby-info">
        <span className="lobby-rounds">{room.total_rounds} rounds</span>
      </div>

      <div className="lobby-players">
        <p className="lobby-players-title">
          Players ({players.length})
        </p>
        {players.map((p) => (
          <div key={p.id} className="lobby-player-item">
            <span>{p.name}</span>
            {p.id === room.creator_id && <span className="lobby-host-tag">Host</span>}
            {p.id === myPlayerId && <span className="lobby-you-tag">You</span>}
          </div>
        ))}
      </div>

      {!joined && (
        <form className="lobby-join-form" onSubmit={handleJoin}>
          <input
            className="topic-input"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            autoFocus
          />
          <button className="generate-btn" type="submit" disabled={!name.trim()}>
            Join Game
          </button>
        </form>
      )}

      {joined && isCreator && (
        <button
          className="generate-btn lobby-start-btn"
          onClick={onStart}
          disabled={players.length < 2}
        >
          {players.length < 2 ? 'Waiting for players...' : 'Start Game'}
        </button>
      )}

      {joined && !isCreator && (
        <p className="waiting-message">Waiting for host to start the game...</p>
      )}
    </div>
  );
}
