import React from 'react';
import { randomId } from '../lib/cards.js';
import { cleanCode } from '../lib/codes.js';
import { cx } from '../lib/cx.js';
import { pad, plural } from '../lib/format.js';
import { LAYOUTS, MAX_CARDS, THEMES } from '../lib/options.js';
import { downloadCards } from '../lib/download.js';
import { inviteLink } from '../lib/qr.js';
import { app, toast } from '../lib/store.js';
import { broadcastSoon } from '../lib/live/host.js';
import { PrintedCard, copyLink, useCards } from './printed.jsx';
import { Field, QR, Segmented, Swatches } from './ui.jsx';

const PER_PAGE = { 1: '1 grande', 2: '2', 4: '4', 6: '6 pequenas' };

// Espera o React redesenhar a visão de impressão
const nextPaint = () => new Promise((resolve) => setTimeout(resolve, 60));

function Checkbox({ label, checked, onChange, disabled }) {
    return (
        <label className="chk">
            <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={(e) => onChange(e.target.checked)}
            />{' '}
            {label}
        </label>
    );
}

function Settings({ slot, game, locked, onChange, children }) {
    const setCount = (value) => {
        const count = parseInt(value, 10);

        if (count) {
            onChange({ count: Math.max(1, Math.min(MAX_CARDS, count)) });
        }
    };

    return (
        <aside className="panel noprint" aria-label="Configurações da cartela">
            {children}
            <Field label="Título">
                <input
                    maxLength={40}
                    value={game.title}
                    onChange={(e) => onChange({ title: e.target.value })}
                />
            </Field>
            <Field label="Subtítulo (data, prêmio, local…)">
                <input
                    maxLength={60}
                    value={game.sub}
                    onChange={(e) => onChange({ sub: e.target.value })}
                />
            </Field>
            <Field label="Texto do centro (opcional)">
                <input
                    maxLength={10}
                    placeholder="Só a estrela"
                    value={game.free}
                    onChange={(e) => onChange({ free: e.target.value })}
                />
            </Field>
            <Field as="div" label="Cor">
                <Swatches
                    value={game.theme}
                    onChange={(theme) => onChange({ theme })}
                />
            </Field>
            <div className="grid2">
                <Field label="Quantidade">
                    <input
                        type="number"
                        disabled={locked}
                        min={1}
                        max={MAX_CARDS}
                        inputMode="numeric"
                        value={game.count}
                        onChange={(e) => setCount(e.target.value)}
                    />
                </Field>
                <Field label="Por folha A4">
                    <select
                        value={game.per}
                        onChange={(e) => onChange({ per: +e.target.value })}
                    >
                        {Object.entries(PER_PAGE).map(([per, name]) => (
                            <option key={per} value={per}>
                                {name}
                            </option>
                        ))}
                    </select>
                </Field>
            </div>
            <Field as="div" label="Código das cartelas">
                <div className="join2">
                    <input
                        className="inp"
                        disabled={locked}
                        aria-label="Código das cartelas"
                        maxLength={12}
                        value={game.seed}
                        onChange={(e) =>
                            onChange({
                                seed: cleanCode(e.target.value) || 'BINGO',
                            })
                        }
                    />
                    <button
                        disabled={locked}
                        onClick={() => onChange({ seed: randomId(5) })}
                    >
                        Novas
                    </button>
                </div>
            </Field>
            <div>
                {slot === 'maker' && (
                    <Checkbox
                        label="Bingo Estrela"
                        checked={game.kind === 'estrela'}
                        onChange={(checked) =>
                            onChange({ kind: checked ? 'estrela' : 'classico' })
                        }
                    />
                )}
                <Checkbox
                    label="Números em ordem crescente"
                    disabled={locked}
                    checked={game.sort}
                    onChange={(sort) => onChange({ sort })}
                />
                <Checkbox
                    label="Regras impressas na cartela"
                    checked={game.rule}
                    onChange={(rule) => onChange({ rule })}
                />
                <Checkbox
                    label="QR Code impresso na cartela"
                    checked={game.qr}
                    onChange={(qr) => onChange({ qr })}
                />
            </div>
        </aside>
    );
}

