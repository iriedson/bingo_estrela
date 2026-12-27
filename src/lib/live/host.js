import { app, toast, ui } from '../store.js';
import { MAX_TOTAL } from '../options.js';
import { isStar, missionOf, numbersOf, starCount } from '../balls.js';
import { currentRoute, go } from '../router.js';
import { nextAt } from '../auto.js';
import { sendGame } from './room.js';

const isHost = () => !['jogar', 'marcar'].includes(currentRoute());

const cleanNumbers = (list) =>
    Array.isArray(list)
        ? list
              .filter((v) => Number.isInteger(v) && v > 0 && v <= MAX_TOTAL)
              .slice(0, 25)
        : [];

function playerOf(presence) {
    const { card, name, marks, placed, bingoAt, recapRound } = presence;

    return {
        card,
        name: String(name || 'Sem nome').slice(0, 24),
        live: true,
        marks: cleanNumbers(marks),
        placed: cleanNumbers(placed),
        bingoAt: +bingoAt || 0,
        recapRound: Number.isInteger(recapRound) ? recapRound : null,
    };
}

// Quem está ou já passou pelo jogo. Primeiro quem gritou bingo.
export function roster() {
    const { game } = app.get();
    const players = {};

    for (const [card, name] of Object.entries(game.roster)) {
        players[card] = { ...playerOf({ card, name }), live: false };
    }

    for (const { presence } of ui.get().peers) {
        if (presence.game === game.seed && /^\d{1,3}$/.test(presence.card)) {
            players[presence.card] = playerOf(presence);
        }
    }

    return Object.values(players).sort(
        (a, b) =>
            !!b.bingoAt - !!a.bingoAt ||
            b.live - a.live ||
            a.name.localeCompare(b.name),
    );
}

export const recapActive = (game) =>
    !!game.recap && Date.now() - game.recap.at < game.recapSecs * 1000;

export function recapVotes() {
    const { recapRound } = app.get().game;
    const live = roster().filter((p) => p.live);

    return {
        votes: live.filter((p) => p.recapRound === recapRound).length,
        need: Math.floor(live.length / 2) + 1,
        live: live.length,
    };
}

function starsByCard(awards) {
    const stars = {};

    for (const card of Object.values(awards).flat()) {
        stars[card] = (stars[card] || 0) + 1;
    }

    return stars;
}

function currentBall({ via, drawn, callId, callAt }) {
    const n = drawn.at(-1);

    return via === 'online' && n > 0 && callAt
        ? { id: callId, n, age: Date.now() - callAt }
        : null;
}

// O que cada celular recebe. player.js confere esses mesmos campos.
function gameMessage() {
    const { game } = app.get();
    const { votes, need } = recapVotes();
    const { seed, count, sort, title, sub, theme, free, mode, total } = game;

    return {
        seed,
        count,
        sort,
        title,
        sub,
        theme,
        free,
        mode,
        total,
        nstar: starCount(game),
        on: game.on,
        win: game.win,
        stars: starsByCard(game.awards),
        missions: game.drawn
            .filter(isStar)
            .slice(-3)
            .map((ball) => ({
                n: -ball,
                q: missionOf(game.stars, ball).q,
            })),
        onScreen: game.via === 'online',
        secs: game.secs,
        ball: currentBall(game),
        drawnCount: numbersOf(game.drawn).length,
        recap: {
            on: game.recapOn,
            after: game.recapAfter,
            left: Math.max(0, game.recapMax - game.recapUsed),
            round: game.recapRound,
            votes,
            need,
        },
        replay: recapActive(game)
            ? {
                  id: game.recap.id,
                  nums: game.recap.nums,
                  age: Date.now() - game.recap.at,
                  secs: game.recapSecs,
              }
            : null,
    };
}

export function broadcast() {
    if (isHost()) {
        sendGame(gameMessage());
    }
}

let pending;

export function broadcastSoon() {
    clearTimeout(pending);
    pending = setTimeout(broadcast, 250);
}

export function fireRecap(reason) {
    const { game } = app.get();

    if (!game.on || recapActive(game)) {
        return;
    }

    app.update((s) => {
        s.game.recap = {
            id: Date.now(),
            at: Date.now(),
            nums: numbersOf(s.game.drawn).sort((a, b) => a - b),
        };
        s.game.recapUsed++;
        s.game.recapRound++;
    });

    if (game.auto) {
        nextAt.game = Date.now() + (game.recapSecs + game.every) * 1000;
    }

    broadcast();
    toast(
        `${reason} As bolas aparecem por ${game.recapSecs} s na tela de todos.`,
        { kind: 'y', host: true, ms: 7000 },
    );
}

function checkRecap() {
    const { game } = app.get();
    const { votes, need } = recapVotes();

    if (
        isHost() &&
        game.recapOn &&
        game.recapUsed < game.recapMax &&
        numbersOf(game.drawn).length >= game.recapAfter &&
        votes >= need
    ) {
        fireRecap('A maioria pediu repescagem!');
    }
}

export function afterGameChange() {
    broadcast();
    checkRecap();
}

function announceBingo({ name, card }) {
    toast(`${name} gritou BINGO!`, {
        kind: 'y',
        host: true,
        ms: 0,
        action: {
            label: 'Conferir',
            run() {
                ui.update((s) => {
                    s.checkCard = card;
                });
                go('sorteio');
            },
        },
    });
}

let lastVotes = '';

export function onPeers(peers, joined) {
    ui.update((s) => {
        s.peers = peers;
    });

    if (!isHost()) {
        return;
    }

    const { game } = app.get();
    const live = roster().filter((p) => p.live);

    const winners = live.filter(
        (p) => game.on && p.bingoAt && p.bingoAt !== game.alerted[p.card],
    );

    if (winners.length || live.some((p) => game.roster[p.card] !== p.name)) {
        app.update((s) => {
            live.forEach((p) => {
                s.game.roster[p.card] = p.name;
            });
            winners.forEach((p) => {
                s.game.alerted[p.card] = p.bingoAt;
            });
            s.game.auto = s.game.auto && !winners.length;
        });
    }

    winners.forEach(announceBingo);
    checkRecap();

    const { votes, need } = recapVotes();
    const current = `${votes}/${need}`;

    if (joined || current !== lastVotes) {
        lastVotes = current;
        broadcastSoon();
    }
}
