import {
    LETTER_MODE,
    LETTER_TOTAL,
    MAX_CARDS,
    MAX_STAR_BALLS,
    MODE_LETTER,
    TOTAL_LETTER,
} from './options.js';
import { ALPHABET, hash, isNum, rng } from './cards.js';
import { starCount } from './balls.js';
import { two } from './format.js';

export const cleanCode = (text) =>
    String(text)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '');

// Código do jogo, como ABCDE-C05-32: cartelas, regras e quantidade de cartelas.
// As regras são a letra do jeito de ganhar, as estrelas, a letra do total de
// bolas e U quando os números não estão em ordem.
export function codeOf(game) {
    const rules = [
        MODE_LETTER[game.mode],
        two(starCount(game)),
        TOTAL_LETTER[game.total],
        game.sort ? '' : 'U',
    ];

    return `${game.seed}-${rules.join('')}-${game.count}`;
}

export function parseCode(text) {
    const match = cleanCode(text).match(
        /^([A-Z0-9]{1,12})([CLVXT])(\d\d)([PQRS]?)(U?)(\d{1,3})$/,
    );

    if (!match) {
        return null;
    }

    const [, seed, mode, nstar, total, unsorted, count] = match;

    if (+count < 1 || +count > MAX_CARDS) {
        return null;
    }

    return {
        seed,
        mode: LETTER_MODE[mode],
        nstar: Math.min(MAX_STAR_BALLS, +nstar),
        total: LETTER_TOTAL[total],
        sort: !unsorted,
        count: +count,
    };
}

// A chave vem dos números da cartela, para o código da estrela funcionar sem
// conexão entre o organizador e quem joga.
export const cardKey = (cells) =>
    cells
        .flat()
        .filter((v) => isNum(v) && v > 0)
        .sort((a, b) => a - b)
        .join('.');

export function starCode(key, order) {
    const random = rng(hash(`E:${key}/${order}`));
    let code = '';

    for (let i = 0; i < 4; i++) {
        code += ALPHABET[Math.floor(random() * ALPHABET.length)];
    }

    return code;
}

// Ordem da estrela que tem esse código, ou 0
export function starOfCode(key, text) {
    const code = cleanCode(text);

    for (let order = 1; order <= MAX_STAR_BALLS; order++) {
        if (starCode(key, order) === code) {
            return order;
        }
    }

    return 0;
}
