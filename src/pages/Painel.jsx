import React from 'react';
import {
    BigBall,
    Board,
    CallTip,
    HistorySheet,
    TipsTool,
    drawnSummary,
    previousBalls,
} from '../components/draw/board.jsx';
import { Telao, useTelao } from '../components/draw/telao.jsx';
import { TotalSheet } from '../components/config.jsx';
import { ConfirmSheet, Tool, Tools } from '../components/tools.jsx';
import { clearPanel, setPanelTotal, togglePanelBall } from '../lib/panel.js';
import { useApp } from '../lib/store.js';

// Para quem sorteia com bolinhas de verdade anotar o que já saiu
export default function Painel() {
    const panel = useApp((s) => s.panel);
    const [sheet, setSheet] = React.useState('');
    const telao = useTelao();
    const previous = previousBalls(panel);
    const close = () => setSheet('');

    return (
        <main className="wrap fit">
            <div className="mh">
                <h1>Painel de bolas</h1>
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
                            <CallTip game={panel} />
                        </div>
                    </div>
                    <Tools count={5}>
                        <Tool
                            icon="bolas"
                            label={`${panel.total} bolas`}
                            onClick={() => setSheet('total')}
                        />
                        <Tool
                            icon="historico"
                            label="Histórico"
                            onClick={() => setSheet('historico')}
                        />
                        <TipsTool slot="panel" game={panel} />
                        <Tool icon="telao" label="Telão" onClick={telao.open} />
                        <Tool
                            icon="limpar"
                            label="Limpar"
                            disabled={!panel.drawn.length}
                            onClick={() => setSheet('limpar')}
                        />
                    </Tools>
                    <Board game={panel} onToggle={togglePanelBall} />
                </div>
            </div>
            {sheet === 'total' && (
                <TotalSheet
                    value={panel.total}
                    onChange={setPanelTotal}
                    onClose={close}
                />
            )}
            {sheet === 'historico' && (
                <HistorySheet game={panel} onClose={close} />
            )}
            {sheet === 'limpar' && (
                <ConfirmSheet
                    title="Limpar painel"
                    action="Limpar"
                    onConfirm={clearPanel}
                    onClose={close}
                >
                    <p>Todos os números marcados serão apagados.</p>
                </ConfirmSheet>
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
