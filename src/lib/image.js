export async function loadBitmap(file) {
    try {
        return await createImageBitmap(file, {
            imageOrientation: 'from-image',
        });
    } catch {
        const image = new Image();

        image.src = URL.createObjectURL(file);
        await image.decode();

        return image;
    }
}

// Contexto 2D de um canvas novo, com fundo branco
export function newCanvas(width, height) {
    const canvas = document.createElement('canvas');

    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));

    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    return ctx;
}
