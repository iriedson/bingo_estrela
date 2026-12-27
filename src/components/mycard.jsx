import { gridStatus, orderCells } from '../lib/cards.js';
import { cx } from '../lib/cx.js';
import { THEMES } from '../lib/options.js';
import { BingoCard, RuleLine } from './card.jsx';

// A cartela de quem joga, com a aparência escolhida. host são os dados do jogo
// online, quando existe.
export function MyCard({ card, prefs, host, onTap }) {
    const { game } = card;
    const mode = host ? host.win : game?.mode;
    const { closedNumbers } = gridStatus(card, mode);

    const stateOf = (v) => {
        const placed = card.placed.includes(v) && 'sp';
        const marked = card.marks.includes(v) && 'm';
        const state = placed || marked;

        return cx(state, state && closedNumbers.has(v) && 'done');
    };

    return (
        <BingoCard
            look={prefs}
            cells={orderCells(card, prefs.order)}
            title={host?.title || card.name}
            sub={host?.sub || card.who}
            free={host?.free}
            color={THEMES[card.color]}
            stateOf={stateOf}
            stampOf={(v) => card.stamps[v]}
            onTap={onTap}
            rule={
                game && (
                    <RuleLine
                        mode={mode}
                        stars={host ? host.nstar : game.nstar}
                    />
                )
            }
            foot={
                game && (
                    <>
                        <span>
                            Cartela <b>{game.no}</b>
                        </span>
                        <span>Jogo {game.seed}</span>
                    </>
                )
            }
        />
    );
}

const missingText = (n) => `Falta${n > 1 ? 'm' : ''} ${n}`;

// Sem mode, a cartela não é de um jogo do site e vale qualquer linha
function statusText({ closed, toLine, toFull }, mode) {
    if (!toFull) {
        return ['win', 'Cartela cheia!'];
    }

    if (closed) {
        const lines = `Fechou ${closed} linha${closed > 1 ? 's' : ''}!`;

        return ['win', mode ? 'Completou!' : lines];
    }

    const line = missingText(toLine);

    return [
        'no',
        mode ? line : `${line} para uma linha · ${toFull} para a cheia`,
    ];
}

export function CardStatus({ card, mode }) {
    const [kind, text] = statusText(gridStatus(card, mode), mode);

    return <span className={`badge ${kind}`}>{text}</span>;
}
