import React from 'react';
import { AddCardSheet, EditCardSheet } from '../components/addcard/addcard.jsx';
import { CardStatus, MyCard } from '../components/mycard.jsx';
import { ConfirmButton } from '../components/ui.jsx';
import { canAddCard, openCard, removeCard } from '../lib/mycards.js';
import { go } from '../lib/router.js';
import { useApp } from '../lib/store.js';

function openMarking(id) {
    openCard(id);
    go('marcar');
}

const HowTo = () => (
    <div className="howto">
        <div>
            <b>
                <i>1</i>Adicione
            </b>
            <p>Por QR Code, foto ou digitando os números.</p>
        </div>
        <div>
            <b>
                <i>2</i>Deixe do seu jeito
            </b>
            <p>Escolha a cor, o fundo e o carimbo.</p>
        </div>
        <div>
            <b>
                <i>3</i>Marque
            </b>
            <p>Ouviu o número? Toque nele na cartela.</p>
        </div>
    </div>
);

function SavedCard({ card, prefs, onEdit }) {
    const open = () => openMarking(card.id);

    return (
        <div className="mkc">
            <div className="thumbc" onClick={open}>
                <MyCard card={card} prefs={prefs} />
            </div>
            <div className="mst">
                <CardStatus card={card} mode={card.game?.mode} />
            </div>
            <div className="bar">
                <button className="pri" onClick={open}>
                    Marcar
                </button>
                {!card.game && <button onClick={onEdit}>Editar</button>}
                <ConfirmButton
                    label="Excluir"
                    confirm="Excluir?"
                    onConfirm={() => removeCard(card.id)}
                />
            </div>
        </div>
    );
}

export default function Marcador() {
    const { cards, prefs } = useApp((s) => s.marker);
    const [adding, setAdding] = React.useState(false);
    const [editing, setEditing] = React.useState(null);

    return (
        <main className="wrap">
            <div className="ph">
                <h1>Marcador</h1>
                <div className="bar">
                    {cards.length > 1 && (
                        <button onClick={() => openMarking('todas')}>
                            Marcar todas
                        </button>
                    )}
                    <button
                        className="pri"
                        onClick={() => setAdding(canAddCard())}
                    >
                        Adicionar cartela
                    </button>
                </div>
            </div>
            {!cards.length && <HowTo />}
            <div className="mkgrid">
                {cards.map((card) => (
                    <SavedCard
                        key={card.id}
                        card={card}
                        prefs={prefs}
                        onEdit={() => setEditing(card)}
                    />
                ))}
            </div>
            {adding && <AddCardSheet onClose={() => setAdding(false)} />}
            {editing && (
                <EditCardSheet
                    card={editing}
                    onClose={() => setEditing(null)}
                />
            )}
        </main>
    );
}
