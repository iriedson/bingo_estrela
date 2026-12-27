import React from 'react';
import { starOfCode } from '../lib/codes.js';
import { Field, Sheet, StarIcon } from './ui.jsx';
import { Stamp } from './stamps.jsx';
import { ConfirmSheet, Tool } from './tools.jsx';

export function EarnStarTool({ starKey, earned, disabled, onEarn }) {
    const [asking, setAsking] = React.useState(false);

    return (
        <>
            <Tool
                icon={
                    <span className="icon">
                        <Stamp shape="estrela" />
                    </span>
                }
                label="Ganhei estrela"
                disabled={disabled}
                onClick={() => setAsking(true)}
            />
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

// Fica no lugar dos botões até a pessoa usar a estrela ou desistir dela
export function PlaceStar({ onLose }) {
    const [leaving, setLeaving] = React.useState(false);

    return (
        <div className="placestar" role="status">
            <StarIcon />
            <b>Toque no número que quer marcar</b>
            <button onClick={() => setLeaving(true)}>Cancelar</button>
            {leaving && (
                <ConfirmSheet
                    title="Perder a estrela?"
                    action="Perder estrela"
                    onConfirm={onLose}
                    onClose={() => setLeaving(false)}
                >
                    <p>A estrela só vale agora. Se cancelar, você perde ela.</p>
                </ConfirmSheet>
            )}
        </div>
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
                <button className="pri">Usar estrela</button>
            </form>
        </Sheet>
    );
}
