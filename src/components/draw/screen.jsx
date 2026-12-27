import React from 'react';
import { ballsLeft, isStar, starCount, starIn } from '../../lib/balls.js';
import { nextAt } from '../../lib/auto.js';
import { cx } from '../../lib/cx.js';
import { endDraw, restartDraw, setEvery, toggleAuto } from '../../lib/draw.js';
import { plural } from '../../lib/format.js';
import { useMediaQuery } from '../../lib/hooks.js';
import { app, useApp, useUI } from '../../lib/store.js';
import { Icon } from '../icons.jsx';
import { cancelDraw, shakeAll, shakeAndDraw } from '../shaker/actions.js';
import { Shaker } from '../shaker/shaker.jsx';
import { Tool, Tools } from '../tools.jsx';
import { Field, OptionButton, Segmented, Sheet, TextIcon } from '../ui.jsx';
import {
    BigBall,
    Board,
    CallTip,
    HistorySheet,
    TipsTool,
    drawnSummary,
    previousBalls,
} from './board.jsx';
import { StarPanel } from './stars.jsx';
import { DrawTelao, useTelao } from './telao.jsx';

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

    const previous = previousBalls(game);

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

// A estrela abre a própria janela ou aba. Na bola seguinte, volta o que estava
// aberto antes.
function usePanels(game) {
    const asked = useUI((s) => s.checkCard);
    const last = game.drawn.at(-1);
    const [panel, setPanel] = React.useState('');
    const [star, setStar] = React.useState(0);
    const covered = React.useRef(null);

    const openPanel = (key) => {
        covered.current = null;
        setPanel(key);
    };

    React.useEffect(() => {
        if (isStar(last)) {
            setStar(last);
            setPanel((current) => {
                if (current !== 'estrela') {
                    covered.current = current;
                }

                return 'estrela';
            });
        } else if (covered.current !== null) {
            openPanel(covered.current);
        }
    }, [last]);

    React.useEffect(() => {
        if (asked) {
            openPanel('conferir');
        }
    }, [asked]);

    return { panel, openPanel, star, setStar };
}

