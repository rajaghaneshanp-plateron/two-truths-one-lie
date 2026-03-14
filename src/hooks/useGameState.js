import { useState, useCallback } from 'react';
import { generateStatements, getLoadingMessage } from '../api/claude';

export default function useGameState() {
  const [phase, setPhase] = useState('input'); // input | loading | game | reveal | error
  const [topic, setTopic] = useState('');
  const [statements, setStatements] = useState([]);
  const [explanation, setExplanation] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [loadingMsg, setLoadingMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const generate = useCallback(async (topicText) => {
    setTopic(topicText);
    setLoadingMsg(getLoadingMessage());
    setPhase('loading');
    setSelectedIndex(null);

    try {
      const result = await generateStatements(topicText);
      setStatements(result.statements);
      setExplanation(result.explanation);
      setPhase('game');
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
      setPhase('error');
    }
  }, []);

  const selectStatement = useCallback(
    (index) => {
      if (selectedIndex !== null) return; // already selected
      setSelectedIndex(index);

      const isCorrect = statements[index].isLie;
      setScore((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
      }));
      setPhase('reveal');
    },
    [selectedIndex, statements]
  );

  const nextRound = useCallback(() => {
    setTopic('');
    setStatements([]);
    setExplanation('');
    setSelectedIndex(null);
    setPhase('input');
  }, []);

  const retry = useCallback(() => {
    if (topic) {
      generate(topic);
    } else {
      setPhase('input');
    }
  }, [topic, generate]);

  return {
    phase,
    topic,
    statements,
    explanation,
    selectedIndex,
    score,
    loadingMsg,
    errorMsg,
    generate,
    selectStatement,
    nextRound,
    retry,
  };
}
