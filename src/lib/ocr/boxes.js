// Caixas são { x0, y0, x1, y1 }, com x1 e y1 fora da caixa

const heightOf = (box) => box.y1 - box.y0;
const widthOf = (box) => box.x1 - box.x0;

export const expand = (box, margin, limits) => ({
    x0: Math.max(limits.x0, box.x0 - margin),
    y0: Math.max(limits.y0, box.y0 - margin),
    x1: Math.min(limits.x1, box.x1 + margin),
    y1: Math.min(limits.y1, box.y1 + margin),
});

function projection({ ink, width }, box, vertical) {
    const totals = new Array(vertical ? widthOf(box) : heightOf(box)).fill(0);

    for (let y = box.y0; y < box.y1; y++) {
        for (let x = box.x0; x < box.x1; x++) {
            totals[vertical ? x - box.x0 : y - box.y0] += ink[y * width + x];
        }
    }

    return totals;
}

export function inkRatio(bitmap, box) {
    const ink = projection(bitmap, box).reduce((a, b) => a + b, 0);

    return ink / Math.max(1, widthOf(box) * heightOf(box));
}

// Trechos com tinta, como [início, fim]
function inkRuns(totals, maxGap) {
    const runs = [];

    totals.forEach((total, i) => {
        if (!total) {
            return;
        }

        const run = runs.at(-1);

        if (run && i - run[1] - 1 <= maxGap) {
            run[1] = i;
        } else {
            runs.push([i, i]);
        }
    });

    return runs;
}

function centralRun(totals, maxGap) {
    const center = totals.length / 2;

    const distance = ([start, end]) =>
        Math.max(0, start - center, center - end);

    const size = ([start, end]) => end - start;

    return inkRuns(totals, maxGap).sort(
        (a, b) => distance(a) - distance(b) || size(b) - size(a),
    )[0];
}

// O número no meio da casa, sem restos de borda e de cabeçalho nas pontas
export function numberBox(bitmap, cell) {
    const rows = centralRun(projection(bitmap, cell), 1);

    if (!rows) {
        return null;
    }

    const band = {
        ...cell,
        y0: cell.y0 + rows[0],
        y1: cell.y0 + rows[1] + 1,
    };

    const gap = Math.max(2, Math.round(widthOf(cell) * 0.18));
    const cols = centralRun(projection(bitmap, band, true), gap);

    return expand(
        { ...band, x0: cell.x0 + cols[0], x1: cell.x0 + cols[1] + 1 },
        3,
        cell,
    );
}

// Uma caixa para cada mancha de tinta ligada
function connectedBoxes({ ink, width, height }) {
    const seen = new Uint8Array(width * height);
    const boxes = [];
    const stack = [];

    const visit = (x, y) => {
        const i = y * width + x;

        if (x >= 0 && y >= 0 && x < width && y < height && ink[i] && !seen[i]) {
            seen[i] = 1;
            stack.push([x, y]);
        }
    };

    for (let i = 0; i < ink.length; i++) {
        if (!ink[i] || seen[i]) {
            continue;
        }

        const box = { x0: width, y0: height, x1: 0, y1: 0, area: 0 };

        visit(i % width, Math.floor(i / width));

        while (stack.length) {
            const [x, y] = stack.pop();

            box.x0 = Math.min(box.x0, x);
            box.y0 = Math.min(box.y0, y);
            box.x1 = Math.max(box.x1, x + 1);
            box.y1 = Math.max(box.y1, y + 1);
            box.area++;

            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    visit(x + dx, y + dy);
                }
            }
        }

        boxes.push(box);
    }

    return boxes;
}

function looksLikeDigit(box, { width, height }) {
    const w = widthOf(box);
    const h = heightOf(box);

    return (
        h >= 10 &&
        h < height * 0.2 &&
        w < width * 0.2 &&
        w < h * 1.6 &&
        box.area > h * 1.2
    );
}

function sameNumber(a, b, digitHeight) {
    const overlap = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
    const gap = b.x0 - a.x1;

    return (
        overlap > Math.min(heightOf(a), heightOf(b)) * 0.5 &&
        gap <= digitHeight * 0.45 &&
        gap > digitHeight * -0.3
    );
}

// Junta os dígitos vizinhos em números
export function findNumberBoxes(bitmap) {
    const candidates = connectedBoxes(bitmap).filter((box) =>
        looksLikeDigit(box, bitmap),
    );

    if (!candidates.length) {
        return [];
    }

    const heights = candidates.map(heightOf).sort((a, b) => a - b);
    const median = heights[heights.length >> 1];
    let digits = candidates
        .filter((box) => {
            const h = heightOf(box);

            return h > median * 0.6 && h < median * 1.6;
        })
        .sort((a, b) => a.x0 - b.x0);
    const numbers = [];

    while (digits.length) {
        const [number, ...others] = digits;
        let count = 1;

        digits = others.filter((digit) => {
            if (!sameNumber(number, digit, median)) {
                return true;
            }

            number.x1 = Math.max(number.x1, digit.x1);
            number.y0 = Math.min(number.y0, digit.y0);
            number.y1 = Math.max(number.y1, digit.y1);
            count++;

            return false;
        });

        if (count <= 2) {
            numbers.push(number);
        }
    }

    return numbers;
}
