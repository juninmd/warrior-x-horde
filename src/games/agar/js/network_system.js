import { io } from 'socket.io-client';

/**
 * NetworkSystem handles connection to the Socket.io server and manages remote players state.
 */

/**
 * Resolves the relay URL for the current page.
 * Static dev serves on :8000 while the relay listens on :3000; served instances share origin.
 * @param {{protocol: string, hostname: string, port: string, origin: string}} [location]
 * @returns {string}
 */
export function resolveSocketUrl(location = window.location) {
    if (location.protocol !== 'http:' && location.protocol !== 'https:') {
        return 'http://localhost:3000';
    }
    const isStaticDev = (location.hostname === 'localhost' || location.hostname === '127.0.0.1') && location.port === '8000';
    return isStaticDev ? `${location.protocol}//${location.hostname}:3000` : location.origin;
}

export class NetworkSystem {
    constructor() {
        this.socket = null;
        this.roomId = null;
        this.otherPlayers = new Map(); // id -> {x, y, mass, color, lastUpdate}
        this.isConnected = false;
    }

    /**
     * Connects to the relay server and joins the specified room.
     * @param {string} roomId
     */
    connect(roomId) {
        if (!roomId) return;

        this._disconnectSocket();
        this.roomId = roomId;
        this.otherPlayers.clear();

        try {
            this.socket = io(resolveSocketUrl());

            this.socket.on('connect', () => {
                console.log(`[NETWORK] Connected to server, joining room: ${roomId}`);
                this.isConnected = true;
                this.socket.emit('join_room', roomId);
            });

            this.socket.on('player_moved', (data) => {
                this.otherPlayers.set(data.id, {
                    x: data.x,
                    y: data.y,
                    mass: data.mass,
                    color: data.color,
                    lastUpdate: Date.now()
                });
            });

            this.socket.on('player_disconnected', (id) => {
                this.otherPlayers.delete(id);
            });

            this.socket.on('disconnect', () => {
                console.log("[NETWORK] Disconnected from server");
                this.isConnected = false;
                this.otherPlayers.clear();
            });

        } catch (e) {
            this.isConnected = false;
            console.error("[NETWORK] Connection failed", e);
        }
    }

    _disconnectSocket() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
        this.isConnected = false;
    }

    /**
     * Broadcasts player's current state to the room.
     * @param {import('./player.js').Player} player
     */
    update(player) {
        if (!this.isConnected || !this.socket || !this.roomId) return;

        // Rate limit updates a bit to not flood the server
        const now = Date.now();
        if (!this._lastEmit || now - this._lastEmit > 32) { // roughly 30 ticks per second
            this.socket.emit('player_update', {
                roomId: this.roomId,
                x: player.x,
                y: player.y,
                mass: player.mass,
                color: player.color
            });
            this._lastEmit = now;
        }

        // Clean up stale players (haven't sent update in 5 seconds)
        for (const [id, data] of this.otherPlayers.entries()) {
            if (now - data.lastUpdate > 5000) {
                this.otherPlayers.delete(id);
            }
        }
    }
}
