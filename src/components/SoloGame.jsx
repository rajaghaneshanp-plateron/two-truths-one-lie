import useGameState from '../hooks/useGameState';
import ScoreDisplay from './ScoreDisplay';
import TopicInput from './TopicInput';
import StatementCard from './StatementCard';
import RevealScreen from './RevealScreen';

export default function SoloGame() {
  const game = useGameState();

  return (
    <>
      <ScoreDisplay score={game.score} />
      <div className="app-body">
        {game.phase === 'input' && (
          <TopicInput onGenerate={game.generate} disabled={false} />
        )}

        {game.phase === 'loading' && (
          <div className="loading-screen">
            <div className="loading-spinner" />
            <p className="loading-text">{game.loadingMsg}</p>
          </div>
        )}

        {game.phase === 'game' && (
          <div className="game-screen">
            <p className="game-topic">{game.topic}</p>
            <p className="game-prompt">Which one is the lie?</p>
            <div className="statements-list">
              {game.statements.map((s, i) => (
                <StatementCard
                  key={i}
                  statement={s}
                  index={i}
                  selectedIndex={game.selectedIndex}
                  revealed={false}
                  onClick={game.selectStatement}
                />
              ))}
            </div>
          </div>
        )}

        {game.phase === 'reveal' && (
          <RevealScreen
            topic={game.topic}
            statements={game.statements}
            explanation={game.explanation}
            selectedIndex={game.selectedIndex}
            onNextRound={game.nextRound}
          />
        )}

        {game.phase === 'error' && (
          <div className="error-box">
            <div className="error-icon">!</div>
            <p className="error-text">
              {game.errorMsg || 'Something went wrong. Please try again.'}
            </p>
            <button className="retry-btn" onClick={game.retry}>
              Try Again
            </button>
          </div>
        )}
      </div>
    </>
  );
}
