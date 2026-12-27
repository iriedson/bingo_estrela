import React from 'react';
import { starCount } from '../lib/balls.js';
import { colsToRows, generateCards } from '../lib/cards.js';
import { codeOf } from '../lib/codes.js';
import { cx } from '../lib/cx.js';
import { pad } from '../lib/format.js';
import { THEMES } from '../lib/options.js';
import { inviteLink } from '../lib/qr.js';
import { toast } from '../lib/store.js';
import { BingoCard, RuleLine } from './card.jsx';
import { DoneButton, QR, Sheet } from './ui.jsx';

export async function copyLink(link) {
    try {
        await navigator.clipboard.writeText(link);
        toast('Link copiado.');
    } catch {
        toast('Não deu para copiar.');
    }
}

export const useCards = ({ seed, count, sort, total }) =>
    React.useMemo(
        () => generateCards(seed, count, sort, total),
        [seed, count, sort, total],
    );

export function PrintedCard({ game, cols, no, stateOf, children }) {
    return (
        <BingoCard
            cells={colsToRows(cols)}
            title={game.title || 'BINGO'}
            sub={game.sub}
            free={game.free}
            color={THEMES[game.theme]}
            stateOf={stateOf}
            rule={
                game.rule && (
                    <RuleLine mode={game.mode} stars={starCount(game)} />
                )
            }
            foot={
                <>
                    <span>
                        Cartela <b>{pad(no, game.count)}</b>
                    </span>
                    <span>Jogo {game.seed}</span>
                    {children}
                </>
            }
        />
    );
}

export function Invite({ game, row }) {
    return (
        <div className={cx('invite', row && 'row2')}>
            <QR className="q" text={inviteLink(game)} />
            <div>
                <small>Código do jogo</small>
                <b>{codeOf(game)}</b>
                <p>
                    Cada pessoa entra com um número de cartela diferente, de 1 a{' '}
                    {game.count}.
                </p>
            </div>
        </div>
    );
}

export function InviteSheet({ game, onClose }) {
    return (
        <Sheet
            title="Jogar pelo celular"
            onClose={onClose}
            footer={
                <>
                    <button onClick={() => copyLink(inviteLink(game))}>
                        Copiar link
                    </button>
                    <DoneButton onClick={onClose} />
                </>
            }
        >
            <Invite game={game} />
        </Sheet>
    );
}
