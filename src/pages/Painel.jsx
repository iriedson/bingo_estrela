import React from 'react';
import {
    BigBall,
    Board,
    CallToast,
    HistorySheet,
    TipsTool,
    drawnSummary,
    previousBalls,
} from '../components/draw/board.jsx';
import { EndButtons } from '../components/draw/restart.jsx';
import { Telao, useTelao } from '../components/draw/telao.jsx';
import { Tool, Tools } from '../components/tools.jsx';
import { setPanel, togglePanelBall } from '../lib/panel.js';

// Para quem sorteia com bolinhas de verdade anotar o que já saiu
export default function Painel({ panel }) {
    const [showHistory, setShowHistory] = React.useState(false);
    const telao = useTelao();
    const previous = previousBalls(panel);

    return (
        <main className="wrap fit">
            <div className="mh">
                <div>
                    <h1>Painel de bolas</h1>
                    <p>{panel.total} bolas</p>
                </div>
                <EndButtons
                    restartText="Os números marcados serão apagados."
                    endText="Os números marcados serão apagados."
                    onRestart={() => setPanel({ drawn: [] })}
                    onEnd={() => setPanel({ drawn: [], on: false })}
                />
            </div>
            <div className="mesa one">
                <div className="mleft hand">
                    <div className="draw flat">
                        <BigBall
                            ball={panel.drawn.at(-1)}
                            total={panel.total}
                        />
                        <div className="last" role="status">
                            <p className="cnt">{drawnSummary(panel)}</p>
                            <p className="prev">
                                {previous
                                    ? `Anteriores: ${previous}`
                                    : 'Toque nos números que saírem.'}
                            </p>
                        </div>
                    </div>
                    <Tools count={3}>
                        <Tool
                            icon="historico"
                            label="Histórico"
                            onClick={() => setShowHistory(true)}
                        />
                        <TipsTool slot="panel" game={panel} />
                        <Tool icon="telao" label="Telão" onClick={telao.open} />
                    </Tools>
                    <Board game={panel} onToggle={togglePanelBall} />
                </div>
            </div>
            <CallToast game={panel} />
            {showHistory && (
                <HistorySheet
                    game={panel}
                    onClose={() => setShowHistory(false)}
                />
            )}
            {telao.isOpen && (
                <Telao
                    slot="panel"
                    game={panel}
                    onToggle={togglePanelBall}
                    onClose={telao.close}
                />
            )}
        </main>
    );
}
