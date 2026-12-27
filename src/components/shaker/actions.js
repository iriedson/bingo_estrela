import { drawBall } from '../../lib/draw.js';
import { nextAt } from '../../lib/auto.js';

const REVEAL_MS = 750;

export const prefersCalm = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const shakers = new Set();

export const shakeAll = () => shakers.forEach((shake) => shake(1));

export function addShaker(shake) {
    shakers.add(shake);

    return () => shakers.delete(shake);
}

let pending = null;

export function cancelDraw() {
    clearTimeout(pending);
    pending = null;
}

// Chacoalha primeiro e revela a bola em seguida
export function shakeAndDraw(slot) {
    nextAt[slot] = 0;

    if (pending) {
        return;
    }

    shakeAll();
    pending = setTimeout(
        () => {
            pending = null;
            drawBall(slot);
        },
        prefersCalm() ? 0 : REVEAL_MS,
    );
}
