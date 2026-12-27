import { isNum } from '../cards.js';
import { TOTALS } from '../options.js';

// Uma casa lida é { value, confidence }. value é null na casa vazia e '?' na
// que tem tinta, mas não deu para ler.
export const EMPTY = { value: null, confidence: 100 };
export const UNREAD = { value: '?', confidence: 0 };

const MAX_SIDE = 10;

const average = (list) =>
    list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0;

const ascending = (list) => [...list].sort((a, b) => a - b);

const hasNumber = (cell) => isNum(cell.value);

const inColumn = (value, c, size) =>
    value > c * size && value <= (c + 1) * size;

const countFits = (row, size) =>
    row.filter((cell, c) => hasNumber(cell) && inColumn(cell.value, c, size))
        .length;

// Quantos números cada coluna usa, como 15 no bingo de 75. Vale a faixa em que
// mais números se encaixam.
function columnSize(grid) {
    const sizes = [75, ...Object.keys(TOTALS)].map((total) => total / 5);

    const fits = sizes.map((size) =>
        grid.reduce((sum, row) => sum + countFits(row, size), 0),
    );

    return sizes[fits.indexOf(Math.max(...fits))];
}

const transpose = (grid) => grid[0].map((_, c) => grid.map((row) => row[c]));

// Tira as linhas das pontas quase sem números: margem do papel ou fundo
function trimRows(grid) {
    const sparse = (row) =>
        row.filter(hasNumber).length <= Math.min(1, row.length * 0.2);

    let start = 0;
    let end = grid.length;

    while (end - start > 1 && sparse(grid[start])) {
        start++;
    }

    while (end - start > 1 && sparse(grid[end - 1])) {
        end--;
    }

    return grid.slice(start, end);
}

export const trimGrid = (grid) =>
    trimRows(transpose(trimRows(transpose(grid))));

// O cabeçalho B-I-N-G-O ou o rodapé viram uma linha a mais, que não combina
// com as faixas das colunas
export function dropHeader(grid) {
    if (grid.length === 6 && grid[0].length === 5) {
        const size = columnSize(grid);

        if (countFits(grid[0], size) < 3) {
            return grid.slice(1);
        }

        return countFits(grid[5], size) < 3 ? grid.slice(0, 5) : grid;
    }

    return grid.length > 1 && !grid[0].some(hasNumber) ? grid.slice(1) : grid;
}

// Cartela para a tela de conferência. unsure lista as casas em dúvida.
export function toDraft(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const five = rows === 5 && cols === 5;
    const size = columnSize(grid);
    const cells = grid.map((row) => row.map((cell) => cell.value));
    const unsure = [];

    if (rows % 2 && cols % 2) {
        const r = (rows - 1) / 2;
        const c = (cols - 1) / 2;

        if (!isNum(cells[r][c])) {
            cells[r][c] = 'F';
        }
    }

    cells.forEach((row, r) => {
        row.forEach((value, c) => {
            const doubtful = isNum(value)
                ? grid[r][c].confidence < 70 ||
                  (five && !inColumn(value, c, size))
                : value === '?' || (value === null && five);

            if (doubtful) {
                unsure.push(`${r},${c}`);
            }

            if (value === '?') {
                row[c] = null;
            }
        });
    });

    return { name: '', rows, cols, cells, unsure };
}

// Agrupa posições próximas. Uma distância maior que gap começa outro grupo.
function cluster(positions, gap) {
    const groups = [];

    for (const p of ascending(positions)) {
        const group = groups.at(-1);

        if (group && p - group.at(-1) <= gap) {
            group.push(p);
        } else {
            groups.push([p]);
        }
    }

    return groups;
}

const centersOf = (groups, minSize) =>
    groups.filter((group) => group.length >= minSize).map(average);

function nearest(centers, p) {
    const distances = centers.map((center) => Math.abs(center - p));

    return distances.indexOf(Math.min(...distances));
}

function placeWords(words, xs, ys) {
    const grid = ys.map(() => xs.map(() => ({ value: null, confidence: -1 })));

    for (const { x, y, value, confidence } of words) {
        const r = nearest(ys, y);
        const c = nearest(xs, x);

        if (confidence > grid[r][c].confidence) {
            grid[r][c] = { value, confidence };
        }
    }

    return grid;
}

const rowConfidence = (row) =>
    average(row.filter(hasNumber).map((cell) => cell.confidence));

// Monta a grade só pela posição dos números, quando a cartela não tem linhas
export function gridFromWords(words) {
    if (words.length < 3) {
        return null;
    }

    const heights = ascending(words.map((word) => word.height));
    const height = heights[heights.length >> 1];

    const xGroups = cluster(
        words.map((word) => word.x),
        height * 0.9,
    );

    const yGroups = cluster(
        words.map((word) => word.y),
        height * 0.7,
    );

    const minInColumn =
        yGroups.length <= 3 ? 1 : Math.max(2, yGroups.length * 0.4);

    const xs = centersOf(xGroups, minInColumn);
    const ys = centersOf(yGroups, Math.max(2, xGroups.length * 0.4));

    if (!xs.length || !ys.length) {
        return null;
    }

    const inside = words.filter(
        ({ x, y }) =>
            x >= xs[0] - height &&
            x <= xs.at(-1) + height &&
            y >= ys[0] - height * 0.6 &&
            y <= ys.at(-1) + height * 0.6,
    );

    const grid = placeWords(inside, xs, ys);
    const reliable = grid.filter((row) => rowConfidence(row) >= 55);
    const kept = reliable.length ? reliable : grid;

    if (kept.length > MAX_SIDE || xs.length > MAX_SIDE) {
        return null;
    }

    return kept.map((row) =>
        row.map((cell) => (hasNumber(cell) ? cell : EMPTY)),
    );
}
