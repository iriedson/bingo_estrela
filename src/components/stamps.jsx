import { cx } from '../lib/cx.js';
import {
    ANIMALS,
    EMOJIS,
    INKS,
    MARKERS,
    PIECES,
    isColored,
} from '../lib/options.js';
import { ART } from './stampart.jsx';
import { DoneButton, Field, Sheet, Swatches } from './ui.jsx';

export const Stamp = ({ shape }) => (
    <svg
        className={cx('stamp', (shape in INKS || shape in ANIMALS) && 'ink')}
        viewBox="0 0 48 48"
        fill="currentColor"
        aria-hidden="true"
    >
        {ART[shape]}
    </svg>
);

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

const GROUPS = [
    ['Carimbos', Object.entries(INKS)],
    ['Carimbos de animais', Object.entries(ANIMALS)],
    ['Feijão, milho e ficha', Object.entries(PIECES)],
    ['Emojis', [...emojiNames, ['mix', 'Sortido']]],
];

export function StampSheet({ shape, color, onShape, onColor, onClose }) {
    return (
        <Sheet
            title="Carimbo"
            onClose={onClose}
            footer={<DoneButton onClick={onClose} />}
        >
            {GROUPS.map(([label, stamps]) => (
                <Field as="div" key={label} label={label}>
                    <div className="spick" role="group" aria-label={label}>
                        {stamps.map(([key, name]) => (
                            <button
                                key={key}
                                aria-label={name}
                                title={name}
                                aria-pressed={key === shape}
                                style={{ color: MARKERS[color] }}
                                onClick={() => onShape(key)}
                            >
                                <Stamp shape={key} />
                            </button>
                        ))}
                    </div>
                    {label === 'Emojis' && shape === 'mix' && (
                        <p className="small">
                            Sortido: cada número ganha um emoji diferente.
                        </p>
                    )}
                </Field>
            ))}
            {isColored(shape) && (
                <Field as="div" label="Cor do carimbo">
                    <Swatches
                        colors={MARKERS}
                        value={color}
                        label="Cor do carimbo"
                        onChange={onColor}
                    />
                </Field>
            )}
        </Sheet>
    );
}
