import React from 'react';
import { cx } from '../lib/cx.js';
import { BINGO, MARKERS, MODES } from '../lib/options.js';
import { StarIcon } from './ui.jsx';
import { Stamped } from './stamps.jsx';

const SPOKEN = { sp: ', estrela', m: ', marcado' };

const lookClass = ({ paper, cell, font }) =>
    `pp-${paper} ce-${cell} fo-${font}`;

function Cell({ value, letter, state, stamp, onTap }) {
    const [kind] = state.split(' ');

    const body = stamp ? (
        <Stamped shape={stamp[0]} color={MARKERS[stamp[1]]}>
            {value}
        </Stamped>
    ) : (
        value
    );

    const className = cx('n', state, stamp && 'has');

    if (!onTap) {
        return <div className={className}>{body}</div>;
    }

    return (
        <button
            className={className}
            aria-pressed={!!kind}
            aria-label={`${letter}${value}${SPOKEN[kind] || ''}`}
            onClick={() => onTap(value)}
        >
            {body}
        </button>
    );
}

// cells são as linhas da cartela: número, 'F' na casa livre ou null na vazia.
// stateOf devolve a classe de cada número: m (marcado), sp (estrela), x (saiu e
// não foi marcado) ou w (marcado sem sair).
export function BingoCard({
    cells,
    title,
    sub,
    color,
    free,
    stateOf = () => '',
    stampOf,
    onTap,
    rule,
    foot,
    look,
}) {
    const five = cells[0].length === 5;
    const side = !!look?.side;
    const rows = side ? cells[0].map((_, c) => cells.map((r) => r[c])) : cells;
    const cols = rows[0].length + (side && five ? 1 : 0);
    const letterOf = (r, c) => (five ? BINGO[side ? r : c] : '');

    const stampFor = (value, state) => {
        if (state.startsWith('sp')) {
            return ['estrela'];
        }

        return stampOf && state.startsWith('m') ? stampOf(value) : null;
    };

    const renderCell = (value, r, c) => {
        if (value === null) {
            return <div key={c} className="n e" aria-hidden="true" />;
        }

        if (value === 'F') {
            return (
                <div key={c} className={cx('fr', !free && 'solo')}>
                    <StarIcon />
                    {free}
                </div>
            );
        }

        const state = stateOf(value);

        return (
            <Cell
                key={c}
                value={value}
                letter={five ? `${letterOf(r, c)} ` : ''}
                state={state}
                stamp={stampFor(value, state)}
                onTap={onTap}
            />
        );
    };

    return (
        <article
            className={cx(
                'card',
                look && lookClass(look),
                rows.length > cols + 2 && 'tall',
            )}
            style={{
                '--c': color,
                '--cols': cols,
                '--fs': ((8.4 * 5) / Math.max(5, cols)).toFixed(2),
            }}
        >
            <header className="ct">
                <b>{title}</b>
                <span>{sub}</span>
            </header>
            <div className="g">
                {five &&
                    !side &&
                    BINGO.map((l) => <Letter key={l}>{l}</Letter>)}
                {rows.map((row, r) => (
                    <React.Fragment key={r}>
                        {five && side && <Letter>{BINGO[r]}</Letter>}
                        {row.map((value, c) => renderCell(value, r, c))}
                    </React.Fragment>
                ))}
            </div>
            {rule}
            {foot && <footer className="cf">{foot}</footer>}
        </article>
    );
}

const Letter = ({ children }) => <div className="L">{children}</div>;

export const RuleLine = ({ mode, stars }) => (
    <div className="rl">
        Vence quem completar <i>{MODES[mode][1]}</i>.
        {stars > 0 && (
            <>
                <br />★ Bola estrela: cumpra a missão e marque um número à
                escolha.
            </>
        )}
    </div>
);
