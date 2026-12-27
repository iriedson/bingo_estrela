import React from 'react';
import { ballsLeft, isStar, starCount, starIn } from '../../lib/balls.js';
import { nextAt } from '../../lib/auto.js';
import { cx } from '../../lib/cx.js';
import { setEvery, toggleAuto, toggleBall, undoBall } from '../../lib/draw.js';
import { plural } from '../../lib/format.js';
import { useMediaQuery } from '../../lib/hooks.js';
import { app, useApp, useUI } from '../../lib/store.js';
import { cancelDraw, shakeAll, shakeAndDraw } from '../shaker/actions.js';
import { Shaker } from '../shaker/shaker.jsx';
import { DoneButton, Sheet } from '../ui.jsx';
import {
    BigBall,
    Board,
    CallTip,
    TipsButton,
    ballName,
    drawnSummary,
} from './board.jsx';
import { StarPanel } from './stars.jsx';

const INTERVALS = [8, 10, 15, 20, 30, 45];

function LookButton({ look }) {
    const other = look === 'globo' ? 'saco' : 'globo';
    const label = `Trocar pelo ${other}`;

    const change = () =>
        app.update((s) => {
            s.look = other;
        });

    return (
        <button
            className="lookb"
            aria-label={label}
            title={label}
            onClick={change}
        >
            ⇄
        </button>
    );
}

function HistorySheet({ game, onClose }) {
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
                <p>Nenhuma bola sorteada ainda.</p>
            )}
        </Sheet>
    );
}

function NextStar({ game, left }) {
    const soon = left ? starIn(game.drawn, game) : null;

    if (soon === null) {
        return <p className="nxt" />;
    }

    return (
        <p className="nxt">
            <b>
                ★{' '}
                {soon === 0
                    ? 'A próxima é estrela'
                    : `Estrela depois de ${plural(soon, 'bola', 'bolas')}`}
            </b>
        </p>
    );
}

// Bola da vez, com a animação e o resumo do sorteio
function Stage({ game, left, nstar, onDraw }) {
    const look = useApp((s) => s.look);

    const previous = game.drawn
        .slice(-6, -1)
        .reverse()
        .map((ball) => ballName(ball, game.total))
        .join(', ');

    return (
        <div className="draw">
            <div className="shk">
                <Shaker
                    look={look}
                    left={left}
                    total={game.total}
                    onDraw={onDraw}
                />
                <LookButton look={look} />
            </div>
            <BigBall ball={game.drawn.at(-1)} total={game.total} />
            <div className="last" role="status">
                <p className="cnt">
                    {drawnSummary(game, nstar).map((text) => (
                        <span key={text}>{text}</span>
                    ))}
                </p>
                <p className="prev">{previous && `Anteriores: ${previous}`}</p>
                {nstar > 0 && <NextStar game={game} left={left} />}
                <CallTip game={game} />
            </div>
        </div>
    );
}

// Segundos até a próxima bola do automático
function useCountdown(slot, game) {
    const now = useUI((s) => s.now);

    const seconds =
        game.auto && nextAt[slot]
            ? Math.max(0, Math.ceil((nextAt[slot] - now) / 1000))
            : null;

    React.useEffect(() => {
        if (seconds === 1) {
            shakeAll();
        }
    }, [seconds]);

    return seconds ?? game.every;
}

// A estrela cobre a aba aberta. Na bola seguinte, a aba volta.
function useTabs(game) {
    const asked = useUI((s) => s.checkCard);
    const last = game.drawn.at(-1);
    const [tab, setTab] = React.useState('');
    const [star, setStar] = React.useState(0);
    const covered = React.useRef(null);

    const openTab = (key) => {
        covered.current = null;
        setTab(key);
    };

    React.useEffect(() => {
        if (isStar(last)) {
            setStar(last);
            setTab((current) => {
                if (current !== 'estrela') {
                    covered.current = current;
                }

                return 'estrela';
            });
        } else if (covered.current !== null) {
            openTab(covered.current);
        }
    }, [last]);

    React.useEffect(() => {
        if (asked) {
            openTab('conferir');
        }
    }, [asked]);

    return { tab, openTab, star, setStar };
}

