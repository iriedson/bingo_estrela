import { KINDS } from './options.js';

// Nas listas de bolas, os números são positivos e as estrelas, negativas: a
// estrela 1 é -1.

export const newGame = () => ({ drawn: [], awards: {}, shown: {} });

export const isStar = (ball) => ball < 0;

export const numbersOf = (drawn) => drawn.filter((n) => n > 0);

// No ritmo fixo, as estrelas acompanham a quantidade de bolas
export function starCount(game) {
    if (!KINDS[game.kind].stars || !game.stars.length) {
        return 0;
    }

    return game.starMode === 'fixo'
        ? Math.floor((game.total - 1) / game.starEvery)
        : game.stars.length;
}

export const missionOf = (stars, ball) =>
    stars[(-ball - 1) % stars.length] || { q: '', a: '' };

// Quantas estrelas a cartela ganhou. awards guarda as cartelas de cada bola.
export const starsOf = (awards, no) =>
    Object.values(awards)
        .flat()
        .filter((x) => x === no).length;

function nextStar(drawn, game) {
    for (let star = 1; star <= starCount(game); star++) {
        if (!drawn.includes(-star)) {
            return -star;
        }
    }

    return 0;
}

// Bolas que faltam para a próxima estrela. Só existe no ritmo fixo.
export function starIn(drawn, game) {
    if (game.starMode !== 'fixo' || !nextStar(drawn, game)) {
        return null;
    }

    const last = drawn.findLastIndex(isStar);

    return Math.max(0, game.starEvery - (drawn.length - 1 - last));
}

// Bolas que podem sair agora
export function pool(drawn, game) {
    if (starIn(drawn, game) === 0) {
        return [nextStar(drawn, game)];
    }

    const out = new Set(drawn);
    const balls = [];

    for (let n = 1; n <= game.total; n++) {
        balls.push(n);
    }

    if (game.starMode !== 'fixo') {
        for (let star = 1; star <= starCount(game); star++) {
            balls.push(-star);
        }
    }

    return balls.filter((ball) => !out.has(ball));
}

export const ballsLeft = (drawn, game) =>
    pool(drawn, game).length ? game.total + starCount(game) - drawn.length : 0;
