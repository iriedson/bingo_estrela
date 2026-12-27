const MAX_GAP = 4;

function longestRun(length, hasInk) {
    let best = 0;
    let run = 0;
    let gap = 0;

    for (let i = 0; i < length; i++) {
        if (hasInk(i)) {
            run += gap + 1;
            gap = 0;
            best = Math.max(best, run);
        } else if (run && ++gap > MAX_GAP) {
            run = 0;
            gap = 0;
        }
    }

    return best;
}

const average = (list) => list.reduce((a, b) => a + b, 0) / list.length;

// Um traço grosso ocupa várias posições seguidas, que viram uma só
function mergeNeighbors(positions) {
    const groups = [];

    for (const p of positions) {
        const group = groups.at(-1);

        if (group && p - group.at(-1) <= 3) {
            group.push(p);
        } else {
            groups.push([p]);
        }
    }

    return groups.map(average);
}

function chainFrom(lines, first, second) {
    const step = second - first;
    const chain = [first, second];

    for (;;) {
        const last = chain.at(-1);
        const distance = (line) => Math.abs(line - (last + step));

        const next = lines
            .filter((line) => line > last)
            .sort((a, b) => distance(a) - distance(b))[0];

        if (next === undefined || distance(next) > step * 0.18) {
            return chain;
        }

        chain.push(next);
    }
}

// A grade é a maior sequência de linhas com espaçamento regular. Isso ignora
// bordas da foto, títulos e riscos.
function regularLines(lines) {
    let best = [];

    lines.forEach((first, i) => {
        for (const second of lines.slice(i + 1)) {
            const step = second - first;

            if (step < 12) {
                continue;
            }

            const chain = chainFrom(lines, first, second);
            const longer = chain.length > best.length;

            const wider =
                chain.length === best.length && step > best[1] - best[0];

            if (longer || wider) {
                best = chain;
            }
        }
    });

    return best.length >= 3 ? best : lines;
}

function findLines(count, length, hasInk) {
    const positions = [];

    for (let i = 0; i < count; i++) {
        if (longestRun(length, (j) => hasInk(i, j)) > length * 0.45) {
            positions.push(i);
        }
    }

    return regularLines(mergeNeighbors(positions));
}

export function findGrid({ ink, width, height }) {
    return {
        rows: findLines(height, width, (y, x) => ink[y * width + x]),
        cols: findLines(width, height, (x, y) => ink[y * width + x]),
    };
}
