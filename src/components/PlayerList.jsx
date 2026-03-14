export default function PlayerList({ players, currentTurnPlayerId, myPlayerId }) {
  return (
    <div className="player-list">
      {players.map((p) => (
        <div
          key={p.id}
          className={
            'player-list-item' +
            (p.id === currentTurnPlayerId ? ' player-active' : '') +
            (p.id === myPlayerId ? ' player-me' : '')
          }
        >
          <span className="player-name">
            {p.name}
            {p.id === myPlayerId && <span className="player-you-tag"> (you)</span>}
          </span>
          <span className="player-score">{p.score} pts</span>
        </div>
      ))}
    </div>
  );
}
