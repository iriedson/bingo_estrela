import { cx } from '../lib/cx.js';
import {
    ANIMALS,
    EMOJIS,
    INKS,
    MARKERS,
    PIECES,
    MIXED_COLOR,
    MIXES,
} from '../lib/options.js';
import { ART } from './stampart.jsx';
import { DoneButton, Field, Sheet, Swatches } from './ui.jsx';

export const Stamp = ({ shape, color }) => (
    <svg
        className={cx('stamp', (shape in INKS || shape in ANIMALS) && 'ink')}
        style={{ color }}
        viewBox="0 0 48 48"
        fill="currentColor"
        aria-hidden="true"
    >
        {ART[shape]}
    </svg>
);

const colorAt = (color, i) =>
    color === MIXED_COLOR
        ? Object.values(MARKERS)[i % Object.keys(MARKERS).length]
        : MARKERS[color];

const MIX_SAMPLES = {
    mixTudo: ['tintaGato', 'feijao', 'feliz', 'bingo'],
    mixTinta: ['bingo', 'cor', 'x', 'bola'],
    mixAnimais: ['tintaGato', 'tintaPeixe', 'tintaCoruja', 'tintaUrso'],
    mixGraos: Object.keys(PIECES),
    mix: ['feliz', 'gato', 'trevo', 'foguinho'],
};

// Desenho da opção escolhida. O sortido mostra quatro exemplos.
export function StampChoice({ shape, color, index = 0 }) {
    if (!(shape in MIXES)) {
        return <Stamp shape={shape} color={colorAt(color, index)} />;
    }

    return (
        <span className="stampmix">
            {MIX_SAMPLES[shape].map((sample, i) => (
                <Stamp key={sample} shape={sample} color={colorAt(color, i)} />
            ))}
        </span>
    );
}

// Cada número tem a sua inclinação, como em marcas feitas à mão
const tilt = (value) => ((value * 37) % 31) - 15;

function numberClass(shape) {
    if (shape === 'ficha') {
        return 'num';
    }

    return shape in INKS || shape === 'estrela' ? 'num dk' : 'num mini';
}

export function Stamped({ shape, color, value }) {
    const number = numberClass(shape);
    const straight = shape in EMOJIS || shape === 'estrela';

    return (
        <>
            <span
                className={cx('stp', number === 'num mini' && 'low')}
                style={{ color, rotate: straight ? '' : `${tilt(value)}deg` }}
            >
                <Stamp shape={shape} />
            </span>
            <span className={number}>{value}</span>
        </>
    );
}

const emojiNames = Object.entries(EMOJIS).map(([key, [, name]]) => [key, name]);
const mixNames = Object.entries(MIXES).map(([key, [name]]) => [key, name]);

const GROUPS = [
    ['Carimbos', Object.entries(INKS)],
    ['Carimbos de animais', Object.entries(ANIMALS)],
    ['Feijão, milho e ficha', Object.entries(PIECES)],
    ['Emojis', emojiNames],
];

const INK_COLORS = {
    ...MARKERS,
    [MIXED_COLOR]: `conic-gradient(${[
        ...Object.values(MARKERS),
        Object.values(MARKERS)[0],
    ].join(', ')})`,
};

export function StampSheet({ shape, color, onShape, onColor, onClose }) {
    const choice = ([key, name], i, label) => (
        <button
            key={key}
            aria-label={label}
            title={label}
            aria-pressed={key === shape}
            onClick={() => onShape(key)}
        >
            <StampChoice shape={key} color={color} index={i} />
            {key in MIXES && <span>{name}</span>}
        </button>
    );

    return (
        <Sheet
            title="Carimbo"
            onClose={onClose}
            footer={<DoneButton onClick={onClose} />}
        >
            <Field as="div" label="Cor da tinta">
                <Swatches
                    colors={INK_COLORS}
                    value={color}
                    label="Cor da tinta"
                    onChange={onColor}
                />
            </Field>
            <Field as="div" label="Sortido: um desenho diferente a cada número">
                <div className="spick mixes" role="group" aria-label="Sortido">
                    {mixNames.map((mix, i) =>
                        choice(mix, i, `Sortido: ${mix[1]}`),
                    )}
                </div>
            </Field>
            {GROUPS.map(([label, stamps]) => (
                <Field as="div" key={label} label={label}>
                    <div className="spick" role="group" aria-label={label}>
                        {stamps.map((stamp, i) => choice(stamp, i, stamp[1]))}
                    </div>
                </Field>
            ))}
        </Sheet>
    );
}
