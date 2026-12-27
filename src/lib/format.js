export const two = (n) => String(n).padStart(2, '0');

export const hhmm = (time) => {
    const date = new Date(time);

    return `${two(date.getHours())}:${two(date.getMinutes())}`;
};

// Número da cartela com zeros à esquerda, conforme a quantidade de cartelas
export const pad = (no, count) =>
    String(no).padStart(Math.max(2, String(count).length), '0');

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
