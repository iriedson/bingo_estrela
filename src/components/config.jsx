import React from 'react';
import { starCount } from '../lib/balls.js';
import { plural } from '../lib/format.js';
import {
    IDEAS,
    KINDS,
    MAX_STARS,
    MODES,
    STAR_EVERY,
    TOTALS,
} from '../lib/options.js';
import {
    DoneButton,
    Field,
    ModeIcon,
    OptionButton,
    Segmented,
    Sheet,
    StarBall,
    TextIcon,
    Tile,
} from './ui.jsx';

const MAX_IDEAS = 8;

function ModeSheet({ value, onChange, onClose }) {
    return (
        <Sheet
            title="Como se ganha"
            onClose={onClose}
            footer={<DoneButton onClick={onClose} />}
        >
            {Object.entries(MODES).map(([mode, [name, , detail]]) => (
                <OptionButton
                    key={mode}
                    icon={<ModeIcon mode={mode} className="" />}
                    title={name}
                    sub={detail}
                    aria-pressed={mode === value}
                    onClick={() => onChange(mode)}
                />
            ))}
        </Sheet>
    );
}

function TotalSheet({ value, onChange, onClose }) {
    return (
        <Sheet
            title="Quantidade de bolas"
            onClose={onClose}
            footer={<DoneButton onClick={onClose} />}
        >
            {Object.entries(TOTALS).map(([total, detail]) => (
                <OptionButton
                    key={total}
                    icon={<TextIcon>{total}</TextIcon>}
                    title={`${total} bolas`}
                    sub={detail}
                    aria-pressed={+total === value}
                    onClick={() => onChange(+total)}
                />
            ))}
        </Sheet>
    );
}

// index -1 é uma bola estrela nova
function StarEditor({ stars, index, onSave, onBack, onClose }) {
    const isNew = index < 0;

    const [star, setStar] = React.useState(
        isNew ? { q: '', a: '' } : stars[index],
    );

    const [error, setError] = React.useState('');
    const used = stars.map((s) => s.q);
    const ideas = IDEAS.filter((idea) => !used.includes(idea.q));

    const save = () => {
        const q = star.q.trim();

        if (!q) {
            setError('Escreva a missão ou a pergunta.');

            return;
        }

        const next = [...stars];

        next[isNew ? stars.length : index] = { q, a: star.a.trim() };
        onSave(next);
    };

    const remove = () => onSave(stars.filter((_, i) => i !== index));

    return (
        <Sheet
            title={isNew ? 'Nova bola estrela' : `Bola estrela ${index + 1}`}
            onClose={onClose}
            onBack={onBack}
            footer={
                <>
                    {!isNew && (
                        <button className="danger" onClick={remove}>
                            Excluir
                        </button>
                    )}
                    <button className="pri" onClick={save}>
                        {isNew ? 'Adicionar' : 'Salvar'}
                    </button>
                </>
            }
        >
            <Field label="Missão ou pergunta">
                <textarea
                    className="big-ta"
                    maxLength={140}
                    autoFocus
                    value={star.q}
                    placeholder="Ex.: Imite um animal até alguém adivinhar"
                    onChange={(e) => setStar({ ...star, q: e.target.value })}
                />
            </Field>
            <Field label="Resposta (opcional, só você vê)">
                <input
                    className="inp"
                    maxLength={60}
                    value={star.a}
                    placeholder="Ex.: Júpiter"
                    onChange={(e) => setStar({ ...star, a: e.target.value })}
                />
            </Field>
            <p className="err">{error}</p>
            <div>
                <p className="small ideas-title">
                    Sem ideia? Toque numa sugestão:
                </p>
                <div className="ideas">
                    {ideas.slice(0, MAX_IDEAS).map((idea) => (
                        <button key={idea.q} onClick={() => setStar(idea)}>
                            {idea.q}
                        </button>
                    ))}
                </div>
            </div>
        </Sheet>
    );
}

