import React from 'react';
import { starOfCode } from '../lib/codes.js';
import { toast } from '../lib/store.js';
import { Field, Sheet } from './ui.jsx';
import { Stamp } from './stamps.jsx';
import { Tool } from './tools.jsx';

// Sem onEarn, as estrelas chegam sozinhas e o botão do código não aparece
export function StarTools({
    available,
    placing,
    onPlace,
    disabled,
    starKey,
    earned,
    onEarn,
}) {
    const [asking, setAsking] = React.useState(false);

    return (
        <>
            <Tool
                icon={
                    <span className="icon">
                        <Stamp shape="estrela" />
                    </span>
                }
                label={placing ? 'Toque no número' : 'Usar estrela'}
                badge={available}
                on={placing}
                aria-pressed={placing}
                disabled={disabled || !available}
                onClick={() => onPlace(!placing)}
            />
            {onEarn && (
                <Tool
                    icon="novaestrela"
                    label="Ganhei estrela"
                    disabled={disabled}
                    onClick={() => setAsking(true)}
                />
            )}
            {asking && (
                <CodeSheet
                    starKey={starKey}
                    earned={earned}
                    onClose={() => setAsking(false)}
                    onEarn={(order) => {
                        setAsking(false);
                        onEarn(order);
                    }}
                />
            )}
        </>
    );
}

function CodeSheet({ starKey, earned, onEarn, onClose }) {
    const [code, setCode] = React.useState('');
    const [error, setError] = React.useState('');

    const submit = (e) => {
        e.preventDefault();

        const order = starOfCode(starKey, code);

        if (!order) {
            setError('Esse código não é desta cartela.');
        } else if (order <= earned) {
            setError('Essa estrela você já recebeu.');
        } else {
            onEarn(order);
            toast('Estrela liberada!', { kind: 'y' });
        }
    };

    return (
        <Sheet title="Ganhei estrela" onClose={onClose}>
            <form className="box" onSubmit={submit}>
                <Field label="Código que o organizador passou">
                    <input
                        className="codein"
                        autoFocus
                        maxLength={4}
                        autoComplete="off"
                        value={code}
                        onChange={(e) => {
                            setCode(e.target.value);
                            setError('');
                        }}
                    />
                </Field>
                <p className="err" role="status">
                    {error}
                </p>
                <button className="pri">Receber estrela</button>
            </form>
        </Sheet>
    );
}
