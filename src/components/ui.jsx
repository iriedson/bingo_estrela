import React from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../lib/cx.js';
import { THEMES } from '../lib/options.js';
import { qrSVG } from '../lib/qr.js';

export const StarIcon = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
            d={
                'M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1' +
                'L2 9.2l7.1-.6z'
            }
        />
    </svg>
);

export function Sheet({ title, onClose, onBack, footer, children }) {
    const background = React.useRef(null);

    React.useEffect(() => {
        // Com uma janela sobre a outra, Esc fecha só a de cima
        const onKey = (e) => {
            const sheets = document.querySelectorAll('.sheetbg');

            if (
                e.key === 'Escape' &&
                background.current === sheets[sheets.length - 1]
            ) {
                (onBack || onClose)();
            }
        };

        document.addEventListener('keydown', onKey);

        return () => document.removeEventListener('keydown', onKey);
    }, [onClose, onBack]);

    return createPortal(
        <div
            ref={background}
            className="sheetbg"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="shc">
                <header className="shh">
                    {onBack && (
                        <button onClick={onBack} aria-label="Voltar">
                            ←
                        </button>
                    )}
                    <h2>{title}</h2>
                    <button onClick={onClose} aria-label="Fechar">
                        ✕
                    </button>
                </header>
                <div className="shb">{children}</div>
                {footer && <footer className="shf">{footer}</footer>}
            </div>
        </div>,
        document.body,
    );
}

export const DoneButton = ({ onClick }) => (
    <button className="pri" onClick={onClick}>
        Pronto
    </button>
);

// Botão que só age no segundo toque
export function ConfirmButton({ label, confirm = 'Confirmar?', onConfirm }) {
    const [armed, setArmed] = React.useState(false);

    React.useEffect(() => {
        if (!armed) {
            return undefined;
        }

        const timer = setTimeout(() => setArmed(false), 3000);

        return () => clearTimeout(timer);
    }, [armed]);

    const onClick = () => {
        setArmed(!armed);

        if (armed) {
            onConfirm();
        }
    };

    return (
        <button className={cx(armed && 'yel')} onClick={onClick}>
            {armed ? confirm : label}
        </button>
    );
}

export const Soon = () => <em className="soon">Em breve</em>;

export function Tile({ icon, label, value, sub, onClick, white, disabled }) {
    return (
        <button
            className={cx('tile', white && 'w')}
            onClick={onClick}
            disabled={disabled}
        >
            {icon}
            <div>
                <small>{label}</small>
                <strong>{value}</strong>
                {sub && <span className="s">{sub}</span>}
            </div>
            <span className="go" aria-hidden="true">
                ›
            </span>
        </button>
    );
}

export function OptionButton({ icon, title, sub, ...props }) {
    return (
        <button className="mopt" {...props}>
            {icon}
            <div>
                <b>{title}</b>
                <span>{sub}</span>
            </div>
        </button>
    );
}

export const TextIcon = ({ children, off }) => (
    <div className={cx('ic icn', off && 'off')}>{children}</div>
);

// Casas acesas no desenho de cada jeito de ganhar, na grade 5×5
const MODE_CELLS = {
    cheia: Array.from({ length: 25 }, (_, i) => i),
    linha: [5, 6, 7, 8, 9],
    coluna: [1, 6, 11, 16, 21],
    lc: [5, 6, 7, 8, 9, 3, 13, 18, 23],
    todas: [0, 6, 12, 18, 24],
};

export function ModeIcon({ mode, className = 'ic' }) {
    const cellClass = (i) =>
        i === 12 ? 'c' : cx(MODE_CELLS[mode].includes(i) && 'on');

    return (
        <div className={cx('mg', className)} aria-hidden="true">
            {MODE_CELLS.cheia.map((i) => (
                <i key={i} className={cellClass(i)} />
            ))}
        </div>
    );
}

export const Thumb = ({ theme }) => (
    <div
        className="ic thumb"
        style={{ '--c': THEMES[theme] }}
        aria-hidden="true"
    >
        {Array.from({ length: 9 }, (_, i) => (
            <i key={i} />
        ))}
    </div>
);

export const StarBall = ({ n, off, className = 'ic' }) => (
    <div className={cx(className, 'sbl', off && 'off')} aria-hidden="true">
        ★{n || ''}
    </div>
);

export function Swatches({ value, onChange, colors = THEMES, label = 'Cor' }) {
    return (
        <div className="sw" role="group" aria-label={label}>
            {Object.entries(colors).map(([name, color]) => (
                <button
                    key={name}
                    style={{ background: color }}
                    aria-label={`${label} ${name}`}
                    title={name}
                    aria-pressed={name === value}
                    onClick={() => onChange(name)}
                />
            ))}
        </div>
    );
}

// options é uma lista de [valor, texto]
export function Segmented({ options, value, onChange, disabled }) {
    return (
        <div
            className={cx('seg', options.length > 3 && 'many')}
            style={{ '--n': options.length }}
        >
            {options.map(([option, text]) => (
                <button
                    key={option}
                    aria-pressed={option === value}
                    disabled={disabled}
                    onClick={() => onChange(option)}
                >
                    {text}
                </button>
            ))}
        </div>
    );
}

// Campo com o nome em cima. as="div" serve para grupos de botões.
export function Field({ label, as: Tag = 'label', children }) {
    return (
        <Tag className="f">
            <span>{label}</span>
            {children}
        </Tag>
    );
}

export function QR({ text, className, ecc = 'M' }) {
    const svg = React.useMemo(() => qrSVG(text, ecc), [text, ecc]);

    return (
        <div
            className={className}
            dangerouslySetInnerHTML={{ __html: svg }}
            aria-label="QR Code da cartela"
            role="img"
        />
    );
}

export const Pill = ({ kind, children }) => (
    <span className={`pill ${kind}`}>{children}</span>
);
