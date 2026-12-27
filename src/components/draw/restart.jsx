import React from 'react';
import { Icon } from '../icons.jsx';
import { ConfirmSheet } from '../tools.jsx';

// Botão que só age depois da confirmação
function AskButton({ action, title, text, onConfirm, children, ...props }) {
    const [open, setOpen] = React.useState(false);

    return (
        <>
            <button {...props} onClick={() => setOpen(true)}>
                {children || action}
            </button>
            {open && (
                <ConfirmSheet
                    title={title}
                    action={action}
                    onConfirm={onConfirm}
                    onClose={() => setOpen(false)}
                >
                    <p>{text}</p>
                </ConfirmSheet>
            )}
        </>
    );
}

// Ficam no topo da página, longe do botão de sortear
export const EndButtons = ({ restartText, endText, onRestart, onEnd }) => (
    <div className="ends">
        <AskButton
            className="again"
            aria-label="Recomeçar"
            action="Recomeçar"
            title="Recomeçar o bingo?"
            text={restartText}
            onConfirm={onRestart}
        >
            <Icon name="novo" />
            <span>Recomeçar</span>
        </AskButton>
        <AskButton
            action="Encerrar"
            title="Encerrar o bingo?"
            text={endText}
            onConfirm={onEnd}
        />
    </div>
);
