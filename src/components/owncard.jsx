import React from 'react';
import { starCount, starsOf } from '../lib/balls.js';
import { cx } from '../lib/cx.js';
import {
    addGameCard,
    cardsFrom,
    openCard,
    tapCard,
    updateCard,
} from '../lib/mycards.js';
import { go } from '../lib/router.js';
import { useApp } from '../lib/store.js';
import { CardStatus, MyCard } from './mycard.jsx';
import { StarTools } from './starstamp.jsx';
import { Tools } from './tools.jsx';
import { Field } from './ui.jsx';

function ChooseCard({ game, onAdd, onBack }) {
    const [number, setNumber] = React.useState('');
    const valid = +number >= 1 && +number <= game.count;

    const submit = (e) => {
        e.preventDefault();

        const nstar = starCount(game);

        const id =
            valid && addGameCard({ ...game, nstar }, +number, game.title);

        if (id) {
            onAdd(id);
        }
    };

    return (
        <form className="box" onSubmit={submit}>
            <Field label={`Número da sua cartela (1 a ${game.count})`}>
                <input
                    inputMode="numeric"
                    maxLength={3}
                    autoComplete="off"
                    value={number}
                    onChange={(e) =>
                        setNumber(e.target.value.replace(/\D/g, ''))
                    }
                />
            </Field>
            <div className="bar">
                {onBack && (
                    <button type="button" onClick={onBack}>
                        Voltar
                    </button>
                )}
                <button className="pri" disabled={!valid}>
                    Marcar esta cartela
                </button>
            </div>
        </form>
    );
}

// Para quem sorteia também jogar, sem sair do sorteio. As cartelas são as
// mesmas do Marcador.
export function OwnCard({ game }) {
    const { cards, prefs } = useApp((s) => s.marker);
    const [selected, setSelected] = React.useState('');
    const [adding, setAdding] = React.useState(false);
    const [placing, setPlacing] = React.useState(false);
    const own = cardsFrom(cards, game);
    const card = own.find((c) => c.id === selected) || own[0];

    if (!card || adding) {
        return (
            <ChooseCard
                game={game}
                onBack={card && (() => setAdding(false))}
                onAdd={(id) => {
                    setSelected(id);
                    setAdding(false);
                }}
            />
        );
    }

    const awarded = starCount(game) ? starsOf(game.awards, card.game.no) : 0;
    const earned = Math.max(card.earned, awarded);
    const available = Math.max(0, earned - card.placed.length);
    const isPlacing = placing && available > 0;

    const onTap = (v) => {
        const withStar = isPlacing && !card.placed.includes(v);

        if (withStar) {
            updateCard(card.id, (c) => {
                c.earned = earned;
            });
            setPlacing(false);
        }

        tapCard(card.id, v, withStar);
    };

    const onSelect = (id) => {
        setPlacing(false);

        if (id) {
            setSelected(id);
        } else {
            setAdding(true);
        }
    };

    const openFull = () => {
        openCard(card.id);
        go('marcar');
    };

    return (
        <>
            <div className="mine">
                <select
                    className="inp"
                    aria-label="Minhas cartelas"
                    value={card.id}
                    onChange={(e) => onSelect(e.target.value)}
                >
                    {own.map((c) => (
                        <option key={c.id} value={c.id}>
                            Cartela {c.game.no}
                        </option>
                    ))}
                    <option value="">Outra cartela</option>
                </select>
                <CardStatus card={card} mode={game.win} />
                <button onClick={openFull}>Tela cheia</button>
            </div>
            <div className={cx('chkcard mkc', isPlacing && 'placing')}>
                <MyCard card={card} prefs={prefs} onTap={onTap} />
            </div>
            {available > 0 && (
                <Tools count={1}>
                    <StarTools
                        available={available}
                        placing={isPlacing}
                        onPlace={setPlacing}
                    />
                </Tools>
            )}
        </>
    );
}