function Tabs({ panels, active, onOpen }) {
    return (
        <div className="mright">
            {panels.length > 1 && (
                <div className="mtabs" role="tablist">
                    {panels.map(({ key, name, badge }) => (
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
            {panels.map(({ key, content }) => (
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

function AutoSheet({ slot, game, onClose }) {
    const start = () => {
        toggleAuto(slot);
        onClose();
    };

    return (
        <Sheet
            title="Sorteio automático"
            onClose={onClose}
            footer={
                <button className="pri" onClick={start}>
                    Começar automático
                </button>
            }
        >
            <Field as="div" label="Uma bola a cada">
                <Segmented
                    options={INTERVALS.map((n) => [n, `${n} segundos`])}
                    value={game.every}
                    onChange={(seconds) => setEvery(slot, seconds)}
                />
            </Field>
        </Sheet>
    );
}

function NewDrawSheet({ slot, onRules, onClose }) {
    const restart = () => {
        cancelDraw();
        restartDraw(slot);
        onClose();
    };

    const changeRules = () => {
        cancelDraw();
        endDraw(slot);
        onRules();
    };

    return (
        <Sheet title="Novo sorteio" onClose={onClose}>
            <p>
                As bolas que já saíram{' '}
                {slot === 'game' && 'e as marcas em Minha cartela '}
                serão apagadas.
            </p>
            <OptionButton
                icon={
                    <TextIcon>
                        <Icon name="novo" />
                    </TextIcon>
                }
                title="Começar de novo"
                sub="Com as mesmas regras"
                onClick={restart}
            />
            <OptionButton
                icon={
                    <TextIcon>
                        <Icon name="conferir" />
                    </TextIcon>
                }
                title="Mudar as regras"
                sub="Volta para a escolha do tipo de bingo"
                onClick={changeRules}
            />
        </Sheet>
    );
}

// Tela do sorteio, a mesma no jogo completo e no sorteador. panels são as
// partes extras: abas em tela larga, ícones que abrem janelas em tela estreita.
export function DrawScreen({
    slot,
    game,
    title,
    steps,
    panels = [],
    tools = [],
    onRules,
}) {
    const wide = useMediaQuery('(min-width:900px)');
    const countdown = useCountdown(slot, game);
    const { panel, openPanel, star, setStar } = usePanels(game);
    const [sheet, setSheet] = React.useState('');
    const telao = useTelao();
    const nstar = starCount(game);
    const left = ballsLeft(game.drawn, game);
    const closeSheet = () => setSheet('');

    React.useEffect(() => cancelDraw, []);

    const draw = () => {
        if (left) {
            shakeAndDraw(slot);
        }
    };

    const allPanels = [...panels];

    if (nstar) {
        allPanels.push({
            key: 'estrela',
            name: 'Estrela',
            content: (
                <StarPanel
                    slot={slot}
                    game={game}
                    star={star}
                    onPick={setStar}
                />
            ),
        });
    }

    const current = allPanels.find(({ key }) => key === panel);
    const panelTools = wide ? [] : allPanels;
    const hasTabs = wide && allPanels.length > 0;

    return (
        <main className="wrap fit">
            <div className="mh">
                {title}
                {steps}
            </div>
            <div className={cx('mesa', !hasTabs && 'one')}>
                <div className="mleft">
                    <Stage
                        game={game}
                        left={left}
                        nstar={nstar}
                        onDraw={draw}
                    />
                    <button
                        className="pri cta drawb"
                        onClick={left ? draw : () => setSheet('novo')}
                    >
                        {left ? 'Sortear bola' : 'Novo sorteio'}
                    </button>
                    <Tools count={5 + panelTools.length + tools.length}>
                        {game.auto ? (
                            <Tool
                                icon="pausar"
                                label={`Pausar ${countdown}s`}
                                on
                                onClick={() => toggleAuto(slot)}
                            />
                        ) : (
                            <Tool
                                icon="auto"
                                label="Automático"
                                disabled={!left}
                                onClick={() => setSheet('auto')}
                            />
                        )}
                        {panelTools.map(({ key, name, short, badge }) => (
                            <Tool
                                key={key}
                                icon={key}
                                label={short || name}
                                badge={badge}
                                onClick={() => openPanel(key)}
                            />
                        ))}
                        <Tool
                            icon="historico"
                            label="Histórico"
                            onClick={() => setSheet('historico')}
                        />
                        <TipsTool slot={slot} game={game} />
                        <Tool icon="telao" label="Telão" onClick={telao.open} />
                        {tools.map((tool) => (
                            <Tool key={tool.label} {...tool} />
                        ))}
                        <Tool
                            icon="novo"
                            label="Novo sorteio"
                            onClick={() => setSheet('novo')}
                        />
                    </Tools>
                    <Board game={game} nstar={nstar} />
                </div>
                {hasTabs && (
                    <Tabs
                        panels={allPanels}
                        active={(current || allPanels[0]).key}
                        onOpen={openPanel}
                    />
                )}
            </div>
            {!wide && current && (
                <Sheet title={current.name} onClose={() => openPanel('')}>
                    {current.content}
                </Sheet>
            )}
            {sheet === 'auto' && (
                <AutoSheet slot={slot} game={game} onClose={closeSheet} />
            )}
            {sheet === 'historico' && (
                <HistorySheet game={game} onClose={closeSheet} />
            )}
            {sheet === 'novo' && (
                <NewDrawSheet
                    slot={slot}
                    onRules={onRules}
                    onClose={closeSheet}
                />
            )}
            {telao.isOpen && (
                <DrawTelao slot={slot} game={game} onClose={telao.close} />
            )}
        </main>
    );
}
