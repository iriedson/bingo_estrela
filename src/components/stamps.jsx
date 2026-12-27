import { MARKERS, SHAPES } from '../lib/options.js';
import { ART } from './stampart.jsx';
import { Swatches } from './ui.jsx';
import { cx } from '../lib/cx.js';

export const Stamp = ({ shape }) => (
    <svg
        className="stamp"
        viewBox="0 0 48 48"
        fill="currentColor"
        aria-hidden="true"
    >
        {ART[shape].art}
    </svg>
);

export function Stamped({ shape, color, children }) {
    const { dy, dark } = ART[shape];
    const style = dy ? { transform: `translateY(${dy}%)` } : undefined;

    return (
        <>
            <span className="stp" style={{ color }}>
                <Stamp shape={shape} />
            </span>
            <span className={cx('num', dark && 'dk')} style={style}>
                {children}
            </span>
        </>
    );
}

const CHOICES = Object.entries({ mix: 'Sortido', ...SHAPES });

export function StampPicker({ shape, color, onShape, onColor }) {
    return (
        <div className="stamps">
            <div className="spick" role="group" aria-label="Carimbo">
                {CHOICES.map(([key, name]) => (
                    <button
                        key={key}
                        aria-label={`Carimbo ${name}`}
                        title={name}
                        aria-pressed={key === shape}
                        style={{ color: MARKERS[color] }}
                        onClick={() => onShape(key)}
                    >
                        <Stamp shape={key} />
                    </button>
                ))}
            </div>
            {shape !== 'mix' && (
                <Swatches
                    colors={MARKERS}
                    value={color}
                    label="Cor do carimbo"
                    onChange={onColor}
                />
            )}
        </div>
    );
}