function StarSheet({ game, onChange, onClose }) {
    const { stars, starMode, starEvery } = game;
    const [editing, setEditing] = React.useState(null);

    if (editing !== null) {
        return (
            <StarEditor
                stars={stars}
                index={editing}
                onSave={(next) => {
                    onChange({ stars: next });
                    setEditing(null);
                }}
                onBack={() => setEditing(null)}
                onClose={onClose}
            />
        );
    }

    return (
        <Sheet
            title="Bolas estrela"
            onClose={onClose}
            footer={
                <>
                    {stars.length < MAX_STARS && (
                        <button onClick={() => setEditing(-1)}>
                            + Nova bola estrela
                        </button>
                    )}
                    <DoneButton onClick={onClose} />
                </>
            }
        >
            <Field as="div" label="Quando elas saem">
                <Segmented
                    options={[
                        ['sorte', 'Misturadas no sorteio'],
                        ['fixo', 'Em ritmo fixo'],
                    ]}
                    value={starMode}
                    onChange={(value) => onChange({ starMode: value })}
                />
            </Field>
            {starMode === 'fixo' && (
                <Field as="div" label="Uma estrela a cada">
                    <Segmented
                        options={STAR_EVERY.map((n) => [n, `${n} bolas`])}
                        value={starEvery}
                        onChange={(value) => onChange({ starEvery: value })}
                    />
                </Field>
            )}
            {stars.length ? (
                <div className="slist">
                    {stars.map((star, i) => (
                        <button
                            key={i}
                            className="srow"
                            onClick={() => setEditing(i)}
                        >
                            <StarBall n={i + 1} className="" />
                            <div>
                                <div className="tx">
                                    {star.q || <i>Sem missão</i>}
                                </div>
                                {star.a && (
                                    <div className="an">Resposta: {star.a}</div>
                                )}
                            </div>
                            <span aria-hidden="true">›</span>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="empty">Nenhuma bola estrela ainda.</div>
            )}
        </Sheet>
    );
}

export function KindPicker({ value, onChange, disabled }) {
    return (
        <div className="modepick" role="group" aria-label="Tipo de bingo">
            {Object.entries(KINDS).map(([kind, { name, sub, stars }]) => (
                <OptionButton
                    key={kind}
                    icon={stars ? <StarBall /> : <TextIcon>B</TextIcon>}
                    title={name}
                    sub={sub}
                    aria-pressed={kind === value}
                    disabled={disabled}
                    onClick={() => onChange(kind)}
                />
            ))}
        </div>
    );
}

function starTexts(game) {
    const count = starCount(game);

    if (!count) {
        return { value: 'Desligadas' };
    }

    return {
        value: plural(count, 'bola estrela', 'bolas estrela'),
        sub:
            game.starMode === 'fixo'
                ? `Uma a cada ${game.starEvery} bolas`
                : 'Misturadas no sorteio',
    };
}

// Botões das regras. show lista quais aparecem: total, mode e stars. onChange
// recebe só o que mudou.
export function RuleTiles({ game, onChange, show, disabled, white, children }) {
    const [sheet, setSheet] = React.useState('');
    const close = () => setSheet('');
    const hasStars = show.includes('stars') && KINDS[game.kind]?.stars;
    const starsSet = hasStars && game.stars.length;

    const tileProps = (key) => ({
        disabled,
        white,
        onClick: () => setSheet(key),
    });

    return (
        <>
            <div className="tiles">
                {show.includes('total') && (
                    <Tile
                        {...tileProps('total')}
                        icon={<TextIcon>{game.total}</TextIcon>}
                        label="Quantidade de bolas"
                        value={`${game.total} bolas`}
                    />
                )}
                {show.includes('mode') && (
                    <Tile
                        {...tileProps('mode')}
                        icon={<ModeIcon mode={game.mode} />}
                        label="Como se ganha"
                        value={MODES[game.mode][0]}
                    />
                )}
                {hasStars && (
                    <Tile
                        {...tileProps('stars')}
                        icon={<StarBall n={starsSet} off={!starsSet} />}
                        label="Bolas estrela"
                        {...starTexts(game)}
                    />
                )}
                {children}
            </div>
            {sheet === 'total' && (
                <TotalSheet
                    value={game.total}
                    onChange={(total) => onChange({ total })}
                    onClose={close}
                />
            )}
            {sheet === 'mode' && (
                <ModeSheet
                    value={game.mode}
                    onChange={(mode) => onChange({ mode })}
                    onClose={close}
                />
            )}
            {sheet === 'stars' && (
                <StarSheet game={game} onChange={onChange} onClose={close} />
            )}
        </>
    );
}
