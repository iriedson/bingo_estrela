import { CELLS, FONTS, ORDERS, PAPERS } from '../lib/options.js';
import { updateCard } from '../lib/mycards.js';
import { app } from '../lib/store.js';
import { MyCard } from './mycard.jsx';
import { DoneButton, Field, Segmented, Sheet, Swatches } from './ui.jsx';

export const setPref = (key, value) =>
    app.update((s) => {
        s.marker.prefs[key] = value;
    });

function PrefField({ label, name, options, prefs, children }) {
    return (
        <Field as="div" label={label}>
            <Segmented
                options={options}
                value={prefs[name]}
                onChange={(value) => setPref(name, value)}
            />
            {children}
        </Field>
    );
}

export function CustomizeSheet({ cards, prefs, host, onClose }) {
    const [card] = cards;
    const single = cards.length === 1;
    const five = cards.some((c) => c.cols === 5 && c.rows === 5);

    const setColor = (color) =>
        cards.forEach(({ id }) =>
            updateCard(id, (c) => {
                c.color = color;
            }),
        );

    const setName = (name) =>
        updateCard(card.id, (c) => {
            c.name = name;
        });

    return (
        <Sheet
            title="Aparência da cartela"
            onClose={onClose}
            footer={<DoneButton onClick={onClose} />}
        >
            <div className="preview">
                <MyCard card={card} prefs={prefs} host={host} />
            </div>
            {single && (
                <Field label="Nome da cartela">
                    <input
                        maxLength={40}
                        value={card.name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </Field>
            )}
            {!host && (
                <Field as="div" label="Cor da cartela">
                    <Swatches
                        value={single ? card.color : ''}
                        onChange={setColor}
                    />
                </Field>
            )}
            <PrefField
                label="Fundo"
                name="paper"
                options={Object.entries(PAPERS)}
                prefs={prefs}
            />
            <PrefField
                label="Ordem dos números na coluna"
                name="order"
                options={Object.entries(ORDERS)}
                prefs={prefs}
            >
                {prefs.order !== 'original' && (
                    <p className="small">
                        As linhas continuam valendo pela ordem original.
                    </p>
                )}
            </PrefField>
            <PrefField
                label={five ? 'Letras B I N G O' : 'Posição da cartela'}
                name="side"
                options={[
                    [false, five ? 'Em cima' : 'Normal'],
                    [true, five ? 'Na lateral' : 'Virada'],
                ]}
                prefs={prefs}
            >
                {prefs.side && (
                    <p className="small">
                        Virada assim, a linha deitada da cartela fica em pé.
                    </p>
                )}
            </PrefField>
            <PrefField
                label="Casas"
                name="cell"
                options={Object.entries(CELLS)}
                prefs={prefs}
            />
            <PrefField
                label="Números"
                name="font"
                options={Object.entries(FONTS)}
                prefs={prefs}
            />
        </Sheet>
    );
}
