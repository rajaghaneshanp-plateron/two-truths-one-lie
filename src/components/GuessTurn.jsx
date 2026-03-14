import { useState } from 'react';

export default function GuessTurn({
  statement,
  writerName,
  isWriter,
  onGuess,
  guessCount,
  totalGuessers,
  hasGuessed,
}) {
  const [submitting, setSubmitting] = useState(false);

  const handleGuess = async (guessedLie) => {
    setSubmitting(true);
    await onGuess(guessedLie);
  };

  if (isWriter) {
    return (
      <div className="guess-turn">
        <p className="guess-statement">"{statement}"</p>
        <div className="waiting-screen">
          <div className="loading-spinner" />
          <p className="waiting-message">
            Players are guessing... ({guessCount}/{totalGuessers})
          </p>
        </div>
      </div>
    );
  }

  if (hasGuessed) {
    return (
      <div className="guess-turn">
        <p className="guess-writer">{writerName} says:</p>
        <p className="guess-statement">"{statement}"</p>
        <div className="waiting-screen">
          <p className="waiting-message">
            Waiting for others... ({guessCount}/{totalGuessers})
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="guess-turn">
      <p className="guess-writer">{writerName} says:</p>
      <p className="guess-statement">"{statement}"</p>
      <p className="guess-prompt">Is this truth or lie?</p>
      <div className="guess-buttons">
        <button
          className="guess-btn guess-btn-truth"
          onClick={() => handleGuess(false)}
          disabled={submitting}
        >
          Truth
        </button>
        <button
          className="guess-btn guess-btn-lie"
          onClick={() => handleGuess(true)}
          disabled={submitting}
        >
          Lie
        </button>
      </div>
    </div>
  );
}
