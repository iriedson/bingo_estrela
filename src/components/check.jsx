import React from 'react';
import { numbersOf, starCount, starsOf } from '../lib/balls.js';
import { score } from '../lib/cards.js';
import { pad, plural } from '../lib/format.js';
import { afterGameChange, roster } from '../lib/live/host.js';
import { MODES } from '../lib/options.js';
import { app, ui, useUI } from '../lib/store.js';
import { starCodeOf } from './draw/stars.jsx';
import { PrintedCard } from './printed.jsx';
import { ScanSheet } from './scanner.jsx';

const NEAR_WINNING = 5;
const NEAR_WITH_WINNER = 3;

// Situação de todas as cartelas, da mais perto de ganhar à mais longe
export function useScores(game, cards) {
    const { drawn, awards, win } = game;
    const hasStars = starCount(game) > 0;

    return React.useMemo(() => {
        const numbers = new Set(numbersOf(drawn));

        return cards
            .map((cols, i) => {
                const stars = hasStars ? starsOf(awards, i + 1) : 0;

                return { no: i + 1, ...score(cols, numbers, stars, win) };
            })
            .sort((a, b) => a.need - b.need || a.no - b.no);
    }, [cards, drawn, awards, win, hasStars]);
}

// A cartela cheia não precisa dizer qual linha falta
const patternName = (result, mode) => mode !== 'cheia' && result.name;

const winDetails = (result, mode) =>
    [patternName(result, mode), result.used > 0 && `usando ${result.used} ★`]
        .filter(Boolean)
        .join(' · ');

const missingDetails = (result, mode) =>
    [
        `falta${result.need > 1 ? 'm' : ''} ${result.need}`,
        patternName(result, mode),
    ]
        .filter(Boolean)
        .join(' · ');

function Verdict({ result, mode, started }) {
    if (!started) {
        return <div className="verdict no">Nenhuma bola sorteada ainda.</div>;
    }

    if (result.need) {
        const { need } = result;
        const pattern = patternName(result, mode);

        return (
            <div className="verdict no">
                Falta{need > 1 ? 'm' : ''} {plural(need, 'número', 'números')}
                {pattern && ` · ${pattern}`}
            </div>
        );
    }

    return (
        <div className="verdict ok">
            BINGO! <small>{winDetails(result, mode)}</small>
        </div>
    );
}

function Ranking({ scores, game, onPick }) {
    const winners = scores.filter((result) => !result.need);

    const near = scores
        .filter((result) => result.need)
        .slice(0, winners.length ? NEAR_WITH_WINNER : NEAR_WINNING);

    return (
        <ul className="win">
            {winners.map((result) => (
                <li key={result.no} className="ok">
                    <button onClick={() => onPick(result.no)}>
                        <span>BINGO! Cartela {pad(result.no, game.count)}</span>
                        <span>{winDetails(result, game.win)}</span>
                    </button>
                </li>
            ))}
            {near.map((result) => (
                <li key={result.no}>
                    <button onClick={() => onPick(result.no)}>
                        <span>Cartela {pad(result.no, game.count)}</span>
                        <span>{missingDetails(result, game.win)}</span>
                    </button>
                </li>
            ))}
        </ul>
    );
}

// No jogo online dá para comparar o que saiu com o que a pessoa marcou
function cellState(v, drawn, player) {
    const isDrawn = drawn.has(v);

    if (!player) {
        return isDrawn ? 'm' : '';
    }

    if (player.placed.includes(v)) {
        return 'sp';
    }

    if (player.marks.includes(v)) {
        return isDrawn ? 'm' : 'w';
    }

    return isDrawn ? 'x' : '';
}

const Legend = () => (
    <div className="legend">
        <span>
            <i className="hit" />
            Saiu e marcou
        </span>
        <span>
            <i className="wrong" />
            Marcou, mas não saiu
        </span>
        <span>
            <i className="missed" />
            Saiu e deixou passar
        </span>
    </div>
);

function CheckedCard({ game, cols, result }) {
    const { no } = result;
    const player = roster().find((p) => p.card === String(no));
    const livePlayer = player?.live ? player : null;
    const drawn = new Set(numbersOf(game.drawn));
    const stars = starCount(game) ? starsOf(game.awards, no) : 0;

    return (
        <>
            <Verdict
                result={result}
                mode={game.win}
                started={game.drawn.length > 0}
            />
            {(player || stars > 0) && (
                <div className="who">
                    {player && <b>{player.name}</b>}
                    {stars > 0 && (
                        <span>
                            ★ {plural(stars, 'estrela', 'estrelas')}
                            {' · Código '}
                            <b>{starCodeOf(game, no)}</b>
                        </span>
                    )}
                </div>
            )}
            <div className="chkcard">
                <PrintedCard
                    game={game}
                    cols={cols}
                    no={no}
                    stateOf={(v) => cellState(v, drawn, livePlayer)}
                />
            </div>
            {livePlayer && <Legend />}
        </>
    );
}

function WinSelect({ value }) {
    const change = (win) => {
        app.update((s) => {
            s.game.win = win;
        });
        afterGameChange();
    };

    return (
        <select
            className="inp"
            aria-label="Como se ganha"
            value={value}
            onChange={(e) => change(e.target.value)}
        >
            {Object.entries(MODES).map(([mode, [name]]) => (
                <option key={mode} value={mode}>
                    Vale: {name}
                </option>
            ))}
        </select>
    );
}

export function CheckCards({ game, cards, scores }) {
    const asked = useUI((s) => s.checkCard);
    const [number, setNumber] = React.useState('');
    const [scanning, setScanning] = React.useState(false);
    const [wrongCard, setWrongCard] = React.useState(false);
    const result = scores.find((r) => r.no === +number);

    React.useEffect(() => {
        if (asked) {
            setNumber(String(asked));
            ui.update((s) => {
                s.checkCard = null;
            });
        }
    }, [asked]);

    const onScan = ({ game: scanned, no }) => {
        const valid =
            scanned.seed === game.seed &&
            scanned.total === game.total &&
            scanned.sort === game.sort &&
            no <= game.count;

        setScanning(false);
        setWrongCard(!valid);
        setNumber(valid ? String(no) : '');
    };

    return (
        <>
            <div className="join2">
                <input
                    className="inp"
                    inputMode="numeric"
                    placeholder="Número da cartela"
                    aria-label="Número da cartela"
                    value={number}
                    onChange={(e) => {
                        setWrongCard(false);
                        setNumber(e.target.value.replace(/\D/g, ''));
                    }}
                />
                {result ? (
                    <button onClick={() => setNumber('')}>Ver todas</button>
                ) : (
                    <button onClick={() => setScanning(true)}>
                        Ler QR Code
                    </button>
                )}
            </div>
            {!result && <WinSelect value={game.win} />}
            {(wrongCard || (number && !result)) && (
                <div className="verdict bad" role="status">
                    Esta cartela não é deste sorteio.
                </div>
            )}
            {result && (
                <CheckedCard
                    game={game}
                    cols={cards[result.no - 1]}
                    result={result}
                />
            )}
            {!result && game.drawn.length > 0 && (
                <Ranking
                    scores={scores}
                    game={game}
                    onPick={(no) => setNumber(String(no))}
                />
            )}
            {scanning && (
                <ScanSheet onClose={() => setScanning(false)} onCard={onScan} />
            )}
        </>
    );
}
