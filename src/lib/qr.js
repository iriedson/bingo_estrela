import qrcode from 'qrcode-generator';
import jsQR from 'jsqr';
import { codeOf, parseCode } from './codes.js';
import { loadBitmap, newCanvas } from './image.js';

const PREFIX = '#jogar=';
const PHOTO_SIZES = [1400, 900, 2000, 600];

qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

// O QR Code é um link do site, com o código do jogo, o número da cartela e o
// título. Assim, a câmera do celular já abre a cartela.
export function inviteLink(game, no = '') {
    const [site] = location.href.split('#');
    const title = encodeURIComponent(game.title);

    return `${site}${PREFIX}${codeOf(game)}/${no}/${title}`;
}

function decodeTitle(title) {
    try {
        return decodeURIComponent(title).slice(0, 40);
    } catch {
        return '';
    }
}

export function parseInvite(text) {
    const start = text.indexOf(PREFIX);

    if (start < 0) {
        return null;
    }

    const hash = text.slice(start);
    const [code, no = '', title = ''] = hash.slice(PREFIX.length).split('/');
    const game = parseCode(code);

    if (!game) {
        return null;
    }

    const valid = /^\d{1,3}$/.test(no) && +no <= game.count;

    return {
        game,
        code,
        hash,
        no: valid ? +no : 0,
        title: decodeTitle(title),
    };
}

export function qrSVG(text, ecc) {
    const margin = 2;
    const qr = qrcode(0, ecc);

    qr.addData(text, 'Byte');
    qr.make();

    const count = qr.getModuleCount();
    const size = count + margin * 2;
    let path = '';

    for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
            if (qr.isDark(r, c)) {
                path += `M${c + margin} ${r + margin}h1v1h-1z`;
            }
        }
    }

    return [
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"`,
        ' shape-rendering="crispEdges">',
        '<rect width="100%" height="100%" fill="#fff"/>',
        `<path d="${path}" fill="#1b1414"/></svg>`,
    ].join('');
}

function decode(ctx, inversionAttempts) {
    const { width, height } = ctx.canvas;
    const { data } = ctx.getImageData(0, 0, width, height);

    return jsQR(data, width, height, { inversionAttempts })?.data || null;
}

export const decodeFrame = (ctx) => decode(ctx, 'dontInvert');

// O leitor falha em alguns tamanhos de foto, então tenta mais de um
export async function decodePhoto(file) {
    const photo = await loadBitmap(file);

    for (const max of PHOTO_SIZES) {
        const scale = Math.min(1, max / Math.max(photo.width, photo.height));
        const ctx = newCanvas(photo.width * scale, photo.height * scale);

        ctx.drawImage(photo, 0, 0, ctx.canvas.width, ctx.canvas.height);

        const text = decode(ctx, 'attemptBoth');

        if (text) {
            return text;
        }
    }

    return null;
}