// Cartela que vira para mostrar o QR Code dela
function FlipCard({ game, cols, no, flipped, onFlip }) {
    const link = inviteLink(game, no);

    return (
        <div
            className={cx('flip', flipped && 'on')}
            style={{ '--c': THEMES[game.theme] }}
        >
            <div className="in">
                <div className="face">
                    <PrintedCard game={game} cols={cols} no={no}>
                        {game.qr && <QR className="qr" ecc="L" text={link} />}
                    </PrintedCard>
                    <button
                        className="qrbtn noprint"
                        onClick={onFlip}
                        aria-label={`Mostrar QR Code da cartela ${no}`}
                    >
                        QR
                    </button>
                </div>
                {flipped && (
                    <div className="back">
                        <b>Cartela {pad(no, game.count)}</b>
                        <QR className="q" text={link} />
                        <div className="bar">
                            <button onClick={() => copyLink(link)}>
                                Copiar link
                            </button>
                            {onFlip && (
                                <button onClick={onFlip}>Ver cartela</button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function splitPages(cards, perPage) {
    const numbered = cards.map((cols, i) => ({ cols, no: i + 1 }));
    const pages = [];

    for (let i = 0; i < numbered.length; i += perPage) {
        pages.push(numbered.slice(i, i + perPage));
    }

    return pages;
}

// Montagem das cartelas do jogo completo ('game') ou do gerador ('maker')
export function CardMaker({ slot, game, actions, renderRules }) {
    const cards = useCards(game);
    const startsWithQR = slot === 'game' && game.via !== 'papel';
    const [view, setView] = React.useState(startsWithQR ? 'qr' : 'papel');
    const [flipped, setFlipped] = React.useState(0);
    const cardsRef = React.useRef(null);
    const [cols, rows] = LAYOUTS[game.per];
    const pages = splitPages(cards, game.per);
    const sheets = plural(pages.length, 'folha', 'folhas');

    const change = (changes) => {
        app.update((s) => {
            Object.assign(s[slot], changes);
        });

        if (slot === 'game') {
            broadcastSoon();
        }
    };

    const showView = (next) => {
        setView(next);
        setFlipped(0);
    };

    const print = async () => {
        showView('papel');
        await nextPaint();
        window.print();
    };

    const download = async () => {
        showView('papel');
        await nextPaint();
        downloadCards(cardsRef.current, game.seed);
        toast('Arquivo salvo. Abra para imprimir.');
    };

    return (
        <>
            <div className="bar noprint">
                <button
                    className={cx(slot === 'maker' && 'pri')}
                    onClick={print}
                >
                    Imprimir
                </button>
                <button onClick={download}>Baixar</button>
                {actions}
            </div>
            <div className="sg gen">
                <Settings
                    slot={slot}
                    game={game}
                    locked={slot === 'game' && game.on}
                    onChange={change}
                >
                    {renderRules?.(change)}
                </Settings>
                <section className="printarea" aria-label="Cartelas">
                    <div className="gtop noprint">
                        <p>
                            <b>{cards.length}</b> cartela
                            {cards.length > 1 && 's'}
                            {view === 'papel' && ` · ${sheets} A4`}
                        </p>
                        <Segmented
                            options={[
                                ['papel', 'Cartelas'],
                                ['qr', 'QR Code'],
                            ]}
                            value={view}
                            onChange={showView}
                        />
                    </div>
                    <div
                        id="cards"
                        ref={cardsRef}
                        style={{ '--cols': cols, '--rows': rows }}
                    >
                        {pages.map((page) => (
                            <div className="pg" key={page[0].no}>
                                {page.map(({ cols: card, no }) => (
                                    <FlipCard
                                        key={no}
                                        game={game}
                                        cols={card}
                                        no={no}
                                        flipped={
                                            view === 'qr' || flipped === no
                                        }
                                        onFlip={
                                            view === 'papel'
                                                ? () =>
                                                      setFlipped(
                                                          flipped === no
                                                              ? 0
                                                              : no,
                                                      )
                                                : undefined
                                        }
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </>
    );
}
