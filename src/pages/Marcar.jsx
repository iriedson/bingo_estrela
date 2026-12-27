import React from 'react';
import { CustomizeSheet, setPref } from '../components/customize.jsx';
import { HelpButton } from '../components/help.jsx';
import { CallBar, PlayerStatus, RecapBox } from '../components/live.jsx';
import { CardStatus, MyCard } from '../components/mycard.jsx';
import { PlayerModal } from '../components/notices.jsx';
import { Stamp, StampSheet } from '../components/stamps.jsx';
import { StarTools } from '../components/starstamp.jsx';
import { ConfirmSheet, Tool, Tools } from '../components/tools.jsx';
import { cardKey } from '../lib/codes.js';
import { cx } from '../lib/cx.js';
import { pushPresence } from '../lib/live/player.js';
import { online } from '../lib/live/room.js';
import {
    cardsFrom,
    clearMarks,
    openCard,
    tapCard,
    updateCard,
} from '../lib/mycards.js';
import { MARKERS, THEMES } from '../lib/options.js';
import { go } from '../lib/router.js';
import { useApp, useUI } from '../lib/store.js';

const HOST_TIMEOUT = 20000;
const ALL = 'todas';
const COMMON_TOOLS = 3;

const cardLabel = (card) => (card.game ? `Cartela ${card.game.no}` : card.name);

function change(id, fn) {
    updateCard(id, fn);
    pushPresence();
}

// Dados do organizador, se a cartela for do jogo online que está no ar
function useHost(card) {
    const { host, hostAt, now } = useUI();
    const isCurrent = host && host.seed === card?.game?.seed;

    return isCurrent && now - hostAt < HOST_TIMEOUT ? host : null;
}

function CardTabs({ cards, open, onOpen }) {
    return (
        <div className="tabs" role="group" aria-label="Cartelas">
            {cards.map((card) => (
                <button
                    key={card.id}
                    aria-pressed={card.id === open}
                    style={{ '--tc': THEMES[card.color] }}
                    onClick={() => onOpen(card.id)}
                >
                    {cardLabel(card)}
                </button>
            ))}
            <button aria-pressed={open === ALL} onClick={() => onOpen(ALL)}>
                Todas
            </button>
        </div>
    );
}

// children são os ícones que aparecem antes dos da estrela
function PlayCard({ card, prefs, host, placing, onPlace, showAll, children }) {
    const { game } = card;
    const nstar = (host || game)?.nstar || 0;
    const earned = host ? host.stars[game.no] || 0 : card.earned;
    const available = Math.max(0, earned - card.placed.length);
    const isPlacing = placing && available > 0;
    const locked = !!host && !host.on;
    const starTools = host ? 1 : 2;
    const toolCount = (children ? COMMON_TOOLS : 0) + (nstar ? starTools : 0);

    const onTap = (v) => {
        const withStar = isPlacing && !card.placed.includes(v);

        tapCard(card.id, v, withStar);
        pushPresence();

        if (withStar) {
            onPlace(false);
        }
    };

    const onEarn = (order) => {
        change(card.id, (c) => {
            c.earned = Math.max(c.earned, order);
        });
        onPlace(true);
    };

    return (
        <div
            className={cx(
                'mkc',
                isPlacing && 'placing',
                showAll && card.cols > 6 && !prefs.side && 'wide',
            )}
        >
            {toolCount > 0 && (
                <Tools count={toolCount}>
                    {children}
                    {nstar > 0 && (
                        <StarTools
                            available={available}
                            placing={isPlacing}
                            onPlace={onPlace}
                            disabled={locked}
                            starKey={cardKey(card.cells)}
                            earned={earned}
                            onEarn={host ? null : onEarn}
                        />
                    )}
                </Tools>
            )}
            <div className="lockw">
                <MyCard
                    card={card}
                    prefs={prefs}
                    host={host}
                    onTap={locked ? null : onTap}
                />
                {locked && (
                    <div className="lock">
                        <div>
                            <b>Quase lá!</b>O jogo ainda não começou.
                        </div>
                    </div>
                )}
            </div>
            <div className="mst">
                <CardStatus card={card} mode={host ? host.win : game?.mode} />
            </div>
        </div>
    );
}

// Tela cheia para mostrar ao organizador
function BingoScreen({ card, onClose }) {
    return (
        <div
            className="bingo-ov"
            role="dialog"
            aria-modal="true"
            aria-label="Bingo"
        >
            <div className="in">
                <h2>BINGO!</h2>
                {card.who && <div className="nm">{card.who}</div>}
                {card.game ? (
                    <div className="pid">
                        <small>Cartela</small>
                        <b>{card.game.no}</b>
                    </div>
                ) : (
                    <div className="nm">{card.name}</div>
                )}
                <button className="yel" autoFocus onClick={onClose}>
                    Voltar para a cartela
                </button>
            </div>
        </div>
    );
}

