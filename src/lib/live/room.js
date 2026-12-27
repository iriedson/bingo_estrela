import { loadScript } from '../script.js';
import { ui } from '../store.js';

const SUPABASE_URL =
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4' +
    '/dist/umd/supabase.js';

const TIMEOUT = 20000;

const { supabaseUrl, supabaseKey } = window.BINGO_CONFIG || {};

export const online = !!(supabaseUrl && supabaseKey);

let channel = null;
let presence = {};

const setStatus = (room) =>
    ui.update((s) => {
        s.room = room;
    });

function listPeers(room) {
    return Object.entries(room.presenceState()).map(([key, entries]) => ({
        key,
        presence: entries.at(-1) || {},
    }));
}

async function openChannel({ onGame, onPeers }) {
    if (!window.supabase) {
        await loadScript(SUPABASE_URL);
    }

    const client = window.supabase.createClient(supabaseUrl, supabaseKey);
    const key = `p${Math.random().toString(36).slice(2, 10)}`;

    const room = client.channel('bingo-estrela', {
        config: { broadcast: { self: true }, presence: { key } },
    });

    let known = new Set();

    room.on('broadcast', { event: 'game' }, ({ payload }) => onGame(payload));
    room.on('presence', { event: 'sync' }, () => {
        const peers = listPeers(room);
        const joined = peers.some((peer) => !known.has(peer.key));

        known = new Set(peers.map((peer) => peer.key));
        onPeers(peers, joined);
    });

    return new Promise((resolve, reject) => {
        setTimeout(() => reject(new Error('timeout')), TIMEOUT);
        room.subscribe((status) => {
            if (status === 'SUBSCRIBED') {
                room.track(presence);
                resolve(room);
            } else if (status !== 'CLOSED') {
                reject(new Error(status));
            }
        });
    });
}

export async function connect(handlers) {
    if (!online) {
        setStatus('off');

        return;
    }

    try {
        channel = await openChannel(handlers);
        setStatus('on');
    } catch {
        setStatus('off');
    }
}

export async function sendGame(payload) {
    if (!channel) {
        return;
    }

    const result = await channel.send({
        type: 'broadcast',
        event: 'game',
        payload,
    });

    const error = result === 'ok' ? '' : result;

    if (ui.get().hostError !== error) {
        ui.update((s) => {
            s.hostError = error;
        });
    }
}

export function sendPresence(data) {
    presence = data;
    channel?.track(presence);
}
