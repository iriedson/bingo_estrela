import { app } from './store.js';

const LOCK = 'bingo-estrela-auto';

// Hora da próxima bola de cada sorteio automático. 0 recomeça a contagem.
export const nextAt = { game: 0, draw: 0 };

// Com o site aberto em várias abas, só a que está à vista sorteia sozinha
let leader = !navigator.locks;

function leadIfVisible() {
    if (leader || document.visibilityState !== 'visible') {
        return;
    }

    navigator.locks
        .request(LOCK, { steal: true }, () => {
            leader = true;

            return new Promise(() => {});
        })
        .catch(() => {
            leader = false;
        });
}

export function watchLeader() {
    document.addEventListener('visibilitychange', leadIfVisible);
    window.addEventListener('focus', leadIfVisible);
    leadIfVisible();
}

export function runAuto(drawBall) {
    for (const slot of Object.keys(nextAt)) {
        const game = app.get()[slot];

        if (!(game.auto && game.on && leader)) {
            nextAt[slot] = 0;
        } else if (!nextAt[slot]) {
            nextAt[slot] = Date.now() + game.every * 1000;
        } else if (Date.now() >= nextAt[slot]) {
            nextAt[slot] = 0;
            drawBall(slot);
        }
    }
}
