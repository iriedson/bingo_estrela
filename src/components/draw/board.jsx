import React from 'react';
import { isStar, numbersOf } from '../../lib/balls.js';
import { callsOf } from '../../lib/calls.js';
import { letterOf } from '../../lib/cards.js';
import { cx } from '../../lib/cx.js';
import { BINGO } from '../../lib/options.js';
import { app } from '../../lib/store.js';
import { StarIcon } from '../ui.jsx';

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

export function Board({ game, nstar, onToggle, huge }) {
    const { drawn, total } = game;
    const perRow = total / 5;
    const last = drawn.at(-1);

    const renderBall = (ball) => {
        const isDrawn = drawn.includes(ball);

        return (
            <button
                key={ball}
                className={cx(
                    isStar(ball) && 's',
                    isDrawn && (ball === last ? 'new' : 'on'),
                )}
                aria-pressed={isDrawn}
                aria-label={isStar(ball) ? `Bola estrela ${-ball}` : undefined}
                onClick={() => onToggle?.(ball)}
                tabIndex={onToggle ? 0 : -1}
            >
                {Math.abs(ball)}
            </button>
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

// O espaço do bordão existe até com as dicas desligadas, para nada mudar de
// lugar durante o sorteio
export function CallTip({ game }) {
    const ball = game.drawn.at(-1);
    const calls = game.tips ? callsOf(ball, game.total) : [];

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

export function TipsButton({ slot, game }) {
    const toggleTips = () =>
        app.update((s) => {
            s[slot].tips = !s[slot].tips;
        });

    return (
        <button
            aria-pressed={game.tips}
            className={cx(game.tips && 'yel')}
            onClick={toggleTips}
        >
            Dicas
        </button>
    );
}
