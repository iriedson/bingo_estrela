import React from 'react';
import { HelpButton } from '../components/help.jsx';
import { ScanSheet } from '../components/scanner.jsx';
import { Field } from '../components/ui.jsx';
import { codeOf, parseCode } from '../lib/codes.js';
import { onGame, pushPresence } from '../lib/live/player.js';
import { addGameCard } from '../lib/mycards.js';
import { parseInvite } from '../lib/qr.js';
import { go } from '../lib/router.js';
import { toast, useUI } from '../lib/store.js';

const HOST_TIMEOUT = 20000;

// Jogo online que está sendo transmitido agora
function useFoundGame() {
    const { found, hostAt, now } = useUI();

    return now - hostAt < HOST_TIMEOUT ? found : null;
}

const foundCode = ({ nstar, ...game }) =>
    codeOf({ ...game, kind: 'estrela', stars: Array(nstar).fill(null) });

export default function Jogar() {
    const found = useFoundGame();
    const [invite] = React.useState(() => parseInvite(location.hash));
    const [code, setCode] = React.useState(invite?.code || '');
    const [number, setNumber] = React.useState('');
    const [name, setName] = React.useState('');
    const [error, setError] = React.useState('');
    const [scanning, setScanning] = React.useState(false);
    const game = parseCode(code);

    const enter = (chosen, no, title) => {
        if (!addGameCard(chosen, no, title, name.trim())) {
            return;
        }

        if (found?.seed === chosen.seed) {
            onGame(found);
        }

        pushPresence();
        go('marcar');
    };

    React.useEffect(() => {
        if (invite?.no) {
            enter(invite.game, invite.no, invite.title);
        } else if (!invite && location.hash.startsWith('#jogar=')) {
            toast('Esse link não é de um jogo daqui.');
        }
        // Só o link aberto importa, então roda uma vez
    }, []);

    React.useEffect(() => {
        if (found) {
            setCode((current) => current || foundCode(found));
        }
    }, [found?.seed]);

    const submit = (e) => {
        e.preventDefault();

        if (!game) {
            setError('Código inválido. Confira com quem está organizando.');
        } else if (!(+number >= 1 && +number <= game.count)) {
            setError(`Escolha um número de cartela de 1 a ${game.count}.`);
        } else {
            const sameGame = invite?.game.seed === game.seed;

            enter(game, +number, sameGame ? invite.title : '');
        }
    };

    const onScan = (scanned) => {
        setScanning(false);

        if (scanned.no) {
            enter(scanned.game, scanned.no, scanned.title);
        } else {
            location.hash = scanned.hash;
        }
    };

    const edit = (setValue) => (value) => {
        setValue(value);
        setError('');
    };

    const editCode = edit(setCode);
    const editNumber = edit(setNumber);
    const range = game ? ` (1 a ${game.count})` : '';

    return (
        <>
            <header className="solo-top">
                <div className="wrap">
                    <button
                        className="round"
                        onClick={() => go('')}
                        aria-label="Voltar para o início"
                    >
                        ←
                    </button>
                    <h1>{invite?.title || 'Entrar num jogo'}</h1>
                    <HelpButton route="jogar" />
                </div>
            </header>
            <main className="wrap">
                <form className="join" onSubmit={submit}>
                    {!invite && (
                        <button type="button" onClick={() => setScanning(true)}>
                            Ler QR Code
                        </button>
                    )}
                    <Field label="Código do jogo">
                        <input
                            className="codein"
                            maxLength={24}
                            autoComplete="off"
                            placeholder="ABCDE-C05-32"
                            value={code}
                            onChange={(e) => editCode(e.target.value)}
                        />
                    </Field>
                    <Field label={`Número da sua cartela${range}`}>
                        <input
                            inputMode="numeric"
                            maxLength={3}
                            autoComplete="off"
                            value={number}
                            onChange={(e) =>
                                editNumber(e.target.value.replace(/\D/g, ''))
                            }
                        />
                    </Field>
                    <Field label="Seu nome (opcional)">
                        <input
                            maxLength={24}
                            autoComplete="given-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </Field>
                    {error && (
                        <p className="err" role="alert">
                            {error}
                        </p>
                    )}
                    <button className="pri">Receber minha cartela</button>
                </form>
            </main>
            {scanning && (
                <ScanSheet
                    anyGame
                    onClose={() => setScanning(false)}
                    onCard={onScan}
                />
            )}
        </>
    );
}
