import React from 'react';
import { CustomizeSheet, setPref } from '../components/customize.jsx';
import { HelpButton } from '../components/help.jsx';
import { CallBar, PlayerStatus, RecapBox } from '../components/live.jsx';
import { CardStatus, MyCard } from '../components/mycard.jsx';
import { PlayerModal } from '../components/notices.jsx';
import { StampChoice, StampSheet } from '../components/stamps.jsx';
import { EarnStarTool, PlaceStar } from '../components/starstamp.jsx';
import { ConfirmSheet, Tool, Tools } from '../components/tools.jsx';
import { cardKey } from '../lib/codes.js';
import { cx } from '../lib/cx.js';
import { pushPresence } from '../lib/live/player.js';
import { online } from '../lib/live/room.js';
import {
    cardsFrom,
    clearMarks,
    loseStars,
    openCard,
    starsLeft,
    tapCard,
    updateCard,
} from '../lib/mycards.js';
import { THEMES } from '../lib/options.js';
import { go } from '../lib/router.js';
import { useApp, useUI } from '../lib/store.js';

const HOST_TIMEOUT = 20000;
const ALL = 'todas';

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

// tools e bingo só vêm na tela de uma cartela só
function PlayCard({
    card,
    prefs,
    host,
    showAll,
    hideStatus,
    tools = [],
    bingo,
}) {
    const { game } = card;
    const nstar = (host || game)?.nstar || 0;
    const earned = host ? host.stars[game.no] || 0 : card.earned;
    const locked = !!host && !host.on;
    const isPlacing = !locked && nstar > 0 && starsLeft(card, earned) > 0;
    const canEarn = nstar > 0 && !host;
    const toolCount = tools.length + (canEarn ? 1 : 0) + (bingo ? 1 : 0);

    const onTap = (v) => {
        const withStar = isPlacing && !card.placed.includes(v);

        tapCard(card.id, v, withStar);
        pushPresence();
    };

    // Vale uma estrela por vez: as anteriores que não foram usadas se perderam
    const onEarn = (order) =>
        change(card.id, (c) => {
            c.earned = order;
            c.lost = order - 1 - c.placed.length;
        });

    return (
        <div
            style={{ '--ratio': card.cols / (card.rows + 2.2) }}
            className={cx(
                'mkc',
                isPlacing && 'placing',
                showAll && card.cols > 6 && !prefs.side && 'wide',
            )}
        >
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
            {!hideStatus && (
                <div className="mst">
                    <CardStatus
                        card={card}
                        mode={host ? host.win : game?.mode}
                    />
                </div>
            )}
            {isPlacing && (
                <PlaceStar onLose={() => loseStars(card.id, earned)} />
            )}
            {!isPlacing && toolCount > 0 && (
                <Tools count={toolCount}>
                    {tools}
                    {canEarn && (
                        <EarnStarTool
                            starKey={cardKey(card.cells)}
                            earned={earned}
                            onEarn={onEarn}
                        />
                    )}
                    {bingo}
                </Tools>
            )}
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

// Em #minhas, aberta de dentro do sorteio, só entram as cartelas desse jogo
export default function Marcar({ route }) {
    const { cards: saved, prefs, open } = useApp((s) => s.marker);
    const game = useApp((s) => s.game);
    const inGame = route === 'minhas';
    const cards = inGame ? cardsFrom(saved, game) : saved;
    const [sheet, setSheet] = React.useState('');
    const [shouting, setShouting] = React.useState(false);
    const showAll = open === ALL && cards.length > 1;
    const card = cards.find((c) => c.id === open) || cards[0];
    const shown = showAll ? cards : [card];
    const host = useHost(showAll ? null : card);

    React.useEffect(() => {
        if (!card) {
            go(inGame ? 'sorteio' : 'marcador');
        } else if (!showAll && open !== card.id) {
            openCard(card.id);
        }
    }, [card, inGame, open, showAll]);

    if (!card) {
        return null;
    }

    const closeSheet = () => setSheet('');
    const isHosting = inGame || (game.on && cardsFrom(shown, game).length > 0);

    const switchTo = (id) => {
        openCard(id);
        pushPresence();
    };

    const clear = () => {
        clearMarks(shown);
        pushPresence();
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

    const tools = [
        <Tool
            key="carimbo"
            icon={
                <span className="icon">
                    <StampChoice shape={prefs.stamp} color={prefs.stampColor} />
                </span>
            }
            label="Carimbo"
            onClick={() => setSheet('carimbo')}
        />,
        <Tool
            key="cartela"
            icon="personalizar"
            label="Aparência"
            onClick={() => setSheet('cartela')}
        />,
        <Tool
            key="limpar"
            icon="limpar"
            label="Limpar"
            onClick={() => setSheet('limpar')}
        />,
    ];

    const bingo = (
        <Tool
            icon="bingo"
            label="BINGO!"
            className="pri"
            disabled={!!host && !host.on}
            onClick={shout}
        />
    );

    return (
        <>
            <header
                className="solo-top"
                style={{ '--hc': THEMES[headerColor] }}
            >
                <div className="wrap">
                    {!inGame && (
                        <button
                            className="round"
                            onClick={() => go('marcador')}
                            aria-label="Voltar para o marcador"
                        >
                            ←
                        </button>
                    )}
                    <h1>{showAll ? 'Cartelas' : cardLabel(card)}</h1>
                    {isHosting && (
                        <button
                            className="pill plain"
                            onClick={() => go('sorteio')}
                        >
                            <span>
                                Voltar <span>ao sorteio</span>
                            </span>
                        </button>
                    )}
                    {online && !showAll && card.game && (
                        <PlayerStatus host={host} />
                    )}
                    <HelpButton route="marcar" />
                </div>
            </header>
            <main
                className={cx(
                    'wrap play',
                    showAll && 'all',
                    inGame && 'ingame',
                    cards.length > 1 && 'many',
                )}
            >
                {cards.length > 1 && (
                    <CardTabs
                        cards={cards}
                        open={showAll ? ALL : card.id}
                        onOpen={switchTo}
                    />
                )}
                {host && <CallBar host={host} />}
                <div className="mygrid">
                    {shown.map((c) => (
                        <PlayCard
                            key={c.id}
                            card={c}
                            prefs={prefs}
                            host={host}
                            showAll={showAll}
                            hideStatus={inGame}
                            tools={showAll ? [] : tools}
                            bingo={!showAll && bingo}
                        />
                    ))}
                </div>
                {host?.on && host.recap.on && (
                    <RecapBox card={card} host={host} onAsk={askRecap} />
                )}
                {showAll && <Tools count={tools.length}>{tools}</Tools>}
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
            {host && <PlayerModal />}
            {shouting && (
                <BingoScreen card={card} onClose={() => setShouting(false)} />
            )}
        </>
    );
}