function Tabs({ tabs, active, onOpen }) {
    return (
        <div className="mright">
            {tabs.length > 1 && (
                <div className="mtabs" role="tablist">
                    {tabs.map(({ key, name, badge }) => (
                        <button
                            key={key}
                            role="tab"
                            aria-selected={key === active}
                            onClick={() => onOpen(key)}
                        >
                            {name}
                            {badge > 0 && <i>{badge}</i>}
                        </button>
                    ))}
                </div>
            )}
            {tabs.map(({ key, content }) => (
                <div
                    key={key}
                    className={`mbody t-${key}`}
                    role="tabpanel"
                    hidden={key !== active}
                >
                    {content}
                </div>
            ))}
        </div>
    );
}

// Tela do sorteio, a mesma no jogo completo e no sorteador. Cabe sem rolar: em
// tela estreita, o painel e os botões menos usados viram abas.
export function DrawScreen({ slot, game, title, steps, actions, tabs = [] }) {
    const wide = useMediaQuery('(min-width:900px)');
    const countdown = useCountdown(slot, game);
    const { tab, openTab, star, setStar } = useTabs(game);
    const [showHistory, setShowHistory] = React.useState(false);
    const nstar = starCount(game);
    const left = ballsLeft(game.drawn, game);

    React.useEffect(() => cancelDraw, []);

    const draw = () => {
        if (left) {
            shakeAndDraw(slot);
        }
    };

    const undo = () => {
        cancelDraw();
        undoBall(slot);
    };

    const board = (
        <Board
            game={game}
            nstar={nstar}
            onToggle={(ball) => toggleBall(slot, ball)}
        />
    );

    const extraButtons = (
        <>
            <select
                className="inp"
                aria-label="Intervalo do automático"
                value={game.every}
                onChange={(e) => setEvery(slot, +e.target.value)}
            >
                {INTERVALS.map((seconds) => (
                    <option key={seconds} value={seconds}>
                        a cada {seconds} s
                    </option>
                ))}
            </select>
            <button onClick={() => setShowHistory(true)}>Histórico</button>
            <TipsButton slot={slot} game={game} />
        </>
    );

    const starTab = {
        key: 'estrela',
        name: 'Estrela',
        content: (
            <StarPanel slot={slot} game={game} star={star} onPick={setStar} />
        ),
    };

    const more = (
        <div className="bar more">
            {extraButtons}
            {actions}
        </div>
    );

    const allTabs = [
        !wide && { key: 'painel', name: 'Painel', content: board },
        ...tabs.map((t) => ({ ...t, name: (!wide && t.short) || t.name })),
        nstar > 0 && starTab,
        !wide && { key: 'mais', name: 'Mais', content: more },
    ].filter(Boolean);

    const active = allTabs.some(({ key }) => key === tab)
        ? tab
        : allTabs[0]?.key;

    return (
        <main className="wrap fit">
            <div className="mh">
                {title}
                {wide && <div className="bar">{actions}</div>}
                {steps}
            </div>
            <div className={cx('mesa', !allTabs.length && 'one')}>
                <div className="mleft">
                    <Stage
                        game={game}
                        left={left}
                        nstar={nstar}
                        onDraw={draw}
                    />
                    <div className="ctl">
                        <button
                            className="pri cta"
                            disabled={!left}
                            onClick={draw}
                        >
                            Sortear bola
                        </button>
                        <button onClick={undo} disabled={!game.drawn.length}>
                            Desfazer
                        </button>
                        <button
                            aria-pressed={game.auto}
                            className={cx(game.auto && 'yel')}
                            onClick={() => toggleAuto(slot)}
                        >
                            {game.auto
                                ? `Pausar · ${countdown} s`
                                : 'Automático'}
                        </button>
                        {wide && extraButtons}
                    </div>
                    {wide && board}
                </div>
                {allTabs.length > 0 && (
                    <Tabs tabs={allTabs} active={active} onOpen={openTab} />
                )}
            </div>
            {showHistory && (
                <HistorySheet
                    game={game}
                    onClose={() => setShowHistory(false)}
                />
            )}
        </main>
    );
}
