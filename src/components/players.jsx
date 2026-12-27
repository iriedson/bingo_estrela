import { numbersOf } from '../lib/balls.js';
import { cx } from '../lib/cx.js';
import { hhmm, pad } from '../lib/format.js';
import {
    fireRecap,
    recapActive,
    recapVotes,
    roster,
} from '../lib/live/host.js';
import { ui } from '../lib/store.js';
import { HostStatus } from './live.jsx';

function playerDetails(player, count) {
    const details = [
        `Cartela ${pad(player.card, count)}`,
        player.live ? `${player.marks.length} marcados` : 'saiu',
        player.bingoAt && `BINGO às ${hhmm(player.bingoAt)}`,
    ];

    return details.filter(Boolean).join(' · ');
}

export function Players({ game }) {
    const players = roster();

    const check = (card) =>
        ui.update((s) => {
            s.checkCard = card;
        });

    return (
        <>
            <div className="gtop">
                <b>{players.length}</b>
                <HostStatus />
            </div>
            {game.recapOn && <RecapBar game={game} />}
            {!players.length && <p className="small">Ninguém entrou ainda.</p>}
            <div className="plist">
                {players.map((player) => (
                    <div
                        key={player.card}
                        className={cx(
                            'pr',
                            player.bingoAt && 'bg',
                            !player.live && 'off',
                        )}
                    >
                        <div className="nm">
                            <b>{player.name}</b>
                            <span>{playerDetails(player, game.count)}</span>
                        </div>
                        <button onClick={() => check(player.card)}>
                            Conferir
                        </button>
                    </div>
                ))}
            </div>
        </>
    );
}

function recapText(game, active) {
    const waiting = game.recapAfter - numbersOf(game.drawn).length;
    const { votes, live, need } = recapVotes();

    if (active) {
        return 'Repescagem na tela agora';
    }

    if (game.recapUsed >= game.recapMax) {
        return 'Repescagens esgotadas.';
    }

    if (waiting > 0) {
        return `Repescagem libera em ${waiting} bolas.`;
    }

    return `${votes} de ${live} pediram repescagem (precisa de ${need}).`;
}

function RecapBar({ game }) {
    const active = recapActive(game);

    const unavailable =
        active ||
        game.recapUsed >= game.recapMax ||
        !numbersOf(game.drawn).length;

    return (
        <div className="gmin autobar">
            <span className="small">{recapText(game, active)}</span>
            <button
                disabled={unavailable}
                onClick={() => fireRecap('Repescagem liberada!')}
            >
                Repescagem agora
            </button>
        </div>
    );
}
