import { app, toast } from './store.js';
import { isStar, newGame, pool } from './balls.js';
import { nextAt } from './auto.js';
import { afterGameChange } from './live/host.js';
import { cardsFrom, clearMarks } from './mycards.js';

// slot diz qual sorteio muda: 'game' (jogo completo) ou 'draw' (sorteador)
function change(slot, fn) {
    app.update((s) => fn(s[slot]));

    if (slot === 'game') {
        afterGameChange();
    }
}

function addBall(game, ball) {
    game.drawn.push(ball);

    if (!isStar(ball)) {
        game.callAt = Date.now();
        game.callId++;
    }
}

export function drawBall(slot) {
    const game = app.get()[slot];
    const balls = pool(game.drawn, game);
    const ball = balls[Math.floor(Math.random() * balls.length)];

    change(slot, (g) => {
        if (!ball) {
            g.auto = false;

            return;
        }

        addBall(g, ball);

        if (isStar(ball) && g.auto) {
            g.auto = false;
            toast('Bola estrela! Sorteio automático pausado.', {
                kind: 'y',
                host: true,
                ms: 8000,
            });
        }
    });
}

export const startDraw = (slot) =>
    change(slot, (g) => {
        g.stars = g.stars.filter((star) => star.q.trim());
        g.on = true;
        g.win = g.mode;
    });

const clearDraw = (game) =>
    Object.assign(game, newGame(), {
        auto: false,
        callAt: 0,
        alerted: {},
        recapUsed: 0,
        recapRound: game.recapRound + 1,
        recap: null,
    });

export const endDraw = (slot) =>
    change(slot, (g) => {
        clearDraw(g);
        g.on = false;
        g.roster = {};
    });

// Recomeça com as mesmas regras. No jogo completo, limpa também as cartelas
// que quem sorteia está marcando.
export function restartDraw(slot) {
    change(slot, clearDraw);

    if (slot === 'game') {
        clearMarks(cardsFrom(app.get().marker.cards, app.get().game));
    }
}

export function toggleAuto(slot) {
    nextAt[slot] = 0;
    app.update((s) => {
        s[slot].auto = !s[slot].auto;
    });
}

export function setEvery(slot, seconds) {
    nextAt[slot] = 0;
    app.update((s) => {
        s[slot].every = seconds;
    });
}
