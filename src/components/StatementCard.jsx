export default function StatementCard({
  statement,
  index,
  selectedIndex,
  revealed,
  onClick,
}) {
  const isSelected = selectedIndex === index;
  const disabled = selectedIndex !== null;

  let className = 'statement-card';
  if (disabled) className += ' disabled';

  if (revealed) {
    if (statement.isLie) {
      className += ' reveal-correct';
    } else if (isSelected) {
      className += ' reveal-wrong';
    } else {
      className += ' reveal-neutral';
    }
  } else if (isSelected) {
    className += ' selected';
  }

  return (
    <div className={className} onClick={() => !disabled && onClick(index)}>
      <div className="statement-content">
        <span className="statement-number">{index + 1}</span>
        <span className="statement-text">{statement.text}</span>
      </div>
      {revealed && (
        <span className={`statement-badge ${statement.isLie ? 'badge-lie' : 'badge-truth'}`}>
          {statement.isLie ? 'Lie' : 'Truth'}
        </span>
      )}
    </div>
  );
}
