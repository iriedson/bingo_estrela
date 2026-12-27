import { openModal, toast, ui } from '../store.js';
import {
    MAX_CARDS,
    MAX_STAR_BALLS,
    MAX_TOTAL,
    MODES,
    THEMES,
    TOTALS,
} from '../options.js';
import { currentGameCard, updateCard } from '../mycards.js';
import { currentRoute } from '../router.js';
import { sendPresence } from './room.js';

// Uma chamada que já vai sumir da tela não vale a pena mostrar
const MIN_CALL_MS = 700;
const MAX_SEEN = 40;

const clamp = (v, min, max) =>
    Math.max(min, Math.min(max, Math.round(+v || 0)));

const isBall = (v) => Number.isInteger(v) && v >= 1 && v <= MAX_TOTAL;
const text = (v, length) => String(v || '').slice(0, length);
const option = (v, options, fallback) => (v in options ? v : fallback);
const list = (v) => (Array.isArray(v) ? v : []);

function cleanStarCounts(stars) {
    return Object.fromEntries(
        Object.entries(stars || {})
            .filter(([card]) => /^\d{1,3}$/.test(card))
            .map(([card, n]) => [card, clamp(n, 0, 50)]),
    );
}

const cleanMissions = (missions) =>
    list(missions)
        .filter((m) => isBall(m?.n) && m.n <= MAX_STAR_BALLS)
        .slice(-3)
        .map((m) => ({ n: m.n, q: text(m.q, 140) }));

const cleanBall = (ball) =>
    isBall(ball?.n) && Number.isInteger(ball.id)
        ? { id: ball.id, n: ball.n, age: Math.max(0, +ball.age || 0) }
        : null;

const cleanRecap = (recap) => ({
    on: !!recap?.on,
    after: clamp(recap?.after, 0, MAX_TOTAL),
    left: clamp(recap?.left, 0, 9),
    round: clamp(recap?.round, 0, 1e6),
    votes: clamp(recap?.votes, 0, 999),
    need: clamp(recap?.need, 1, 999),
});

const cleanReplay = (replay) =>
    Array.isArray(replay?.nums)
        ? {
              id: +replay.id || 0,
              nums: replay.nums.filter(isBall).slice(0, MAX_TOTAL),
              age: Math.max(0, +replay.age || 0),
              secs: clamp(replay.secs, 3, 60),
          }
        : null;

// O canal é público, então nada do que chega é usado sem conferir
function cleanMessage(data) {
    if (!/^[A-Z0-9]{1,12}$/.test(data?.seed)) {
        return null;
    }

    return {
        seed: data.seed,
        count: clamp(data.count, 1, MAX_CARDS),
        sort: data.sort !== false,
        title: text(data.title || 'BINGO', 40),
        sub: text(data.sub, 60),
        theme: option(data.theme, THEMES, 'vermelho'),
        free: text(data.free, 10),
        mode: option(data.mode, MODES, 'cheia'),
        win: option(data.win, MODES, 'cheia'),
        total: option(data.total, TOTALS, 75),
        nstar: clamp(data.nstar, 0, MAX_STAR_BALLS),
        on: !!data.on,
        stars: cleanStarCounts(data.stars),
        missions: cleanMissions(data.missions),
        onScreen: !!data.onScreen,
        secs: clamp(data.secs || 5, 2, 30),
        ball: cleanBall(data.ball),
        drawnCount: clamp(data.drawnCount, 0, MAX_TOTAL),
        recap: cleanRecap(data.recap),
        replay: cleanReplay(data.replay),
    };
}

// Estrelas e missões novas. Quem acabou de entrar não vê os avisos antigos.
function updateStars(card, host, playing) {
    const earned = host.stars[card.game.no] || 0;
    const missions = host.missions.filter((m) => !card.seen.includes(m.n));

    if (playing && !card.fresh) {
        missions.forEach((m) => openModal({ kind: 'star', ...m }));

        if (earned > card.got) {
            openModal({ kind: 'gift' });
        }
    }

    const placed = card.placed.slice(0, earned);

    return {
        seen: [...card.seen, ...missions.map((m) => m.n)].slice(-MAX_SEEN),
        got: earned,
        placed,
        lost: Math.min(card.lost || 0, earned - placed.length),
        fresh: false,
    };
}

function updateRecap(card, host) {
    const replayed = host.replay && host.replay.id !== card.lastReplay;
    const expired = card.recapRound !== host.recap.round;

    return {
        lastReplay: host.replay?.id ?? card.lastReplay,
        recapRound: replayed || expired ? null : card.recapRound,
    };
}

function newCall(card, host) {
    const { ball, replay } = host;

    if (host.onScreen && host.on && ball && ball.id !== card.lastBall) {
        const ms = host.secs * 1000 - ball.age;

        return { kind: 'ball', n: ball.n, ms };
    }

    if (replay && replay.id !== card.lastReplay) {
        const ms = replay.secs * 1000 - replay.age;

        return { kind: 'replay', nums: replay.nums, ms };
    }

    return null;
}

function followGame(card, host) {
    const playing = currentRoute() === 'marcar';
    const call = newCall(card, host);
    const started = ui.get().host?.on === false && host.on;
    const showCall = playing && call?.ms > MIN_CALL_MS;

    const changes = {
        ...updateStars(card, host, playing),
        ...updateRecap(card, host),
        lastBall: host.ball?.id ?? card.lastBall,
    };

    if (playing && started) {
        toast('O bingo começou! Boa sorte!', { kind: 'y', ms: 5000 });
    }

    if (showCall && call.kind === 'ball') {
        navigator.vibrate?.(60);
    }

    ui.update((s) => {
        s.host = host;
        s.hostAt = Date.now();

        if (showCall) {
            s.call = { ...call, until: Date.now() + call.ms };
        }
    });

    const changed = Object.entries(changes).some(
        ([key, v]) => JSON.stringify(v) !== JSON.stringify(card[key]),
    );

    if (changed) {
        updateCard(card.id, (c) => {
            Object.assign(c, changes);
        });
        pushPresence();
    }
}

export function onGame(data) {
    const host = cleanMessage(data);

    if (!host) {
        return;
    }

    const card = currentGameCard();

    if (card?.game.seed === host.seed) {
        followGame(card, host);
    } else if (!card || currentRoute() === 'jogar') {
        ui.update((s) => {
            s.found = host;
            s.hostAt = Date.now();
        });
    }
}

export function pushPresence() {
    const card = currentGameCard();

    if (!card) {
        sendPresence({});

        return;
    }

    const { game, who, marks, placed, bingoAt, recapRound } = card;

    sendPresence({
        game: game.seed,
        card: String(game.no),
        name: who || `Cartela ${game.no}`,
        marks,
        placed,
        bingoAt,
        recapRound,
    });
}
