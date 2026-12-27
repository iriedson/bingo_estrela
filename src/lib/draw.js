import { app, toast } from './store.js';
import { isStar, newGame, pool } from './balls.js';
import { nextAt } from './auto.js';
import { afterGameChange } from './live/host.js';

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

function forgetStar(game, ball) {
    delete game.awards[ball];
    delete game.shown[ball];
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

export const undoBall = (slot) =>
    change(slot, (g) => {
        forgetStar(g, g.drawn.pop());
        g.callAt = 0;
    });

export const toggleBall = (slot, ball) =>
    change(slot, (g) => {
        const i = g.drawn.indexOf(ball);

        if (i < 0) {
            addBall(g, ball);

            return;
        }

        g.drawn.splice(i, 1);
        forgetStar(g, ball);

        if (i === g.drawn.length) {
            g.callAt = 0;
        }
    });

export const startDraw = (slot) =>
    change(slot, (g) => {
        g.stars = g.stars.filter((star) => star.q.trim());
        g.on = true;
        g.win = g.mode;
    });

export const endDraw = (slot) =>
    change(slot, (g) => {
        Object.assign(g, newGame(), {
            on: false,
            auto: false,
            callAt: 0,
            roster: {},
            alerted: {},
            recapUsed: 0,
            recapRound: g.recapRound + 1,
            recap: null,
        });
    });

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
