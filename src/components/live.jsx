import { columnOf, letterOf } from '../lib/cards.js';
import { BINGO } from '../lib/options.js';
import { useUI } from '../lib/store.js';
import { Pill } from './ui.jsx';

const PLAYER_STATUS = {
    on: ['wait', 'Procurando o jogo…'],
    wait: ['wait', 'Conectando…'],
    off: ['', 'Offline'],
};

const HOST_STATUS = {
    on: ['on', 'Ao vivo'],
    wait: ['wait', 'Conectando…'],
    off: ['', 'Sem conexão ao vivo'],
};

export function PlayerStatus({ host }) {
    const room = useUI((s) => s.room);
    const [kind, text] = PLAYER_STATUS[room];

    if (host) {
        return (
            <Pill kind="on">{host.on ? 'Ao vivo' : 'Aguardando começar'}</Pill>
        );
    }

    return <Pill kind={kind}>{text}</Pill>;
}

export function HostStatus() {
    const room = useUI((s) => s.room);
    const error = useUI((s) => s.hostError);
    const [kind, text] = HOST_STATUS[room];

    if (room === 'on' && error) {
        return <Pill kind="">Falha ao transmitir</Pill>;
    }

    return <Pill kind={kind}>{text}</Pill>;
}

const TimeBar = ({ ms }) => (
    <div className="cd">
        <i style={{ animationDuration: `${Math.round(ms)}ms` }} />
    </div>
);

function BallCall({ call, total }) {
    const letter = letterOf(call.n, total);

    return (
        <div className="cbar on" role="status">
            <div className="cball pop">
                <b>{letter}</b>
                <span>{call.n}</span>
            </div>
            <div>
                <strong>
                    Saiu o {letter} {call.n}!
                </strong>
                <span className="small">Marque se tiver!</span>
            </div>
            <TimeBar ms={call.ms} />
        </div>
    );
}

function ReplayCall({ call, total }) {
    return (
        <div className="cbar on" role="status">
            <div className="rc">
                <div className="row">
                    <strong>Repescagem!</strong>
                    <span className="small">
                        {call.nums.length} bolas já saíram — confira rápido
                    </span>
                </div>
                <div className="rgrid">
                    {BINGO.map((letter, c) => (
                        <div className="rcol" key={letter}>
                            <b>{letter}</b>
                            {call.nums
                                .filter((n) => columnOf(n, total) === c)
                                .map((n) => (
                                    <span key={n}>{n}</span>
                                ))}
                        </div>
                    ))}
                </div>
            </div>
            <TimeBar ms={call.ms} />
        </div>
    );
}

const WaitingCall = ({ host }) => (
    <div className="cbar">
        <div className="cball off">
            <span>?</span>
        </div>
        <div>
            <span className="small">O próximo número aparece aqui.</span>
            <br />
            <span className="small">
                <b>{host.drawnCount}</b> de {host.total} já saíram
            </span>
        </div>
    </div>
);

// O que aparece por alguns segundos no celular: uma bola ou a repescagem
export function CallBar({ host }) {
    const call = useUI((s) => s.call);
    const now = useUI((s) => s.now);
    const isShowing = call?.until > now;

    if (!isShowing && !(host.onScreen && host.on)) {
        return null;
    }

    return (
        <div className="callbar">
            {!isShowing && <WaitingCall host={host} />}
            {isShowing && call.kind === 'ball' && (
                <BallCall key={call.until} call={call} total={host.total} />
            )}
            {isShowing && call.kind === 'replay' && (
                <ReplayCall key={call.until} call={call} total={host.total} />
            )}
        </div>
    );
}

function RecapRequest({ recap, asked, onAsk }) {
    const percent = Math.min(100, Math.round((recap.votes / recap.need) * 100));

    return (
        <>
            <div className="rpv" aria-hidden="true">
                <i style={{ width: `${percent}%` }} />
            </div>
            <p className="small">
                <b>{recap.votes}</b> de <b>{recap.need}</b> pedidos necessários
                {' · '}restam {recap.left}
            </p>
            <div className="row">
                {asked ? (
                    <>
                        <button onClick={() => onAsk(null)}>
                            Desistir do pedido
                        </button>
                        <span className="small">
                            Você já pediu. Chame a galera!
                        </span>
                    </>
                ) : (
                    <button className="pri" onClick={() => onAsk(recap.round)}>
                        Pedir repescagem
                    </button>
                )}
            </div>
        </>
    );
}

export function RecapBox({ card, host, onAsk }) {
    const { recap, drawnCount } = host;
    const waiting = recap.after - drawnCount;

    return (
        <div className="sbox">
            <div className="cnt">Repescagem</div>
            {recap.left <= 0 && (
                <p className="small">As repescagens deste jogo acabaram.</p>
            )}
            {recap.left > 0 && waiting > 0 && (
                <p className="small">
                    Libera depois de <b>{recap.after}</b> bolas. Faltam{' '}
                    {waiting}.
                </p>
            )}
            {recap.left > 0 && waiting <= 0 && (
                <RecapRequest
                    recap={recap}
                    asked={card.recapRound === recap.round}
                    onAsk={onAsk}
                />
            )}
        </div>
    );
}
