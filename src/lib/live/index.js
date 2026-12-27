import { app, ui } from '../store.js';
import { runAuto, watchLeader } from '../auto.js';
import { drawBall } from '../draw.js';
import { broadcast, onPeers } from './host.js';
import { onGame, pushPresence } from './player.js';
import { connect, online } from './room.js';

const TICK_MS = 500;
const BROADCAST_MS = 5000;

function tick() {
    runAuto(drawBall);
    ui.update((s) => {
        s.now = Date.now();
    });
}

export async function start() {
    if (!online && app.get().game.via === 'online') {
        app.update((s) => {
            s.game.via = 'papel';
        });
    }

    watchLeader();
    setInterval(tick, TICK_MS);
    await connect({ onGame, onPeers });

    if (online) {
        pushPresence();
        broadcast();
        setInterval(broadcast, BROADCAST_MS);
    }
}
