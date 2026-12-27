import React from 'react';
import { cx } from '../lib/cx.js';
import { starOfCode } from '../lib/codes.js';
import { toast } from '../lib/store.js';
import { Field, Sheet } from './ui.jsx';
import { Stamp } from './stamps.jsx';

// Sem onEarn, as estrelas chegam sozinhas e o botão do código não aparece
export function StarStamp({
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
            <div className="bar">
                <button
                    className={cx('starbtn', placing && 'on')}
                    aria-pressed={placing}
                    disabled={disabled || !available}
                    onClick={() => onPlace(!placing)}
                >
                    <Stamp shape="estrela" />
                    {placing ? 'Toque no número' : 'Usar estrela'}
                    <b>{available}</b>
                </button>
                {onEarn && (
                    <button disabled={disabled} onClick={() => setAsking(true)}>
                        Ganhei estrela
                    </button>
                )}
            </div>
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
