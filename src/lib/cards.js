import { BINGO } from './options.js';

export const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const FIVE = [0, 1, 2, 3, 4];

export function randomId(length) {
    let id = '';

    for (let i = 0; i < length; i++) {
        id += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    }

    return id;
}

export const isNum = (v) => typeof v === 'number';

export const columnOf = (n, total) => Math.floor((n - 1) / (total / 5));

export const letterOf = (n, total) => BINGO[columnOf(n, total)];

// hash e rng definem as cartelas de cada código. Mudar qualquer um dos dois
// troca as cartelas já impressas.
export function hash(text) {
    let h = 1779033703 ^ text.length;

    for (let i = 0; i < text.length; i++) {
        h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
        h = (h << 13) | (h >>> 19);
    }

    return h >>> 0;
}

export function rng(seed) {
    let state = seed;

    return () => {
        state = (state + 0x6d2b79f5) | 0;

        let t = Math.imul(state ^ (state >>> 15), 1 | state);

        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function pick(random, first, size, amount, sort) {
    const numbers = Array.from({ length: size }, (_, i) => first + i);

    for (let i = size - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));

        [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }

    const picked = numbers.slice(0, amount);

    return sort ? picked.sort((a, b) => a - b) : picked;
}

// Cartela 5×5 por colunas, cols[coluna][linha]. O 0 é a casa livre do centro.
function makeCard(random, sort, total) {
    const size = total / 5;

    const cols = FIVE.map((c) =>
        pick(random, c * size + 1, size, c === 2 ? 4 : 5, sort),
    );

    cols[2].splice(2, 0, 0);

    return cols;
}

const fingerprint = (cols) =>
    cols.map((col) => [...col].sort((a, b) => a - b).join('.')).join('|');

export function generateCards(seed, count, sort, total) {
    const random = rng(hash(String(seed).toUpperCase()));
    const seen = new Set();
    const cards = [];

    for (let tries = 0; cards.length < count && tries < 200000; tries++) {
        const cols = makeCard(random, sort, total);
        const key = fingerprint(cols);

        if (!seen.has(key)) {
            seen.add(key);
            cards.push(cols);
        }
    }

    return cards;
}

// As primeiras cartelas de um código são sempre as mesmas, em qualquer
// quantidade
export const cardOf = ({ seed, sort, total }, no) =>
    generateCards(seed, no, sort, total)[no - 1];

// Formato de exibição, por linhas: número, 'F' na casa livre ou null na vazia
export const colsToRows = (cols) =>
    FIVE.map((r) => FIVE.map((c) => cols[c][r] || 'F'));

const ROWS = FIVE.map((r) => ({
    name: `linha ${r + 1}`,
    cells: FIVE.map((c) => [c, r]),
}));

const COLUMNS = FIVE.map((c) => ({
    name: `coluna ${BINGO[c]}`,
    cells: FIVE.map((r) => [c, r]),
}));

const DIAGONALS = [
    { name: 'diagonal', cells: FIVE.map((i) => [i, i]) },
    { name: 'diagonal', cells: FIVE.map((i) => [i, 4 - i]) },
];

const FULL = [
    {
        name: 'cartela cheia',
        cells: FIVE.flatMap((c) => FIVE.map((r) => [c, r])),
    },
];

const PATTERNS = {
    cheia: FULL,
    linha: ROWS,
    coluna: COLUMNS,
    lc: [...ROWS, ...COLUMNS],
    todas: [...ROWS, ...COLUMNS, ...DIAGONALS],
};

// Quanto falta para a cartela ganhar, já descontadas as estrelas
export function score(cols, drawn, stars, mode) {
    let missing = Infinity;
    let name = '';

    for (const pattern of PATTERNS[mode]) {
        const n = pattern.cells.filter(([c, r]) => {
            const v = cols[c][r];

            return v && !drawn.has(v);
        }).length;

        if (n < missing) {
            missing = n;
            name = pattern.name;
        }
    }

    return {
        name,
        need: Math.max(0, missing - stars),
        used: Math.min(missing, stars),
    };
}

// Linhas que valem na cartela. Colunas e diagonais só existem no 5×5.
function gridLines({ rows, cols, cells }, mode = 'todas') {
    const five = rows === 5 && cols === 5;
    const lines = [];

    if (mode === 'cheia') {
        lines.push(cells.flat());
    } else if (mode !== 'coluna') {
        lines.push(...cells);
    }

    if (five && ['coluna', 'lc', 'todas'].includes(mode)) {
        lines.push(...FIVE.map((c) => cells.map((row) => row[c])));
    }

    if (five && mode === 'todas') {
        lines.push(FIVE.map((i) => cells[i][i]));
        lines.push(FIVE.map((i) => cells[i][4 - i]));
    }

    return lines
        .map((line) => line.filter(isNum))
        .filter((line) => line.length);
}

// Situação da cartela pelo que foi marcado nela
export function gridStatus(card, mode) {
    const marked = new Set([...card.marks, ...card.placed]);
    const missing = (line) => line.filter((v) => !marked.has(v)).length;
    const lines = gridLines(card, mode);
    const closed = lines.filter((line) => !missing(line));
    const open = lines.map(missing).filter((n) => n > 0);

    return {
        closed: closed.length,
        closedNumbers: new Set(closed.flat()),
        toLine: open.length ? Math.min(...open) : 0,
        toFull: missing(card.cells.flat().filter(isNum)),
    };
}

// Reordena os números de cada coluna só na exibição. As casas vazias e livres
// ficam no lugar.
export function orderCells({ rows, cols, cells }, order) {
    if (order === 'original') {
        return cells;
    }

    const ordered = cells.map((row) => row.slice());
    const direction = order === 'decr' ? -1 : 1;

    for (let c = 0; c < cols; c++) {
        const spots = [];

        for (let r = 0; r < rows; r++) {
            if (isNum(cells[r][c])) {
                spots.push(r);
            }
        }

        const values = spots
            .map((r) => cells[r][c])
            .sort((a, b) => (a - b) * direction);

        spots.forEach((r, i) => {
            ordered[r][c] = values[i];
        });
    }

    return ordered;
}
