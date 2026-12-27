import { newCanvas } from '../image.js';
import { loadScript } from '../script.js';

const TESSERACT_URL =
    'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';

const DIGIT_HEIGHT = 64;
const MARGIN = 18;
const SINGLE_WORD = '8';

let worker = null;

async function createWorker() {
    if (!window.Tesseract) {
        await loadScript(TESSERACT_URL);
    }

    const created = await window.Tesseract.createWorker('eng');

    await created.setParameters({
        tessedit_char_whitelist: '0123456789',
        tessedit_pageseg_mode: SINGLE_WORD,
    });

    return created;
}

function getWorker() {
    worker ??= createWorker().catch((error) => {
        worker = null;

        throw error;
    });

    return worker;
}

// Recorta o número e deixa todos na mesma altura, com margem branca
function cropNumber({ ink, width }, { x0, y0, x1, y1 }) {
    const w = x1 - x0;
    const h = y1 - y0;
    const crop = newCanvas(w, h);
    const pixels = crop.createImageData(w, h);

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const color = ink[(y0 + y) * width + x0 + x] ? 0 : 255;

            pixels.data.set([color, color, color, 255], (y * w + x) * 4);
        }
    }

    crop.putImageData(pixels, 0, 0);

    const scaled = Math.max(8, Math.round((w * DIGIT_HEIGHT) / h));
    const output = newCanvas(scaled + MARGIN * 2, DIGIT_HEIGHT + MARGIN * 2);

    output.drawImage(crop.canvas, MARGIN, MARGIN, scaled, DIGIT_HEIGHT);

    return output.canvas;
}

export async function createReader() {
    const tesseract = await getWorker();

    // Número de 1 a 99 e a confiança da leitura, ou null
    return async (bitmap, box) => {
        const { data } = await tesseract.recognize(cropNumber(bitmap, box));
        const digits = data.text.replace(/\D/g, '');

        return digits.length <= 2 && +digits >= 1
            ? { value: +digits, confidence: data.confidence }
            : null;
    };
}
