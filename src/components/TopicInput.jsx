import { useState } from 'react';

export default function TopicInput({ onGenerate, disabled }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onGenerate(trimmed);
    setValue('');
  };

  return (
    <div className="topic-screen">
      <h2>Two Truths, One Lie</h2>
      <p className="topic-subtitle">
        Enter any topic and try to spot the lie among three statements.
      </p>
      <form className="topic-form" onSubmit={handleSubmit}>
        <input
          className="topic-input"
          type="text"
          placeholder='e.g. "the moon", "Chennai", "Cristiano Ronaldo"'
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoFocus
        />
        <button
          className="generate-btn"
          type="submit"
          disabled={disabled || !value.trim()}
        >
          Generate
        </button>
      </form>
    </div>
  );
}
