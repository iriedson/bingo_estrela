import React from 'react';
import { KindPicker, RuleTiles } from '../components/config.jsx';
import {
    DoneButton,
    Field,
    OptionButton,
    Segmented,
    Sheet,
    Soon,
    TextIcon,
    Tile,
} from '../components/ui.jsx';
import { broadcastSoon } from '../lib/live/host.js';
import { online } from '../lib/live/room.js';
import { go } from '../lib/router.js';
import { app } from '../lib/store.js';

const SECONDS = {
    3: 'Desafio total: piscou, perdeu',
    5: 'Rápido e emocionante',
    8: 'Equilibrado',
    12: 'Tranquilo, bom para crianças e avós',
    20: 'Bem folgado',
};

const WAYS = [
    ['papel', 'No papel'],
    ['celular', 'No celular'],
    ['online', 'Online'],
];

const RECAP_OPTIONS = [
    {
        key: 'recapAfter',
        label: 'Libera depois de',
        options: [
            [10, '10 bolas'],
            [15, '15'],
            [20, '20'],
            [25, '25'],
            [30, '30'],
        ],
    },
    {
        key: 'recapMax',
        label: 'Quantas por jogo',
        options: [
            [1, '1 vez'],
            [2, '2 vezes'],
            [3, '3 vezes'],
        ],
    },
    {
        key: 'recapSecs',
        label: 'Tempo da lista na tela',
        options: [
            [8, '8 s'],
            [12, '12 s'],
            [20, '20 s'],
        ],
    },
];

function WayPicker({ value, onChange, disabled }) {
    return (
        <div
            className="seg"
            style={{ '--n': WAYS.length }}
            role="group"
            aria-label="Como as pessoas marcam"
        >
            {WAYS.map(([way, name]) => {
                const soon = way === 'online' && !online;

                return (
                    <button
                        key={way}
                        aria-pressed={value === way}
                        disabled={disabled || soon}
                        onClick={() => onChange(way)}
                    >
                        {name} {soon && <Soon />}
                    </button>
                );
            })}
        </div>
    );
}

function SecondsSheet({ value, onChange, onClose }) {
    return (
        <Sheet
            title="Número na tela"
            onClose={onClose}
            footer={<DoneButton onClick={onClose} />}
        >
            {Object.entries(SECONDS).map(([seconds, detail]) => (
                <OptionButton
                    key={seconds}
                    icon={<TextIcon>{seconds}s</TextIcon>}
                    title={`${seconds} segundos`}
                    sub={detail}
                    aria-pressed={+seconds === value}
                    onClick={() => onChange({ secs: +seconds })}
                />
            ))}
        </Sheet>
    );
}

function RecapSheet({ game, onChange, onClose }) {
    return (
        <Sheet
            title="Repescagem"
            onClose={onClose}
            footer={<DoneButton onClick={onClose} />}
        >
            <label className="switch">
                <span>Permitir repescagem</span>
                <input
                    type="checkbox"
                    checked={game.recapOn}
                    onChange={(e) => onChange({ recapOn: e.target.checked })}
                />
            </label>
            <p className="small">
                Se mais da metade dos jogadores pedir, as bolas que já saíram
                aparecem de novo na tela de todos.
            </p>
            {RECAP_OPTIONS.map(({ key, label, options }) => (
                <Field as="div" key={key} label={label}>
                    <Segmented
                        options={options}
                        value={game[key]}
                        disabled={!game.recapOn}
                        onChange={(value) => onChange({ [key]: value })}
                    />
                </Field>
            ))}
        </Sheet>
    );
}

export default function Regras({ game }) {
    const [sheet, setSheet] = React.useState('');
    const locked = game.on;
    const close = () => setSheet('');

    const change = (changes) => {
        app.update((s) => {
            Object.assign(s.game, changes);
        });
        broadcastSoon();
    };

    return (
        <div className="ow">
            <KindPicker
                value={game.kind}
                disabled={locked}
                onChange={(kind) => change({ kind })}
            />
            <WayPicker
                value={game.via}
                disabled={locked}
                onChange={(via) => change({ via })}
            />
            <RuleTiles
                game={game}
                onChange={change}
                disabled={locked}
                show={['total', 'mode', 'stars']}
            >
                {game.via === 'online' && (
                    <>
                        <Tile
                            disabled={locked}
                            icon={<TextIcon>▣</TextIcon>}
                            label="Número na tela"
                            value={`${game.secs} segundos`}
                            onClick={() => setSheet('seconds')}
                        />
                        <Tile
                            disabled={locked}
                            icon={<TextIcon off={!game.recapOn}>↺</TextIcon>}
                            label="Repescagem"
                            value={
                                game.recapOn
                                    ? `Depois de ${game.recapAfter} bolas`
                                    : 'Desligada'
                            }
                            onClick={() => setSheet('recap')}
                        />
                    </>
                )}
            </RuleTiles>
            <button
                className="pri cta"
                onClick={() => go(locked ? 'sorteio' : 'cartelas')}
            >
                {locked ? 'Voltar ao sorteio' : 'Continuar'}
            </button>
            {sheet === 'seconds' && (
                <SecondsSheet
                    value={game.secs}
                    onChange={change}
                    onClose={close}
                />
            )}
            {sheet === 'recap' && (
                <RecapSheet game={game} onChange={change} onClose={close} />
            )}
        </div>
    );
}
