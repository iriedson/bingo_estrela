import { KindPicker, RuleTiles } from '../components/config.jsx';
import { DrawScreen } from '../components/draw/screen.jsx';
import { startDraw } from '../lib/draw.js';
import { KINDS } from '../lib/options.js';
import { app, useApp } from '../lib/store.js';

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

    const change = (changes) =>
        app.update((s) => {
            Object.assign(s.draw, changes);
        });

    const start = () => {
        startDraw('draw');
        window.scrollTo({ top: 0 });
    };

    if (draw.on) {
        return <RunningDraw draw={draw} />;
    }

    return (
        <main className="wrap bingo">
            <div className="ow">
                <div className="mh">
                    <h1>Sorteador</h1>
                </div>
                <KindPicker
                    value={draw.kind}
                    onChange={(kind) => change({ kind })}
                />
                <RuleTiles
                    game={draw}
                    onChange={change}
                    show={['total', 'stars']}
                />
                <button className="pri cta" onClick={start}>
                    Começar sorteio
                </button>
            </div>
        </main>
    );
}
