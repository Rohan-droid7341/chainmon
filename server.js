const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// In-memory state management (no blockchain)
const lobbies = {}; // { playerAddress: socketId }
const battles = {}; // { battleId: battleState }

app.prepare().then(() => {
  const httpServer = createServer(handle);
  const io = new Server(httpServer);

  const broadcastLobbyUpdate = () => {
    io.emit('lobby_update', Object.keys(lobbies));
  };

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] New connection: ${socket.id}`);

    socket.on('join_lobby', (playerAddress) => {
      lobbies[playerAddress] = socket.id;
      console.log(`[Lobby] Player ${playerAddress} joined.`);
      broadcastLobbyUpdate();
    });

    socket.on('challenge_player', ({ challengerAddress, opponentAddress }) => {
      const opponentSocketId = lobbies[opponentAddress];
      if (opponentSocketId) {
        console.log(`[Challenge] ${challengerAddress} challenges ${opponentAddress}`);
        io.to(opponentSocketId).emit('challenge_received', { challengerAddress });
      }
    });

    socket.on('challenge_accepted', ({ challengerAddress, opponentAddress }) => {
      const challengerSocketId = lobbies[challengerAddress];
      const opponentSocketId = lobbies[opponentAddress];
      if (!challengerSocketId || !opponentSocketId) return;

      const battleId = `battle-${challengerSocketId}-${opponentSocketId}`;
      const battleRoom = battleId;

      io.sockets.sockets.get(challengerSocketId)?.join(battleRoom);
      io.sockets.sockets.get(opponentSocketId)?.join(battleRoom);

      delete lobbies[challengerAddress];
      delete lobbies[opponentAddress];
      broadcastLobbyUpdate();

      battles[battleId] = {
        battleId,
        players: {
          [challengerAddress]: { hp: 100, address: challengerAddress, attack: 20, defense: 5 },
          [opponentAddress]: { hp: 100, address: opponentAddress, attack: 20, defense: 5 },
        },
        turn: challengerAddress,
      };

      console.log(`[Battle] Starting ${battleId}`);
      io.to(battleRoom).emit('battle_started', battles[battleId]);
    });
    
    socket.on('challenge_declined', ({ challengerAddress }) => {
        const challengerSocketId = lobbies[challengerAddress];
        if(challengerSocketId) {
            io.to(challengerSocketId).emit('challenge_feedback', { message: 'Your challenge was declined.' });
        }
    });

    socket.on('player_move', ({ battleId, playerAddress, move }) => {
      const battle = battles[battleId];
      if (!battle || battle.turn !== playerAddress) return;

      const opponentAddress = Object.keys(battle.players).find(p => p !== playerAddress);
      const attacker = battle.players[playerAddress];
      const defender = battle.players[opponentAddress];
      let eventText = '';

      if (move === 'attack') {
        const damage = Math.max(1, attacker.attack - defender.defense);
        defender.hp = Math.max(0, defender.hp - damage);
        eventText = `${playerAddress.substring(0, 6)} attacked for ${damage} damage!`;
      } else if (move === 'defend') {
        attacker.defense += 5;
        eventText = `${playerAddress.substring(0, 6)} raised their defense!`;
      }

      if (defender.hp <= 0) {
        io.to(battleId).emit('game_over', { winner: playerAddress, loser: opponentAddress });
        delete battles[battleId];
      } else {
        battle.turn = opponentAddress;
        io.to(battleId).emit('game_state_update', { battle, eventText });
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Disconnected: ${socket.id}`);
      for (const address in lobbies) {
        if (lobbies[address] === socket.id) {
          delete lobbies[address];
          broadcastLobbyUpdate();
          console.log(`[Lobby] Player ${address} left.`);
          break;
        }
      }
    });
  });

  httpServer.listen(port, () => console.log(`> Ready on http://${hostname}:${port}`));
});