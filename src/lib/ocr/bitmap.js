import { newCanvas } from '../image.js';

// Imagem em preto e branco: ink tem 1 onde há tinta e 0 no papel

function grayscale(ctx) {
    const { width, height } = ctx.canvas;
    const { data } = ctx.getImageData(0, 0, width, height);
    const gray = new Uint8Array(width * height);

    for (let i = 0, j = 0; i < gray.length; i++, j += 4) {
        gray[i] =
            (data[j] * 299 + data[j + 1] * 587 + data[j + 2] * 114) / 1000;
    }

    return gray;
}

// sums[y][x] guarda a soma de tudo acima e à esquerda do ponto
function integralImage(gray, width, height) {
    const stride = width + 1;
    const sums = new Uint32Array(stride * (height + 1));

    for (let y = 0; y < height; y++) {
        let row = 0;

        for (let x = 0; x < width; x++) {
            row += gray[y * width + x];
            sums[(y + 1) * stride + x + 1] = sums[y * stride + x + 1] + row;
        }
    }

    return (x0, y0, x1, y1) =>
        sums[y1 * stride + x1] -
        sums[y0 * stride + x1] -
        sums[y1 * stride + x0] +
        sums[y0 * stride + x0];
}

// Limiar adaptativo de Bradley: compara cada ponto com a média em volta, para
// a sombra da foto não virar tinta
export function binarize(ctx) {
    const { width, height } = ctx.canvas;
    const gray = grayscale(ctx);
    const sum = integralImage(gray, width, height);
    const window = Math.max(15, Math.round(Math.max(width, height) / 14) | 1);
    const half = window >> 1;
    const ink = new Uint8Array(width * height);

    for (let y = 0; y < height; y++) {
        const y0 = Math.max(0, y - half);
        const y1 = Math.min(height, y + half + 1);

        for (let x = 0; x < width; x++) {
            const x0 = Math.max(0, x - half);
            const x1 = Math.min(width, x + half + 1);
            const area = (x1 - x0) * (y1 - y0);
            const i = y * width + x;

            ink[i] = gray[i] * area <= sum(x0, y0, x1, y1) * 0.85 ? 1 : 0;
        }
    }

    return { ink, width, height };
}

function rotate(ctx, degrees) {
    const { canvas } = ctx;
    const rotated = newCanvas(canvas.width, canvas.height);

    rotated.translate(canvas.width / 2, canvas.height / 2);
    rotated.rotate((degrees * Math.PI) / 180);
    rotated.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);

    return rotated;
}

function rowVariance({ ink, width, height }) {
    const rows = Array.from({ length: height }, (_, y) =>
        ink.subarray(y * width, (y + 1) * width).reduce((a, b) => a + b, 0),
    );

    const mean = rows.reduce((a, b) => a + b, 0) / height;

    return rows.reduce((total, row) => total + (row - mean) ** 2, 0);
}

// Com a grade reta, a tinta se concentra em poucas linhas da imagem. O melhor
// ângulo é o que dá a maior variação entre elas.
export function straighten(ctx) {
    const { canvas } = ctx;
    const scale = Math.min(1, 420 / Math.max(canvas.width, canvas.height));
    const small = newCanvas(canvas.width * scale, canvas.height * scale);

    small.drawImage(canvas, 0, 0, small.canvas.width, small.canvas.height);

    let best = 0;
    let bestVariance = -1;

    for (let degrees = -10; degrees <= 10; degrees += 0.5) {
        const variance = rowVariance(binarize(rotate(small, degrees)));

        if (variance > bestVariance) {
            bestVariance = variance;
            best = degrees;
        }
    }

    return best ? rotate(ctx, best) : ctx;
}
