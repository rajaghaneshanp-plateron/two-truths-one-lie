export default function ScoreDisplay({ score }) {
  if (score.total === 0) return null;
  return (
    <div className="score-display">
      <strong>{score.correct}</strong> / {score.total} correct
    </div>
  );
}
