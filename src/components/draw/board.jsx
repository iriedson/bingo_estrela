import React from 'react';
import { isStar, numbersOf } from '../../lib/balls.js';
import { callsOf } from '../../lib/calls.js';
import { letterOf } from '../../lib/cards.js';
import { cx } from '../../lib/cx.js';
import { BINGO } from '../../lib/options.js';
import { app } from '../../lib/store.js';
import { Tool } from '../tools.jsx';
import { DoneButton, Sheet, StarIcon } from '../ui.jsx';

export const ballName = (ball, total) =>
    isStar(ball) ? `★${-ball}` : `${letterOf(ball, total)}${ball}`;

export function drawnSummary(game, nstar) {
    const numbers = numbersOf(game.drawn).length;
    const summary = [`${numbers} de ${game.total} números`];

    if (nstar) {
        summary.push(`${game.drawn.length - numbers} de ${nstar} estrelas`);
    }

    return summary;
}

function ballParts(ball, total) {
    if (!ball) {
        return { label: 'Nenhuma bola', top: <b>—</b>, bottom: '?' };
    }

    if (isStar(ball)) {
        return {
            label: `Bola estrela ${-ball}`,
            top: <StarIcon />,
            bottom: `★${-ball}`,
        };
    }

    const letter = letterOf(ball, total);

    return { label: `${letter} ${ball}`, top: <b>{letter}</b>, bottom: ball };
}

export function BigBall({ ball, total }) {
    const { label, top, bottom } = ballParts(ball, total);

    return (
        <div
            key={ball}
            className={cx('big pop', isStar(ball) && 'st')}
            aria-live="polite"
            aria-label={label}
        >
            <div>
                {top}
                <span>{bottom}</span>
            </div>
        </div>
    );
}

const Ball = ({ ball, drawn, onToggle }) => {
    const Tag = onToggle ? 'button' : 'span';
    const isDrawn = drawn.includes(ball);

    return (
        <Tag
            className={cx(
                'bl',
                isStar(ball) && 's',
                isDrawn && (ball === drawn.at(-1) ? 'new' : 'on'),
            )}
            aria-pressed={onToggle && isDrawn}
            onClick={onToggle && (() => onToggle(ball))}
        >
            {Math.abs(ball)}
        </Tag>
    );
};

export function Board({ game, nstar = 0, onToggle }) {
    const { drawn, total } = game;
    const perRow = total / 5;
    // Em tela estreita, a letra com muitos números ocupa duas linhas
    const half = perRow > 10 ? Math.ceil(perRow / 2) : perRow;

    const linesFor = (columns) =>
        5 * Math.ceil(perRow / columns) + Math.ceil(nstar / columns);

    const groups = BINGO.map((letter, row) => [
        letter,
        Array.from({ length: perRow }, (_, i) => row * perRow + i + 1),
    ]);

    if (nstar) {
        groups.push(['★', Array.from({ length: nstar }, (_, i) => -(i + 1))]);
    }

    return (
        <div
            className="boardbox"
            style={{
                '--per': perRow,
                '--half': half,
                '--groups': groups.length,
                '--rows': linesFor(perRow),
                '--halfrows': linesFor(half),
            }}
        >
            <div className="board">
                {groups.map(([name, balls]) => (
                    <div key={name} className="group">
                        <b>{name}</b>
                        <div>
                            {balls.map((ball) => (
                                <Ball
                                    key={ball}
                                    ball={ball}
                                    drawn={drawn}
                                    onToggle={onToggle}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export const toggleTips = (slot) =>
    app.update((s) => {
        s[slot].tips = !s[slot].tips;
    });

const TIP_TIME = 5000;

// O bordão aparece por cima da página e some sozinho
export function CallToast({ game }) {
    const { drawn, tips, total } = game;
    const count = React.useRef(drawn.length);
    const [ball, setBall] = React.useState(null);

    React.useEffect(() => {
        const isNew = drawn.length > count.current;

        count.current = drawn.length;
        setBall(tips && isNew ? drawn.at(-1) : null);
    }, [drawn, tips]);

    React.useEffect(() => {
        const timer = setTimeout(() => setBall(null), TIP_TIME);

        return () => clearTimeout(timer);
    }, [ball]);

    const calls = callsOf(ball, total);

    return (
        <div className="calltoast" role="status">
            {calls.length > 0 && (
                <div key={ball} onClick={() => setBall(null)}>
                    <i>{ball}</i>
                    <p>
                        {calls.map((call) => (
                            <b key={call}>“{call}”</b>
                        ))}
                    </p>
                    <span style={{ animationDuration: `${TIP_TIME}ms` }} />
                </div>
            )}
        </div>
    );
}

export const TipsTool = ({ slot, game }) => (
    <Tool
        icon="dicas"
        label="Dicas"
        on={game.tips}
        aria-pressed={game.tips}
        onClick={() => toggleTips(slot)}
    />
);

export function HistorySheet({ game, onClose }) {
    return (
        <Sheet
            title="Histórico"
            onClose={onClose}
            footer={<DoneButton onClick={onClose} />}
        >
            {game.drawn.length ? (
                <ol className="hist">
                    {game.drawn.map((ball, i) => (
                        <li key={ball} className={cx(isStar(ball) && 's')}>
                            <small>{i + 1}º</small>
                            <b>{ballName(ball, game.total)}</b>
                        </li>
                    ))}
                </ol>
            ) : (
                <p>Nenhuma bola saiu ainda.</p>
            )}
        </Sheet>
    );
}

export const previousBalls = ({ drawn, total }) =>
    drawn
        .slice(-6, -1)
        .reverse()
        .map((ball) => ballName(ball, total))
        .join(', ');
