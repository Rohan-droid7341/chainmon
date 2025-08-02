const { createServer } = require('http');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

const lobbies = new Map(); // Key: playerAddress, Value: { socketId, profile }
const battles = new Map(); // Key: battleId, Value: battleState

app.prepare().then(() => {
    const httpServer = createServer(handle);
    const io = new Server(httpServer, { cors: { origin: "*" } });

    const broadcastLobbyUpdate = () => {
        const lobbyList = Array.from(lobbies.values()).map(p => p.profile);
        io.emit('lobby_update', lobbyList);
    };

    io.on('connection', (socket) => {
        console.log(`[Socket.IO] New connection: ${socket.id}`);

        /**
         * --- THE CORRECTED LOGIC ---
         * The server now expects the full profile object from the client.
         */
        socket.on('join_lobby', (payload) => {
            // Manually extract the profile object from the payload.
            const profile = payload.profile;

            // Add a check to ensure the payload is valid before proceeding.
            if (!profile || !profile.address) {
                console.error("[Lobby] Invalid join_lobby payload received:", payload);
                return;
            }

            console.log(`[Lobby] Player "${profile.name}" (${profile.address}) is joining.`);
            lobbies.set(profile.address, { socketId: socket.id, profile });
            
            // Broadcast the updated lobby list to ALL clients.
            broadcastLobbyUpdate();
        });

        socket.on('challenge_player', ({ challengerAddress, opponentAddress }) => {
            const opponent = lobbies.get(opponentAddress);
            const challenger = lobbies.get(challengerAddress);

            if (opponent && challenger) {
                console.log(`[Challenge] "${challenger.profile.name}" challenges "${opponent.profile.name}"`);
                io.to(opponent.socketId).emit('challenge_received', {
                    challengerAddress: challenger.profile.address,
                    challengerName: challenger.profile.name,
                });
            }
        });

        socket.on('challenge_accepted', ({ challengerAddress, opponentAddress }) => {
            const challenger = lobbies.get(challengerAddress);
            const opponent = lobbies.get(opponentAddress);
            if (!challenger || !opponent) return;

            const battleId = `battle-${challenger.socketId}-${opponent.socketId}`;
            io.sockets.sockets.get(challenger.socketId)?.join(battleId);
            io.sockets.sockets.get(opponent.socketId)?.join(battleId);

            lobbies.delete(challengerAddress);
            lobbies.delete(opponentAddress);
            broadcastLobbyUpdate();

            const battleState = {
                battleId,
                players: {
                    [challengerAddress]: { hp: 100, ...challenger.profile },
                    [opponentAddress]: { hp: 100, ...opponent.profile },
                },
                turn: challengerAddress,
            };
            battles.set(battleId, battleState);
            io.to(battleId).emit('battle_started', battleState);
        });
        
        socket.on('player_move', ({ /* ... */ }) => { /* ... battle move logic ... */ });

        socket.on('disconnect', () => {
            console.log(`[Socket.IO] Disconnected: ${socket.id}`);
            for (const [address, player] of lobbies.entries()) {
                if (player.socketId === socket.id) {
                    lobbies.delete(address);
                    broadcastLobbyUpdate();
                    console.log(`[Lobby] Player "${player.profile.name}" left.`);
                    break;
                }
            }
        });
    });

    httpServer.listen(3000, () => console.log('> Ready on http://localhost:3000'));
});