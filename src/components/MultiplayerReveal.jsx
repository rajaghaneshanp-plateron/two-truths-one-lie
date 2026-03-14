export default function MultiplayerReveal({
  turn,
  guesses,
  players,
  isCreator,
  onNextTurn,
  isLastTurn,
}) {
  const writer = players.find((p) => p.id === turn.writer_id);

  return (
    <div className="mp-reveal">
      <p className="mp-reveal-writer">{writer?.name} wrote:</p>
      <p className="mp-reveal-statement">"{turn.statement_text}"</p>
      <div className={'mp-reveal-badge ' + (turn.is_lie ? 'badge-lie' : 'badge-truth')}>
        {turn.is_lie ? 'This was a LIE' : 'This was the TRUTH'}
      </div>

      <div className="mp-reveal-guesses">
        <p className="mp-reveal-guesses-title">Results</p>
        {guesses.map((g) => {
          const guesser = players.find((p) => p.id === g.player_id);
          return (
            <div
              key={g.id}
              className={
                'guess-result-row ' +
                (g.is_correct ? 'guess-correct' : 'guess-wrong')
              }
            >
              <span className="guess-result-name">{guesser?.name}</span>
              <span className="guess-result-answer">
                guessed {g.guessed_lie ? 'Lie' : 'Truth'}
              </span>
              <span className="guess-result-icon">
                {g.is_correct ? '+1' : '0'}
              </span>
            </div>
          );
        })}
      </div>

      {isCreator && (
        <button className="generate-btn mp-next-btn" onClick={onNextTurn}>
          {isLastTurn ? 'See Final Scores' : 'Next Turn'}
        </button>
      )}

      {!isCreator && (
        <p className="waiting-message">
          {isLastTurn ? 'Waiting for host to show scores...' : 'Waiting for host to continue...'}
        </p>
      )}
    </div>
  );
}
