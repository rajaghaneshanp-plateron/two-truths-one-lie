import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import * as roomService from '../lib/roomService';

export default function useMultiplayerState(roomCode) {
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [currentTurn, setCurrentTurn] = useState(null);
  const [guesses, setGuesses] = useState([]);
  const [myPlayerId, setMyPlayerId] = useState(() => {
    return sessionStorage.getItem(`player_${roomCode}`);
  });
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState(null);
  const channelRef = useRef(null);

  const myPlayer = players.find((p) => p.id === myPlayerId);
  const isCreator = room?.creator_id === myPlayerId;
  const isMyTurn = room?.current_turn_player_id === myPlayerId;

  // Load initial state
  const loadState = useCallback(async () => {
    try {
      const r = await roomService.getRoom(roomCode);
      if (!r) { setError('Room not found'); return; }
      setRoom(r);

      const p = await roomService.getPlayers(roomCode);
      setPlayers(p);

      if (r.phase !== 'lobby' && r.phase !== 'finished') {
        const t = await roomService.getCurrentTurn(roomCode);
        setCurrentTurn(t);
        if (t) {
          const g = await roomService.getGuessesForTurn(t.id);
          setGuesses(g);
        }
      }

      // Check if we're already joined
      if (myPlayerId && p.some((pl) => pl.id === myPlayerId)) {
        setJoined(true);
      }
    } catch (err) {
      setError(err.message);
    }
  }, [roomCode, myPlayerId]);

  // Subscribe to realtime changes
  useEffect(() => {
    loadState();

    const channel = supabase
      .channel(`room_${roomCode}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomCode}` },
        (payload) => {
          if (payload.new) setRoom(payload.new);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'players', filter: `room_id=eq.${roomCode}` },
        () => {
          // Refetch all players on any change
          roomService.getPlayers(roomCode).then(setPlayers);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'turns', filter: `room_id=eq.${roomCode}` },
        (payload) => {
          if (payload.new) {
            setCurrentTurn(payload.new);
            // Reset guesses when new turn starts
            if (payload.new.phase === 'writing') {
              setGuesses([]);
            }
            // Load guesses on reveal
            if (payload.new.phase === 'reveal') {
              roomService.getGuessesForTurn(payload.new.id).then(setGuesses);
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'guesses' },
        (payload) => {
          setGuesses((prev) => {
            if (prev.some((g) => g.id === payload.new.id)) return prev;
            return [...prev, payload.new];
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'guesses' },
        (payload) => {
          setGuesses((prev) =>
            prev.map((g) => (g.id === payload.new.id ? payload.new : g))
          );
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomCode, loadState]);

  // Disconnect on unmount
  useEffect(() => {
    const handleUnload = () => {
      if (myPlayerId) {
        roomService.disconnectPlayer(myPlayerId);
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [myPlayerId]);

  const joinRoom = useCallback(
    async (name) => {
      try {
        const { playerId } = await roomService.joinRoom(roomCode, name, myPlayerId);
        setMyPlayerId(playerId);
        sessionStorage.setItem(`player_${roomCode}`, playerId);
        setJoined(true);
        await loadState();
      } catch (err) {
        setError(err.message);
      }
    },
    [roomCode, loadState]
  );

  const startGame = useCallback(async () => {
    try {
      await roomService.startGame(roomCode);
    } catch (err) {
      setError(err.message);
    }
  }, [roomCode]);

  const submitStatement = useCallback(
    async (text, isLie) => {
      try {
        await roomService.submitStatement(currentTurn.id, roomCode, text, isLie);
      } catch (err) {
        setError(err.message);
      }
    },
    [currentTurn, roomCode]
  );

  const submitGuess = useCallback(
    async (guessedLie) => {
      try {
        await roomService.submitGuess(currentTurn.id, myPlayerId, guessedLie);
      } catch (err) {
        setError(err.message);
      }
    },
    [currentTurn, myPlayerId]
  );

  const nextTurn = useCallback(async () => {
    try {
      await roomService.advanceToNextTurn(roomCode);
      // Refetch players for updated scores
      const p = await roomService.getPlayers(roomCode);
      setPlayers(p);
    } catch (err) {
      setError(err.message);
    }
  }, [roomCode]);

  return {
    room,
    players,
    currentTurn,
    guesses,
    myPlayer,
    myPlayerId,
    isCreator,
    isMyTurn,
    joined,
    error,
    joinRoom,
    startGame,
    submitStatement,
    submitGuess,
    nextTurn,
  };
}
