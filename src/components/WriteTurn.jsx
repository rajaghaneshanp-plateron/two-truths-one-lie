import { useState } from 'react';

export default function WriteTurn({ onSubmit, writerName, isMyTurn }) {
  const [text, setText] = useState('');
  const [isLie, setIsLie] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || isLie === null) return;
    setSubmitting(true);
    await onSubmit(text.trim(), isLie);
  };

  if (!isMyTurn) {
    return (
      <div className="waiting-screen">
        <div className="loading-spinner" />
        <p className="waiting-message">{writerName} is writing a statement...</p>
      </div>
    );
  }

  return (
    <div className="write-turn">
      <h2 className="write-title">Your Turn!</h2>
      <p className="write-subtitle">
        Write a statement. The others will guess if it's truth or lie.
      </p>
      <form className="write-form" onSubmit={handleSubmit}>
        <textarea
          className="write-input"
          placeholder="Write your statement..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={300}
          autoFocus
        />
        <div className="truth-lie-toggle">
          <button
            type="button"
            className={'toggle-btn toggle-truth' + (isLie === false ? ' active-truth' : '')}
            onClick={() => setIsLie(false)}
          >
            This is True
          </button>
          <button
            type="button"
            className={'toggle-btn toggle-lie' + (isLie === true ? ' active-lie' : '')}
            onClick={() => setIsLie(true)}
          >
            This is a Lie
          </button>
        </div>
        <button
          className="generate-btn"
          type="submit"
          disabled={!text.trim() || isLie === null || submitting}
        >
          {submitting ? 'Submitting...' : 'Submit Statement'}
        </button>
      </form>
    </div>
  );
}
