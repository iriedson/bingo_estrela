import { closeModal, closeToast, toastActions, useUI } from '../lib/store.js';
import { StarIcon } from './ui.jsx';

export function Toasts({ hideHost }) {
    const toasts = useUI((s) => s.toasts).filter((t) => !(hideHost && t.host));

    const runAction = (id) => {
        const run = toastActions.get(id);

        closeToast(id);
        run?.();
    };

    return (
        <div className="toasts" aria-live="polite">
            {toasts.map(({ id, text, kind, action }) => (
                <div key={id} className={`toast ${kind}`}>
                    <b>{text}</b>
                    <div>
                        {action && (
                            <button
                                className="pri"
                                onClick={() => runAction(id)}
                            >
                                {action}
                            </button>
                        )}
                        <button onClick={() => closeToast(id)}>
                            {action ? 'Fechar' : 'Ok'}
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}

// Avisos do jogo online: uma missão que saiu ou uma estrela recebida
export function PlayerModal({ onPlace }) {
    const modal = useUI((s) => s.modals[0]);

    if (!modal) {
        return null;
    }

    const isMission = modal.kind === 'star';

    return (
        <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    closeModal();
                }
            }}
        >
            <div className="mc" key={isMission ? modal.n : 'gift'}>
                <div className="sball">
                    <StarIcon />
                </div>
                {isMission ? (
                    <Mission {...modal} />
                ) : (
                    <Gift onPlace={onPlace} />
                )}
            </div>
        </div>
    );
}

const Mission = ({ n, q }) => (
    <>
        <div className="kick">Bola estrela {n}!</div>
        <h2 id="modal-title">
            {q || 'Missão surpresa: o organizador vai dizer!'}
        </h2>
        <p>Quem cumprir ganha uma estrela.</p>
        <div className="acts">
            <button autoFocus className="pri" onClick={closeModal}>
                Bora!
            </button>
        </div>
    </>
);

const Gift = ({ onPlace }) => (
    <>
        <div className="kick">Parabéns!</div>
        <h2 id="modal-title">Você ganhou uma estrela!</h2>
        <p>Ela vale qualquer número da sua cartela.</p>
        <div className="acts">
            <button
                autoFocus
                className="pri"
                onClick={() => {
                    closeModal();
                    onPlace();
                }}
            >
                Colocar agora
            </button>
            <button onClick={closeModal}>Depois</button>
        </div>
    </>
);
