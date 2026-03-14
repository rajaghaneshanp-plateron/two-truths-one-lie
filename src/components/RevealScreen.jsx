import StatementCard from './StatementCard';

export default function RevealScreen({
  topic,
  statements,
  explanation,
  selectedIndex,
  onNextRound,
}) {
  const gotItRight = statements[selectedIndex]?.isLie;

  return (
    <div className="game-screen">
      <p className="game-topic">{topic}</p>
      <p className="game-prompt">Which one was the lie?</p>

      <div className="statements-list">
        {statements.map((s, i) => (
          <StatementCard
            key={i}
            statement={s}
            index={i}
            selectedIndex={selectedIndex}
            revealed={true}
            onClick={() => {}}
          />
        ))}
      </div>

      <div className="explanation-box">
        <p className="explanation-label">Explanation</p>
        <p className="explanation-text">{explanation}</p>
      </div>

      <p className={`result-message ${gotItRight ? 'result-correct' : 'result-wrong'}`}>
        {gotItRight ? 'You spotted the lie!' : 'That was actually true!'}
      </p>

      <button className="next-btn" onClick={onNextRound}>
        Next Round
      </button>
    </div>
  );
}
