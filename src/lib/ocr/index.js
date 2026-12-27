import { isNum } from '../cards.js';
import { loadBitmap, newCanvas } from '../image.js';
import { binarize, straighten } from './bitmap.js';
import { expand, findNumberBoxes, inkRatio, numberBox } from './boxes.js';
import {
    EMPTY,
    UNREAD,
    dropHeader,
    gridFromWords,
    toDraft,
    trimGrid,
} from './grid.js';
import { findGrid } from './lines.js';
import { createReader } from './reader.js';

const MAX_PHOTO = 1400;
const MIN_CONFIDENCE = 40;

async function cropPhoto(file, crop) {
    const photo = await loadBitmap(file);
    const width = crop.w * photo.width;
    const height = crop.h * photo.height;
    const scale = Math.min(1, MAX_PHOTO / Math.max(width, height));
    const ctx = newCanvas(width * scale, height * scale);

    ctx.drawImage(
        photo,
        crop.x * photo.width,
        crop.y * photo.height,
        width,
        height,
        0,
        0,
        ctx.canvas.width,
        ctx.canvas.height,
    );

    return ctx;
}

// A casa sem as bordas da grade
function innerCell(lines, r, c) {
    const x0 = Math.round(lines.cols[c]);
    const x1 = Math.round(lines.cols[c + 1]);
    const y0 = Math.round(lines.rows[r]);
    const y1 = Math.round(lines.rows[r + 1]);
    const dx = Math.round((x1 - x0) * 0.12);
    const dy = Math.round((y1 - y0) * 0.12);

    return { x0: x0 + dx, x1: x1 - dx, y0: y0 + dy, y1: y1 - dy };
}

// Um traço que ocupa a casa de ponta a ponta é borda, não número
const isBorder = (box, cell) =>
    box.y1 - box.y0 > (cell.y1 - cell.y0) * 0.86 ||
    box.x1 - box.x0 > (cell.x1 - cell.x0) * 0.92;

async function readCell(bitmap, cell, read) {
    const ratio = inkRatio(bitmap, cell);

    if (ratio < 0.012) {
        return EMPTY;
    }

    const box = numberBox(bitmap, cell);

    if (isBorder(box, cell)) {
        return EMPTY;
    }

    return (await read(bitmap, box)) || (ratio > 0.06 ? UNREAD : EMPTY);
}

async function readGrid(bitmap, lines, read, onStep) {
    const rows = lines.rows.length - 1;
    const cols = lines.cols.length - 1;
    const grid = [];

    for (let r = 0; r < rows; r++) {
        grid.push([]);

        for (let c = 0; c < cols; c++) {
            onStep((r * cols + c) / (rows * cols));
            grid[r].push(await readCell(bitmap, innerCell(lines, r, c), read));
        }
    }

    return dropHeader(trimGrid(grid));
}

async function readLoose(bitmap, read, onStep) {
    const boxes = findNumberBoxes(bitmap);
    const limits = { x0: 0, y0: 0, x1: bitmap.width, y1: bitmap.height };
    const words = [];

    for (const [i, box] of boxes.entries()) {
        onStep(i / boxes.length);

        const result = await read(bitmap, expand(box, 3, limits));

        if (result?.confidence >= MIN_CONFIDENCE) {
            words.push({
                ...result,
                x: (box.x0 + box.x1) / 2,
                y: (box.y0 + box.y1) / 2,
                height: box.y1 - box.y0,
            });
        }
    }

    return gridFromWords(words);
}

const countNumbers = (draft) => draft.cells.flat().filter(isNum).length;

const isGrid = ({ rows, cols }) =>
    [rows, cols].every((lines) => lines.length >= 3 && lines.length <= 11);

// Lê a cartela no próprio aparelho: endireita a foto, encontra a grade e lê
// casa por casa. Sem grade desenhada, usa a posição dos números. Devolve null
// quando não encontra uma cartela.
export async function readPhoto(file, crop, onProgress) {
    const onStep = (done) =>
        onProgress(`Lendo os números… ${Math.round(done * 100)}%`);

    onProgress('Endireitando a foto…');

    const bitmap = binarize(straighten(await cropPhoto(file, crop)));
    const lines = findGrid(bitmap);

    onProgress('Preparando o leitor…');

    const read = await createReader();

    if (isGrid(lines)) {
        const draft = toDraft(await readGrid(bitmap, lines, read, onStep));

        if (countNumbers(draft) >= 5) {
            return draft;
        }
    }

    onProgress('Procurando os números…');

    const grid = await readLoose(bitmap, read, onStep);

    return grid && toDraft(grid);
}
