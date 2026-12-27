import React from 'react';
import { isStar, missionOf, starsOf } from '../../lib/balls.js';
import { cardOf, colsToRows } from '../../lib/cards.js';
import { cardKey, starCode } from '../../lib/codes.js';
import { cx } from '../../lib/cx.js';
import { pad } from '../../lib/format.js';
import { afterGameChange, roster } from '../../lib/live/host.js';
import { app } from '../../lib/store.js';

// Código da última estrela que a cartela ganhou
export const starCodeOf = (game, no) =>
    starCode(cardKey(colsToRows(cardOf(game, no))), starsOf(game.awards, no));

// Missão da estrela que saiu, com setas para rever as anteriores
export function StarPanel({ slot, game, star, onPick }) {
    const stars = game.drawn.filter(isStar);

    if (!stars.length) {
        return <p className="small">Nenhuma estrela saiu ainda.</p>;
    }

    const i = stars.includes(star) ? stars.indexOf(star) : stars.length - 1;
    const current = stars[i];
    const mission = missionOf(game.stars, current);

    const showAnswer = () =>
        app.update((s) => {
            s[slot].shown[current] = true;
        });

    return (
        <>
            <div className="shead">
                <button
                    aria-label="Estrela anterior"
                    disabled={!i}
                    onClick={() => onPick(stars[i - 1])}
                >
                    ‹
                </button>
                <b>★ Bola estrela {-current}</b>
                <button
                    aria-label="Próxima estrela"
                    disabled={i === stars.length - 1}
                    onClick={() => onPick(stars[i + 1])}
                >
                    ›
                </button>
            </div>
            <q>{mission.q || 'Missão livre: invente um desafio na hora!'}</q>
            {mission.a && game.shown[current] && (
                <div className="ans">
                    Resposta: <b>{mission.a}</b>
                </div>
            )}
            {mission.a && !game.shown[current] && (
                <button onClick={showAnswer}>Mostrar resposta</button>
            )}
            {slot === 'game' && (
                <GiveStars key={current} game={game} star={current} />
            )}
        </>
    );
}

// Um toque no número da cartela dá a estrela e mostra o código
function GiveStars({ game, star }) {
    const [selected, setSelected] = React.useState(0);
    const winners = game.awards[star] || [];
    const shown = winners.includes(selected) ? selected : winners.at(-1);
    const names = Object.fromEntries(roster().map((p) => [p.card, p.name]));

    const setWinners = (list) => {
        app.update((s) => {
            s.game.awards[star] = list;
        });
        afterGameChange();
    };

    const give = (no) => {
        if (!winners.includes(no)) {
            setWinners([...winners, no]);
        }

        setSelected(no);
    };

    const takeBack = () => {
        setWinners(winners.filter((no) => no !== shown));
        setSelected(0);
    };

    return (
        <>
            <div className="gnums">
                {Array.from({ length: game.count }, (_, i) => i + 1).map(
                    (no) => (
                        <button
                            key={no}
                            className={cx(
                                winners.includes(no) && 'got',
                                no === shown && 'sel',
                            )}
                            aria-pressed={winners.includes(no)}
                            aria-label={`Cartela ${no}`}
                            onClick={() => give(no)}
                        >
                            {pad(no, game.count)}
                            {names[no] && <small>{names[no]}</small>}
                        </button>
                    ),
                )}
            </div>
            <div className={cx('gcode', !shown && 'none')} role="status">
                {shown ? (
                    <>
                        <div>
                            <small>
                                Código da cartela {pad(shown, game.count)}
                            </small>
                            <b>{starCodeOf(game, shown)}</b>
                        </div>
                        <button onClick={takeBack}>Tirar estrela</button>
                    </>
                ) : (
                    'Quem cumpriu? Toque no número da cartela.'
                )}
            </div>
        </>
    );
}
