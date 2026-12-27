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

export function Board({ game, nstar = 0, onToggle, huge }) {
    const { drawn, total } = game;
    const perRow = total / 5;
    const last = drawn.at(-1);

    const renderBall = (ball) => {
        const isDrawn = drawn.includes(ball);

        const Tag = onToggle ? 'button' : 'span';

        return (
            <Tag
                key={ball}
                className={cx(
                    'bl',
                    isStar(ball) && 's',
                    isDrawn && (ball === last ? 'new' : 'on'),
                )}
                aria-pressed={onToggle && isDrawn}
                onClick={onToggle && (() => onToggle(ball))}
            >
                {Math.abs(ball)}
            </Tag>
        );
    };

    return (
        <div className="scroll">
            <div
                className={cx('board', huge && 'huge')}
                style={{
                    '--per': perRow,
                    '--rows': 5 + Math.ceil(nstar / perRow),
                }}
            >
                {BINGO.map((letter, row) => (
                    <React.Fragment key={letter}>
                        <div className="h">{letter}</div>
                        {Array.from({ length: perRow }, (_, i) =>
                            renderBall(row * perRow + i + 1),
                        )}
                    </React.Fragment>
                ))}
                {nstar > 0 && (
                    <div className="h" aria-label="Estrelas">
                        ★
                    </div>
                )}
                {Array.from({ length: nstar }, (_, i) => (
                    <React.Fragment key={i}>
                        {i > 0 && i % perRow === 0 && <div />}
                        {renderBall(-(i + 1))}
                    </React.Fragment>
                ))}
            </div>
        </div>
    );
}

export const toggleTips = (slot) =>
    app.update((s) => {
        s[slot].tips = !s[slot].tips;
    });

// Com as dicas ligadas, o espaço do bordão existe até sem bordão, para nada
// mudar de lugar durante o sorteio
export function CallTip({ game }) {
    if (!game.tips) {
        return null;
    }

    const ball = game.drawn.at(-1);
    const calls = callsOf(ball, game.total);

    return (
        <div className="tipslot">
            {calls.length > 0 && (
                <div className="tip" key={ball}>
                    {calls.map((call) => (
                        <b key={call}>“{call}”</b>
                    ))}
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
