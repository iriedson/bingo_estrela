import { isNum } from '../../lib/cards.js';

// Rascunho de cartela, com as casas por linhas: número, 'F' na casa livre ou
// null na vazia. unsure lista as casas em dúvida, como 'linha,coluna'.

const cellKey = (r, c) => `${r},${c}`;

export const isFive = ({ rows, cols }) => rows === 5 && cols === 5;

const makeCells = (rows, cols, valueAt) =>
    Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => valueAt(r, c)),
    );

export const emptyDraft = () => ({
    name: '',
    rows: 5,
    cols: 5,
    cells: makeCells(5, 5, (r, c) => (r === 2 && c === 2 ? 'F' : null)),
    unsure: [],
});

export const draftOf = ({ name, rows, cols, cells }) => ({
    name,
    rows,
    cols,
    cells,
    unsure: [],
});

export const resize = (draft, rows, cols) => ({
    ...draft,
    rows,
    cols,
    cells: makeCells(rows, cols, (r, c) => draft.cells[r]?.[c] ?? null),
    unsure: draft.unsure.filter((key) => {
        const [r, c] = key.split(',').map(Number);

        return r < rows && c < cols;
    }),
});

export const setCell = (draft, row, col, value) => ({
    ...draft,
    cells: makeCells(draft.rows, draft.cols, (r, c) =>
        r === row && c === col ? value : draft.cells[r][c],
    ),
    unsure: draft.unsure.filter((key) => key !== cellKey(row, col)),
});

export const isUnsure = (draft, r, c) => draft.unsure.includes(cellKey(r, c));

export const numbersIn = (draft) => draft.cells.flat().filter(isNum);

export function repeatedNumbers(draft) {
    const numbers = numbersIn(draft);

    return new Set(numbers.filter((n, i) => numbers.indexOf(n) !== i));
}

export function formatOf({ rows, cols }) {
    if (isFive({ rows, cols })) {
        return '5x5';
    }

    return rows === 3 && cols === 9 ? '3x9' : 'outro';
}

// Só o 5×5 começa com o centro livre
export function changeFormat(draft, format) {
    if (format === '5x5') {
        const next = resize(draft, 5, 5);

        return next.cells[2][2] === null ? setCell(next, 2, 2, 'F') : next;
    }

    const plain =
        isFive(draft) && draft.cells[2][2] === 'F'
            ? setCell(draft, 2, 2, null)
            : draft;

    if (format === '3x9') {
        return resize(plain, 3, 9);
    }

    return isFive(draft) ? resize(plain, 4, 4) : draft;
}
