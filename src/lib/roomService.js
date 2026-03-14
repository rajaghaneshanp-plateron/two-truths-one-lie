import { supabase } from './supabase';

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function generatePlayerId() {
  return crypto.randomUUID();
}

export async function createRoom(totalRounds) {
  const roomId = generateRoomCode();
  const playerId = generatePlayerId();

  const { error: roomErr } = await supabase.from('rooms').insert({
    id: roomId,
    creator_id: playerId,
    total_rounds: totalRounds,
    current_round: 0,
    current_turn_player_id: null,
    phase: 'lobby',
  });
  if (roomErr) throw roomErr;

  return { roomId, playerId };
}

export async function joinRoom(roomId, playerName, existingPlayerId) {
  const { data: room, error: roomErr } = await supabase
    .from('rooms')
    .select('*')
    .eq('id', roomId)
    .single();
  if (roomErr || !room) throw new Error('Room not found');
  if (room.phase !== 'lobby') throw new Error('Game already in progress');

  const playerId = existingPlayerId || generatePlayerId();

  // Get current player count for turn order
  const { count } = await supabase
    .from('players')
    .select('*', { count: 'exact', head: true })
    .eq('room_id', roomId);

  const { error: playerErr } = await supabase.from('players').insert({
    id: playerId,
    room_id: roomId,
    name: playerName,
    score: 0,
    turn_order: count || 0,
    is_connected: true,
  });
  if (playerErr) throw playerErr;

  return { room, playerId };
}

export async function getRoom(roomId) {
  const { data: room } = await supabase
    .from('rooms')
    .select('*')
    .eq('id', roomId)
    .single();
  return room;
}

export async function getPlayers(roomId) {
  const { data } = await supabase
    .from('players')
    .select('*')
    .eq('room_id', roomId)
    .eq('is_connected', true)
    .order('turn_order');
  return data || [];
}

export async function getCurrentTurn(roomId) {
  const { data } = await supabase
    .from('turns')
    .select('*')
    .eq('room_id', roomId)
    .order('id', { ascending: false })
    .limit(1)
    .single();
  return data;
}

export async function getGuessesForTurn(turnId) {
  const { data } = await supabase
    .from('guesses')
    .select('*')
    .eq('turn_id', turnId);
  return data || [];
}

export async function startGame(roomId) {
  const players = await getPlayers(roomId);
  if (players.length < 2) throw new Error('Need at least 2 players');

  const firstPlayer = players[0];

  // Create first turn
  const { data: turn, error: turnErr } = await supabase
    .from('turns')
    .insert({
      room_id: roomId,
      round_number: 1,
      writer_id: firstPlayer.id,
      phase: 'writing',
    })
    .select()
    .single();
  if (turnErr) throw turnErr;

  const { error: roomErr } = await supabase
    .from('rooms')
    .update({
      phase: 'writing',
      current_round: 1,
      current_turn_player_id: firstPlayer.id,
    })
    .eq('id', roomId);
  if (roomErr) throw roomErr;

  return turn;
}

export async function submitStatement(turnId, roomId, statementText, isLie) {
  const { error: turnErr } = await supabase
    .from('turns')
    .update({
      statement_text: statementText,
      is_lie: isLie,
      phase: 'guessing',
    })
    .eq('id', turnId);
  if (turnErr) throw turnErr;

  const { error: roomErr } = await supabase
    .from('rooms')
    .update({ phase: 'guessing' })
    .eq('id', roomId);
  if (roomErr) throw roomErr;
}

export async function submitGuess(turnId, playerId, guessedLie) {
  const { error } = await supabase.from('guesses').insert({
    turn_id: turnId,
    player_id: playerId,
    guessed_lie: guessedLie,
    is_correct: null, // computed on reveal
  });
  if (error) throw error;

  // Check if all non-writer players have guessed
  const { data: turn } = await supabase
    .from('turns')
    .select('*, rooms!inner(id)')
    .eq('id', turnId)
    .single();

  const players = await getPlayers(turn.room_id);
  const guessers = players.filter((p) => p.id !== turn.writer_id);

  const { count: guessCount } = await supabase
    .from('guesses')
    .select('*', { count: 'exact', head: true })
    .eq('turn_id', turnId);

  if (guessCount >= guessers.length) {
    await revealTurn(turnId, turn.room_id, turn.is_lie, turn.writer_id);
  }
}

async function revealTurn(turnId, roomId, isLie, writerId) {
  // Get all guesses for this turn
  const { data: guesses } = await supabase
    .from('guesses')
    .select('*')
    .eq('turn_id', turnId);

  let writerBonus = 0;

  for (const guess of guesses) {
    const isCorrect = guess.guessed_lie === isLie;
    await supabase
      .from('guesses')
      .update({ is_correct: isCorrect })
      .eq('id', guess.id);

    if (isCorrect) {
      // +1 to guesser
      await supabase.rpc('increment_score', { player_id_input: guess.player_id, amount: 1 });
    } else {
      // +1 to writer for each fooled player
      writerBonus++;
    }
  }

  if (writerBonus > 0) {
    await supabase.rpc('increment_score', { player_id_input: writerId, amount: writerBonus });
  }

  // Update turn and room phase
  await supabase.from('turns').update({ phase: 'reveal' }).eq('id', turnId);
  await supabase.from('rooms').update({ phase: 'reveal' }).eq('id', roomId);
}

export async function advanceToNextTurn(roomId) {
  const { data: room } = await supabase
    .from('rooms')
    .select('*')
    .eq('id', roomId)
    .single();

  const players = await getPlayers(roomId);
  const totalTurnsPerRound = players.length;

  // Find current writer's index
  const currentIndex = players.findIndex(
    (p) => p.id === room.current_turn_player_id
  );
  const nextIndex = currentIndex + 1;

  let nextRound = room.current_round;
  let nextPlayerIndex;

  if (nextIndex >= totalTurnsPerRound) {
    // Next round
    nextRound++;
    nextPlayerIndex = 0;
  } else {
    nextPlayerIndex = nextIndex;
  }

  // Check if game is over
  if (nextRound > room.total_rounds) {
    await supabase
      .from('rooms')
      .update({ phase: 'finished' })
      .eq('id', roomId);
    return null;
  }

  const nextPlayer = players[nextPlayerIndex];

  const { data: turn } = await supabase
    .from('turns')
    .insert({
      room_id: roomId,
      round_number: nextRound,
      writer_id: nextPlayer.id,
      phase: 'writing',
    })
    .select()
    .single();

  await supabase
    .from('rooms')
    .update({
      phase: 'writing',
      current_round: nextRound,
      current_turn_player_id: nextPlayer.id,
    })
    .eq('id', roomId);

  return turn;
}

export async function disconnectPlayer(playerId) {
  await supabase
    .from('players')
    .update({ is_connected: false })
    .eq('id', playerId);
}
