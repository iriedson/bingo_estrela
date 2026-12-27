import React from 'react';
import { ballsLeft, starCount } from '../../lib/balls.js';
import { toggleAuto } from '../../lib/draw.js';
import { useApp } from '../../lib/store.js';
import { shakeAndDraw } from '../shaker/actions.js';
import { Shaker } from '../shaker/shaker.jsx';
import { BigBall, Board, previousBalls, toggleTips } from './board.jsx';

// Nem todo aparelho permite tela cheia. Sem ela, o telão ocupa a página.
const enterFullscreen = () =>
    document.documentElement.requestFullscreen?.().catch(() => {});

const leaveFullscreen = () => {
    if (document.fullscreenElement) {
        document.exitFullscreen();
    }
};

export function useTelao() {
    const [isOpen, setOpen] = React.useState(false);

    const open = () => {
        setOpen(true);
        enterFullscreen();
    };

    const close = React.useCallback(() => {
        setOpen(false);
        leaveFullscreen();
    }, []);

    return { isOpen, open, close };
}

// slot é o jogo que está no telão: 'game', 'draw' ou 'panel'
export function Telao({
    slot,
    game,
    nstar,
    controls,
    shaker,
    action,
    onToggle,
    onClose,
}) {
    React.useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', onKey);

        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    const previous = previousBalls(game);

    return (
        <div className="telao" role="dialog" aria-label="Telão do sorteio">
            <div className="now">
                {shaker}
                <BigBall ball={game.drawn.at(-1)} total={game.total} />
                <div className="info">
                    <div className="tt">
                        <p>{previous && `Anteriores: ${previous}`}</p>
                        <div className="bar">
                            {controls}
                            <button
                                aria-pressed={game.tips}
                                className={game.tips ? 'yel' : ''}
                                onClick={() => toggleTips(slot)}
                            >
                                Dicas
                            </button>
                            <button onClick={onClose}>Sair</button>
                        </div>
                    </div>
                    {action}
                </div>
            </div>
            <Board game={game} nstar={nstar} onToggle={onToggle} />
        </div>
    );
}

export function DrawTelao({ slot, game, onClose }) {
    const look = useApp((s) => s.look);
    const left = ballsLeft(game.drawn, game);

    const draw = React.useCallback(() => {
        if (left) {
            shakeAndDraw(slot);
        }
    }, [left, slot]);

    React.useEffect(() => {
        const onKey = (e) => {
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();

                if (!e.repeat) {
                    draw();
                }
            }
        };

        document.addEventListener('keydown', onKey);

        return () => document.removeEventListener('keydown', onKey);
    }, [draw]);

    return (
        <Telao
            slot={slot}
            game={game}
            nstar={starCount(game)}
            onClose={onClose}
            controls={
                <button onClick={() => toggleAuto(slot)}>
                    {game.auto ? 'Pausar' : 'Automático'}
                </button>
            }
            action={
                <button
                    className="yel cta drawb"
                    disabled={!left}
                    onClick={draw}
                >
                    {left ? 'Sortear bola' : 'Todas as bolas saíram'}
                </button>
            }
            shaker={
                <Shaker
                    look={look}
                    left={left}
                    total={game.total}
                    onDraw={draw}
                />
            }
        />
    );
}
