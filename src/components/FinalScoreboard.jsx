export default function FinalScoreboard({ players, myPlayerId, onHome }) {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const topScore = sorted[0]?.score;

  return (
    <div className="scoreboard">
      <h2 className="scoreboard-title">Game Over!</h2>
      <div className="scoreboard-list">
        {sorted.map((p, i) => (
          <div
            key={p.id}
            className={
              'scoreboard-row' +
              (p.score === topScore ? ' scoreboard-winner' : '') +
              (p.id === myPlayerId ? ' scoreboard-me' : '')
            }
          >
            <span className="scoreboard-rank">#{i + 1}</span>
            <span className="scoreboard-name">
              {p.name}
              {p.id === myPlayerId && ' (you)'}
            </span>
            <span className="scoreboard-score">{p.score} pts</span>
          </div>
        ))}
      </div>
      <button className="generate-btn" onClick={onHome}>
        Back to Home
      </button>
    </div>
  );
}
