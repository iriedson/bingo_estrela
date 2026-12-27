import React from 'react';
import { KindPicker, RuleTiles } from '../components/config.jsx';
import { DrawScreen } from '../components/draw/screen.jsx';
import { startDraw } from '../lib/draw.js';
import { KINDS } from '../lib/options.js';
import { setPanel } from '../lib/panel.js';
import { app, useApp } from '../lib/store.js';
import { Segmented } from '../components/ui.jsx';
import Painel from './Painel.jsx';

const WAYS = [
    ['sortear', 'Sortear bolas'],
    ['marcar', 'Só marcar bolas'],
];

const RunningDraw = ({ draw }) => (
    <DrawScreen
        slot="draw"
        game={draw}
        onRules={() => window.scrollTo({ top: 0 })}
        title={
            <div>
                <h1>Sorteador</h1>
                <p>
                    {KINDS[draw.kind].name} · {draw.total} bolas
                </p>
            </div>
        }
    />
);

// Só o sorteio, para quem já tem as cartelas
export default function Sorteador() {
    const draw = useApp((s) => s.draw);
    const panel = useApp((s) => s.panel);
    const [way, setWay] = React.useState(panel.on ? 'marcar' : 'sortear');
    const marking = way === 'marcar';

    const change = (changes) =>
        app.update((s) => {
            Object.assign(s.draw, changes);
        });

    const start = () => {
        if (marking) {
            setPanel({ on: true });
        } else {
            startDraw('draw');
        }

        window.scrollTo({ top: 0 });
    };

    if (draw.on) {
        return <RunningDraw draw={draw} />;
    }

    if (panel.on) {
        return <Painel panel={panel} />;
    }

    return (
        <main className="wrap bingo">
            <div className="ow">
                <div className="mh">
                    <h1>Sorteador</h1>
                </div>
                <Segmented options={WAYS} value={way} onChange={setWay} />
                {marking ? (
                    <>
                        <p>
                            Vai sortear com bolinhas de verdade? Marque no
                            painel os números que saírem.
                        </p>
                        <RuleTiles
                            game={panel}
                            onChange={setPanel}
                            show={['total']}
                        />
                    </>
                ) : (
                    <>
                        <KindPicker
                            value={draw.kind}
                            onChange={(kind) => change({ kind })}
                        />
                        <RuleTiles
                            game={draw}
                            onChange={change}
                            show={['total', 'stars']}
                        />
                    </>
                )}
                <button className="pri cta" onClick={start}>
                    {marking ? 'Abrir painel' : 'Começar sorteio'}
                </button>
            </div>
        </main>
    );
}