export default function Marcar() {
    const { cards, prefs, open } = useApp((s) => s.marker);
    const game = useApp((s) => s.game);
    const [placing, setPlacing] = React.useState('');
    const [sheet, setSheet] = React.useState('');
    const [shouting, setShouting] = React.useState(false);
    const showAll = open === ALL && cards.length > 1;
    const card = cards.find((c) => c.id === open) || cards[0];
    const shown = showAll ? cards : [card];
    const host = useHost(showAll ? null : card);

    React.useEffect(() => {
        if (!card) {
            go('marcador');
        } else if (!showAll && open !== card.id) {
            openCard(card.id);
        }
    }, [card, open, showAll]);

    if (!card) {
        return null;
    }

    const closeSheet = () => setSheet('');
    const isHosting = game.on && cardsFrom(shown, game).length > 0;

    const switchTo = (id) => {
        openCard(id);
        setPlacing('');
        pushPresence();
    };

    const clear = () => {
        clearMarks(shown);
        pushPresence();
        setPlacing('');
    };

    const shout = () => {
        change(card.id, (c) => {
            c.bingoAt = Date.now();
        });
        setShouting(true);
    };

    const askRecap = (round) =>
        change(card.id, (c) => {
            c.recapRound = round;
        });

    const headerColor = showAll ? 'vermelho' : host?.theme || card.color;

    const commonTools = (
        <>
            <Tool
                icon={
                    <span
                        className="icon"
                        style={{ color: MARKERS[prefs.stampColor] }}
                    >
                        <Stamp shape={prefs.stamp} />
                    </span>
                }
                label="Carimbo"
                onClick={() => setSheet('carimbo')}
            />
            <Tool
                icon="personalizar"
                label="Aparência"
                onClick={() => setSheet('cartela')}
            />
            <Tool
                icon="limpar"
                label="Limpar"
                onClick={() => setSheet('limpar')}
            />
        </>
    );

    return (
        <>
            <header
                className="solo-top"
                style={{ '--hc': THEMES[headerColor] }}
            >
                <div className="wrap">
                    <button
                        className="round"
                        onClick={() => go('marcador')}
                        aria-label="Voltar para o marcador"
                    >
                        ←
                    </button>
                    <h1>{showAll ? 'Minhas cartelas' : cardLabel(card)}</h1>
                    {isHosting && (
                        <button
                            className="pill plain"
                            onClick={() => go('sorteio')}
                        >
                            Voltar ao sorteio
                        </button>
                    )}
                    {online && !showAll && card.game && (
                        <PlayerStatus host={host} />
                    )}
                    <HelpButton route="marcar" />
                </div>
            </header>
            <main className={cx('wrap play', showAll && 'all')}>
                {cards.length > 1 && (
                    <CardTabs
                        cards={cards}
                        open={showAll ? ALL : card.id}
                        onOpen={switchTo}
                    />
                )}
                {host && <CallBar host={host} />}
                {showAll && <Tools count={COMMON_TOOLS}>{commonTools}</Tools>}
                <div className="mygrid">
                    {shown.map((c) => (
                        <PlayCard
                            key={c.id}
                            card={c}
                            prefs={prefs}
                            host={host}
                            showAll={showAll}
                            placing={placing === c.id}
                            onPlace={(on) => setPlacing(on ? c.id : '')}
                        >
                            {!showAll && commonTools}
                        </PlayCard>
                    ))}
                </div>
                {host?.on && host.recap.on && (
                    <RecapBox card={card} host={host} onAsk={askRecap} />
                )}
                {!showAll && (
                    <div className="bingobar">
                        <button
                            className="pri cta"
                            disabled={!!host && !host.on}
                            onClick={shout}
                        >
                            BINGO!
                        </button>
                    </div>
                )}
            </main>
            {sheet === 'carimbo' && (
                <StampSheet
                    shape={prefs.stamp}
                    color={prefs.stampColor}
                    onShape={(shape) => setPref('stamp', shape)}
                    onColor={(color) => setPref('stampColor', color)}
                    onClose={closeSheet}
                />
            )}
            {sheet === 'cartela' && (
                <CustomizeSheet
                    cards={shown}
                    prefs={prefs}
                    host={host}
                    onClose={closeSheet}
                />
            )}
            {sheet === 'limpar' && (
                <ConfirmSheet
                    title="Limpar marcas"
                    action="Limpar"
                    onConfirm={clear}
                    onClose={closeSheet}
                >
                    <p>
                        {showAll
                            ? 'As marcas de todas as cartelas serão apagadas.'
                            : 'Todas as marcas da cartela serão apagadas.'}
                    </p>
                </ConfirmSheet>
            )}
            {host && <PlayerModal onPlace={() => setPlacing(card.id)} />}
            {shouting && (
                <BingoScreen card={card} onClose={() => setShouting(false)} />
            )}
        </>
    );
}
