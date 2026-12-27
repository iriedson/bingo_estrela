import { KindPicker, RuleTiles } from '../components/config.jsx';
import { DrawScreen } from '../components/draw/screen.jsx';
import { useTelao } from '../components/draw/telao.jsx';
import { cancelDraw } from '../components/shaker/actions.js';
import { ConfirmButton } from '../components/ui.jsx';
import { endDraw, startDraw } from '../lib/draw.js';
import { KINDS } from '../lib/options.js';
import { app, useApp } from '../lib/store.js';

function RunningDraw({ draw }) {
    const { button, telao } = useTelao('draw', draw);

    const end = () => {
        cancelDraw();
        endDraw('draw');
        window.scrollTo({ top: 0 });
    };

    return (
        <>
            {' '}
            <DrawScreen
                slot="draw"
                game={draw}
                title={
                    <div>
                        <h1>Sorteador</h1>
                        <p>
                            {KINDS[draw.kind].name} · {draw.total} bolas
                        </p>
                    </div>
                }
                actions={
                    <>
                        {button}
                        <ConfirmButton label="Encerrar" onConfirm={end} />
                    </>
                }
            />
            {telao}
        </>
    );
}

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
