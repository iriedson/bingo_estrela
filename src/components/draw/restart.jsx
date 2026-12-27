import React from 'react';
import { go } from '../../lib/router.js';
import { Icon } from '../icons.jsx';
import { ConfirmSheet } from '../tools.jsx';
import { OptionButton, Sheet, TextIcon } from '../ui.jsx';

const CHOICES = {
    again: ['novo', 'Começar de novo', 'Com as mesmas regras'],
    rules: ['conferir', 'Mudar as regras', 'Volta para as escolhas do início'],
};

function Restart({ text, onRestart, onRules }) {
    const [open, setOpen] = React.useState(false);

    const choice = (key, run) => {
        const [icon, title, sub] = CHOICES[key];

        return (
            <OptionButton
                icon={
                    <TextIcon>
                        <Icon name={icon} />
                    </TextIcon>
                }
                title={title}
                sub={sub}
                onClick={() => {
                    setOpen(false);
                    run();
                }}
            />
        );
    };

    return (
        <>
            <button
                className="again"
                aria-label="Recomeçar"
                title="Recomeçar"
                onClick={() => setOpen(true)}
            >
                <Icon name="novo" />
                <span>Recomeçar</span>
            </button>
            {open && (
                <Sheet
                    title="Recomeçar?"
                    onClose={() => setOpen(false)}
                    footer={
                        <button onClick={() => setOpen(false)}>Cancelar</button>
                    }
                >
                    <p>{text}</p>
                    {choice('again', onRestart)}
                    {choice('rules', onRules)}
                </Sheet>
            )}
        </>
    );
}

function Finish({ text, onEnd }) {
    const [open, setOpen] = React.useState(false);

    const finish = () => {
        onEnd();
        go('');
    };

    return (
        <>
            <button onClick={() => setOpen(true)}>Encerrar</button>
            {open && (
                <ConfirmSheet
                    title="Encerrar o bingo?"
                    action="Encerrar"
                    onConfirm={finish}
                    onClose={() => setOpen(false)}
                >
                    <p>{text}</p>
                </ConfirmSheet>
            )}
        </>
    );
}

// Ficam no topo da página, longe do botão de sortear. Mudar as regras também
// encerra, mas continua na mesma página.
export const EndButtons = ({
    restartText,
    endText,
    onRestart,
    onEnd,
    onRules,
}) => (
    <div className="ends">
        <Restart
            text={restartText}
            onRestart={onRestart}
            onRules={() => {
                onEnd();
                onRules?.();
            }}
        />
        <Finish text={endText} onEnd={onEnd} />
    </div>
);
