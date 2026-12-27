import React from 'react';
import { ballsLeft, starCount } from '../../lib/balls.js';
import { toggleAuto } from '../../lib/draw.js';
import { useApp } from '../../lib/store.js';
import { shakeAndDraw } from '../shaker/actions.js';
import { Shaker } from '../shaker/shaker.jsx';
import { BigBall, Board, CallTip, TipsButton, drawnSummary } from './board.jsx';

// Nem todo aparelho permite tela cheia. Sem ela, o telão ocupa a página.
const enterFullscreen = () =>
    document.documentElement.requestFullscreen?.().catch(() => {});

const leaveFullscreen = () => {
    if (document.fullscreenElement) {
        document.exitFullscreen();
    }
};

// Devolve o botão e a janela separados: o botão pode ficar em uma aba que se
// esconde durante o sorteio
export function useTelao(slot, game) {
    const [open, setOpen] = React.useState(false);

    const show = () => {
        setOpen(true);
        enterFullscreen();
    };

    const close = React.useCallback(() => {
        setOpen(false);
        leaveFullscreen();
    }, []);

    return {
        button: <button onClick={show}>Abrir telão</button>,
        telao: open && <Telao slot={slot} game={game} onClose={close} />,
    };
}

function Telao({ slot, game, onClose }) {
    const look = useApp((s) => s.look);
    const nstar = starCount(game);
    const left = ballsLeft(game.drawn, game);

    const draw = React.useCallback(() => {
        if (left) {
            shakeAndDraw(slot);
        }
    }, [left, slot]);

    React.useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }

            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();

                if (!e.repeat) {
                    draw();
                }
            }
        };

        document.addEventListener('keydown', onKey);

        return () => document.removeEventListener('keydown', onKey);
    }, [onClose, draw]);

    return (
        <div className="telao" role="dialog" aria-label="Telão do sorteio">
            <div className="tt">
                <h2>{drawnSummary(game, nstar).join(' · ')}</h2>
                <div className="bar">
                    <button className="yel" disabled={!left} onClick={draw}>
                        Sortear bola
                    </button>
                    <button onClick={() => toggleAuto(slot)}>
                        {game.auto ? 'Pausar' : 'Automático'}
                    </button>
                    <TipsButton slot={slot} game={game} />
                    <button onClick={onClose}>Sair</button>
                </div>
            </div>
            <div className="body">
                <div className="side">
                    <Shaker
                        look={look}
                        left={left}
                        total={game.total}
                        onDraw={draw}
                    />
                    <BigBall ball={game.drawn.at(-1)} total={game.total} />
                </div>
                <div className="box">
                    <Board game={game} nstar={nstar} huge />
                    <CallTip game={game} />
                </div>
            </div>
        </div>
    );
}
