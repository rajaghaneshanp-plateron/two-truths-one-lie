import useMultiplayerState from '../hooks/useMultiplayerState';
import Lobby from './Lobby';
import PlayerList from './PlayerList';
import WriteTurn from './WriteTurn';
import GuessTurn from './GuessTurn';
import MultiplayerReveal from './MultiplayerReveal';
import FinalScoreboard from './FinalScoreboard';

export default function MultiplayerRoom({ roomCode, navigate }) {
  const mp = useMultiplayerState(roomCode);

  if (mp.error) {
    return (
      <div className="error-box">
        <div className="error-icon">!</div>
        <p className="error-text">{mp.error}</p>
        <button className="retry-btn" onClick={() => navigate('')}>
          Back to Home
        </button>
      </div>
    );
  }

  if (!mp.room) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p className="loading-text">Loading room...</p>
      </div>
    );
  }

  if (mp.room.phase === 'lobby') {
    return (
      <Lobby
        room={mp.room}
        players={mp.players}
        isCreator={mp.isCreator}
        joined={mp.joined}
        onJoin={mp.joinRoom}
        onStart={mp.startGame}
        myPlayerId={mp.myPlayerId}
      />
    );
  }

  if (mp.room.phase === 'finished') {
    return (
      <FinalScoreboard
        players={mp.players}
        myPlayerId={mp.myPlayerId}
        onHome={() => navigate('')}
      />
    );
  }

  const writerPlayer = mp.players.find(
    (p) => p.id === mp.room.current_turn_player_id
  );
  const isWriter = mp.myPlayerId === mp.room.current_turn_player_id;
  const guessers = mp.players.filter(
    (p) => p.id !== mp.room.current_turn_player_id
  );
  const hasGuessed = mp.guesses.some((g) => g.player_id === mp.myPlayerId);

  // Check if this is the last turn
  const currentPlayerIndex = mp.players.findIndex(
    (p) => p.id === mp.room.current_turn_player_id
  );
  const isLastTurn =
    mp.room.current_round >= mp.room.total_rounds &&
    currentPlayerIndex >= mp.players.length - 1;

  return (
    <div className="mp-game-layout">
      <div className="mp-sidebar">
        <div className="room-header">
          <span className="room-code-small">Room: {mp.room.id}</span>
          <span className="room-round-info">
            Round {mp.room.current_round}/{mp.room.total_rounds}
          </span>
        </div>
        <PlayerList
          players={mp.players}
          currentTurnPlayerId={mp.room.current_turn_player_id}
          myPlayerId={mp.myPlayerId}
        />
      </div>

      <div className="mp-main">
        {mp.room.phase === 'writing' && (
          <WriteTurn
            onSubmit={mp.submitStatement}
            writerName={writerPlayer?.name}
            isMyTurn={isWriter}
          />
        )}

        {mp.room.phase === 'guessing' && mp.currentTurn && (
          <GuessTurn
            statement={mp.currentTurn.statement_text}
            writerName={writerPlayer?.name}
            isWriter={isWriter}
            onGuess={mp.submitGuess}
            guessCount={mp.guesses.length}
            totalGuessers={guessers.length}
            hasGuessed={hasGuessed}
          />
        )}

        {mp.room.phase === 'reveal' && mp.currentTurn && (
          <MultiplayerReveal
            turn={mp.currentTurn}
            guesses={mp.guesses}
            players={mp.players}
            isCreator={mp.isCreator}
            onNextTurn={mp.nextTurn}
            isLastTurn={isLastTurn}
          />
        )}
      </div>
    </div>
  );
}
